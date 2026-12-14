# POST /messages/v2/eoc/bulk_message always answers 201 "ok", even when sends are refused; empty list gives 500

Priority: Medium  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M10 (EOC bulk – known gap) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /messages/v2/eoc/bulk_message {eocList: [...], dynamic_routing: false}
1. list with Chad only → 201 "ok"
2. list with Chad + 41556 → **201 "ok"**
3. list with 41556 only → **201 "ok"**
4. eocList [] → **500 "params missing"**

**Expected**
207 when some sends are refused, 422 when none were sent; an empty list → 400 with a clear message (not 500).

**Actual**
201 "ok" in every case; 500 for an empty list. Note: stations 477/578 have no EOC data, so the route could not be checked against real EOC rows.

**Attachments:** files in this folder.
