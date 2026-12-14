# Prod issues #1, #3, #6 – QA results, 10 Dec 2026

Read-only checks only (GET requests and opening pickers). Nothing was sent, approved or declined.
Accounts: kulbhushn (prod Tuv6 722, WSWS 2196), arth (prod DYY5 2523), staging DYY1 541.

## 1. Driver list (New Message picker) – Cannot reproduce with our DSPs

| Check | Result |
|---|---|
| Drivers past #200 reachable? | Not testable: none of our DSPs has more than 200 drivers without a chat. Tuv6 has 241 drivers, but only 158 (In-App Chat) / 138 (station chat) are in the picker list. |
| `drivers-without-chat` request / `limit=` | **Not found.** The live prod and staging bundles of performance-web and scheduler-web do not contain `drivers-without-chat`. No "+ New message" button found in performance-web Chat. |
| What performance-web uses instead | SMS chat Broadcast picker: `GET /lmd/prfsrv/messages/v5/get_message_head?limit=10&offset=…`, pages to the end ("0 Driver of 171 Selected", all 171 load). Start New Group: "1 of 182 Selected". In-App Chat new chat: `chathead/v5/chat_head_get_candidate`; limits 100/200/250/1000 all return the full list (158), paging works. Page load: `perf_driver/v3/driver_list?limit=1000`. |
| Scheduler / Safari / non-super-admin | Not run (needs the affected DSP logins; no Safari in this setup). |

Needed: names of the 2 DSPs plus an admin login for each, and which screen shows "+ New message" (it may only exist on the fix branch).

## 3. Callouts / time-off approval (2224, 2230, 2493) – Blocked

| Check | Result |
|---|---|
| Route | List `GET /lmd/schsrv/time_off/v1/driver_time_off`, approve/decline `PUT /lmd/schsrv/time_off/v1/time_off/:id` (scheduler service). |
| `form_time_off` on records | **Not in the API response** on any record (staging 541: 1, prod 722: 1, prod 2523: 15). Can only be checked in the DB. |
| Pending requests to approve | None on any of our stations (all approved/declined). |
| Old record 404 / fresh request / duplicate-date 400 | Not run: needs a staging company set up like the 3 companies, with old-style records, plus OK to submit and approve time-off. |

## 6. Netradyne report (500) – No 500 on staging or prod with our inputs

Run on `netradyne_driver/v2/driver_report` and `driver_report_mmd`, stations 541 (staging), 722, 2196, 2523 (prod).

| Check | Result |
|---|---|
| Valid ranges (7d / 30d / 90d / 1y) | 200, data loads, ~0.3 s. |
| Empty dates / no params | 200, returns the latest day's data (silent fallback). |
| End date before start | **200 with empty data, no error.** Should be a clear 400. |
| Invalid date (`2026-13-45`) / garbage | 400, but the message is a raw DB error that names the internal collection: `Cast to date failed … for model "netradyne_driver_report_v2_production"`. Should be a clean validation message. |
| Bad `netradyne_id` | 200, empty. |
| Other station's id in the query (722 ↔ 2196) | 200, no other station's data returned. |
| MMD (`driver_report_mmd`) | Same behaviour; no data on our stations, so not a real MMD test. |
| Multi-station / no-access user, development build | Not run (needs the dev build URL and logins). |

The 500 needs the failing prod inputs (company, date range, Netradyne ID) from Sentry. The fix is only on development, so prod can't be signed off until there's a production PR.

Raw logs (with X-Amzn-Trace-Id per request): netradyne-api.txt, timeoff-api.txt, driverlist-*.txt.
