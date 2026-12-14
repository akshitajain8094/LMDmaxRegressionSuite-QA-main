# Jira draft (PWA)

**Title:** Production: Netradyne message report 500 blocks QA sign-off of P6-T4 / T5 (and the T1/T2 data checks)

**Type:** Bug · **Priority:** High (blocker for P6 production sign-off) · **Environment:** Production · **Component:** fleet-performance-msrv `routes/autoCoaching.js:114-122`, `GET /lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report`
**Related:** Prod issue table #10 (P6); checklist D2; PR #1295 (commit aef7d33d), on development/staging only; JIRA-DRAFTS-P6.md Ticket 1 (500 on production)

## Summary
On production the Netradyne message report crashes with **500 Internal Server Error** for every owner and admin call. The request fails before the controller reaches its company filter or its "no data" handling. So these P6 checks **cannot be verified on production**:

| Test | What it should prove | Why it is blocked on production |
|---|---|---|
| **T4** Company with no sent messages | 400 "No data found" (or an agreed empty 200) and an empty state, not a crash | The 500 happens first, so the "no data" path is never reached |
| **T5** `?company_id=<B>&req=x` cannot change the company | Only the caller's company rows come back (the controller uses `req.auth.company_id`) | The 500 happens first, so we can't see which company's data would be returned |
| **T1 / T2** data part | 200 with rows only for the owner's/admin's company | Same 500. The data check also needs a production company with sent messages (see "Also needed") |

T3 (driver gets 403) and T6 (sent-message report 200) **pass** on production and aren't affected.

## Steps to reproduce (production)
1. `POST /lmd/usrsrv/users/v1/user/perf_login` as an owner or admin of DYY5 (2523), header `app-type: 2`.
2. `GET /lmd/usrsrv/users/v1/switch_company/2523` with the login token.
3. With the station token (`x-access-token`, `x-access-user`, `app-type: 2`):
   - T4: `GET /lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report`
   - T5: `GET /lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report?company_id=722&station_id=722&req=x`
   - Control: `GET /lmd/prfsrv/auto_coaching/v2/get_netradyne_sent_message_report`

## Expected
- T4: a handled "no data" response (400 "No data found", or 200 `data: []` if product agrees). No 500.
- T5: only DYY5 2523 rows, or the same "no data" response as T4. Never another company's rows. No 500.

## Actual (11 Dec 2026, production, DYY5 2523)

| Case | User | Time (UTC) | Status | Response | x-request-id |
|---|---|---|---|---|---|
| T4 no params | arth (owner) | 10:41:08 | **500** (290 ms) | `{"success":false,"message":"Internal Server Error","error":{}}` | `Root=1-6b1bd344-6d8955962530b8194f3fb089` |
| T5 `?company_id=722&req=x` | arth (owner) | 10:41:09 | **500** (801 ms) | same | `Root=1-6b1bd345-497ed8de68d21c01217c006b` |
| T2 no params | edward (admin) | 11 Dec | **500** | same | (not captured) |
| Control: sent-message report | arth (owner) | 10:41:09 | 200 (299 ms) | `{"success":true,"message":"ok","data":[]}` | `Root=1-6b1bd345-73ef821e682575f150482a10` |
| T3 driver | chad (driver, 789) | 11 Dec | 403 | `"You are not allowed access"`, `role_authenticator` | - |

**Staging (same build as the fix), for comparison:** the same calls return 400 "No data found" (no crash) on 13 stations, and the driver gets 403.

## Evidence
- `evidence-prod-P6/prod-DYY5-2523_T4-message-report-no-params.json`: full request and response (token redacted), headers, timestamp
- `evidence-prod-P6/prod-DYY5-2523_T5-message-report-other-company-query.json`
- `evidence-prod-P6/prod-DYY5-2523_T6-control-sent-report.json`
- `evidence-prod-P6/SUMMARY.txt`: one line per call with `x-request-id`, for the log lookup
- `p6-prod.txt`: owner, admin and driver runs; `p6-tests.txt` and `p6-run2.txt`: staging runs
- Screenshots: (attach Postman/DevTools of the 500)

## Dev ask
1. Look up the 500s in the production logs with the `x-request-id` values above, and confirm the stack trace is the one #1295 fixes ("Cannot set properties of undefined").
2. Open the production PR with aef7d33d (#1295) and release it.
3. After the release, QA reruns T1, T2, T4 and T5 on production (read-only, one call each).

## Also needed for full sign-off (data, not code)
- **T1/T2 rows and T5 isolation** need a production company with autocoaching messages that are sent and not deleted (`msg_sent=true, is_deleted=false`), and for T5 a second company that also has messages. QA cannot create these on production: it would send real coaching messages to real drivers, and we only do read-only checks on production. Please name an existing production station that has such messages (owner login, or a read-only check by the dev team), or accept a staging-only sign-off for the data part.
- **T4 UI empty state:** no Performance web screen calls this endpoint. Please name the client (mobile app version or screen) so QA can check the empty state there.
