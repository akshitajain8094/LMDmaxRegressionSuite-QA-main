# Jira draft – C4 (#1304)

**Project:** PWA | **Type:** Bug | **Priority:** Medium | **Environment:** Staging web (staging.performance.lmdmax.com), Chrome, AQWA
**Attach:** run3-2026-12-14/C4p-1-after-send.png, C4p-2-after-refresh.png (Performance Chat); C4-after-text.png, C4-after-image.png, C4-after-refresh.png (second-number chat)

**Summary:** Chat:- broadcast row is not marked as failed after a send that reached nobody (Performance Chat and second-number chat)

**Description**

After a broadcast send that reaches no driver, the broadcast row should move to the top showing that message (or "image") and be marked as failed (#1304). In both Performance Chat and the second-number chat, the row moves and the preview updates correctly, but the broadcast row is not marked as failed.

**Steps to reproduce**

1. Log in as Owner/Admin (AQWA) and open the second-number chat (/chat-v2).
2. Open a broadcast whose drivers cannot be reached. On staging every second-number send fails, so any broadcast works; we used one with Chad Elnahal only.
3. Send a text message, then send a picture.
4. Look at the chat list without refreshing, then refresh and look again.

**Actual result**

* The toast reads "Message saved, but no driver could be reached", and the API answers 422 "No broadcast recipients could be reached".
* The broadcast row moves to the top and shows the text, then "image". This part is correct.
* Inside the broadcast, each message shows red "Message sent to 0/1" with Retry. This part is correct.
* **In the chat list, neither the broadcast row nor the driver's own row has any failed marker, before or after a refresh.** The API's chat-list entry for the driver has `error: true`.

**Expected result**

The broadcast row is marked as failed, in the same way Performance Chat marks rows whose last message failed (the red (!) icon, as on the Allister Allman and Jonquel Ocean rows).

**Performance Chat (checked 14 Dec, 17:47 IST)**

1. Open Performance Chat (/chat) and the broadcast "janeil and jjiaa". Staging blocks both drivers.
2. Send the text "QA check - please ignore (C4 perf)".
3. Result:
   * API 422 "No broadcast recipients could be reached". Toast: "Message saved, but no driver could be reached".
   * Inside the broadcast: red "Message sent to 0/2" with Retry. Correct.
   * Chat list: the **janeil** and **jjiaa** rows move to the top with the red (!) icon. Correct.
   * The **"janeil and jjiaa" broadcast row** also moves to the top with that message, but has **no red (!) icon**. It stays that way after a refresh (C4p-1-after-send.png, C4p-2-after-refresh.png).
