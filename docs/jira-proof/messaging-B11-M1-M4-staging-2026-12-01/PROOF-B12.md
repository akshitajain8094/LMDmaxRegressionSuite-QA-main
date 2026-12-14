# B12 – Attachment-only broadcast – proof (staging, 1–2 Dec 2026)

Station AQWA (578), owner arth@yopmail.com. Members: Chad Elnahal 33256, janeil 37766, jjiaa 37762, Allister Allman 40136.
Files: image `test-files/announcements/qa-sample.png` (74 bytes), PDF `test-files/announcements/qa-sample.pdf`.

## 1. Image only and PDF only are accepted – OK

Run 1 (1 Dec, broadcast "QA B12 1796119087349") – log.txt lines 23–31:

| Step | Request | Answer |
|---|---|---|
| Create broadcast with ONLY an image (no text) | `POST /lmd/prfsrv/messages/v3/create_broadcast` (multipart: broadcastName, receiverList, attachment) | **204** |
| Send ONLY a PDF (no text) | `POST /lmd/prfsrv/messages/v3/broadcast` (multipart: message "", broadcast_id, attachment) | **200 "success"** |

Thread (`GET /messages/v3/get_broadcast_messages`):
```
message ""  attachments ["https://d2jilumhwuwrmw.cloudfront.net/message-attachment/578-1796119089941qasample.jpg"]  sent 4, delivered 2   <- image as MMS attachment (PNG stored as .jpg)
message "https://d2jilumhwuwrmw.cloudfront.net/message-attachment/578-1796119111761qasample.pdf"  attachments []  sent 4, delivered 3   <- PDF as a link in the text
```

## 2. Drivers' chat rows show "Image" – OK

Screenshot `B12-image-preview.png`: rows **Chad Elnahal, Allister Allman, janeil, jjiaa** each show **"Image"** with the
image icon at 10:21 AM.

## 3. The broadcast's own row has an EMPTY preview – FAIL

Run 2 (2 Dec, broadcast "QA B12b 1796187089471", image only, nothing sent after it) – log.txt lines 96–98:

```
B12 image-only create 204; API chat-list preview "" attachments []
B12 UI chat list: "QA B12b 1796187089471 | 10:21 AM | A"
```

- API `GET /lmd/prfsrv/messages/v5/get_message_head?…&filter=broadcast_lists` → the broadcast's head has
  **`message: ""`** and **`attachments: []`** (nothing that says image).
- UI (`B12-image-preview.png`): the row **"QA B12b 1796187089471"** shows only the broadcast icon, the ✓✓ ticks and the
  time – **no "Image" text and no image icon**, while the four drivers' rows above it show "Image".

**Expected (checklist B12):** the chat list shows "image".
**Actual:** the drivers' rows do; the broadcast row is blank.

For comparison: the secondary chat (G3, 2 Dec) shows **"image"** for the same kind of message
(`messages_secondary/v1/get_message_head` → message "image"), see `../cloud-G3-G4-D1-staging-2026-12-02/log.txt`.

## Reproduce by hand
Chat → SMS Chat (AQWA) → new broadcast with 3+ drivers → attach an image, no text → Send → look at the chat list:
the broadcast row is blank while each driver's row shows "Image".

Note: in run 1 the preview was read after the PDF, so it showed the PDF link (the latest message) – that is expected
and is not the failure; the failure is run 2, where the image is the latest message.
