# Performance issues from the prod issue table: QA results, 11 Dec 2026

Staging only (no load testing on production). Read-only GETs, plus one light concurrency check on staging.
Accounts: allchat575 (DYY1 541), arth (AQWA 578, DYY6 477), brothers (ABC 588), earth (TTT 700).

Performance-related rows in the table: #1 P1 driver list cap, #8 P2 reminder over 30 s, #9 P4 report email 50+ recipients, #4 P3/D4 callout not on the Scheduler board (event lag / dead letters).

## #1 P1 Driver list cut off: not reproducible on staging; paging does not exist

Client limits found in the live staging bundles:

| App | Call | Limit sent |
|---|---|---|
| fleet-web | `usrsrv/drivers/v1/drivers` | 700 |
| fleet-web | `usrsrv/drivers/v1/drivers/all_stations` | 700, `is_deleted=false` |
| fleet-web | `usrsrv/drivers/v1/all_drivers` | 500 |
| scheduler-web | `usrsrv/drivers/v1/drivers/all_stations` | 2500 |
| scheduler-web | `schsrv/scheduler_driver/v2/driver_list_scheduler` | 2500, offset 0 (app-type 8) |

Server behaviour on staging (p1-driverlist.txt, p2-scheduler.txt):

| Check | Result |
|---|---|
| `limit` = 100 / 350 / 351 / 700 / 701 / 2500 / 5000 / none / 0 | **Ignored.** Every call returns the full list: 588 gives 658 rows even with limit=100. The same holds for all_stations, all_drivers and driver_list_scheduler. |
| `offset` (limit=50 pages) | **Ignored.** Every page returns the full list (588: 14 pages × 658 rows, 4,004 duplicates). Paging is not implemented, so "2500 vs paging" (Section 6.2) needs server work for paging. |
| Cap at 350 / 700 | Not seen: 588 returns 658 (> 350), and all_stations at 541 returns 795 and all_drivers 1,087 with limit=500/700. No staging station we can reach has more than 700 drivers on one station (largest is 588 with 658), so a 700 cap cannot be reproduced. **Needs a staging station seeded with more than 700 (ideally 2,500 or more) drivers.** |
| `limit=-1` | 400 "Limit must be a number" (wrong message: -1 is a number). Minor. |
| Response size | About 600 B per driver (usrsrv). 658 drivers = 392 KB; 2,500 drivers ≈ 1.5 MB per call (estimate). |
| Single-call time | About 0.3–0.6 s, flat across sizes up to 1,087 rows. |

Light concurrency, station 588 (658 drivers), 3 rounds per level (p3-concurrency.txt). All 200, no errors:

| Endpoint | 1 | 5 | 10 | 20 parallel (p50 / p95 ms) |
|---|---|---|---|---|
| usrsrv drivers?limit=700 | 593 / 654 | 644 / 1309 | 1116 / 1615 | 1531 / 2173 |
| schsrv driver_list_scheduler 2500 | 363 / 579 | 481 / 610 | 697 / 2726 | 894 / 1275 |
| prfsrv perf_driver v3 1000 | 372 / 643 | 581 / 956 | 1113 / 1457 | 1793 / 2357 |

Latency grows about linearly with parallel calls (about 3× at 20 parallel) for usrsrv and prfsrv. The scheduler list holds up better. With 2,500-driver stations and no paging, expect about 4× the payload per call.

## #8 P2 Upcoming-shift reminder over 30 s: not testable read-only

- The reminder job (`upcomingReminderAssignedShift.js`, removeJobs pattern scan) runs inside the scheduler service; no API shows how long it takes.
- Read-only: `company_permissions/v1/get_reminders` returns 200 in about 0.3 s on all 4 stations (birthday/anniversary reminder configuration only).
- To test it, we need to assign and publish shifts on staging (this sends notifications to the drivers), then check reminder arrival, plus the job duration from backend logs or Redis key counts. **Not run: needs approval and backend log access.**

## #9 P4 Report email to 50+ recipients: endpoint found, not sent

- Performance web: `POST prfsrv/email_reporting/v2/send_mail`; saving the recipient list is `PATCH email_reporting/v2/email_list` (there is no GET, which returns 404).
- The table's fix is in fleet-users `pdftemplate.js` (a different path, used by the RTS/fleet report).
- **Not run:** this needs 50+ real recipient addresses (for example yopmail) and sending real email. Needs approval.

## #4 P3/D4 Callout not shown on the Scheduler board: read part only

- The board reads `schsrv/schedule/v1/driver_wrt_dates` (200, about 0.3 s) and gets live updates over MQTT (useMqtt). "Old state until reload" means the MQTT push is missing; the data loads correctly after a reload.
- The cause is in the scheduler consumer (companies_v2.js ownership flag) and dead letters in RabbitMQ: QA cannot see those without RabbitMQ or DB access.
- **Not run:** needs a published shift plus a callout on staging, and a timer from the callout to the board update (MQTT frame) on a correctly set-up company and on one set up like the 4 affected companies.

## P6-T1..T6 Netradyne message report (auto_coaching/v2/get_netradyne_message_report), staging (p6-tests.txt)

12 stations (owners allchat575, arth, brothers, earth; promoted admin koala11 on 477/578). ADMIN_B gyani login gave 401 (password needs checking).

| Test | Result |
|---|---|
| T1 owner, company with sent messages | **Blocked**: no staging company has autocoaching docs with msg_sent=true and is_deleted=false. All 12 stations: 400 "No data found". No 500. |
| T2 admin | Partial: koala11 (api_role_key admin) gets the same 400 "No data found", not 403 or 500. Real data check is blocked as for T1. |
| T3 driver blocked | **Not run**: no driver login on staging. No token or a bad token gives 401 (pass for the auth layer only). |
| T4 company without messages | **Pass (API)**: 400 "No data found" on 12 stations, no 500. UI empty state not checked: no web screen calls this endpoint. |
| T5 `?company_id=<other>&req=x` | Run, no 500, but **inconclusive**: there is no data, so we can't tell whether another company's rows would leak. |
| T6 sent-message report | 200 with app-type 2 and 3 on all stations. **Observation:** at 295 the "sent" report returns 51 rows, all `msg_sent=false, is_deleted=true` (Sep 2025, "driver name is Unknown Driver"). Ask: should a sent report list deleted, unsent rows? |

### P6 rerun with the supplied accounts (p6-run2.txt)
arth (owner 578/744/477), enhal776 (role **driver**, api_role_key **admin**, i.e. a promoted driver, on 477), pluto (owner 730/731/732). Credentials were passed in at run time and are not stored.
- All 7 stations: message report 400 "No data found"; no 500. Still no company with sent, undeleted messages, so T1/T2/T5 remain blocked on data.
- T3: enhal776 is a promoted admin, not a plain driver, so the driver block is still not tested. A promoted admin gets 400 "No data found" (same as owner: allowed).
- T6: 200 everywhere, 0 rows.

## Remaining tests, run 11 Dec (staging, with the user's go-ahead)

### #9 P4 report email to 50+ recipients (p4-sendmail.txt)
`POST prfsrv/email_reporting/v2/send_mail` `{emails[], subject, htmlContent}` as arth at AQWA 578, to yopmail test inboxes `lmdqa-p4-<n>-NN@yopmail.com`:

| Recipients | Status | Time |
|---|---|---|
| 2 (control) | 200 "ok" | 676 ms |
| 50 | 200 "ok" | 642 ms |
| 51 | 200 "ok" | 618 ms |

- The API accepts 51 with 200. This doesn't prove delivery: the API answers "ok" in about 0.6 s, so the send is probably not awaited (or is queued).
- Inbox check: **manual**. yopmail shows a Cloudflare captcha to automated browsers. Check lmdqa-p4-2-01, lmdqa-p4-50-01, lmdqa-p4-50-50, lmdqa-p4-51-01 and lmdqa-p4-51-51. If the 2 and 50 runs arrive but the 51 run doesn't, the 50-recipient limit is confirmed on the performance-web path (with a silent 200 = no error shown to the user).
- The table's fix is in fleet-users `pdftemplate.js` (a different send path), so this only tests the performance web "Email reporting" send.

### #4 P3/D4 callout to Scheduler board, AQWA 578 (p3-board/)
Driver 38395 (Alejandro Cortes Alvarado), published shift 264785 on 2026-12-08. The callout was added through the performance API, with the board open in a browser.

| Step | Time after POST |
|---|---|
| MQTT `callout_collection_updated` on `staging-company-ownership-448` | ~0.1 s (it arrived before the POST response) |
| Board re-fetches get_all_schedule / driver list | ~0.1 s |
| `get_all_schedule` shift shows `status: extras`, `metrics_status: callout`, `call_out_id` | ≤ 3.6 s (first poll) |
| Board shows the callout **without reload** | ≤ 3.6 s (first check) |

- **Pass on 578:** the live update works for a correctly set-up company.
- The event goes to the **ownership** topic (`company-ownership-448`). That fits the D4 cause (companies_v2.js ownership flag): when ownership is resolved wrongly, the event can't be routed, ends up as a dead letter, and the board stays stale. We can't reproduce that without one of the 4 affected companies (or a staging company set up like them) and RabbitMQ dead-letter access.
- Cleanup: the callout was deleted (200), and the shift is back to its earlier state (only updated_at changed). The shift logs show `marked_callout` and `remove_extras` by Arth.

### #8 P2 upcoming-shift reminder: not run (reason)
- Reminders don't show up in anything QA can read: there is no entry in shift_logs (264785 has creation / publishing / callout only), and sch_notify only has "alert".
- The bug is the job's run time (removeJobs pattern scan > 30 s), which is visible only in scheduler logs / Redis.
- Running it means creating and publishing a shift that starts soon, which notifies the driver (push/SMS). Not done without a test driver whose phone we control, plus a dev watching the job log.

### P6-T3 driver blocked: rerun with Chad Elnahal (enhal776) as a driver (p6-t3.txt)
Chad is a promoted driver. The role key depends on how he logs in:

| Login | Role key | Message report | Sent report |
|---|---|---|---|
| `drivers/v1/driver/login` app-type 3 (driver app) | **driver** | **403 "You are not allowed access"** | 403 |
| `users/v1/user/perf_login` app-type 3 | **driver** | **403** | 403 |
| `users/v1/user/perf_login` app-type 2 (performance web) | admin | 400 "No data found" | 200, 0 rows |
| `users/v2/user/login` app-type 5 | admin | 400 "No data found" | 200, 0 rows |

**T3: Pass.** With a driver token the endpoint answers 403 and returns no data (same after switch_company 477). Promoted-admin tokens are let in, as for T2.

### P6 on PRODUCTION, 11 Dec (p6-prod.txt): read-only, one call per check, no load
Owner arth (DYY5 2523); driver chad@yopmail.com.

| Test | Result |
|---|---|
| T1 owner opens message report | **Fail: 500 "Internal Server Error"** (P6 reproduced; fix #1295 not on production) |
| T4 company with no messages | Not separable on prod: the endpoint gives 500 before any data check |
| T5 `?company_id=722&req=x` | **500** (same crash) |
| T6 sent-message report | **Pass:** 200 "ok", 0 rows, web (app-type 2) and app (app-type 3) |
| T3 driver blocked | **Pass:** chad@yopmail.com driver-app login (role/key driver, station 789) gets **403 "You are not allowed access"** (role_authenticator) on the message report and on the sent report. (Two earlier tries with a wrong password gave 401.) |
| T2 admin | **Fail: 500** for admin edward@yopmail.com (role admin, DYY5 2523), the same crash as the owner; the sent report gives 200, 0 rows. (The first try with a wrong password gave 401.) |

Staging, by comparison, gives 400 "No data found" (no 500) on the same endpoint, so the fix is on staging but not on production.

### P6 T4 / T5 rerun – 12 Dec 2026 (staging, read-only, p6-t4t5.js → p6-t4t5.txt)
Rule from QA: the client sends `company_id`; if it is missing, the user's selected station is used.
Users: arth (access 578/744/477), allchat575 (access 541/542/295). Probe ids 295, 541, 578, 477, 588, 700. Message report still has no data anywhere, so the **sent** report (station 295 has 51 rows) was used to see how `company_id` is handled.

| Test | Result |
|---|---|
| T4 message report, station with no messages | **Pass (API):** 400 "No data found" on all 6 selected stations, no 500. Note: the sent report answers 200 with `[]` in the same situation – the two reports handle "empty" differently. UI empty state not checkable: no web screen calls this route (QA checking with the mobile team whether it is still used). |
| T5 no `company_id` | Pass: returns the selected station (sent report at 295 → 51 rows, all company 295). |
| T5 `company_id` of a station the user can NOT access | **Pass (no leak):** arth on 578/744/477 with `company_id=295` → 0 rows; 295's rows never returned. |
| T5 `company_id` of another station the user CAN access | **Differs from the rule:** `company_id` is ignored. allchat575 selected 541 + `company_id=295` → 0 rows (295 has 51); selected 295 + `company_id=541/578/…` → always 295's 51 rows. The server uses only the selected station from the token. If a client relies on `company_id` without switching station, it gets the selected station's data instead. |
| T5 on the message report itself | Inconclusive: no data on any station. |
