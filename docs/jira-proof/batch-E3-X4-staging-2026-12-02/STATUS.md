# E3, E4, E5, R1, X1–X4 – status (staging, 2 Dec 2026)

Station: AQWA 578 (arth) for uploads. Evidence: `log.txt` in this folder. Thresholds, week 42 and the 20 Oct
working-device report were uploaded again at the end.

| # | Case | API | UI | Status | Note |
|---|---|---|---|---|---|
| E3 | Thresholds kept after a week upload | ✅ | – | **Pass** | fico_score threshold 800 → 790 and "delivered" turned off, then week 42 uploaded again → all 15 metrics exactly as configured (790, delivered still off). Thresholds put back after. Still open from the earlier run: non-number value accepted (BUG-API-015). |
| E4 | Replace a week with fewer drivers | ✅ | – | **Pass** | Week 42 (140 rows, 8 rated) replaced with a 118-driver file → the 55 dropped drivers have **no Week 42 rating left**; 6 rated after; refresh done within 20 s. Week 42 restored (140 rows). |
| R1 | Working-device rate counts only Y/N | ✅ | – | **Pass (API)** | 20 Oct file with 3 rows set to X / blank / Unknown, Y 6, N 26 → dashboard `working_devices.total` = **32** (only the Y/N rows). Note: 20 Oct had no working-device data before; the original file was uploaded to "restore", so that date now has data. |
| X1 | Login / roles | ✅ mostly | ✅ mostly | **Pass with known bugs** | Owner (arth), admin (gyani, 50 permissions, 477/578) and limited admin (ma5@burgs, AQWA only) log in on web (app-type 2) and app (app-type 1) with the right role and stations. Login suites: 84 pass, 13 fail – 10 are known bugs (BUG-API-027, 014, 026; BUG-UI-001, 004, 006, 003, 005, 002 ×2) and 3 are the OTP change (unregistered email / mobile / upper-case email get 200 "otp sent" instead of 404). |
| X2 | AI driver questions scoped | ✅ partly | – | **Partly** | Unanswered-question list for arth and Chat Account0: both empty (no data to compare). arth asking for DYY1 (company_id/station_id 541) → **403** ✅. Realtime topics not tested. |
| X3 | Associated names normalised | ⚠️ | – | **Partly** | Saving "  QA Assoc NAME Test  " on Marsqa Driver 41402 (mars) → 200, but the stored value cannot be read through any API we can reach. On driver create the server stored "marsqa_driver" (trimmed, lower-case, spaces → "_"). Needs a UI look at the Link Driver popup or a DB check. |
| E5 | Weekly email + scorecard report | – | – | **Not run** | Needs the weekly email to be sent (`send_mail` sends real emails) – waiting for your OK / a test recipient. |
| X4 | Deploy / scale-in | – | – | **Not run** | Needs a deploy or scale-in window from dev. |
