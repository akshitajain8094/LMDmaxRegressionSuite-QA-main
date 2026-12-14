# G3 Secondary chat → Broadcast – retest 4 Dec 2026 – tested by Akshita

| Step | Where | Result | Evidence |
|---|---|---|---|
| 1. Two tabs: tab 1 "Shift at 6", tab 2 "shift   AT 6" 0.15 s later | Staging AQWA 578 (arth), new QA secondary broadcast with **56 drivers** (the staging allowlist blocks secondary sends – checked first: Chad → failed −1, so nobody got an SMS) | ✅ **Pass** – tab 2 → **400 "Message is already being sent"**, shown as a toast; tab 1 → 200. Thread (API) has **one** "Shift at 6" to 56 drivers, no "shift AT 6" | `staging-tab1-after-send.png`, `staging-tab2-after-send.png`, log.txt |
| 2. Image only (no text) | Staging, same broadcast (UI) | ✅ **Pass** – send 200; chat list preview **"image"** (UI and API) | `staging-list-after-image.png` |
| 3. Wrong-number driver → red "Message sent to X/Y" → Retry → only the failed driver resent, preview not blank | **Prod** testsensorai, DYY6 32, new QA secondary broadcast: Andres 216599 (QA phone 929-533-1165) + Andres 73141 (324-234-3243) | ⚠️ **Partly** – red **"Message sent to 0/2"** (rgb 255,72,66) ✅; Retry → `resend_broadcast` 200, resent to both (both had failed) ✅; preview after Retry = the message text, not blank ✅. **"Only the failed driver" cannot be shown: every send from the prod secondary number fails with Twilio error 21660** (also for the QA phone) | `prod-before-retry.png`, `prod-after-retry.png`, `prod-list-after-retry.png` |

## New prod finding
Secondary number **+1 908-676-7705** (DYY6 32 / ABS 2193): every SMS fails with **Twilio 21660** (the "From" number is
not on the Twilio account); images fail with 21606. The 3 Dec prod G3 sends (Pedro / Andres) failed the same way. Nobody
can receive messages sent from the secondary chat on this station.

## Notes
- Step 3: my script pressed Retry **twice** (a confirm click matched the Retry button again). Both resends went only to the 2 QA drivers and failed at Twilio.
- Test broadcasts deleted: staging 6b1247c62c627091ef033235, prod 6b12484db3f45328995de9a2.
- "+1653…" wrong-number driver: none exists on prod DYY6; Andres 73141 was used (your choice).

## Step 3 redone – prod arth, LMDPAPAYA 2523, PRIMARY broadcast (user OK; arth's stations have no secondary number)
QA broadcast "QA G3 retry primary 1796361049698": Chad Elnahal 216585 (QA phone) + riya 232431 (232-323-2323, wrong number).

| Check | Result |
|---|---|
| Send | Chad **delivered**, riya **failed – Twilio 21211** (invalid number) |
| Red "Message sent to X/Y" | ✅ "Message sent to **1/2**" in red (rgb 255,72,66) – `prod-arth-before-retry.png` |
| Retry (pressed **once**) | ✅ `resend_broadcast` 200 "Resend completed", **totalSent 1, only driver 232431 (riya)**; Chad got nothing new (still 1 message). New broadcast row: to [232431] |
| List preview after Retry | ✅ not blank: "QA check - please ignore (G3 retry test, primary)" (API; the UI list step hit a page-helper locator, `prod-arth-chat-page-after-retry.png`) |

**Step 3: Pass** (on a primary broadcast – the Retry is the same feature; secondary still blocked by Twilio 21660). Broadcast deleted.
