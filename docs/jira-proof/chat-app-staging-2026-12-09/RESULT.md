# LMD Chat app (app-type 6): API routes on STAGING, 9 Dec 2026

- **Run as:** arth (owner), station 477, header `app-type: 6`.
- **Drivers:** real SMS only to Chad 33256. The fake 41555 is the unreachable driver: it isn't on the non-production allowlist, and it was active only during the run.
- **Raw results:** `run/chatapp-prod.json` (main), `run/secondary.json` (secondary routes). The file name comes from the copied prod script.
- **Clean-up:** all test broadcasts deleted (primary 204, secondary 204).
- **Same checks on prod (this morning):** `../prod-checklist-2026-12-09/chat-app/RESULT.md`.

| Route | Staging result | Status |
|---|---|---|
| POST /messages/v3/send_message | Chad 200 "Message Sent Successfully"; fake 207 "not on the non-production allowlist" | Pass |
| POST /messages_secondary/v1/send_message | Fake 207 (allowlist) | Pass |
| POST /messages/v3/create_broadcast | Chad only 200; Chad + fake 207 "partly sent: 1 of 2"; fake only 422 "No broadcast recipients could be reached"; double create 422 + **409 "Broadcast is already being created"**; driver of another station 403 "Station not accessible" | Pass |
| POST /messages/v3/broadcast | Mixed text 207, mixed image 207; nobody reachable 422; not own 403. **Double send → 422 + 422, no 409** (same as prod) | Pass, with a note |
| POST /messages/v3/resend_broadcast | One driver / all in mixed 422 (fake refused); all reachable 200 "nothing to resend"; two at once 422 + **409 "Message is already being sent"**; again right away **429 "Please wait before retrying", Retry-After 60** | Pass |
| GET /messages/v3/get_broadcast_delivery_status | 200 with per-driver rows | Pass |
| PATCH /messages/v3/edit_broadcast | 200, new name | Pass |
| PATCH /messages/v3/delete_broadcast | 204 | Pass |
| POST /messages_secondary/v1/create_broadcast | Chad + fake → 422 (neither is allowlisted on the secondary number); the broadcast is still saved | Pass |
| POST /messages_secondary/v1/broadcast | 422; **double send 409 + 422**; not own 403; empty id 400 "params missing" | Pass |
| POST /messages_secondary/v1/resend_broadcast | 422; again right away 429 "Please wait before retrying" | Pass |
| PATCH /messages_secondary/v1/edit_broadcast | 200; not own 403 | Pass |
| PATCH /messages_secondary/v1/delete_broadcast | 204; delete again 403 "Broadcast not accessible" | Pass |

## Notes
1. **Double send is handled differently on the two numbers.** On the primary number, two sends at once to a broadcast nobody can reach both return 422, with no 409. The secondary number returns 409 + 422. Same as on prod. Ask the dev whether the primary should also return 409.
2. **429 limits:** staging gives 429 + Retry-After 60 on resend. 25 single sends and 12 creates/sends to the fake never hit 429 (the fake gets 207/422 instead).
3. A broadcast that reached nobody is still saved (secondary create 422 left one behind). Our cleanup now deletes it, but the app should show it as failed, not hide it.

## The new checklist (Driver chat history, MQTT, voice calling, login/session, general, smoke)
All of these items are phone checks: scroll and paging, live updates, network off/on, calls in foreground/background/killed, logout/login, gestures, icons, push, badges. The API routes above are what those screens call for sending and broadcasts; the routes pass. Run the checklist on the device.
