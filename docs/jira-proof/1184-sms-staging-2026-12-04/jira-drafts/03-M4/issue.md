# POST /messages/v5/bulk_send_messages_to_drivers answers 200 "All messages sent successfully" when the allowlist blocks drivers

Priority: Medium  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M4 (Bulk v5) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /messages/v5/bulk_send_messages_to_drivers {data: {send_option: ["sms"], drivers: [{driver_id, message}]}}
1. drivers = [Chad] → 200 "All messages sent successfully" ✅
2. drivers = [Chad, 41556] → **200 "All messages sent successfully"**, 41556 listed success:true
3. drivers = [41556] → **200**, success:true
4. drivers = [Chad after he replied STOP] → 400 "All messages failed to send" ✅

**Expected**
2 → 207 "Some messages failed to send"; 3 → 400 "All messages failed to send"; total / successful / failed counts match what was sent.

**Actual**
Drivers blocked by the non-production allowlist are counted as sent. Opted-out drivers are handled correctly.

Related: M5, M6, M7 – same root cause (v5 send routes treat allowlist refusals as success).

**Attachments:** files in this folder.
