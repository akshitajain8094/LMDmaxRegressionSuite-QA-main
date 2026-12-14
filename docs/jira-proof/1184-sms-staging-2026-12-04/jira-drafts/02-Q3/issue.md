# User from another company can read a driver's SMS thread, including phone-number change history

Priority: High  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: Q3 (Logs and Redis metrics – cross-company access) – #1065, #1218, #1227.

**What went wrong**
A user logged in to a different company (allchat575, stations 541/542/295) can read the SMS thread of driver Chad Elnahal (33256), who belongs to station 477 of another company. The answer is 200 "All messages received successfully" and includes his phone-number change history.

**Steps to reproduce**
1. Log in as a user of company A (allchat575) and switch to station 541.
2. `GET /lmd/prfsrv/messages/v3/get_message?driver_id=33256&offset=0&limit=2` (33256 belongs to company B, station 477).
3. → 200 with company B's driver messages, e.g. "Unknown changed ${driver_name}'s phone number from 9295331164 to 9295331165".
4. For comparison, with the same login: `/perf_driver/v3/drivers/33256` → data null; `/e-signature/v1/get_report?driver_id=33256` → []; `/call_out/v2/attendance?driver_id=33256` → [].

**Expected**
403 or an empty result when the driver is not in the user's company/stations (and the access is logged).

**Actual**
200 with the other company's driver thread.

**Side issue in the same answer:** timeline text shows the raw placeholder `${driver_name}` and "Unknown" as the person who made the change.

Note: server-side logging and Redis metrics parts of Q3 need pod logs (not visible to QA).

**Attachments:** files in this folder.
