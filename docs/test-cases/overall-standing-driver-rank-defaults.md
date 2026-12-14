# Test cases: default Overall Standing and Driver Rank for new companies

**Feature:** during new company registration and onboarding, Overall Standing and "Show Rank in Scorecard" are on by default. Both are shown in the Scorecard Image and Scorecard via Link. Manual changes are respected. Existing companies are not changed.
**Environment:** staging (web: staging.performance.lmdmax.com)

**Setup:**
- **New company N:** registered fresh for this test.
- **Existing company E:** for example AQWA 578, with its current settings noted before testing.
- **Test driver D:** in company N, with Driver Rating data for the uploaded week.
- **Sends:** only to the QA phone driver, or check the link and image without sending.

| ID | Title | Steps | Expected |
|---|---|---|---|
| TC-01 | Overall Standing on after DA Weekly Overview upload | 1. Register company N. 2. Upload DA Weekly Overview for week W. 3. Open the Scorecard settings or metric list. | Overall Standing is **enabled** without any manual change. |
| TC-02 | Overall Standing off when no DA Weekly Overview is uploaded | 1. Register a new company. 2. Upload only the Scorecard (no DA Weekly Overview). 3. Open the metric settings. | Overall Standing is not enabled; no Overall Standing data is shown. (Confirm the expected behaviour with the dev.) |
| TC-03 | "Show Rank in Scorecard" on by default | 1. Company N with Driver Rating on by default. 2. Open Settings → Driver Rating. | Driver Rating is enabled and **"Show Rank in Scorecard" is ticked**. |
| TC-04 | Scorecard Image includes both | 1. Company N, week W uploaded (DA Weekly Overview and Scorecard). 2. Reports → Weekly → Scorecard → Share as Image for driver D. | The image shows **Overall Standing** and **Driver Rank** for D, and the values match the uploaded file and the rating. |
| TC-05 | Scorecard via Link includes both | 1. As TC-04, but share by Link (or open the link page for D). | The link page shows Overall Standing and Driver Rank, with the same values as TC-04. |
| TC-06 | Overall Standing turned off by hand | 1. Company N: disable Overall Standing. 2. Generate the image and link for D. | Overall Standing is **not shown** in the image or the link; everything else is unchanged. |
| TC-07 | Rank unticked by hand | 1. Company N: untick "Show Rank in Scorecard". 2. Generate the image and link. | Driver Rank is **not shown** in the image or the link. |
| TC-08 | Manual change stays after a new upload | 1. After TC-06/07, upload DA Weekly Overview and Scorecard for week W+1. 2. Recheck the settings, image and link. | The settings stay **off**: a new upload must not switch them back on. |
| TC-09 | Turned back on | 1. Re-enable Overall Standing and re-tick Rank. 2. Generate the image and link. | Both are shown again. |
| TC-10 | Existing company unchanged | 1. Note company E's Overall Standing and Rank settings. 2. Upload DA Weekly Overview to E (old week, restored afterwards). 3. Recheck. | E's settings are **the same as before**; nothing is switched on automatically. |
| TC-11 | Existing company with the options off stays off | Company E with Overall Standing off and Rank unticked: generate the image and link. | Neither is shown. |
| TC-12 | Driver Rating not enabled | New company where Driver Rating is not on by default (if possible). | "Show Rank in Scorecard" is not ticked (or not shown); no rank in the image or link. |
| TC-13 | Settings survive re-login and other stations | 1. Log out and back in. 2. Switch stations in company N. | The defaults and manual choices are the same everywhere. |
| TC-14 | Driver has no rank or standing | Driver in company N with no rating or a blank Overall Standing for week W. | The image and link show "-" or an empty value cleanly: no "undefined" or "NaN" and no broken layout. |
| TC-15 | API matches the UI | Read the scorecard link data (`/scorecard/v1/get-link-data/...`) and the settings API for N and E. | The rank and overall_standing fields are present or absent to match the settings. |
