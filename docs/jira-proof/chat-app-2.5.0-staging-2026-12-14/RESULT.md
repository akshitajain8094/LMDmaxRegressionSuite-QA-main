# LMD Chat app 2.5.0 (160) checklist – staging, 14 Dec 2026

- **How:** API as the chat app (`app-type: 6`), owner arth, AQWA 578. The second user for QA-11 is the reports QA owner.
- **Sends:** two test messages to Chad 33256 only (user approved). Otherwise read-only, apart from QA logins and logouts.
- **Raw results:** `api-run1.json`, `api-sends.json`, `qa02-repeats.json` (every page of Chad's history), `qa13.json`.
- **Device-only items:** calls, push, gestures, animations, icons, network off/on and the OTP screen can only be checked on a phone. They are marked "Device" and were not run here.

| ID | Status | Result |
|---|---|---|
| QA-01 Older messages load on scroll | **Pass (API)** | `messages/v4/get_message` now pages by cursor (#1132): `cursor` + `limit`, answer has `next_cursor`. Chad (545 messages): 55 pages of 10, all 200, slowest 783 ms, down to the first message (3 May 2026). 7 other drivers also paged to the end. |
| QA-02 No duplicate or missing messages | **Pass (API)** | Without new messages: 551 items, no repeats, nothing out of order, no gaps; identical to the old offset route (v3) and the same with limit 25. **While scrolling:** a message was sent to Chad after page 3 (200), and scrolling went on to the top: 581 items, 0 repeats, 0 out of order, nothing older missing. The new message is not in the older pages (correct: it arrives at the bottom live) and is first on a fresh load. Note: the 7 system notes ("Arth changed …'s phone number …", `is_update: true`) have **no `_id`**. Their text holds a raw `${driver_name}`: check on the phone that the driver's name is shown. Pages with a note can hold more than `limit` items (12 instead of 10). |
| QA-03 Loading stops at the first message | **Pass (API)** | Last page: 5 messages, `next_cursor` null. Asking again gives the same last page with `next_cursor` null, so there are no extra pages. Bad cursor → 400 "Invalid cursor". The device part ("no more requests") is the app's job once `next_cursor` is null. |
| QA-04 Sent message after reopening | **Pass (API)** | Sent to Chad as app-type 6 (200 "Message Sent Successfully"). On reopening, the first page has it as the newest message (status sent). Note: the stored `app_type` is "performance" although it was sent from the chat app; check on the phone whether the label should say LMD Chat. |
| QA-05 Live messages after login | Device | Live updates come over MQTT (stage); not testable through the REST API. |
| QA-06 Live updates after logout and login | Device | MQTT. |
| QA-07 Reconnect after network returns | Device | |
| QA-08 Outgoing call connects | Device | Android and iOS. |
| QA-09 Incoming call rings | Device | |
| QA-10 Calls after logout and login | Device | |
| QA-11 Switching accounts does not log out | **Pass (API)** | User A logs out (204), and A's token then gets 401. User B logs in straight away (200) and makes 9 calls over 3 minutes, all 200, so B is not logged out. |
| QA-12 Expired session still logs out | **Partial (API)** | A logged-out token gets 401, which is what sends the app to the login screen. Logging in the same user a second time does **not** expire the first session: both stay 200, so staging allows several sessions. The "goes to the login screen once" part is device-only. |
| QA-13 Company chat keeps working | **Pass (API, read part)** | Company chat token: 200, valid for 7 days (JWT exp). Company chat list 200 (10 rooms), room messages 200. After 35 minutes (06:11 → 06:46 UTC), the same session and the same cached company token still load the list (200), and a fresh company token also works. The send part is not run: the company chat goes to the whole company, so do it by hand on the phone. |
| QA-14 Navigation, back gesture, tabs | Device | |
| QA-15 Swipes, bottom sheets, long-press | Device | |
| QA-16 Animations | Device | |
| QA-17 Icons | Device | |
| QA-18 Splash, login, OTP, terms | Device | The OTP email can't be read automatically (yopmail CAPTCHA). |
| QA-19 Chat list Refresh after offline | **Partial (API)** | 5 refreshes return the same list (22 heads), all 200. Network off/on is device-only. |
| QA-20 Push opens the right chat | Device | |
| QA-21 Unread badges after refresh | **Pass (API)** | 5 refreshes: unread 10 every time, and the filter counts are identical (all 137, active 60, broadcast lists 57, groups 10, unread 10). Background/reopen is device-only. |
