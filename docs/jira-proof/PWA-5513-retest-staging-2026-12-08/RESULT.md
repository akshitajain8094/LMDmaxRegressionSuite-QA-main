# PWA-5513 retest: staging, 8 Dec 2026 11:15 UTC

**Delivered case.** Owner (arth), station DYY6 477, driver Chad Elnahal 33256 (QA phone, allowlisted, opted in). Write-up sent from chat (`sent_from: message`, channel sms).
- `POST /lmd/prfsrv/e-signature/v2/create` → **200 "Success"**, `failed_records: []`, status "sent".
- Chad's chat: "QA check - please ignore (PWA-5513) Link :- https://staging.performance…" at 11:15:50, status **delivered**.
- The test write-up was deleted afterwards (still "sent").

**Failed case** (same day, PWA-5490 run, driver Jordan Whitaker, not allowlisted).
- create → **422 "All e-signature messages failed to send"**, not 207. The write-up is still saved.

Result: **Pass.** A successful send answers 200 and the link appears in the chat as delivered. When every message fails, the answer is now 422 with the reason, not a 207.
Not checked: driver 40771 from the ticket, and the toast in the web UI.
