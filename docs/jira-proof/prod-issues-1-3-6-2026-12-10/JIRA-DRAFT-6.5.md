# Jira draft (PWA)

**Title:** Netradyne Driver Report API: invalid date returns raw database error naming the internal collection

**Type:** Bug · **Priority:** Medium · **Environment:** Production and Staging · **Component:** fleet-performance-msrv `GET /netradyne_driver/v2/driver_report` and `/v2/driver_report_mmd`
**Related:** Prod issue #6 "Netradyne report 500"; checklist row 6.5; sibling draft JIRA-DRAFT-6.3-6.4.md (missing dates / end before start)

## Summary
When the date is invalid (`start=2026-13-45`) or not a date (`start=abc`), the API returns 400, which is correct. But the message is the raw MongoDB/Mongoose error, and it names the internal collection and the environment:

`Cast to date failed for value "Invalid Date" (type Date) at path "date" for model "netradyne_driver_report_v2_production"`

The checklist expects a 4xx with a clear message. Result: **Fail (message)**.

## Steps to reproduce
Log in as a station admin or owner (token from `switch_company`) and send headers `x-access-token`, `x-access-user` and `app-type: 2`:

| Case | Request |
|---|---|
| Invalid date | `GET /lmd/prfsrv/netradyne_driver/v2/driver_report?start=2026-13-45&end=2026-13-45` |
| Not a date | `GET /lmd/prfsrv/netradyne_driver/v2/driver_report?start=abc&end=abc` |
| Same for MMD | `GET /lmd/prfsrv/netradyne_driver/v2/driver_report_mmd?…` (same parameters) |

## Expected vs actual
The status code is already correct (400). **The bug is the message.**

| | Status | Message shown to the user |
|---|---|---|
| **Expected** | 400 | A clear validation message, for example `Invalid date. Use YYYY-MM-DD.`, with no internal names |
| **Actual** | 400 ✔ | ✘ Raw database error: `Cast to date failed for value "Invalid Date" (type Date) at path "date" for model "netradyne_driver_report_v2_production"` |

## Actual message per station (10 Dec 2026)
| Env / station | Route | Status | Message |
|---|---|---|---|
| Staging DYY1 541 | driver_report | 400 | `Cast to date failed … for model "netradyne_driver_report_v2_staging"` |
| Staging DYY1 541 | driver_report_mmd | 400 | `… for model "netradyne_driver_report_mmd_v2_staging"` |
| Prod Tuv6 722 | driver_report / _mmd | 400 | `… for model "netradyne_driver_report_v2_production"` / `…_mmd_v2_production` |
| Prod WSWS 2196 | driver_report / _mmd | 400 | same |
| Prod DYY5 2523 | driver_report / _mmd | 400 | same |

Both the invalid-date case and the non-date case give the same message.

## Evidence
`netradyne-api.txt` in this folder: one line per call, with the `X-Amzn-Trace-Id`.
- Staging 541 driver_report: invalid `Root=1-6b1a72d3-2a0b212f25646609629af08d`, abc `Root=1-6b1a72d3-65e9a08823de6eeb042ca28b`
- Staging 541 driver_report_mmd: invalid `Root=1-6b1a72d8-69fbd36456646a3b49ea4326`, abc `Root=1-6b1a72d8-338312ae66c0d1183e00ec90`
- Prod 722 driver_report: invalid `Root=1-6b1a72e3-195995e551a501f22edd8528`, abc `Root=1-6b1a72e3-3813850344c992e0535f4d1f`
- Prod 722 driver_report_mmd: invalid `Root=1-6b1a72e6-1aed98663f25a3834e3ec3b1`, abc `Root=1-6b1a72e7-74cdc8c9677a420f0d880af8`
- Prod 2196 driver_report: `Root=1-6b1a72eb-1fc6ebea095921e135fba4c9`, `Root=1-6b1a72eb-47b537cd3840e44205fa198c`
- Prod 2523 driver_report: `Root=1-6b1a72f8-255bce797ee6745c739ee3a6`, `Root=1-6b1a72f8-0a30138b191faf7653214909`

Screenshots: (attach Postman/DevTools response)

## Impact
- Users see a technical error instead of being told how to fix the date.
- Information disclosure (low): the response reveals the database model/collection naming and the environment (`_production`), which helps someone mapping the backend.

## Notes for the dev
- Validate `start`/`end` (format and real calendar date) in `netradyneDriverReport.js` (date parsing, about lines 21-28) before the query, for both routes. Return a 400 with a fixed message.
- More generally: don't pass Mongoose `CastError` messages to the client. Map them to a generic validation message in the error handler.
- Please confirm whether the development fix (#1295/#1314) already covers this; if so, it belongs in the missing production PR.
