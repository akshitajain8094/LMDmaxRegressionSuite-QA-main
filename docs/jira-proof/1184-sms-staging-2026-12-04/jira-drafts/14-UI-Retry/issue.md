# Floating chat-bot (CoPilot) button covers the broadcast Retry icon

Priority: Low  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Found under checklist S5 (Failed broadcast retry).

**Steps to reproduce**
1. Web, SMS Chat, open a broadcast whose message was only partly sent ("Message sent to 1/2").
2. Try to click the Retry icon next to "Message sent to X/Y" (window 1280 px and 1700 px wide).

**Expected**
Retry is visible and clickable.

**Actual**
The floating chat-bot button sits on top of the Retry icon, so the click hits the chat-bot instead. Retry only works after hiding the chat-bot button.

**Attachments:** files in this folder.
