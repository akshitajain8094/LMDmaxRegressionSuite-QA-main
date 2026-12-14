# PAG-14-06 / 07 / 08: pagination check on staging (14 Dec 2026)

Environment: staging-api.fleet.lmdmax.com (fleet-performance-msrv = `/lmd/prfsrv`). Read-only GETs, one at a time, no load. Not run on production.
Scripts: `pag14.js` (06, 08), `pag14-07.js` (07). Raw output: `result.txt/json`, `result-07.txt/json`.
(The "PAG-14-07" section of `result.txt` only shows guessed routes returning 404. The real route was found in the web app bundle and tested in `pag14-07.js`.)

All three issues reproduce: the server parses `limit` (`-1` and `abc` return 400 "Limit must be a number"), but it never applies `limit` or `offset`. Every valid request returns the full list with no total, offset or cursor.

| Row | Endpoint | Result | Evidence |
|---|---|---|---|
| PAG-14-06 | `GET /perf_driver/v3/driver_list` | **Reproduced** | `limit=10`, `limit=10&offset=10`, `limit=0`, `limit=100000`, `page/page_size` and `fetch_all_company_drivers=true/false` all return the same full list: 228 drivers (578), 797 (541, 359 KB), 658 (588). A walk with limit=50 returned the same full list on every page, so records repeat endlessly and the walk never ends. The web app calls `?limit=1000&offset=0`, so above 1000 drivers that UI call would still return everything. |
| PAG-14-07 | `GET /perf-user/v3/users` (real route, hyphen; web app `getAllUsers()` calls it with no params) | **Reproduced** | Every request returns the full list: 72 users (578), 326 (541, 105 KB), 36 (588). `limit=3` and `limit=3&offset=3` return the same IDs. |
| PAG-14-08 | `GET /super_admin/v3/admin/:company_ownership_id` (448) | **Reproduced** (same as earlier draft U2, 4 Dec) | All 61 admins (22 KB) are returned for every limit/offset. `v4/admin/448?limit=3` pages correctly (3 rows + next_cursor; the cursor walk gives the same 61). An owner without Super Admin gets 403 on v3. |

Latency on staging is about 0.25–0.35 s for every call at these sizes, so no slowdown was seen. The risk grows with DSP size and was not measured at scale.
Data needed for the checklist row's "data exceeding agreed page size": no agreed page size exists yet, so this needs the developer or app owner to confirm the contract (open question in the row).
