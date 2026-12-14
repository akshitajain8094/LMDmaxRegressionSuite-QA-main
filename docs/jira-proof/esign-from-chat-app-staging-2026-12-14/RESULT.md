# E-signature from the LMD Chat app – staging, 14 Dec 2026

- **How:** API as the LMD Chat app (`app-type: 6`), arth (owner), station DYY6 (477). Driver: Chad Elnahal 33256 only (user OK).
- **Result: PASS** – a write-up e-signature can be sent, found and resent from the chat app.

| Step | Result |
|---|---|
| Sign in as the chat app, select DYY6 | 200, owner |
| Write-up types `GET /management_types/v1/get_management_types?type=writeup` | 200 (Speeding, Seatbelt, …) |
| `POST /e-signature/v2/create` (write-up, SMS) | 200 "Success", no failed channels, status sent, id 6b1fb5542222399250443db6 |
| Read back `GET /e-signature/v1/<id>` | 200, Chad, write-up, sent, channel sms, sign link present |
| In e-signature report | Yes |
| `POST /e-signature/v2/resend` (sms) | 200 "Success", no failed channels |
| Clean-up `DELETE /e-signature/v1/<id>` | 200; read after → 404 "Report not found" |

Note: `get_management_types` without `?type=` gives 400 "Params missing"; `type=write-up` gives 400 (enum is `writeup`).

Not checked here: that the 2 SMS reached Chad's phone (RingCentral), and the chat app's own screens (device).
