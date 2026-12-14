# Jira draft: Chat App Messaging 2.4.9: 5 checklist items blocked, need dev support

**Project:** PWA · **Type:** Task · **Priority:** Medium · **Assignee:** Chandra Shekar
**Branch / commit:** feature/chat-messaging-status-contract · f8eeed5d
**Environment:** staging, station AQWA (578)
**Tested:** 7 Dec 2026, as the LMD chat app (app-type 6) and the web (app-type 2)

## Summary
Checklist result: 23 Pass, 0 Fail, 5 Blocked (28 items).

These 5 items can't be tested on staging. Four need a server answer that staging never gives (504, a 207 on resend, or "awaiting confirmation"). One needs dark mode, which is commented out in the app. Please provide the mocks or build changes listed below so QA can finish them.

## Blocked items

| # | Item | Why it can't be tested | Needed from dev |
|---|---|---|---|
| M-08 | Broadcast create: delivery cannot be confirmed (504) | `create_broadcast` never returns 504 on staging | A way to make `POST /messages/v3/create_broadcast` return 504 (mock flag or test build) |
| M-16 | Resend reaches only some drivers (207) | Needs a driver who failed before and is reachable now; every resend on staging gives either 200 or 422 | A mocked 207 answer on `POST /messages/v3/resend_broadcast` |
| M-18 | Nothing to resend yet: deliveries awaiting confirmation | Deliveries are confirmed within seconds, so the "awaiting confirmation" state can't be caught | A mocked "awaiting confirmation" answer on `resend_broadcast` |
| M-20 | Resend cannot be confirmed (504 / timeout) | `resend_broadcast` never returns 504 on staging | A mocked 504 / timeout on `POST /messages/v3/resend_broadcast` |
| M-28 | Toast readability in light and dark mode | Dark mode code is commented out in the app | A build with dark mode enabled |

The 504 parts of **M-13** (broadcast send) and **M-22** (HR broadcast send) are also untested and need the same 504 mock. Their other parts pass.

## Acceptance
- Each blocked item can be triggered on staging or in a test build.
- QA retests M-08, M-16, M-18, M-20 and M-28, plus the 504 parts of M-13 and M-22. The app shows the expected toast and doesn't send twice.

## Attachments
- QA-REPORT.md: full item-by-item results
- CHECKLIST-REMARKS.md: sheet remarks
- chat-rerun.json (chat app) and web-rerun.json (web): API answers that show what staging returns today
- hr-apptype6.json and hr-apptype2.json: HR line results (M-22 / M-23)
