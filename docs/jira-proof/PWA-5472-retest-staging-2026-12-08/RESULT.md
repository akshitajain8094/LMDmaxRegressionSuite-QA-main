# PWA-5472 retest: staging web, 8 Dec 2026 (~04:46 UTC)

Account: owner (arth), station DYY6 (477), Reports → Weekly → Current Scorecard Report, week 47.

1. Channel list next to Send: only **SMS Chat** ticked (In-App Chat and Email off). See 2-channels.png.
2. Selected 1 driver: Chad Elnahal (A3D7TKWA5X4ZCT). See 4-chad-selected.png.
3. Popup: "You're about to share the Current Scorecard Report with 1 drivers through SMS Chat." See 5-popup.png.
4. Send → request `POST /lmd/prfsrv/scorecard/v2/send-bulk-link` with `send_option: ["sms"]` only → **204**.
5. The app opened SMS Chat. Chad's message "Hi Chad Elnahal, Please check your performance metrics for…" was sent at 04:46:20 UTC, status **delivered**. See 6-after-send.png.
6. No "could not be sent in In-app Chat … LMD Drive App access" warning was shown.

Result: **Pass.** The link is sent only by SMS and delivered.

Notes:
- The toast had already closed by the time the screenshot was taken, so its text was not captured.
- The send screen opened with 6 drivers already selected. "Remove All" was used before picking Chad.
- Station 578 (AQWA): Chad is not assigned there ("This driver is not assigned to the selected station").
