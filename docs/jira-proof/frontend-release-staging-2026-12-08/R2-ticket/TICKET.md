**Project:** PWA
**Type:** Bug
**Priority:** High
**Related:** #1285
**Environment:** Staging web (staging.performance.lmdmax.com), Chrome, desktop 1280×720
**Account / station:** Owner/Admin, AQWA (578)
**Tested:** 14 Dec 2026

---

**Summary**
Custom Report: page keeps loading forever when the filter_list request fails (no date filter, no error, no Retry)

---

**Description**
When `GET /lmd/prfsrv/custom_report/v2/filter_list` fails, the Custom Report page keeps showing its loading spinner and never finishes. The filter panel and the Weekly/Daily choice are never shown, and there's no error message and no Retry. The user is stuck until a reload where the request succeeds.

Expected per #1285: if filter_list fails, the page falls back to a default date range and the report still works.

**Steps to reproduce**
1. Log in as Owner/Admin on staging and switch to station AQWA.
2. Go to Reports → Custom Report. It loads normally with the Filter bar (Weekly, W:49 – W:49, POD Report) (screenshot 1).
3. In DevTools → Network, block the request URL `*custom_report/v2/filter_list*`, or override it to return HTTP 500.
4. Reload the page and wait at least 30 seconds.

**Actual result**
- After 30 seconds the spinner is still showing in both cases: request blocked (screenshot 2) and HTTP 500 (screenshot 3).
- There's no Filter bar, no Weekly/Daily choice and no Apply button.
- There's no error toast, no message and no Retry, and nothing shows in the console.

**Expected result**
- The spinner stops.
- The page shows the default date range (current week), and the user can still change Weekly/Daily and the dates and load the report.
- A short error message with a Retry option is shown.

**Related observation (same page, not part of this bug)**
If instead `custom_report/v2/report_data` fails (blocked or 500), the spinner stops and the page shows "No Data Found". It doesn't hang, but with no error message the user reads it as an empty week. Consider showing an error there too.

**Attachments**
1. `1-normal-loads.png`: normal load, Filter bar shown
2. `2-filter_list-blocked-spinner-30s.png`: filter_list blocked, still loading after 30 seconds
3. `3-filter_list-500-spinner-30s.png`: filter_list returns 500, still loading after 30 seconds
