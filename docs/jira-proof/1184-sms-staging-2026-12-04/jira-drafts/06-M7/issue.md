# POST /messages/v5/callout_message answers 200 "All messages sent successfully" for mixed and all-refused drivers

Priority: Medium  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M7 (Call-out message) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /messages/v5/callout_message {data: {send_option: ["sms"], drivers: [{driver_id, message}]}}
1. [Chad] → 200 ✅
2. [Chad, 41556] → **200 "All messages sent successfully"**
3. [41556] → **200**, success:true

**Expected**
Each driver gets their own outcome; the answer reflects partial (207) and total failure, never a blanket success.

**Actual**
Blanket 200. For comparison /call_out/v2/bulk_message handles the same drivers correctly: 201 / 207 "Some call-out messages were not sent" / 422 "No call-out message was sent".

Related: M4, M5, M6 (same root cause).

**Attachments:** files in this folder.
