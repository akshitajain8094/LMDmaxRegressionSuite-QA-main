# Jira draft (PWA)

**Title:** Netradyne Driver Report API accepts missing dates and end-before-start without error (200 instead of 4xx)

**Type:** Bug · **Priority:** Medium · **Environment:** Production and Staging · **Component:** fleet-performance-msrv `GET /netradyne_driver/v2/driver_report` and `/v2/driver_report_mmd`
**Related:** Prod issue #6 "Netradyne report 500" (fix on development only, commits 85884566a, e3b49e6d6, 227852a20)

## Summary
The Netradyne driver report does not validate its date inputs:
- **6.3** With `start=&end=` or no date parameters at all, it returns **200** with data instead of a 4xx: it silently falls back to the latest report day (staging: 4 rows vs 161 for a year; the prod test stations only have one report day, so the result equals the 1-year result there).
- **6.4** With an end date before the start date, it returns **200 with an empty list** instead of a 4xx, so the user sees "no data" rather than "invalid date range".

Both are listed in the #6 checklist as "→ 4xx with clear message, not 500/200".

## Steps to reproduce
Logged in as a station admin/owner (token from `switch_company`), headers `x-access-token`, `x-access-user`, `app-type: 2`:

| Case | Request |
|---|---|
| 6.3a empty dates | `GET /lmd/prfsrv/netradyne_driver/v2/driver_report?start=&end=` |
| 6.3b no params | `GET /lmd/prfsrv/netradyne_driver/v2/driver_report` |
| 6.4 end before start | `GET /lmd/prfsrv/netradyne_driver/v2/driver_report?start=2026-12-09&end=2026-11-10` |
| control: 1 year | `GET …/driver_report?start=2025-12-09&end=2026-12-09` |

## Expected
- 6.3: 400 with a clear message, e.g. "start and end dates are required".
- 6.4: 400 with a clear message, e.g. "end date must be on or after start date".

## Actual (10 Dec 2026)
| Station | 1 year (control) | 6.3a empty dates | 6.3b no params | 6.4 end before start |
|---|---|---|---|---|
| Prod Tuv6 722 | 200, 39 rows | **200, 39 rows** | **200, 39 rows** | **200, 0 rows** |
| Prod DYY5 2523 | 200, 9 rows | **200, 9 rows** | **200, 9 rows** | **200, 0 rows** |
| Prod WSWS 2196 | 200, 0 rows | 200, 0 rows | 200, 0 rows | 200, 0 rows |
| Staging DYY1 541 | 200, 161 rows | **200, 4 rows** | **200, 4 rows** | **200, 0 rows** |

`driver_report_mmd` behaves the same (200 for all three cases).

## Evidence
Full request/response per call (tokens removed, rows trimmed to 3): `evidence-6.3-6.4/` – `prod-Tuv6-722_*.json`, `prod-DYY5-2523_*.json` (control, 6.3a, 6.3b, 6.4) and `SUMMARY.json` (both routes). Prod rows: Tuv6 all dated 2026-03-19, DYY5 all 2026-09-30.
First run summary lines: `netradyne-api.txt` in this folder (one line per call, with the `X-Amzn-Trace-Id` for log lookup). Prod Tuv6 722:
- 6.3a `Root=1-6b1a72e2-1e4e717c75e7260f11506695`
- 6.3b `Root=1-6b1a72e2-75f665054370938c21e4fb21`
- 6.4 `Root=1-6b1a72e2-39fee52d22cf4ef460560d78`

Prod DYY5 2523: 6.3a `Root=1-6b1a72f7-27690632084e02f71615752d`, 6.3b `Root=1-6b1a72f7-272dc5be4be315fd21fd581b`, 6.4 `Root=1-6b1a72f7-08e474dc027e571903f18068`.
Staging DYY1 541: 6.3a `Root=1-6b1a72d2-355a7e7100e30ec475257534`, 6.4 `Root=1-6b1a72d3-22edd7d971c9d5c01adb6262`.
Screenshots: (attach Postman/DevTools responses)

## Impact
- 6.3: a request without dates is not rejected; the user gets data for a day they did not choose, with no message.
- 6.4: users get an empty report with no hint that the range is wrong.

## Notes for the dev
- Controller `netradyneDriverReport.js` lines 21-28 (date parsing): add required + order checks before the query (lines 30/81), for both `driver_report` and `driver_report_mmd`.
- Please confirm whether the development fix (#1295/#1314) already covers these; if yes, this is part of the missing production PR.
- Related (not in this ticket): an invalid date such as `2026-13-45` returns 400 but with the raw DB message `Cast to date failed … for model "netradyne_driver_report_v2_production"`.
