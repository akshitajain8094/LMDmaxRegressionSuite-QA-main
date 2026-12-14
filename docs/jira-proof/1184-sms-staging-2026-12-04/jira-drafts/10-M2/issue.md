# POST /messages/v1/send-report-image with force_routing in_app to a driver without the app answers 200 "Routed to in-app"

Priority: Medium  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M2 (Report image) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /messages/v1/send-report-image (multipart): to=41556 (no app, allow_signin false), attachment=PNG, dynamic_routing=true, force_routing=in_app.

**Expected**
400 "Failed to deliver message via in-app".

**Actual**
**200 "Routed to in-app"** with a queue payload (action send_single_messages). The driver can't receive in-app messages, so nothing reaches them, but the sender is told it went out.

**Other cases OK:** Chad → 200 by SMS; 41556 without force → SMS fallback → 207 "message not sent: the recipient is not on the non-production allowlist".

**Attachments:** files in this folder.
