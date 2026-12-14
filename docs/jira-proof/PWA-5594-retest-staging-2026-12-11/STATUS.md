# PWA-5594 retest – staging, 11 Dec 2026

Bug: /v2/dashboard crashes with `TypeError: ((intermediate value) ?? []).map is not a function` (Error ID 61B2C8EA), seen on build `hooks-isxWcBy7.js`.

Build tested: `hooks-C_9jGwrf.js` / `index-SAWQXBua.js` (the old build is no longer served, so the code could not be compared).

## Result: not reproduced – PASS

| Pass | Coverage | Crashes | JS page errors |
|---|---|---|---|
| 1. Sign in, open /v2/dashboard | 7 accounts, 16 account×station combos (stations 541, 542, 295, 477, 578, 744, 648, 588, 700, 724, 727, 728, 729) | 0 | 0 |
| 2. Tabs Your Scorecard → Leaderboard → Daily Highlights | same 16 combos (48 tab loads) | 0 | 0 |
| 3. Date range "Last 30 days" (Nov 12 – Dec 11, 2026) | 15 combos (1 timed out opening the page; it passed passes 1–2) | 0 | 0 |

Files: `results.json`, `results-tabs.json`, `results-dates.json`, a screenshot per account/station, `range-last30-LOGIN-541.png`.

## Limits
- The ticket does not say which user, station or filters produced the crash, so the exact original case may not be among those tested.
- "Daily" in the date picker needs a day to be picked; the script did not pick one, so single-day view was not tested.
- Custom ranges older than 30 days were not tested.
- ADMIN_B (staging) could not log in, so it was skipped.
