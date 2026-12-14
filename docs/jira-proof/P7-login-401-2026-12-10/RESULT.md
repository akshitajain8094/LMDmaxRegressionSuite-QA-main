# P7 – login succeeds, then first call 401 → sign-out (10 Dec 2026)

Read-only sweep: every non-super-admin test account → `perf_login` (app-type 2) → the app's first calls with the login token
(`/users/v1/user`, `/users/v1/get_user_permission`, `/policy/v1/policy_latest`). Raw: sweep.txt (emails masked).

| Env | Result |
|---|---|
| Staging | **API down**: `perf_login` returns 503 for every account (also 3× retry with empty body). T1–T7 cannot run until staging is back. |
| Prod, 5 accounts that log in (2 owners, 2 admins, 1 ex-promoted admin now driver 165114) | Login 200 → `user` 200, `policy_latest` 200. **No 401 after login** – none of our accounts is in the P7 state. |
| Prod rawat00 (PROMOTED_ADMIN) | Login 401 "Invalid Credentials" (fails at login, not after) – wrong/changed password, not P7. |
| `get_user_permission` | 403 "Params Missing" for everyone when called with no params – not P7 (the app sends params). |
| User 165114 (failed "Lv1" on 4 Dec, SPDV-like case) | Now passes all first calls. |

## Side finding (security)
Prod `perf_login` response contains `company.password` (an encrypted `v1.AQEQ…` value) for Tuv6/WSWS. A secret-looking value should not be sent to the browser. Not shown here.

## Test cases
| Test | Status |
|---|---|
| T1 admin, home station revoked, active at another | Not run – staging down; needs an admin revoked at S1 + active at S2 |
| T2 admin with all access revoked | Not run – same |
| T3 promoted driver → RTS | Not run – same |
| T4 demoted driver | Not run – same |
| T5 inactive driver (control) | Not run – same |
| T6 owner without access row | Not run – needs a DB change (devs) |
| T7 performance-web + chat app | Not run – same user as T1 |
| T8 prod affected account | Not run – needs one of the 17 accounts with support on a call. Our accounts do not reproduce. |
| Fix | No fix PR exists (per dev note) – nothing to retest yet. |
