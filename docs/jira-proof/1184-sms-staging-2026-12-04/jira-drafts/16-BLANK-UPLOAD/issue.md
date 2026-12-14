# Blank daily and weekly reports can't be uploaded – every report refuses a file with no data rows

Priority: High  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com), station AQWA (578), owner account. Tested 7 Dec 2026, 05:43–05:47 UTC.

**Requirement**
In all reports (daily, and weekly where applicable), a blank report must be accepted on upload.

**What went wrong**
Every report we tested refuses a blank file (headers kept, no data rows) with 400. Nothing is saved, so a day or week with genuinely no data can't be uploaded and stays "missing" in the Upload Summary.

Note: this refusal was added on purpose by #1208 ("Refuse scorecard upload with no driver rows") and the same check now applies to the other reports. Product needs to confirm the rule, and the refusal must be removed or changed to accept blank reports.

**Steps to reproduce**
1. Log in as the station owner and pick AQWA.
2. Workflow → open a report (e.g. Daily → Quality Overview) → pick a date or week → choose a blank file (the attached blank-files: the real report with the header row kept and all data rows removed) → Upload File.
   API: `POST /lmd/prfsrv/extract/v3/daily` (file, report_name, date, replace=true) or `/extract/v3/weekly` (file, report_name, week_number, replace=true).
3. Observe the answer.

**Expected**
The blank report is accepted (200) and saved as an upload with no rows for that date/week.

**Actual** (all 400; the original files upload fine with 200)

| Type | Report (report_name) | Date / week | Answer for the blank file |
|---|---|---|---|
| Daily | Negative Customer Delivery Feedback (negative_customer_feedback_daily_report) | 2026-10-20 | 400 "No rows were found in this file. Nothing was saved; check that it is the right report for the selected date and try again." |
| Daily | Quality Overview (quality_report) | 2026-10-20 | 400 same |
| Daily | Quality RTS (quality_rts_report) | 2026-10-20 | 400 same |
| Daily | Safety Dashboard (safety_report) | 2026-10-20 | 400 same |
| Daily | Working Device / Trip Level (working_device_report) | 2026-10-20 | 400 "No replacement rows were extracted; existing report data was retained" |
| Daily | All Alerts (all_alert_report) | 2026-10-20 | 400 "No replacement rows were extracted; existing report data was retained" |
| Daily | DVIC (dvic_report) | 2026-10-21 | 400 "No rows were found in this file…" |
| Daily | Delivery Concessions (delivery_concessions) | 2026-10-20 | 400 "No rows were found in this file…" |
| Weekly | DSP Scorecard (scorecard_report) | 202642 | 400 "No driver rows were found in this file. Nothing was saved; check that it is the right report for the selected week and try again." |
| Weekly | POD (pod_report) | 202642 | 400 "No driver rows were found in this file…" |
| Weekly | DA Weekly Overview (da_weekly_overview_report) | 202642 | 400 "No replacement rows were extracted; existing report data was retained" |
| Weekly | Negative CDF weekly (negative_customer_feedback_report) | 202642 | 400 "No replacement rows were extracted; existing report data was retained" |
| Weekly | Tenure (tenure_report) | 202642 | 400 "No driver rows were found in this file…" |
| Daily | Ementor Report (e_mentor_report), via the UI: Workflow → Daily → Ementor Report, file Report-Daily-2026-12-07.csv (empty, 0 bytes) | 2026-12-07 | **502** "No columns to parse from file" (extractor_status 500), shown as a red toast. A server error, not a handled refusal. See em-proof.txt, em-4-result.png |

**Not covered (no sample file):** Compliance / WHC (PDF), Infraction, Proper Parking Sequence, EOC, Netradyne, Delivery, Operation, Customer Feedback, Positive Customer Feedback daily. The scorecard and POD blanks were a minimal PDF named like the report, not a real-layout PDF with the driver table removed.

**Attachments:** proof.json (each blank upload and the re-upload of the original), blank-files/ (the blank files used), em-proof.txt + em-1-screen.png, em-2-file-chosen.png, em-4-result.png (e-Mentor UI upload).
