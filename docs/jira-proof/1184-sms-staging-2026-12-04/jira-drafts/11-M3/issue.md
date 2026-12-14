# GET /messages/v2/resend_link returns 200 but never sends the link, and gives no reason when the driver has opted out

Priority: Medium  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M3 (Resend link) – #1184. Driver: Chad Elnahal 33256, station 477.

**Steps to reproduce**
1. Create a write-up for a driver whose number can receive texts, sent by SMS (POST /e-signature/v2/create with channels ["sms"]).
2. GET /messages/v2/resend_link/33256/<write-up id> → 200 with the old message data; **no SMS arrives**. With the message id instead → 200, empty data, nothing sent.
3. Driver replies STOP. Repeat step 2 → 200 with an empty message; **no refusal, no reason**.
4. Comparison: POST /e-signature/v2/resend {_id, channels:["sms"]} → 200 and the link arrives before STOP; 422 "All e-signature messages failed to send" with the opted-out reason after STOP ✅.

**Expected**
Reachable: the link arrives and the answer is 200. Opted-out: refused with the reason, nothing sent.

**Actual**
Always 200, never sends, never gives a reason. (Tested 5 Dec 2026 11:57–12:01 UTC; test write-up deleted.)

**Attachments:** files in this folder.
