# Jira draft (PWA)

**Title:** Production: Netradyne message report returns 500 for owner and admin (P6-T1, P6-T2)

**Type:** Bug · **Priority:** High · **Environment:** Production · **Component:** fleet-performance-msrv `routes/autoCoaching.js:114-122`, `GET /lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report`
**Related:** Prod issue table #10 (P6); checklist D2; PR #1295 (commit aef7d33d), on development/staging only; JIRA-DRAFT-P6-prod-blocked.md (T4/T5 blocked by this 500)

## Summary
On production, opening the Netradyne message report fails with **500 Internal Server Error** for both roles that should have access:
- **P6-T1:** owner, DYY5 2523
- **P6-T2:** admin, same station

The same request on staging returns a handled response (400 "No data found"), so the fix (#1295) exists but is not on production. The driver role is correctly blocked (403), so the crash only affects allowed users.

## Steps to reproduce (production)
1. `POST /lmd/usrsrv/users/v1/user/perf_login` with header `app-type: 2`:
   - T1: owner account of DYY5
   - T2: admin account of DYY5
2. `GET /lmd/usrsrv/users/v1/switch_company/2523` with the login token.
3. `GET /lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report` with no body, with the station token (`x-access-token`, `x-access-user`, `app-type: 2`).

## Expected
- **T1 (owner):** 200, `success: true`, rows only for the owner's company (DYY5 2523).
- **T2 (admin):** 200 with the same data as the owner (not 500, not 403).

## Actual (11 Dec 2026, production, DYY5 2523)

| Test | User | Login role / key | Time (UTC) | Status | Response | x-request-id |
|---|---|---|---|---|---|---|
| **T1** | arth | owner / owner | 10:44:05 | **500** (277 ms) | `{"success":false,"message":"Internal Server Error","error":{}}` | `Root=1-6b1bd3f5-15a253da7f70666d302bb4e9` |
| **T2** | edward | admin / admin | 10:44:07 | **500** (264 ms) | `{"success":false,"message":"Internal Server Error","error":{}}` | `Root=1-6b1bd3f7-7e2cd2c74dc3b24125045dde` |

Earlier calls the same day (owner at 10:41:08 `Root=1-6b1bd344-6d8955962530b8194f3fb089`, and the earlier owner and admin runs) also returned 500, so this is reproducible every time.

**For comparison**
| Env | Call | Result |
|---|---|---|
| Production | Sent-message report, same owner token (`get_netradyne_sent_message_report`) | 200 `{"success":true,"message":"ok","data":[]}` (`Root=1-6b1bd345-73ef821e682575f150482a10`) |
| Production | Message report with a driver token (chad, station 789) | 403 "You are not allowed access" (`role_authenticator`), correct |
| Staging | Message report, owners and promoted admins, 13 stations | 400 "No data found" (no 500) |

So the request passes authentication and the role check, and then fails inside the controller. That matches the reported "Cannot set properties of undefined", which #1295 fixes.

## Evidence
Folder `evidence-prod-P6/` (tokens redacted; each file has the login role, the switch_company result, the full request, and the response status/time/headers/body):
- `prod-DYY5-2523_T1-owner-message-report.json`
- `prod-DYY5-2523_T2-admin-message-report.json`
- `prod-DYY5-2523_T6-control-sent-report.json` (same owner, other endpoint works)
- `SUMMARY.txt`: one line per call with the `x-request-id`
- `p6-prod.txt`: all production runs (owner, admin, driver); `p6-tests.txt` and `p6-run2.txt`: staging runs
- Screenshots: (attach Postman/DevTools of the 500)

## Impact
Owners and admins can't load the Netradyne message report on production: every call fails. Note: no Performance web screen calls this endpoint today, so confirm which client (mobile or other) uses it, to judge how many users are affected.

## Dev ask
1. Find the two `x-request-id` values above in the production logs and attach the stack trace.
2. Open the production PR with aef7d33d (#1295) and release it.
3. After the release, QA reruns T1 and T2 on production (read-only, one call each).

## Note for retest
After the fix, T1/T2 will answer 400 "No data found" (or an empty 200, see the "No data found" ticket) unless DYY5 2523 has autocoaching messages that are sent and not deleted. To check "rows only for the owner's company", we need a production station with such messages. QA does not create data on production (it would message real drivers).
