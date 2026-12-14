# POST /messages/v5/quick_bulk_messages answers 200 "All messages sent successfully" when nobody was reached

Priority: Medium  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M6 (Quick bulk) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /messages/v5/quick_bulk_messages {data: {send_option: ["sms"], drivers: [{driver_id, message}]}}
1. [Chad] → 200 ✅
2. [Chad, 41556] → **200 "All messages sent successfully"**
3. [41556] → **200**, success:true – no message is stored in the driver's chat
4. send_option [] → 400 "send_option should not be empty" ✅

**Expected**
2 → 207; 3 → 400 "All messages failed to send".

**Actual**
Blanket 200. The web shows "Quick message sent to N drivers", so the user is told a message went out when it did not.

Related: M4, M5, M7 (same root cause).

**Attachments:** files in this folder.
