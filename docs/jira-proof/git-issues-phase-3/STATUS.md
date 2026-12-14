# Git issues phase 3 – staging status, 9 Dec 2026

Staging API/web, owner Arth (AQWA 477/578) and Jupiter (747, test company). Raw results: *.json in this folder.
Real sends only to Chad 33256; fakes 41555/41556 active only during runs (back to inactive).

| ID | Status | Notes |
|---|---|---|
| W1 | Waiting for inbox check | Write-up to Chad sent 9 Dec 11:49:46 IST (200). Email check by hand on yopmail (CAPTCHA blocks automation): arth (owner) should get "sent"; gyani (perf_email off) and tocheck (revoked) nothing. |
| W2 | Fail? (timing) + inbox check | Chad signed at 11:50:07 IST: 200, but the sign call took **16.1 s**; the email looks like it slows signing (expected not slowed). Inbox: "signed" email in arth. |
| W3 | Waiting for inbox check | Refused at 11:50:15 IST with reason "not my route" (200). Inbox: "refused" email with the reason in arth. |
| W4 | Waiting for inbox check (ack part) | Acknowledgement sent 11:50:16 IST (200): arth must get **no** email. Reminder part not run (no way to trigger a reminder now). |
| W5 | Blocked | Needs the email collection in the DB / breaking mail on a pod. |
| W6 | Pass (driver part) | Chad's inbox enhal776@yopmail.com got 3 emails (W1, W3, W4 e-sign documents), checked by QA. Email report (chunks) not run. |
| W7 | Waiting for inbox check | 41555 renamed `QA <b>A&B</b> "x"`, write-up sent 11:50:20 IST (207, fake SMS failed); name restored, inactive. arth email must show the name as typed, not bold. |
| A1 | Pass (group part Blocked) | Other host / http / user:pass@ → 400 "Invalid attachment link" on primary v3, v4, secondary and broadcast; CloudFront link sent (200; broadcast 207 = fake not reached). Group: could not be created with Chad + fake (fake blocked by the allowlist). Side note: secondary send to Chad → 207 "recipient is not on the non-production allowlist". |
| A2 | Pass (AVIF not tested) | PNG named .pdf → served image/png; SVG and HTML → application/octet-stream + Content-Disposition: attachment (download, never inline); CSV text/csv; legacy .doc/.xls msword/ms-excel. |
| A3 | Blocked | Group with 2 reachable members needed; only Chad allowed. |
| A4 | Pass | One receiver, no name → named "QA Refused 94470"; 101 chars → 400 "broadcastName must be 100 characters or less"; blank → "Chad Elnahal and QA Refused 94470"; rename to 101 → 400. |
| L1 | Pass | Zero-byte file alone and with a normal file → 400 "qa-empty.txt is empty."; nothing stored. Message is a JSON string `{"error":"…"}` instead of plain text. |
| L2 | **Fail** (part) | Same folder → stored there; different → 400 "folderPath and parent_id point to different folders."; only parent_id works. **Default folder path typed "Auto-SHARED  with Drivers" → 200 but stored under `Auto-SHARED_with_Drivers/…`, not `auto-shared_with_drivers/…`: the file is not in the default folder (only in Recent).** File left in Jupiter as evidence. |
| L3 | Pass | Rename → 400 "The default folder cannot be renamed."; share → 400 "The default folder cannot be shared."; delete alone and bulk with a file → 400 "The default folder cannot be deleted.", nothing removed; sub-folder inside it deleted (200). Normal file rename still works. |
| L4 | **Fail** (display) | Jupiter: PNG, JPEG and GIF logos return 200; 6 MB returns 400 "File too large"; empty returns 400 "… is empty"; a PDF named .png returns 400 "… is not a supported file type". **But the upload response has no company_logo, and the company logo stays null afterwards.** Re-checked 9 Dec after a fresh PNG upload, in switch_company and in GET usrsrv/users/v1/user (the web app's profile call). The web app reads the logo from there, so the new logo is never shown. |
| L5 | Pass (Twilio MMS not tested) | Own chat image → 200; other company (747) file → 403 "Image not accessible"; other host and http → 400 "Invalid image path"; missing → 400 "Image not found". No inbound MMS photo available. |
| D1 | Pass (with note) | One-time rating 578 week 47: 200 "ok", 8 ratings unchanged, ranks 1–8 follow the ratings. Week 49: 200 "No data found". Without company_id → 400, but the message shows the **raw SQL** ("Undefined binding(s) … select "companies"…"). |
| D2 | Needs dev confirm | GET /auto_coaching/v2/get_netradyne_message_report → **400 "No data found"** on 477/578/744/734 (no 500 any more). Expected 200 with the report; no Netradyne message data on staging. The web app calls /auto_coaching/v2/live_alert_report (200), not this endpoint. |
| D3 | Running | Announcements UI suite (AC5/AC8 comments) in progress. |
| D4 | **Fail** (part) | 99999999999999999999: /perf_driver/v3/drivers → 400 "Invalid driver_id."; messages → 403; usrsrv driver → 403. **driver_docs/v2/get_documents_by_driver?driver_id=… → 400 "Internal Server Error."** (DB error passed through, not a clean not-found). |
| D5 | Pass | Chad's link key (477, week 47) shows only Chad; alyssa's / unknown transporter id with the same key → 400 "Invalid scorecard key". |

## Update 14 Dec 2026

| ID | Status | Notes |
|---|---|---|
| W1–W7 | **Pass** | Marked passed by QA (inbox and email checks done). Covers PWA-5589 (W2) and PWA-5593 (W1). |
| D1 | **Pass (retest)** | PWA-5590: no company returns a plain 400 message, with no SQL. See ../phase3-retest-staging-2026-12-14/RESULT.md |
| D4 | **Pass (retest)** | PWA-5588: 400 "Invalid driver ID" for a bigint overflow, -1 and abc. |
| L2 | **Pass (retest)** | PWA-5587: any case or spacing of the default-folder path is stored in auto-shared_with_drivers/ and listed there. |
| D3 | Pass | Comments-off announcement checked 10–11 Dec (release checklist PB-9). |
| L4 | Fail (open) | Logo not replaced; raised as PWA-5661 (11 Dec), To Do. |
| D2 | Partial | Staging: T3 (driver blocked) passes. T1/T2/T5 wait for the developers' account with sent messages. Production 500: PWA-5675. |
| A3, W5 | Blocked | A3: needs a group with 2 reachable drivers. W5: needs the DB email collection. |

## Update 14 Dec 2026, 14:00 IST
| ID | Status | Notes |
|---|---|---|
| A3 | **Blocked (staging allowlist)** | Group Chad + janeil + jjiaa (user approved): create_group 207, janeil and jjiaa "Not sent: recipient is not on the non-production allowlist", so the group isn't created. Only Chad is allowlisted on staging; a group needs 2 reachable drivers. Needs a dev to allowlist a second test number. A3-2026-12-14/a3.json |

| A3 (retest 14:36 IST) | **Pass (on a broadcast)** | The user created the broadcast "janeil and jjiaa" for A3. Image + PDF sent into it: both 422 "No broadcast recipients could be reached" (janeil and jjiaa aren't allowlisted on staging), but both messages are saved. The image is stored as an attachment `message-attachment/578-…qaa3.jpg` (PNG converted to JPEG), served 200 image/jpeg with real JPEG bytes. The PDF is stored as a link in the message text, served 200 application/pdf (`%PDF-`). Both open, and the stored type matches. Not tested in a group chat (a group can't be created on staging without 2 allowlisted drivers). A3-2026-12-14/a3-broadcast.json, a3-pdf-link.txt |
