# R3 – Dashboard after refactor: staging vs production – 2 Dec 2026

Setup (approved): the SAME DYY6 files uploaded to **staging AQWA 578** (ma5@burgs) and **prod WSWS 2196** (kulbhushn):
weekly as week 47 (scorecard, DA weekly, tenure, negative CDF weekly, POD – replace) and daily as **19 Nov 2026**
(safety, quality, quality RTS, negative CDF daily, all alerts, working device) – all 200 on both. Then the same API calls
and the same pages compared. UI runs blocked every non-GET request (none were attempted). Evidence: `log.txt`,
`*.staging.json` / `*.prod.json`, screenshots `staging-*.png` / `production-*.png`.

| Area | API | UI | Result |
|---|---|---|---|
| Daily Highlights cards (19 Nov) | `dashboard_data` same except call-outs "vs daily" (staging 0.00, prod 1.00) and POD 96.509672131147**52** vs …**54** (rounding, both show 96.51%) | Same on both: Netradyne 0, Working Device 17.1, POD 96.51%, Delivery 0%, Negative Feedback 21; prod shows call-outs "01 vs daily" | ✅ same (call-outs come from app data, not the reports – prod has a call-out on 18 Nov) |
| Card → driver list | driver lists inside `dashboard_data` identical (names, values) | Negative Feedback list identical: Thomas Hughes Jr 05, Rolando Perez 04, Joseph Rodriguez 03, Matthew Dillon 02, Yolanda Shamika Williams 01 | ✅ same |
| Your Scorecard (week 47) | `dashboard_data_weekly` **identical**; quality graph identical | Same on both: 72.90 Great, Safety Fantastic, all metric values | ✅ same |
| Scorecard trend graph | safety graph differs only for weeks 42/43 (staging has week 42/43 data, prod not) | – | ✅ data difference, not code |
| Smart Insights – weekly | 9 insights, same titles/texts/colours; same driver sets (only the order of ids differs) | same 9 insights shown | ✅ same |
| Smart Insights – daily | Both have "Low POD Compliance (2)" and "Negative Feedback (11)"; prod has 2 more: "Attendance Improved", "Write-up Acknowledgments Improved" | same as API | ✅ report-based insights same; extra 2 come from prod call-out / write-up activity |
| Send Smart Suggestions | – | – | **Not done** – the button was not in the card lists I opened; need where it is (which card / driver list) |
| Working device rate | ignored (R1) | | |

Side note (both envs, not a refactor difference): weekly insights titled "… Threshold Breached" with colour red have
`type: "positive"`.

Prod changes made: WSWS week 47 re-uploaded (same DYY6 scorecard as before + DA weekly, tenure, negative CDF, POD) and
19 Nov daily reports added – cannot be deleted from the app.
