# Messaging routes leak an internal error and answer 500 for missing or empty input

Priority: Medium  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: Q1 (Error text hidden) – #1240 (from #1149). Logged in as station owner, station 477.

**Steps to reproduce**
1. POST /lmd/prfsrv/custom_report/v2/bulk_message body {} → **400 "Cannot read properties of undefined (reading 'length')"** (internal JS error shown).
2. POST /lmd/prfsrv/messages/v2/eoc/bulk_message body {"eocList": []} → **500 "params missing"**.
3. POST /lmd/prfsrv/group/v1/message body {} → **500 "params missing"**.

**Expected**
Input mistakes → 400 with a clear message (e.g. "list is required"); a real 500 shows only "Internal Server Error"; no internal error text.

**Actual**
As above. OK: invalid JSON → 400 "Invalid JSON request body"; bad broadcast id → 400 "Invalid broadcast id".

**Attachments:** files in this folder.
