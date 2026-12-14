# POST /custom_report/v2/bulk_message answers 201 "ok" for allowlist-blocked drivers and leaks an internal error on an empty body

Priority: Medium  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M11 (Custom report bulk – known gap) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /custom_report/v2/bulk_message {list: [{driver_id, message}], dynamic_routing: false}
1. [Chad] → 201 "ok", delivered ✅
2. [Chad, 41556] → **201 "ok"**; 41556's message stored as failed "Not sent: recipient is not on the non-production allowlist"
3. [41556] → **201 "ok"**; stored as failed
4. [Chad after STOP] → 400 "Not sent: the driver opted out of text messages (replied STOP)" ✅
5. Empty body {} → **400 "Cannot read properties of undefined (reading 'length')"**

**Expected**
2 → 207, 3 → 422; empty body → clear validation message.

**Actual**
Blanket 201 "ok", so report rows can't tell who got the message; internal JS error shown to the caller.

**Attachments:** files in this folder.
