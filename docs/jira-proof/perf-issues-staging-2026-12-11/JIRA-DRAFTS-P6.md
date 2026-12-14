# P6 Netradyne message report: staging vs production, and Jira drafts (PWA)

Tested 11 Dec 2026. Endpoint `GET /lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report` (no body); regression endpoint `GET /lmd/prfsrv/auto_coaching/v2/get_netradyne_sent_message_report`.
Production checks were read-only, with one call per check (no load).

## Comparison

| Test | Staging | Production | Verdict |
|---|---|---|---|
| **T1** Owner opens message report | 400 "No data found" on 13 stations (arth 578/744/477, pluto 730/731/732, allchat575 541/542/295, brothers 648/588, earth 700/724). No 500. No station has sent, undeleted messages, so the 200-with-rows case is **blocked on data** | **500 "Internal Server Error"** (arth, DYY5 2523) | **Fail on prod** (bug present). Staging: no crash, data case not testable |
| **T2** Admin allowed | 400 "No data found" for promoted admins koala11 and enhal776 (let in, not 403). Data case blocked | **500 "Internal Server Error"** (edward, admin, DYY5 2523) | **Fail on prod**. Staging: access OK, data case not testable |
| **T3** Driver blocked | **403 "You are not allowed access"** (enhal776 with the driver-app login, key driver, 477) | **403 "You are not allowed access"** (chad, driver, 789), `role_authenticator` | **Pass** on both |
| **T4** Company without sent messages | 400 "No data found", no 500 (all stations) | Not separable: the endpoint crashes with 500 before the data check | Staging **pass (API)**; prod blocked by the 500. UI empty state not checked (no web screen calls this endpoint) |
| **T5** `?company_id=<other>&req=x` cannot change company | 400 "No data found", no 500; **inconclusive** (no data anywhere to leak) | **500** | Prod blocked by the 500; staging inconclusive |
| **T6** Sent-message report unaffected | 200 for app-type 2 and 3 on all stations. Station 295 returns **51 rows, all `msg_sent=false, is_deleted=true`** | 200 "ok", 0 rows (owner and admin, app-type 2 and 3); driver gets 403 | **Pass** on both. Staging observation → ticket 3 |

**Summary:** the fix for the 500 (#1295, commit aef7d33d) is on staging but not production. Owners and admins on production still get 500. Driver blocking works on both environments.

Raw logs: `p6-tests.txt`, `p6-run2.txt`, `p6-t3.txt` (staging); `p6-prod.txt` (production).

---

## Ticket 1: Netradyne message report returns 500 on production (fix #1295 not released)

**Type:** Bug · **Priority:** High · **Environment:** Production · **Component:** fleet-performance-msrv `routes/autoCoaching.js:114-122`, `GET /auto_coaching/v2/get_netradyne_message_report`
**Related:** Prod issue table #10 (P6); checklist D2; PR #1295 (commit aef7d33d), merged to development/staging only

### Summary
On production, every call to the Netradyne message report fails with **500 Internal Server Error** for owners and admins. The same request on staging returns a handled response (400 "No data found"), so the fix exists but has not been released to production.

### Steps to reproduce (production)
1. Log in to Performance web as an owner or admin (`POST /lmd/usrsrv/users/v1/user/perf_login`) and select the station (`GET /lmd/usrsrv/users/v1/switch_company/2523`).
2. Call `GET /lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report` with the station token (headers `x-access-token`, `x-access-user`, `app-type: 2`), with no body.

### Expected
200 with the station's report rows (or a handled "no data" response), never 500.

### Actual (11 Dec 2026)
| Env | User / role | Station | Result |
|---|---|---|---|
| Production | arth, owner | DYY5 2523 | **500** `{"success":false,"message":"Internal Server Error","error":{}}` |
| Production | edward, admin | DYY5 2523 | **500** (same) |
| Production | arth, owner, `?company_id=722&req=x` | DYY5 2523 | **500** (same) |
| Staging | owners/admins | 13 stations | 400 "No data found" (no crash) |

The sent-message report (`get_netradyne_sent_message_report`) works on production (200).

### Impact
The message report can't be used on production. The checklist says no production caller has been seen in the web app, so confirm which client (mobile or other) uses it before you set the final priority.

### Dev notes / ask
- Open the production PR with aef7d33d (#1295).
- After the release, QA reruns P6-T1/T2/T4/T5 on production.

### Evidence
`p6-prod.txt` (production), `p6-tests.txt` and `p6-run2.txt` (staging). Attach DevTools/Postman screenshots of the 500.

---

## Ticket 2: Netradyne message report answers 400 "No data found" when the station has no messages (should be 200 empty)

**Type:** Bug (or product decision) · **Priority:** Low · **Environment:** Staging (development build; production crashes first, see Ticket 1) · **Component:** fleet-performance-msrv autoCoaching controller, `get_netradyne_message_report`

### Summary
When the station has no sent Netradyne messages, the endpoint returns **HTTP 400** `"No data found"` (action `get_netradyne_alert`). An empty result is not a bad request: clients and monitoring will treat it as an error. P6-T4 notes that product needs to confirm whether an empty 200 is wanted.

### Steps to reproduce (staging)
1. Log in as an owner of a station without sent messages (e.g. arth, AQWA 578) and select the station.
2. `GET /lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report`.

### Expected
200 with an empty list (e.g. `{"success":true,"data":[]}`), like `get_netradyne_sent_message_report` does (200, `data: []`).

### Actual
`400 {"success":false,"message":"No data found","data":null,"status":400,"action":"get_netradyne_alert"}`, the same on all 13 staging stations tested, for owners and admins.

### Impact
- A screen that calls this endpoint would show an error instead of an empty state.
- Error monitoring counts normal "no data" responses as 4xx failures.

### Ask
Product: confirm the wanted response. If it's 200 empty, change the controller before the production release of #1295, so production doesn't go from a 500 straight to a 400.

---

## Ticket 3: Netradyne sent-message report lists messages that were not sent and are deleted

**Type:** Bug · **Priority:** Medium · **Environment:** Staging (check production data) · **Component:** fleet-performance-msrv autoCoaching controller, `GET /auto_coaching/v2/get_netradyne_sent_message_report`

### Summary
The **sent**-message report returns rows with `msg_sent=false` and `is_deleted=true`. At staging station 295, all 51 rows it returns are not sent and deleted.

### Steps to reproduce (staging)
1. Log in as the owner of station 295 (allchat575) and select station 295.
2. `GET /lmd/prfsrv/auto_coaching/v2/get_netradyne_sent_message_report` (app-type 2 or 3).

### Expected
Only messages that were actually sent and are not deleted (`msg_sent=true`, `is_deleted=false`), which is the same filter the message report uses.

### Actual (11 Dec 2026)
200 with **51 rows; all 51 are `msg_sent=false, is_deleted=true`**. They are dated 12–28 Sep 2025, and their status is `"driver name is Unknown Driver"`. Example row (trimmed):
```
{"company_id":"295","date":"2025-09-12T15:40:00.000Z","msg_sent":false,"status":"driver name is Unknown Driver","is_deleted":true}
```
Other staging stations return 0 rows.

### Impact
The mobile app's sent-message report shows messages that were never sent, and that were deleted, as if they were sent.

### Ask
Add `msg_sent: true, is_deleted: false` to the sent-report query, or confirm this is intended (for example, a "failed sends" view) and rename the report.

### Evidence
`p6-tests.txt` (station 295 rows), `p6-295.js` (state count script).
