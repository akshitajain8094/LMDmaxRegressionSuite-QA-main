# Jira draft – R2 (#1285)

**Project:** PWA | **Type:** Bug | **Priority:** High | **Environment:** Staging web (staging.performance.lmdmax.com), Chrome
**Attach:** R/R2-x-500.png, R/R2-x-abort.png

**Summary:** Custom Report:- page keeps loading forever when the filter list request fails; no date filter, no error, no Retry

**Description**

When the custom report's filter list request fails, the page should fall back to a default date range. The user should still be able to pick dates and load the report (#1285). Instead, the page keeps loading and never finishes.

**Steps to reproduce**

1. Log in as Owner/Admin (AQWA) and open a custom report (Reports → Custom).
2. Make `custom_report/v2/filter_list` fail. In DevTools, block the request URL, or have it answer 500.
3. Reload the page and wait 30 seconds or more.

**Actual result**

* The spinner never stops. It is still spinning after 30 seconds, both when the request is blocked and when it answers 500.
* There is no filter panel, no Weekly/Daily toggle and no Apply button.
* There is no error message and no Retry. The user is stuck until they reload the page and the request succeeds.

**Expected result**

* The spinner stops.
* A default date range is shown, and the user can still choose Weekly/Daily and dates and load the report.
* Ideally, a short error message with a Retry option is also shown.

**Note:** R1 is the same kind of failure on `report_data` instead. There the spinner stops and the page shows "No Data Found", so it does not hang, but with no error message it looks like an empty week.
