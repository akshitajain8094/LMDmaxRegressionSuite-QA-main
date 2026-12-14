# PWA-5547 retest – staging, 8 Dec 2026 (read-only, nothing sent)

Secondary Twilio chat (/chat-v2), AQWA 578, owner arth.

- API `GET /messages_secondary/v2/get_message_head` (578): the broadcast rows have `message` filled ("new broadcast" = PDF link, "abc , abhijeet and 127 more" = "Heyyyy" / "hey").
- Web list (secondary-list.png): the broadcast row **"new broadcast" (Dec 05) shows a preview line** (the PDF link) under the name, the same as the individual rows.
- Primary chat (primary-list.png): broadcast "abc , Abe Lockman and 2 more" shows "Hii".

Open points:
- Files show the raw link (cut with "..."), not a file label. Individual Secondary rows show it the same way.
- Not yet checked: a NEW broadcast with text and with an image (needs a send).

## Send run (approved), 8 Dec 2026 ~21:18 IST
Secondary broadcast "QA 5547 1796744927662" to Chad 33256 + 41556 (41556 active only during the run, set back to inactive: 200).
- create with text → **422 "No broadcast recipients could be reached"**, but the row is stored with the text as last message.
- send image → **422** same message; the row's last message becomes "image" in the API (attachments = the image link).
- Web list (secondary-after-send.png): the broadcast row **has a preview line**, but it shows the **raw image link** ("https://d2jilumhwuwrmw.cloudfront.net/message-...") instead of "image". Chad's and 41556's own rows show the same link.

Result: **Fail (partly fixed)**. The preview line now appears, but an image shows the link, not "image" as expected.
Side issue: 422 "No broadcast recipients could be reached" even though the Chad row updated at the same time. Check whether Chad got the SMS.
Broadcast not deleted yet (kept for the dev to see).
