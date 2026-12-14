# Jira draft – PWA

**Project:** PWA (Performance Web and Mobile App)
**Type:** Bug
**Priority:** Highest (customer admin blocked on production)
**Environment:** Production – performance.lmdmax.com, login.lmdmax.com (Control Tower)
**Component / area:** Auth – token validation (usrsrv / payroll / messaging)

## Summary
Bugs>>Web> Performance> Login: SPDV admin logged out immediately after sign-in – every token rejected with 401 "Failed to authenticate token at Lv1" (Prod)

## Description
A customer admin on DSP SPDV (Spears Delivery) cannot use the Performance web app. Sign-in succeeds, the dashboard starts to load, and about 1.5 s later the user is sent back to the sign-in page. It happens both from Control Tower and from a direct sign-in. Resetting the password did not help.

The password and the sign-in itself work. The backend issues the token, then its own Lv1 token check rejects that token on some endpoints. The web app logs the user out on any 401 (`wre` interceptor in `hooks-*.js` clears storage and redirects to `/signIn`, or to login.lmdmax.com for Control Tower users).

**Affected user**
- Liborio Medina – medina.eduardo@spdvda.com
- user_id 112644, account_id 68997524, company_ownership_id 41
- Stations: DLN2 (45) = admin, DML3 (2358) = driver; primary_company_id = 2358
- Driver record id 11616 (transporter A2VBNOY75712DE), status active, `permission_upgraded: promoted`, assigned to 2358 with `allow_signin: false`

## Steps to reproduce
1. Open https://performance.lmdmax.com and sign in as medina.eduardo@spdvda.com (or open Performance from Control Tower).
2. Wait for the dashboard (Daily Highlights) to load.

Or by API:
1. `POST /lmd/usrsrv/users/v1/user/perf_login` with the user's credentials → 200, token issued.
2. With that token: `GET /lmd/usrsrv/policy/v1/policy_latest`.

## Actual result
- UI: dashboard opens, then the user is logged out to `/signIn` within ~1.5 s. Same on station 45 (admin) and 2358 (driver).
- API, using a fresh token on either station:

| Endpoint | Result |
|---|---|
| `GET /lmd/usrsrv/policy/v1/policy_latest` | 401 `Failed to authenticate token at Lv1` |
| `GET production-api.payroll.lmdmax.com/messages/v1/unread_msg_count` | 401 `Failed to authenticate token at Lv1` |
| `GET production-messaging…/lmd/twms/chat-slt/request/v1/company` | 401 `Failed to authenticate token at Lv1`, `reason: invalid_or_expired` |
| `GET /lmd/usrsrv/users/v1/user`, `/dashboard/v1/dashboard_data`, `/lmd/prfsrv/perf_driver/v3/driver_list` | 200 |

Sample traceId (messaging, 2026-12-04): `Root=1-6b12df92-623a61481e67fefe4f2dff07`

## Expected result
A valid token issued by perf_login is accepted by all endpoints, and the admin stays signed in.

## What was ruled out
- Password: login returns 200 every time.
- Station/role: fails on DLN2 as admin as well as on DML3 as driver.
- Token expiry: the token is still accepted by the basic endpoints after 20 s and still rejected at Lv1.
- Second session: a second login does not invalidate the first.
- Not a payroll user: login permission is `["performance"]`; payroll is only the Payroll Chat feature inside the app.
- Control accounts on prod (owner kulbhushn, admins on Tuv6 722 and WSWS 2196) pass Lv1 with the same calls.

## Possible cause (for dev to confirm)
On prod, the two accounts found failing Lv1 both have an **active driver record with `allow_signin: false`**:
- this user (112644) – promoted driver, driver sign-in off on DML3
- QA test account on Tuv6 722 (user 165114, now a driver) – driver sign-in off

Passing prod admins have no driver record. A staging promoted admin with `allow_signin: false` passes, so this needs confirming in the Lv1 check code or logs.

## Attachments
Folder `docs/jira-proof/SPDV-logout-prod-2026-12-04/`:
- `ui-A-DLN2-45.png`, `ui-B-DML3-2358.png` – screen after sign-in (back on Sign In)
- `ui-A-DLN2-45-full.log`, `ui-B-DML3-2358-full.log` – network timeline of the sign-in (401s, then redirect)
- `rca-output.txt` – API matrix (login, roles per station, session and expiry checks, control account)
