# #1184 SMS allowlist and send results – staging – tested by Akshita (started 4 Dec 2026)

Staging, arth on AQWA 578. Real SMS only to Chad Elnahal 33256 (QA phone 929-533-1165). Non-allowlisted driver: new
**QA Allowlist 95170 (41555, fake 555-909-5170)**, deactivated after the run (drivers cannot be deleted). Invalid number:
Allister Allman 40136 (546-456-4566). Every text starts "QA check - please ignore". Logs: `log.txt`, `run1.json`, `run2.json`.

| # | Check | API | UI | Status | Notes |
|---|---|---|---|---|---|
| S1 | Non-allowlisted recipient blocked | Direct → **207 "message not sent: the recipient is not on the non-production allowlist"**, stored with status failed ✅. Group Chad + QA driver → create **207**, member err `nonprod_recipient_blocked` "Not sent: recipient is not on the non-production allowlist"; no group made, so nothing sent ✅ | pending | API Pass | The group is refused at **create**, so "group send blocked" can't be shown with a new group. Suppression: the QA driver's second send gave the same allowlist answer (not "opted out"/"landline") ✅ |
| S2 | Driver replies STOP | Chad is **already opted out**: direct → **400 "Not sent: the driver opted out of text messages (replied STOP)"**, not stored, no Twilio SID ✅ | pending | API Pass | 07:28 UTC you replied **START** → direct to Chad **200 "Message Sent Successfully", delivered** ✅. 07:29 you replied **STOP** (thread shows inbound "Stop", received): direct → **400 "Not sent: the driver opted out of text messages (replied STOP)"** ✅, no SID; broadcast → **422 "No broadcast recipients could be reached"** ✅; e-sign test was **not valid** (sent with no channel → always saved as draft, even after START). 07:33 you replied **START**: direct → 200 delivered ✅; e-sign with channel **sms** → 200, status **sent**, link delivered, `failed_records: []` ✅. 07:35:58 you replied **UNSUBSCRIBE** (a first "USUBSCRIBE" typo was ignored – correct, not a keyword): direct → **400 "Not sent: the driver opted out of text messages (replied STOP)"** ✅ (one direct sent 0.2 s before the UNSUBSCRIBE arrived went through – timing, not a bug); broadcast → **422** ✅; e-sign (sms) → **422 "All e-signature messages failed to send"**, `failed_records: [{channel: sms, driver_id: 33256}]` ✅ (write-up still saved as "sent", deleted). Test write-ups deleted |
| S3 | Invalid number and landline | Allister: 1st **and** 2nd send → **400 "Not sent: the driver's number is a landline or cannot receive texts"** | pending | Partly | Allister was already flagged by earlier tests, so the "first answer = Twilio refusal" step can't be seen. A new invalid/landline number would be stopped by the allowlist before Twilio |
| S4 | Status codes 200 / 207 / 422 | After START (create and send both): all (Chad) → **200**, delivered ✅; some (Chad + QA) → **207 "Broadcast partly sent: 1 of 2 recipients reached"**, delivered to Chad only ✅; none (QA) → **422 "No broadcast recipients could be reached"** ✅. (Before START, all/some were 422 because Chad was opted out.) Long direct message to the QA driver → 207 "message not sent…" (not "message sent successfully") ✅ | pending | API Pass | `run2-after-start.json`. UI: check the web shows the right result, not a blanket "sent" |
| S5 | Failed broadcast retry; insight with no channel | **Retry:** QA broadcast Chad + QA 41555 → create 207 (1/2); Retry (resend_broadcast, once) → **422 "No broadcast recipients could be reached"**, `totalSent 0`, retried **only 41555** (Chad not resent) ✅; list preview still the message text ✅. **Insight** (`/messages/v5/quick_bulk_messages`, used by Send Smart Suggestions): no channel → **400 "send_option should not be empty"** / no field → 400 "send_option field is required" ✅; **sms to the non-allowlisted QA driver only → 200 "All messages sent successfully", success true** ❌ – nothing stored in the driver's thread, nobody reached | pending ("0 sent" notification) | **Retry Pass / Insight Fail** | `s5-retry.json`, `s5-insight.json`. Retry error text is "The message was not accepted by the provider" (not the allowlist text). Side find: after reactivating the QA driver its thread shows "Arth activated **${driver_name}** on December 4, 2026" (placeholder not filled) |
| S6 | Report sends (custom, EOC, scorecard) | Allowlist: custom report and EOC bulk answer **201 "ok"** even when the only driver is not allowlisted ❌ (M10/M11); bulk_report and scorecard links list the refused driver with the reason ✅ (M9/M12). Arrival on Chad's phone: check the "(custom bulk)" / "(eoc bulk)" / report texts | – | **Fail** (custom + EOC answers) | STOP part runs with the opted-out round |
| S7 | Removed legacy routes | GET/POST /messages/v3/broadcast_list, GET messages_secondary v1/v2 broadcast_list, POST send_bulk_message_v3 (/messages, v1, v2, v3) → all **404 "API Not Found"** ✅ | ✅ 207 requests while clicking chat / secondary / in-app chat – none to a removed route; current web build has no call to them | **Pass** | |

Cleanup: S4 broadcasts deleted (204); QA driver 41555 inactive.

---
# Batch 2 – full checklist (M, B, G, E, C, X, Q, U) – API + UI – staging, 4 Dec 2026 ~08:00 UTC
Station 477 (Chad is assigned there) unless said; UI on AQWA 578. Refused driver = new **QA Refused 94470 (41556, fake 555-089-4477)**,
not allowlisted, inactive after the run. Opted-out cases still to run (needs STOP from Chad's phone). Files: `mapi.json`,
`mapi2.json`, `papi.json`, `ui/` (screenshots + `ui-notes.txt`), `log.txt`.

| # | Status | Result |
|---|---|---|
| M1 Driver chat v3/v4 | **Pass** (opted-out pending) | Chad short / long / image → 200; non-allowlisted → 207 "message not sent: … allowlist"; invalid (Allister) → 400 "landline or cannot receive texts"; unknown id → 400 "Driver id not found"; v4 same. ⚠️ 6.9 MB photo → **200** (compressed and accepted; expected 400 only if still over 5 MB) |
| M2 Report image | **Fail** | Chad → 200 by SMS; no-app driver → SMS fallback 207 ✅; **force_routing in_app to a driver without the app → 200 "Routed to in-app"** ❌ (expected 400 "Failed to deliver message via in-app") |
| M3 Resend link | **Partly** | made-up data id → **200 with empty body** (should be an error). Real link + opted-out pending |
| M4 Bulk v5 | **Fail** (known gap) | all / mixed / refused → all **200 "All messages sent successfully"**, refused driver listed success:true |
| M5 Assignment | **Fail** | same as M4 |
| M6 Quick bulk | **Fail** | same as M4 |
| M7 Call-out message | **Fail** | same as M4 |
| M8 / C1 Call-out bulk | **Pass** | all **201**; mixed **207** "Some call-out messages were not sent" failed_driver_ids [41556]; refused **422** "No call-out message was sent". 504 not reproducible |
| M9 Bulk report | **Pass** (minor) | pod_report / coustmer_feedback / weeklyScorecard: mixed 207 "1/2 sms failed to send" with succeeded / failed + reason; refused 207 "1/1 failed"; all → **204** (checklist says 200) |
| M10 EOC bulk | **Fail** (known gap) | all / mixed / refused → **201 "ok"**; empty list → **500** "params missing" |
| M11 Custom report bulk | **Fail** (known gap) | all / mixed / refused → **201 "ok"**; empty body → 400 **"Cannot read properties of undefined (reading 'length')"** |
| M12 Scorecard links | **Partly** | 207 "N/N sms / inapp scorecard links failed to send" names the channel ✅, per-driver error; no week with Chad scorecard data on 477, so a 200 could not be shown |
| M13 Insights | **Fail** | no channel → 400 ✅; per-driver per-channel results ✅; **mixed → 200 and nobody reached → 200** "Message delivery was not fully confirmed…" ❌ (daily and weekly) |
| M14 Auto-coaching | **Partly** | unsigned → **401 "Service signature missing"** ✅; service sends not triggerable |
| M15 Group | **Pass** | create Chad + non-allowlisted → 207, member `nonprod_recipient_blocked` |
| M16 / E1 E-signature | **Pass** (opted-out + queue-down pending) | create all 200 `failed_records []`; mixed **207** + failed_records with reason; refused **422**; update 200; resend 200; send_company_pdf → 400 "The report needs to be signed first" |
| E3 Edit date | **Pass** | updated_at 07:58:23 → 07:58:26, write-up first in the list |
| M17 Primary broadcasts | **Pass** | 200 / 207 / 422 ✅; double create → **409** "Broadcast is already being created"; double send → **409** "Message is already being sent"; early resend → **429** + Retry-After 60 |
| B1 Resend cooldown | **Pass** | primary + secondary: 2nd resend 429, Retry-After 60; after 62 s allowed |
| B2 Delivery status per row | **Pass** | with broadcast_msg_id → 200; + broadcast_row_id → same single row; _id → 403 |
| B3 Image-only preview | **Pass** | "image" |
| B4 Events / chunks | **Fail** (events) | 2nd tab got **no broadcastUpdated / broadcastDeleted** after rename / delete, old name stayed (`ui/ui-b4-*`); messageStatus carries `twilio_error` ✅; chunks: check Chad's phone for the M1 long text |
| M18 Secondary | **Pass** (answers) | same answers as primary (207, 422, 429). Staging secondary allowlist blocks Chad, no delivery |
| M19 Status callbacks | **Partly** | unsigned → **401** ✅ (both); 30003 / 30005 not reproducible |
| M20 Inbound | **Pass** (group reply pending) | STOP / START / UNSUBSCRIBE ✅ (S2); unsigned callbacks → 401 ✅ |
| M21 UI partial results | **Pass** | 207 direct: "message not sent: the recipient is not on the non-production allowlist – failed messages are saved in the chat"; 207 broadcast: "Message sent to 1 of 2 drivers" + "Message sent to 1/2"; 422: "Message saved, but no driver could be reached" |
| G1 Secondary send/status | **Blocked** | staging secondary allowlist refuses Chad; prod secondary number broken (Twilio 21660) |
| G2 Group + LMD Cloud file | **Not run** | needs the LMD Cloud picker (manual UI) |
| G3 Inbound SMS/MMS | **Pending** | needs a text + photo from Chad's phone |
| E2 Reminders after restart | **Blocked** | needs a pod restart |
| C2 Call-out counts | **Blocked** | API ignores `status` (saved as "callout"); needs the UI picker. Test call-outs deleted |
| C3 POD 3 weeks | **Check** | `start_week=202644&end_week=202646` → rows of week **202609** (range ignored?) |
| C4 Dashboard vs prod | **Pass (2 Dec R3)** | |
| C5 Weeks in 2027 | **Partly** | 31 Dec – 10 Jan: all 200, no week numbers in answers, no data |
| X1 Queue down | **Blocked** | |
| X2 Curation counts | **Not run** | super-admin count route not known |
| X3 Link / empty upload | **Pass (earlier)** | no-data link 404 (E5, 3 Dec); empty upload refused (E2); curated name with space not run |
| Q1 Error text | **Fail** | invalid JSON → 400 "Invalid JSON request body" ✅; custom_report leaks internal JS error; EOC empty → 500 |
| Q2 Request ids | **Pass** (headers) | valid id echoed; spaces / 200 chars → fresh "Root=1-…" id. Logs not visible |
| Q3 Cross-company | **Fail** | other company (allchat575, 541/542/295): profile data null ✅, e-sign [] ✅, but **Chad's thread → 200 with his phone-number change history** ❌ |
| U1 / U2 Paged users / admins | **Blocked** | /users/v4/users and /users/v4/admin/448 → **404** for owner, member and Super Admin – not on staging |
| U3 Permission event | **Not run** | needs a Super Admin toggle – waiting for OK |
| U4 MQTT | **Blocked** | no MQTT details |

Side finds: "Arth activated **${driver_name}**" and "Unknown changed **${driver_name}**'s phone number" – placeholder not filled.

## Opted-out round (09:20 UTC, Chad replied STOP)
Nothing reached Chad. M1 direct 400 "Not sent: the driver opted out of text messages (replied STOP)"; M16 e-sign 422 + failed_records (opted-out reason); S6/M12 scorecard link 207 "1/1 sms scorecard links failed to send" (opted-out reason); S6/M11 custom report **400** opted-out reason; S6/M9 report image 207 "1/1 sms failed to send"; M4 bulk v5 **400 "All messages failed to send"**; M8 call-out bulk 422.
**So M4-M7 / M11 handle opted-out correctly; they only answer success (200 / 201) when the driver is blocked by the non-production allowlist.**
S6 opted-in (08:55): scorecard link week 202647 204 delivered; custom report 201 delivered; report image 204 sent. EOC: no EOC data on 477/578 (blocked).

## G1 rerun 5 Dec 11:39 UTC (Chad added to the secondary allowlist)
Station 477 secondary chat: direct to Chad -> 200 sent -> delivered (status callback); broadcast to Chad -> 200, delivered [33256]; delivery status 200 (twilio_no +19089751722); failed rows show the reason. **G1 Pass.** Broadcast deleted.

## M3 resend link – 5 Dec 11:57-12:01 UTC, station 477, write-up "QA M3 resend link" for Chad
- Chad briefly off the primary allowlist (11:57): create + e-sign resend 422 allowlist reason; resend_link 200 (nothing sent).
- Reachable (11:58): e-sign resend 200 Success, link delivered. resend_link with write-up id -> 200 (returns old message, sends nothing); with message id -> 200 empty data, nothing sent.
- After STOP (12:00:40): e-sign resend 422 "All e-signature messages failed to send" + opted-out reason, nothing sent; resend_link -> 200 empty message, nothing sent (does not say refused).
- Write-up deleted.
- 05 Dec 12:05 UTC: user replied START from Chad's phone after M3, so Chad can receive texts again (not checked by sending).

## C3 POD recheck – 5 Dec 12:45 UTC (after user uploaded weeks 47, 48)
- 578: week 202647 -> 134 rows, 202648 -> 108 rows, 202646 -> 0. No week given -> latest (202648). start_week/end_week range ignored (returns latest week only). 477: no data for 46-48 (no week -> 202609). 744: no POD data.
- Web app asks POD one week at a time (week_number only), no range parameter in the bundle.

## C2 look – 5 Dec 13:40-14:05 UTC (read-only)
- Status (callout / sent_home / assigned_other_job) is saved via /call_out/v2/attendance (Attendance & Extras page), not /call_out/v2/call_out.
- arth (AQWA 578 / 477): left menu shows "Callouts" (type, excused, reason – no status column). Attendance & Extras appears only when the company setting show_attendance / schedular_roster_drivers_permission is on – off for arth. No sent_home / assigned_other_job rows exist on 477 or 578 (Sep-Dec).
- 578 today: 3 call-outs made by arth 12:38 UTC (types Call Out - Day Before, Standby, Sent Home), all status "callout"; Callouts page Total 3, dashboard Callouts 3 (week 29 Nov-5 Dec). Screens: ui/c2-*.png

## X / Q / U rerun – 5 Dec 13:48 UTC (read-only, xqu.json)
- X1 Blocked (needs dev to stop the queue). X2 (578): count API total 258 = unified 242 + netradyne 16 (matches UI); unified list 242 ✅; netradyne list returns **15** vs count 16 ❌. X3: get-link-data without the send key now 401 for every week (valid 202647 too); on 4 Dec it answered without a key. Link with key not tested (needs a fresh SMS link).
- Q1 still Fail: custom_report empty body 400 "Cannot read properties of undefined (reading 'length')"; EOC empty 500 "params missing"; group message no id 500 "params missing". Invalid JSON 400 and bad broadcast id 400 are fine. Q2 Pass (id echoed; bad ids replaced). Q3 still Fail: other company reads Chad's thread (phone change history); profile null, e-sign [], attendance [] OK.
- U1/U2 still 404 (v3 and v4) for arth and Super Admin (GET only). U3 not run (needs SA toggle). U4 Blocked (no MQTT details).

## C5 week labels – 6 Dec (UI, AQWA, Callouts page, read-only)
- Week runs Sun-Sat. Dec 27/28/31 2026 -> "Week 1 - December 2026"; Jan 1/2 2027 -> "Week 1 - January 2027"; Jan 3/4 -> "Week 2 - January 2027"; Jan 10/11 -> "Week 3". No week 53; Dec 27 2026 - Jan 2 2027 is one week (Week 1). Label for Dec 27-31 says "December 2026" with week 1 (ambiguous year). Each date requests call_out?date=<that date>, all 200. Screens ui/c5-dec31.png, c5-jan1.png, c5-jan3.png.

## U section with Super Admin – 6 Dec 04:37-04:50 UTC
- U1: no /v4/users route on staging (usrsrv/prfsrv, users/v4, v4/users, get_all_users v1-v4 all 404). Blocked – need exact path.
- U2 (real prefix /lmd/prfsrv/super_admin/v3|v4/admin/:id, ownership 448, 61 admins): v4 limit=3 -> 3 rows + next_cursor; followed 21 pages -> 61 unique, no gaps/repeats, equals full list; limit 0/1000 -> 400 "limit must be an integer between 1 and 500". v3 ignores limit (limit=3 -> all 61, no cursor). arth (owner, not SA) -> 403 "You are not allowed access" on both.
- U3: arth logged in on web (MQTT wss://rabbitmq.fleet.lmdmax.com/ws). SA PATCH /super_admin/v3/update_company_permissions {company_ownership_id:448, scheduler_login|allow_pmrs_only_access, app_type:8}: each flip -> 200 and the open session received COMPANY_PERMISSIONS_UPDATED on topic staging-company-ownership-448 within ms (scheduler false/true, pmrs true/false). Web app did not refetch or change (web build has no handler – "Needs frontend"). Field allow_scheduler_login -> 400 "No permission fields supplied" (SA UI sends scheduler_login). Event also sent when value unchanged. Flags restored: scheduler true, pmrs false (verified).
- U4: not run (needs MQTT client creds / other users topics).

## X3 recheck – 6 Dec 04:54 UTC (read-only GETs)
- Real link texted to Chad 4 Dec 08:55: /scorecard-link/477/A3D7TKWA5X4ZCT/202647/<key>.
- Step 1: logged-in link for a company with no scorecard data (744, no week / 202647) -> 404 "Scorecard data not found for this driver" ✅. Week with no data on 477/578 (202601) -> 404 ✅. Public link: wrong key -> 400 "Invalid scorecard key"; no key -> 401.
- FINDING: Chad's link (477, his transporter A3D7TKWA5X4ZCT, wk 202647, his key) returns **alyssa caceres (A36HI1M57TVKN0)** scorecard. Logged-in 477/A3D7TKWA5X4ZCT also returns alyssa; 578/A3D7TKWA5X4ZCT returns Chad correctly; 477/x -> 404. With the key, any transporter in the URL (x, NOSUCHDRIVER, ARMVQWI17ZJKC) returns the same alyssa data – the key alone picks the record; key is 6 digits.
- Step 2: empty scorecard upload refused (2 Dec, E2) ✅. Step 3 (curated name with a space): not run – needs an upload.

## X3 step 2 retest – 7 Dec 05:43 UTC (AQWA 578, week 202642)
- Correction: on 2 Dec (before the port) a blank PDF named like a scorecard was ACCEPTED and emptied week 42 (Fail then, restored).
- Now: same blank file -> **400 "No driver rows were found in this file. Nothing was saved; check that it is the right report for the selected week and try again."**; week 42 rows unchanged (118 before and after). Step 2 Pass.

## Blank report uploads – 7 Dec 05:43-05:47 UTC (AQWA 578)
- Rule from user: all blank daily/weekly reports must be accepted.
- 13 reports tested (8 daily, 5 weekly): every blank file refused with 400 ("No rows were found…" / "No driver rows…" / "No replacement rows were extracted; existing report data was retained"). Originals re-uploaded after each: all 200, data restored. WHC needs a PDF (no sample) – not tested. Draft: jira-drafts/16-BLANK-UPLOAD.
- X3 step 2 therefore: refused (matches #1208, but against the product rule) -> Fail per user rule.

- 7 Dec ~08:29 UTC, e-Mentor blank (UI, AQWA 578, Workflow > Daily > Ementor Report, empty Report-Daily-2026-12-07.csv, date Dec 07): refused, 502 "No columns to parse from file" (server error toast). Nothing saved (no e-Mentor data existed for that day). Added to jira-drafts/16-BLANK-UPLOAD.

- U2 (7 Dec): dev says the v4 limit is done on the backend and the Super Admin frontend is not changed yet (still v3). Confirmed: the SA web bundle (6 Dec) calls /super_admin/v3/admin/:id only. U2 = backend Pass, frontend pending; draft 15-U2 reworded to a frontend issue.

- U4 (7 Dec 09:10 UTC, arth on 578, own MQTT client like the web app: rltm-stage:<account_id> + token, wss rabbitmq.fleet.lmdmax.com/ws). Own topics granted: company-ownership-448, company-578, inapp-user-13832, its calling-subscription. Refused (broker closes the connection): another user profile + calling topic, call rooms not a member of, other ownership 449, wildcards # and inapp-user-+. Wrong token and logged-out token (after users/v1/user/logout 204): connection refused. Not checked: joining an own call room (no live call). Proof U4-mqtt-proof.json. = Pass
- U3 = Pass (dev: the scheduler tab change is mobile only; web just receives the event).

- RETEST 7 Dec ~10:31 UTC (dev says all fixed). Fixed: Q1 (all empty bodies -> 400 "params missing", no JS error, no 500), M10/M11 empty-input parts, M2 (force in_app to 41556 -> 400 in_app_not_delivered), Q3 (other company -> 403 "Driver not accessible"). Still failing: X3 (Chad link key + any transporter id still opens alyssa caceres, owner GET 477/Chad also alyssa), BLANK-UPLOAD (all 13 blanks still 400, originals restored 200; e-Mentor empty still 502). Not retested yet (need real SMS to Chad / 41556 activation / UI): M3, M4, M5, M6, M7, M10 sends, M11 sends, S5-M13, B4, UI-Retry, U2 frontend. Proof: retest-2026-12-07/.
- RETEST part 2 (7 Dec 10:34-10:40 UTC, 41556 activated then set inactive again; ~8 texts to Chad). Fixed: M4/M5/M6/M7 (mixed 207 "Some messages failed to send", refused 400), M11 (207 / 422), S5-M13 daily+weekly (207 / 422), B4 (broadcastUpdated + broadcastDeleted now arrive on staging-company-ownership-448). Still failing: M10 eoc bulk (mixed and refused still 201 "ok"), UI-Retry (CoPilot button still on top of Retry at 1280 and 1700 px). M3: GET /messages/v2/resend_link now 404 "API Not Found" (route removed? not used by web) - ask dev; opt-out part not retested (needs STOP from phone). Test write-up and broadcasts deleted. U2 frontend not rechecked.

- 8 Dec 05:28 UTC recheck: B4 events Pass (broadcastUpdated + broadcastDeleted on ownership-448). B2 Pass (with/without broadcast_row_id both 200, single row). X3 step1 Pass (744 -> 404), step2 refused (400, 7 Dec), step3 not run; link bug PWA-5572 still Fail. U1 all /v4/users paths 404 (waiting for exact path from dev). E2: resend_link removed by dev (404 API Not Found) = issue resolved; reminder-after-restart part needs pod restart (Blocked).

---
# Dev replies, 8 Dec 2026
| # | Status | Remark |
|---|---|---|
| P5 | **Blocked (dev)** | Dev will check this from their side. Not tested by QA. |
| M14 Auto-coaching | **Blocked** | Calling it without the service signature is refused with 401 "Service signature missing" ✅. The signed auto-coaching send needs a service token, and neither QA nor the dev has one on staging. |
| X1 Queue down | **Blocked** | Needs the message queue to be unavailable on staging; QA can't take it down. Ready to run once a dev stops the queue: send a scorecard link and a bulk v5 in-app message, check both are reported as failed, and check SMS fallback still goes out where it's set. |

# M14 auto-coaching retest with the service key, 8 Dec 2026 10:06 UTC
| # | Status | Remark |
|---|---|---|
| M14 Auto-coaching | **Fail** (1 case) / opted-out not run | Signature checks all ✅ (missing, wrong, expired and bad nonce → 401; missing fields → 400; unknown driver → 400). Chad (477) → 200, delivered ✅. Allister (invalid) → 400 "landline or cannot receive texts" ✅. **41556 (not allowlisted) → 200 "Message routed successfully" ❌, but the stored message is failed "Not sent: recipient is not on the non-production allowlist"**, so the caller is told it worked when nothing was sent. Opted-out case not run (Chad sent START first). Proof: M14-autocoaching-2026-12-08/ |
