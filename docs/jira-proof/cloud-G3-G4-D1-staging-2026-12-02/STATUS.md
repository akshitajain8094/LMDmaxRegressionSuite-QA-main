# C5, C6, D1, G3, G4 – status (staging, 2 Dec 2026)

Evidence: `log.txt` in this folder. Everything created was deleted (cloud folders, driver document, broadcast).

| # | Case | API | UI | Status | Note |
|---|---|---|---|---|---|
| C5 | Uploads | ✅ | not rechecked | **Pass (API) – fix confirmed** | Retest after Ravi's fix (30 Nov 6:52 PM). Folder upload "C5 nested/level2/deep.txt" now keeps the full path (C5_nested_…/level2/deep_….txt) – on 30 Nov "level2" was dropped. File without extension stored as "README". Upload into another ownership's folder id → 404 "Folder not found", nothing added, no orphan. |
| C6 | Download non-Latin file names | ✅ | not rechecked | **Pass (API) – fix confirmed** | "résumé.pdf", "履歴書.pdf", "резюме.pdf" stored and listed with the right names; download header `filename*=UTF-8''r%C3%A9sum%C3%A9.pdf` etc. (on 30 Nov stored as "rÃ©sumÃ©.pdf"). |
| D1 | Driver documents are scoped | ✅ | – | **Pass (API)** | Test document on DYY1 driver Jordan Whitaker (38267, Chat Account0). As arth (other ownership): list → 403 "Driver not accessible", download by id → 403, delete → 403, rename → 400 (not changed); owner still has it. LMD Cloud: arth downloading a DYY1 cloud file → 403 "Report not accessible". Not covered: "a driver sharing the same driver id" (no such pair known). |
| G3 | Secondary broadcasts | ✅ | ✅ | **Pass (step 3 partly)** | UI, two tabs, broadcast to 56 AQWA drivers (secondary sends blocked by the dev allowlist – checked first: Chad → failed -1): tab 1 "Shift at 6" → 200; tab 2 "shift   AT 6" 0.15 s later → **400 "Message is already being sent"** shown in tab 2; the thread has only the one "Shift at 6" ✅. Image only (sent from the UI) → chat list shows **"image"** (UI and API) ✅. Retry: thread shows "Message sent to 0/4" (every secondary send fails at the allowlist), Retry → 200, resent to all 4 (all were failed, so "only the failed driver" cannot be shown here); list preview after Retry not blank ✅. Correction: the 1 Dec API test marked Fail used a 4-driver broadcast that finished too fast for the guard. Screenshots G3-step1-tab2.png, G3-step2-list.png, G3-step3-*.png |
| G4 | Sub-account stations | partly | – | **Partly / needs info** | All secondary-number sends ended **failed, Twilio error -1** (Chad's real number too) – consistent with "a send blocked by the dev allowlist shows as failed" ✅. Not checked: which station uses a Twilio **sub-account**, and that its status/inbound callbacks are accepted – needs the station name and an inbound SMS. |

Primary vs secondary: the primary broadcast list shows an EMPTY preview for an image-only broadcast (B12 fail), the
secondary shows "image".
