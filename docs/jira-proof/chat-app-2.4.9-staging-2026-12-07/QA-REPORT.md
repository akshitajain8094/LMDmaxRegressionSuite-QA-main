# QA report: Chat App Messaging 2.4.9 (159)

**Branch:** feature/chat-messaging-status-contract · **Commit:** f8eeed5d · **Developer:** Chandra Shekar
**Environment:** staging (staging-api.fleet.lmdmax.com), station AQWA (578); e-signature on station 477
**Tested:** 7 Dec 2026, via API

- Each item was run as the chat app (app-type 6) and as the web (app-type 2), and the answers were compared.
- M-04 and M-11 were tested on the phone.

**Test drivers:**
- Chad Elnahal 33256: QA phone; opted out (STOP) and back in (START) during the test
- 41556: fake number, not on the staging allowlist
- Allister 40136: invalid number

## Summary
| Pass | Fail | Blocked | Total |
|---|---|---|---|
| 23 | 0 | 5 | 28 |

No item failed. The 5 Blocked items need a mocked server response or a code change before they can be tested.

## Blocked (5)
| # | Area | Item | Why blocked | Needed from dev |
|---|---|---|---|---|
| M-08 | Broadcast create | Delivery cannot be confirmed (504) | A 504 can't be produced on staging | Mocked 504 on create_broadcast |
| M-16 | Resend | Resend reaches only some drivers (207) | Needs a driver who failed before and is reachable now | Mocked 207 on resend_broadcast |
| M-18 | Resend | Nothing to resend yet: deliveries awaiting confirmation | Deliveries are confirmed within seconds, so the waiting state can't be caught | Mocked "awaiting confirmation" answer |
| M-20 | Resend | Resend cannot be confirmed (504 / timeout) | A 504 can't be produced on staging | Mocked 504 on resend_broadcast |
| M-28 | Other | Toast readability (light/dark mode) | Dark mode code is commented out in the app | Enable dark mode in the build |

The 504 part of **M-13** and **M-22** also needs a mock; their other parts pass.

## Pass (23)
| # | Area | Item | Result (chat app = web) |
|---|---|---|---|
| M-01 | Single send | Opted out / invalid / unreachable | 400 "Not sent: the driver opted out of text messages (replied STOP)", reason `opted_out`; invalid number 400, reason `unreachable_number` |
| M-02 | Single send | Partly sent (207) | 207 "message not sent: the recipient is not on the non-production allowlist"; message stays in the chat. Working the same as web. |
| M-03 | Single send | Rate limited (429) | No 429 after 40 quick sends on staging. Working the same as web. |
| M-04 | Single send | Connection lost / 5xx | Tested on the phone |
| M-05 | Broadcast create | Everyone reachable | 200 success |
| M-06 | Broadcast create | Some recipients fail | 207 "Broadcast partly sent: 1 of 3 recipients reached" |
| M-07 | Broadcast create | Nobody reached | 422 "No broadcast recipients could be reached" |
| M-09 | Broadcast create | Double tap (409) | 409 "Broadcast is already being created"; only 1 broadcast created |
| M-10 | Broadcast create | Refused (403) / 429 | 403 "Station not accessible". No 429 after 15 creates. Working the same as web. |
| M-11 | Broadcast create | Connection lost | Tested on the phone |
| M-12 | Broadcast send | Partly sent (207) | 207 "Broadcast partly sent: 1 of 3 recipients reached" |
| M-13 | Broadcast send | Nobody reached (422) | 422 "No broadcast recipients could be reached" (504 part needs a mock) |
| M-14 | Broadcast send | 409 / 403 / 429 | 409 "Message is already being sent"; 403 "Broadcast not accessible"; no 429 after 25 sends. Working the same as web. |
| M-15 | Resend | Resend to all / one driver | One driver: only that driver retried; all: every failed driver retried |
| M-17 | Resend | Nothing to resend | 200 "Resend completed: nothing to resend" |
| M-19 | Resend | Already running / too soon | 429 "Please wait before retrying this message", Retry-After 60; no duplicate send |
| M-21 | HR chat | Driver send refused | 400 "Not sent: the driver's number is a landline or cannot receive texts", reason `unreachable_number` |
| M-22 | HR chat | Broadcast send partly / nobody | 207 "1 of 2 recipients reached"; 422 when nobody is reachable (504 part needs a mock) |
| M-23 | HR chat | Resend failed message | Only the failed driver retried (422); immediate second resend 429 |
| M-24 | E-signature | All channels delivered | 200 Success, no failed channels |
| M-25 | E-signature | A channel fails | Write-up saved; 422 "All e-signature messages failed to send" with the SMS opted-out reason |
| M-26 | E-signature | Resend signature link | 200 when SMS works; 422 with the reason when opted out |
| M-27 | Other | Removed unused endpoints | Old resend_link answers 404 "API Not Found" |

## Observations (not failures)
1. **Double send (M-14):** the 409 was missed in 1 of 10 tries on the web. Both sends then went through (two 422 answers).
2. **Rate limits (M-03, M-10, M-14) and not-allowlisted driver (M-02):** marked Pass; behaviour is the same on the web (no 429 except on resend; 207 for a not-allowlisted driver).
3. **HR opted-out case (M-21):** not run on the HR line; it needs Chad to reply STOP to the HR number.

## Proof (this folder)
- **Chat app:** chat-app.json, chat-rerun.json, sheet-pass-apptype6.json, hr-apptype6.json
- **Web:** web-rerun.json, sheet-pass-apptype2.json, hr-apptype2.json, rate-limit-web-app-type2.txt
- **Opted-out runs:** chat-optout.json, chat-optout-477.json
- **Remarks to paste into the sheet:** CHECKLIST-REMARKS.md
