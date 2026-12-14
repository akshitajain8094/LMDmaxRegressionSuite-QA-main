# Git issues phase 3 – staging checklist (9 Dec 2026)

Source: staging checklist screenshots shared on 9 Dec (fleet-performance-msrv PRs). Status: Pass / Fail / Blocked / Not run.

## Write-up admin emails (#1238)
| ID | PR | Title | Steps | Expected | Status | Notes |
|---|---|---|---|---|---|---|
| W1 | #1238, #1225 (high) | Write-up sent email | Send a write-up to the driver; open the admin email and its link | Admins with perf_email on and the owner get a "sent" email; perf_email-off and revoked admins get nothing. "Sent on" = actual send time. Link opens /driver/e-signature/:driver_id?view_id=… on staging web | Not run | |
| W2 | #1238 (high) | Write-up signed email | Sign the write-up as the driver | "signed" email with Sent on and Signed on; signing not slowed/blocked | Not run | |
| W3 | #1238 (high) | Write-up refused email | Send another write-up, refuse as driver with a reason | "refused" email showing the reason | Not run | |
| W4 | #1238 | Reminders and other e-sign types send no admin email | Write-up reminder; non-write-up e-sign document | No admin email for either | Not run | |
| W5 | #1238 (high) | Every email logged as sent or failed | After W1–W3 check the email collection; optionally break mail settings | Rows write_up_sent/signed/refused with e_signature_id and status "sent"; broken mail → "failed", send/sign still succeeds | Not run | |
| W6 | #1238 | Driver e-sign email and email reports | E-sign document to a driver with email; email report to a long list | Driver email arrives, logged "e_signature_driver"; report logged per chunk "email_report"; failed chunk → 400 | Not run | |
| W7 | #1225 | Names are escaped in the email | Write-up to a driver whose name contains & or < > | Name shows as typed; nothing rendered as HTML | Not run | |

## Chat attachments and broadcasts
| ID | PR | Title | Steps | Expected | Status | Notes |
|---|---|---|---|---|---|---|
| A1 | #1280 (high, needs frontend) | Attachment links only from our CloudFront | attachment_link on d2jilumhwuwrmw.cloudfront.net from primary v3/v4, secondary, broadcast, group; then another host, http, user:pass@ | CloudFront links attach and open; others 400 "Invalid attachment link", nothing downloaded or sent | Not run | |
| A2 | #1289 (high) | Content type from the file bytes | Attach PNG renamed .pdf, AVIF, legacy .doc/.xls, .csv; SVG and HTML | Each opens with its real type; AVIF and legacy Office work; SVG/HTML stored as downloads, never inline | Not run | |
| A3 | #1289 | Group chat file upload | Image and PDF in a group chat; open on web and app | Both open; stored type matches | Not run | |
| A4 | #1293 (high, needs frontend) | Broadcast names | Broadcast to one driver with no name; 101-char name; blank name; rename to 101 chars | One receiver → named after the driver; >100 → 400 "broadcastName must be 100 characters or less"; blank → auto name from receivers | Not run | |

## LMD Cloud, logos and image downloads
| ID | PR | Title | Steps | Expected | Status | Notes |
|---|---|---|---|---|---|---|
| L1 | #1297 (high, needs frontend) | Empty file upload refused | Zero-byte file alone and with a normal file | 400 "<name> is empty." and nothing stored, normal file included | Not run | |
| L2 | #1297 (high, needs frontend) | folderPath and parent_id must agree | Same folder; different folders; default folder path "Auto-Shared with Drivers"; folder upload | Same → stored once there; different → 400 "folderPath and parent_id point to different folders."; default path matches any case/spacing; only one of the two works as before | Not run | |
| L3 | #1285 (high) | Default folder cannot be renamed, deleted or shared | Rename, delete, share "Auto-Shared with Drivers"; bulk delete incl. it; delete a sub-folder inside it | Refused ("The default folder cannot be …"); bulk delete refused before anything removed; sub-folder can be deleted | Not run | |
| L4 | #1284 | Company logo upload checks | PNG then JPEG logo; 6 MB image, empty file, PDF renamed .png | PNG/JPEG/WebP/GIF save and show (real extension); >5 MB, empty, non-image → 400 | Not run | |
| L5 | #1279 (high, needs frontend) | Image download is scoped (POST /perf_driver/v2/download_image) | Own LMD Cloud/chat/e-sign image; inbound MMS photo; key from another company, random https host, missing file | Own + Twilio media 200; other company 403 "Image not accessible"; other hosts 400 "Invalid image path"; missing 400 "Image not found" | Not run | |

## Ratings, auto-coaching, announcements
| ID | PR | Title | Steps | Expected | Status | Notes |
|---|---|---|---|---|---|---|
| D1 | #1296 (high) | One-time rating writes before ranking (GET /driver_rating/v2/onetime_rating) | Run one-time rating for a week with a fresh scorecard; compare ratings and ranks | Ratings saved first, ranks built from new ratings; failed lookup/write → 400, not "ok" | Not run | |
| D2 | #1295 (high) | Auto-coaching message report loads (GET /auto_coaching/v2/get_netradyne_message_report) | Open the Netradyne message report in the web app | 200 with the report (was always 500) | Not run | |
| D3 | #1029 (needs frontend) | Announcement comments when comments are off | Post, add comments, switch comments off; open as admin, then driver | Admins see existing comments read-only with "off" label, can delete own; nobody can add; count still shows | Not run | |
| D4 | #1292 | Driver id beyond bigint | Driver docs / driver page route with id 99999999999999999999 | Clean refusal (not found / not allowed), not a 500 | Not run | |
| D5 | #1290 (already on staging) | Scorecard link shows only that driver | Scorecard link for a driver who shares a transporter id history with another | Only that driver's scorecard for that week | Not run | |
