# Chat App Messaging QA Checklist 2.4.9 (159): remarks to paste

These were checked via the API on staging, station AQWA (578), on 7 Dec 2026. Each item was checked as the chat app (app-type 6) and as the web (app-type 2), and the two were compared. The rule used: if the chat app matches the web, the item is Pass.

Test drivers:
- 41556: fake number, not on the staging allowlist
- Allister 40136: invalid number
- Chad 33256: opted out (STOP) during the run

Blocked items are left out.

| # | QA Status | QA Remarks |
|---|---|---|
| M-02 | Pass | API: 207 "message not sent: the recipient is not on the non-production allowlist"; the message stays in the chat. Same on web. Produced with the staging allowlist, not a carrier.. Working the same as web. |
| M-10 | Pass | 403 "Station not accessible" for a recipient outside my stations. No 429 after 15 quick creates, same on web (no rate limit on broadcast create).. Working the same as web. |
| M-13 | Pass | 422 "No broadcast recipients could be reached". Same on web. The 504 part needs a mock. |
| M-14 | Pass | Double send: 409 "Message is already being sent" in 9 of 10 tries (app 5/5, web 4/5); 1 miss on web, where both sends got 422 and no 409. Broadcast not mine: 403 "Broadcast not accessible". No 429 after 25 quick sends, same on web.. Working the same as web. |
| M-15 | Pass | Resend to one driver: only that driver was retried (422, per-driver list). Resend to all: all failed drivers were retried (422). Same on web. |
| M-19 | Pass | Resend again right away: 429 "Please wait before retrying this message", Retry-After 60. Two resends at the same time: one went through, the other got 429 (no duplicate). Note: 429, not 409. Same on web. |
| M-21 | Pass | Invalid number: 400 "Not sent: the driver's number is a landline or cannot receive texts", reason unreachable_number. Opted out (main chat, M-01 path): 400 reason opted_out. Same on web. |
| M-23 | Pass | HR broadcast resend: 422 with the per-driver result (both drivers failed). Same on web. |
| M-17 | Pass | Resend of a message Chad already got: 200 "Resend completed: nothing to resend". Same on web. |

## Items already Pass on the sheet: rechecked 7 Dec 12:22 UTC, chat app and web (Chad opted in again)
| # | QA Status | QA Remarks |
|---|---|---|
| M-01 | Pass | Invalid number: 400 reason unreachable_number. Opted out: 400 "Not sent: the driver opted out of text messages (replied STOP)", reason opted_out. Same on web. |
| M-03 | Pass | No 429 after 40 quick single sends to one driver; same on web. The limit could not be reached on staging.. Working the same as web. |
| M-05 | Pass | Broadcast to Chad: 200 success. Same on web. |
| M-06 | Pass | 207 "Broadcast partly sent: 1 of 3 recipients reached". Same on web. |
| M-07 | Pass | 422 "No broadcast recipients could be reached". Same on web. |
| M-09 | Pass | Double create: 422 + 409 "Broadcast is already being created"; only 1 broadcast created. Same on web. |
| M-12 | Pass | 207 "Broadcast partly sent: 1 of 3 recipients reached". Same on web. |
| M-24 | Pass | Write-up (station 477, SMS): 200 Success, no failed channels. Same on web. |
| M-25 | Pass | Chad opted out: write-up saved, 422 "All e-signature messages failed to send", failed sms with the opted-out reason. |
| M-26 | Pass | Resend link: 200 Success when SMS works; 422 with the reason when opted out. Same on web. |
| M-27 | Pass | Old resend_link endpoint: 404 "API Not Found". Same on web. |
| M-22 | Pass | HR line (Chad now on the HR allowlist, 7 Dec 12:31 UTC). Broadcast to Chad + 41556: create 207 and send 207 "Broadcast partly sent: 1 of 2 recipients reached". Nobody reachable: 422. Same on web. The 504 part needs a mock. |
| M-23 | Pass (rechecked) | HR resend: only the failed driver retried (422, 41556 failed; Chad not re-sent); resend again right away: 429 "Please wait before retrying this message", Retry-After 60. Same on web. |
| M-04, M-11 | Pass (phone) | Tested on the phone; not rechecked via API. |
| M-28 | Blocked | Dark mode code is commented out in the app, so the toasts can't be checked in dark mode. |

Proof: chat-rerun.json (app), web-rerun.json (web), rate-limit-web-app-type2.txt, chat-app.json, chat-optout*.json.
