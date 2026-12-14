# LMD Chat app (app-type 6) messaging: server answers on PROD, 9 Dec 2026

- **Run as:** arth (owner), LMDPAPAYA 2523, header `app-type: 6`.
- **Drivers:** real SMS only to Chad 216585. "Unreachable" is the fake driver 238306 (fictional 555 number), active only during the run.
- **Scope:** checks the server answers the app depends on (status, message, reason, Retry-After). **The app's toasts and screens need a check on the phone.**
- **Clean-up:** all test broadcasts deleted (204).
- **Raw results:** `chatapp-prod.json`.

| # | Server result on prod | Status (API) |
|---|---|---|
| M-01 | Fake (invalid number): **400 "Not sent: the driver's phone number is not a valid mobile number", reason `invalid_number`**. Opted-out tested in S2: 400 "…opted out of text messages (replied STOP)". Chad: 200. | Pass |
| M-02 | A single partly-sent (207) can't be produced for real | Not tested (needs mock) |
| M-03 | 25 quick sends to the fake gave 400 each and **no 429**. The limit wasn't reached with refused sends; it wasn't tried with real sends so Chad isn't spammed. | Not produced |
| M-04 | Connection lost / 5xx is app-side (airplane mode) | Phone test |
| M-05 | Create to Chad only: 200 "success" | Pass |
| M-06 | Chad + fake: **207 "Broadcast partly sent: 1 of 2 recipients reached"** | Pass |
| M-07 | Fake only: **422 "No broadcast recipients could be reached"**, broadcast saved | Pass |
| M-08 | 504 needs a mock | Not tested |
| M-09 | Two creates at once: 422 + **409 "Broadcast is already being created"** (one broadcast) | Pass |
| M-10 | Recipient of another company (722): **403 "Station not accessible"**. 12 quick creates: all 422, no 429 reached. | Pass (403); 429 not produced |
| M-11 | Connection lost is app-side | Phone test |
| M-12 | Text and image in a mixed broadcast: **207 "1 of 2 recipients reached"** | Pass |
| M-13 | Broadcast where nobody is reachable: **422**. 504 needs a mock. | Pass (422) |
| M-14 | Unknown / other broadcast: **403 "Broadcast not accessible"**. Two sends at once to the nobody-reachable broadcast: **422 + 422 (no 409)**; on a mixed broadcast 409 "Message is already being sent" does come (prod checklist M17). 12 quick sends: no 429. | Pass with note |
| M-15 | Resend to one driver (fake) and to all: **422 with per-driver reason** (`responses[].error`) | Pass |
| M-16 | Resend partly (207) needs 2 failed drivers where one can now be reached | Not tested |
| M-17 | Resend of a message Chad already got: **200 "Resend completed: nothing to resend"** (totalSent 0) | Pass |
| M-18 | "Awaiting confirmation" case not produced (Chad's delivery was already confirmed) | Not tested |
| M-19 | Two resends at once: 422 + **409 "Message is already being sent"**. Again right away: **429 "Please wait before retrying this message", Retry-After: 60** | Pass |
| M-20 | 504 / timeout needs a mock | Not tested |
| M-21, M-22, M-23 | Secondary send and create: **400 "Twilio number not found"**. 2523 has no secondary (HR) number on prod. | Blocked |
| M-24, M-25, M-26 | E-sign (tested earlier on prod, app-type 2): all channels 200; failed channel 207 / 422 with failed_records; resend 200 | Pass (API) |
| M-27 | Removed endpoints return 404 (prod checklist S7, M3); heads, list and image sends work | Pass |
| M-28 | Toast readability | Phone test |

**Other endpoints:** get_broadcast_delivery_status 200 (returns that message); edit_broadcast 200 (renamed); delete_broadcast 204.
