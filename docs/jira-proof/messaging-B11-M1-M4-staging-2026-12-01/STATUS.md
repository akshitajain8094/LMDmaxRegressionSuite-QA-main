# Messaging checklist – status (staging, 1–2 Dec 2026)

Environment: staging, station AQWA (578), owner arth@yopmail.com. Real SMS/MMS only to the approved test drivers:
Chad Elnahal 33256 (real number, QA RingCentral), janeil 37766, jjiaa 37762, Allister Allman 40136 (failing number).
Everything created (broadcasts, groups) was deleted after the run. Evidence: `log.txt` and the screenshots in this folder;
B6–B10 evidence in `../broadcast-B6-B11-staging-2026-12-01/`.

| # | Case | API | UI | Status | Note |
|---|---|---|---|---|---|
| B6 | Long broadcast in chunks | ✅ | ✅ | Pass | 1,540 chars → "(1/2)" + "(2/2)", in order, once, to all 4. To confirm: API counted (2/2) delivered 4/4 while a chunk was still "sent" (UI 3/4). |
| B8 | Resend only what was missed | ✅ | ✅ | Pass | Retry (UI) and Resend (API) went only to Allister (`totalSent 1`); others got nothing. "Fix the number" step not done (would text a real person). UI issue: floating CoPilot button covers Retry. |
| B9 | Edit and delete across stations | ✅ | ✅ | Pass | Rename/members 200 with updated broadcast; deleted from DYY6 → gone from AQWA, DYY6 and both; then 403. |
| B10 | Another ownership | ✅ | – | Pass | Brothers (518): details, history, delivery status, send, resend, edit, delete → all 403 "Broadcast not accessible"; nothing changed. |
| B11 | Broadcast history | ✅ | – | Pass | Busiest broadcast (9 sends): newest first, no gaps/repeats, v3 pages = full read; counts identical from AQWA and DYY6. |
| B12 | Attachment-only broadcast | ✅ | ⚠️ | **Fail (UI, minor)** | Image-only and PDF-only both accepted. Image → MMS attachment (PNG converted to .jpg); PDF → link in the text (`…cloudfront.net/message-attachment/578-…qasample.pdf`). Drivers' chat rows show "Image" ✅, but the **broadcast's own row shows an empty preview** (API `message: ""`, UI only name + time) – expected "image". Allister's image failed 21614 (not a mobile number). Screenshot: B12-image-preview.png |
| M1 | Delivery ticks and failures | ✅ | ✅ | Pass | Chad delivered (✓✓); Allister undelivered 30034, chat head `error: true` (red mark); both unchanged 60 s later. Screenshots M1-chad.png, M1-allister.png |
| M3 | Driver chat history paging | ✅ v4 / ⚠️ v3 | ⚠️ | **Check by hand** | API v4 cursor (used by the web app): 283 messages, newest first, no duplicates/gaps ✅. API v3 offset: real messages fine but paging never ends – even at offset 9000 it returns the same 7 "phone number changed" notes. UI: list is `column-reverse`; scrolled to the very top (scrollTop, wheel, PageUp) – **no older page was requested** (only the first 10). Could be the automation; please scroll Chad's chat by hand. Screenshot M3-scrolled.png |
| M4 | Inbound SMS | – | – | **Blocked** | Needs Twilio to deliver the same inbound twice and a text to an unowned number (dead-letter log). Steps below. |
| M5 | Chat list speed and unread counts | ✅ | ⚠️ | **Partly** | Chat list API 288 ms (23 chats), counts 277 ms; UI list opens fast. Unread was 0 everywhere, so "drops after reading" could not be checked – needs one inbound reply (e.g. from Chad's RingCentral). |
| M6 | Large photo and empty message | ✅ | ✅ | Pass | 6.9 MB 3000×2000 photo accepted, stored compressed (68.7 KB). Spaces-only: API 400 "Can not send empty message"; UI Send button stays disabled. |
| G1 | Create a group | ✅ | – | Pass | Only 1 distinct member → 400 "At least 2 group members must be selected (3 including the company)". [Chad, Chad, janeil] → 204, stored members: company + Chad + janeil (duplicate counted once). |
| G2 | Group attachment from LMD Cloud | – | ✅ | Pass (manual) | Verified by hand by QA on 2 Dec 2026: group message with an LMD Cloud file opens for the driver. (Automation could not tick the picker checkbox.) |

Totals: 9 Pass (B6, B8, B9, B10, B11, M1, M6, G1, G2), 1 Fail (B12 broadcast preview), 2 partly / check by hand (M3 UI, M5), 1 Blocked (M4).

Other findings: v3 `get_message` endless paging (API); CoPilot button covers broadcast Retry (UI); our suite's
`api/sms.js createGroup` sends driver ids only – the server now needs `{name, phone, role, driver_id, stations:[ids]}`
(test helper to update, not an app bug).

## By hand
- **M3** – open Chad Elnahal's chat (AQWA), scroll up repeatedly: older messages should keep loading (283 in total) with no
  repeats. If nothing loads past the first screen, it is a bug.
- **M4** – (1) Twilio console → Monitor → the inbound message from Chad's phone → replay the webhook (same MessageSid):
  the chat must show it once. (2) Text a Twilio number no company owns: nothing stored; entry in the dead-letter log (dev).
- **M5** – reply once from Chad's RingCentral phone; check the chat badge/unread count, open the chat, count drops to 0.
- **G2** – create a group (Chad + janeil) → paperclip → Upload from LMD Cloud → tick sample.pdf → Select → Send; open
  the link without logging in: it should open, and the URL should be the staging storage (not production).
