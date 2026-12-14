# Bug report: Chat App Messaging 2.4.9 (159)

**Branch:** feature/chat-messaging-status-contract · **Commit:** f8eeed5d · **Developer:** Chandra Shekar
**Environment:** staging, station AQWA (578)
**Tested:** 7 Dec 2026 via API, as the chat app (app-type 6) and the web (app-type 2)

**Result: 23 Pass, 0 Fail, 5 Blocked (28 items).**
- **Bug:** 1 open, medium priority.
- **Blocked:** 5 items need help from the dev.

---

## BUG-01: Double send in a broadcast is not always blocked on the web (409 missing)
**Priority:** Medium · **Related item:** M-14 · **Project:** PWA

**Steps**
1. Open a broadcast (station 578).
2. Send the same message twice at the same moment: two `POST /messages/v3/broadcast` calls with the same broadcast_id and text, sent in parallel.
3. Repeat several times on the web (app-type 2) and on the chat app (app-type 6). The web was tried 25 times and the chat app 15 times.

**Expected:** the second send is refused with 409 "Message is already being sent", and only one message is sent.

**Actual:** in a miss, both sends are processed (422 + 422 with these test drivers), so the message goes out twice.

| Run (7 Dec, UTC) | Web (app-type 2) | Chat app (app-type 6) |
|---|---|---|
| ~12:20, 5 tries | 4 blocked, **1 miss** (try 1) | 5 blocked |
| ~12:50, 10 tries | 10 blocked | — |
| ~12:55, 10 tries | 6 blocked, **4 misses** (tries 1–4 in a row) | 10 blocked |
| **Total** | **20 of 25 blocked, 5 misses** | 15 of 15 blocked |

- An earlier chat-app run with a 30 ms gap between the two sends was also missed (422 + 422).
- LMD chat app with real delivery (13:09 UTC): a broadcast to Chad + 41556 was double-sent 5 times. Every pair was 207 + 409, Chad got exactly 1 copy of each message (status delivered), and there were no duplicates. So the misses are seen on the web only.
- The misses came at the start of a run: the first sends into a freshly created broadcast.

**Impact:** a fast double tap on the web can send a broadcast message twice.

**Proof:** double-send-web.txt (all runs), chat-rerun.json, web-rerun.json, dbl.js (repeat test)

---

## Blocked: needed from the dev
| # | Item | Why blocked | Needed |
|---|---|---|---|
| M-08 | Broadcast create: delivery cannot be confirmed (504) | A 504 can't be produced on staging | Mocked 504 on `create_broadcast` |
| M-16 | Resend reaches only some drivers (207) | Needs a driver who failed before and is reachable now | Mocked 207 on `resend_broadcast` |
| M-18 | Nothing to resend yet: deliveries awaiting confirmation | Deliveries are confirmed within seconds | Mocked "awaiting confirmation" answer |
| M-20 | Resend cannot be confirmed (504 / timeout) | A 504 can't be produced on staging | Mocked 504 on `resend_broadcast` |
| M-28 | Toast readability (light/dark mode) | Dark mode code is commented out in the app | Enable dark mode in the build |

The 504 parts of M-13 and M-22 need the same mocks.

---

## Checked and accepted (Pass, works the same as the web)
These were raised as questions and are marked Pass because the chat app and the web behave the same:
- **M-03, M-10, M-14:** no 429 on single send, broadcast create or broadcast send. Only resend is rate limited (429, Retry-After 60).
- **M-02:** a driver not on the staging allowlist gets 207 "message not sent: the recipient is not on the non-production allowlist", and the message is saved.

Full item-by-item results: QA-REPORT.md. Remarks for the sheet: CHECKLIST-REMARKS.md.
