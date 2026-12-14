# X4 – App in use during a staging deployment – staging, 2 Dec 2026

Monitor (read-only) 08:22:44 → 08:37:47 UTC, started right after "build is pushed". UI: arth on AQWA, 9 pages in a loop
(dashboards, chat, announcements, call-outs, rescue, in-app chat, workflow), every 3rd page refreshed. API: gyani,
4 GET endpoints, one call per second. Evidence: `log.txt`.

| What | Count | Failed |
|---|---|---|
| Page loads / refreshes | 193 | **0** (no error page, no logout) |
| App API calls made by the browser | 3,783 | 21 – all `GET /lmd/maxsrv/dsp-pm-request/v1/check_registered` net::ERR_FAILED, once every ~41 s (one per page cycle); the same failure happens with no deploy (1-minute trial at 07:16) → not caused by the deploy |
| Direct API calls | 668 | **0** (no 5xx, no 401, none slower than 10 s) |

Also during the window: E2/W1 recheck at 08:27 (uploads, write-ups) – all answers normal.

**Result: Pass – no failed requests, no 5xx, no logouts while the deploy was running.**
Open point: the exact deploy start/end time from DevOps, to confirm the rollout happened inside 08:22–08:37.
Side finding (not X4): `check_registered` fails in the browser on one page every cycle (also without a deploy).
