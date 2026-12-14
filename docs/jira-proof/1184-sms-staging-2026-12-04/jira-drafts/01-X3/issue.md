# Scorecard link opens another driver's scorecard – the key alone picks the record and the transporter id is ignored

Priority: High  
Type: Bug  
Project: PWA

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: X3 (Scorecard link, empty upload, names) – #1220, #1208, #1194.

**What went wrong**
The scorecard link texted to driver Chad Elnahal (station 477, transporter A3D7TKWA5X4ZCT, week 202647) opens **alyssa caceres'** scorecard (transporter A36HI1M57TVKN0). With the link's key, any transporter id in the URL (even a made-up one) returns the same alyssa scorecard. The key is only 6 digits.

**Steps to reproduce**
1. Open the scorecard link Chad received on 4 Dec 2026 08:55 UTC: `/scorecard-link/477/A3D7TKWA5X4ZCT/202647/<key>` (full link is in Chad's SMS thread on station 477). Alyssa caceres' scorecard opens.
2. `GET /lmd/prfsrv/scorecard/v1/get-link-data/477/x/202647/<key>` (also NOSUCHDRIVER, ARMVQWI17ZJKC) → 200 with the same alyssa data.
3. Logged in as the station owner on 477: `GET /scorecard/v1/get-link-data/477/A3D7TKWA5X4ZCT/202647` → alyssa caceres. On 578 the same transporter id correctly returns Chad. `477/x/202647` → 404.

**Expected**
The link opens only the scorecard of the driver it was sent to; a transporter id that does not match the key is refused.

**Actual**
Wrong driver's scorecard is shown to the driver; the transporter id in the link is not checked against the key.

**Also checked (OK):** company with no scorecard data (744) → 404 "Scorecard data not found for this driver"; week with no data → 404; wrong key → 400 "Invalid scorecard key".

**Attachments:** files in this folder.
