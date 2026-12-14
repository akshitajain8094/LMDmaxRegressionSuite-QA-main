# POST /messages/v5/assignment_message answers 200 "All messages sent successfully" when the allowlist blocks drivers

Priority: Medium  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M5 (Van assignment) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /messages/v5/assignment_message {data: {send_option: ["sms"], drivers: [{driver_id, message}]}}
1. [Chad] → 200 ✅
2. [Chad, 41556] → **200 "All messages sent successfully"**, 41556 success:true
3. [41556] → **200**, success:true

**Expected**
2 → 207 with a per-driver error; 3 → 400 "All messages failed to send" (same answers as M4).

**Actual**
Allowlist refusals are reported as success.

Related: M4, M6, M7 (same root cause).

**Attachments:** files in this folder.
