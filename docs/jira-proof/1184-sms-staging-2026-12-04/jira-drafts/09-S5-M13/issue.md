# Dashboard insight send answers 200 when no driver was reached, and 200 instead of 207 when some were not

Priority: Medium  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: S5 (insight sends) and M13 (Dashboard insights) – #1184 (#1055). Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /dashboard/v1/send_insights_message (daily, start/end date) and /dashboard/v1/send_insights_message_weekly (start/end week 202648); body: report_name "netradyneReport", driver_list [{driver_id, netradyne_id, transporter_id, driver_name}], template, category, metric_name, channels.
1. channels [] → 400 "channels must contain at least one valid channel" ✅
2. channels ["sms"], [Chad] → 200, delivered ✅
3. channels ["sms"], [Chad, 41556] → **200** "Message delivery was not fully confirmed (1 channel sends accepted…)"
4. channels ["sms"], [41556] → **200** "Message delivery was not fully confirmed (0 channel sends accepted…)"

**Expected**
3 → 207; 4 → an error, not 200.

**Actual**
200 in both cases. The per-driver results in the body are correct (Chad sms "accepted", 41556 sms "failed"); only the HTTP status is wrong. Daily and weekly behave the same. This route is behind the dashboard "Send Smart Suggestions" dialog.

S5 retry part is OK: broadcast Retry → 422 "No broadcast recipients could be reached", only the failed driver retried, list preview kept.

**Attachments:** files in this folder.
