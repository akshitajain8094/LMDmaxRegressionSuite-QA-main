# Driver App Announcements: TC map (sheet v2, DRV-001 to DRV-174), staging 2026-12-09

Proof:
- `run-1.json`: routes R1 to R7.
- `run-2a.json`: DRV-093 to DRV-104.
- `run-2b.json`: DRV-120 and later.
- `run-3.json`: the remaining API cases.
- `run-4.json`: station switch + Raven.
- `run-5.json`: the unread_only and has_attachments filters.
- `drv131-check.txt`.

Driver: Chad Elnahal (app-type 3). Admin: arth (company 477).

Legend:
- **Pass (API):** checked on the API.
- **App:** needs the driver app (UI, push, offline, Figma).
- **2nd driver:** needs a second staging driver login.
- **Not run:** API-testable but not done yet.

| Case | Result | Evidence / note |
|------|--------|-----------------|
| 001, 004, 005, 014, 015, 017, 018 | App | UI only |
| 002, 008, 016 | Pass (API) | R1-a: the new announcement is listed first, is_new true |
| 003, 006 | Pass (API) | `new_count` equals the is_new cards (2), and 0 after read_all |
| 007 | Waiting for OK | An All drivers announcement on 477 would reach every driver there, so I didn't send one. Needs a test station. |
| 013 | Pass (API) | run-4: Raven (541) on Chad's 477 item: not in her list; detail, seen, ack and comment all 404 |
| 009 | 2nd driver | Needs a 2nd driver on the same station; Raven is on 541 only |
| 010, 011, 012, 070 | Partial (API) | run-4: Chad switches 477↔578 (driver switch_company 200; 541 → 403). The 477 list shows the 477 item; the 578 list does not; new_count 2 on 477 vs 0 on 578; the ack filter follows the station. Not checked the other way, because no 578 announcement could be sent (see below). |
| 149, 161, 162 | **Blocked** | Sending to Chad on 578 → 400 "There are no drivers to send this announcement to", although Chad (id 13848) is in the 578 user list. Ask the dev. |
| 019, 021, 023, 027, 029, 031, 033, 034, 038, 039, 041 | App | API fields exist: comment_count, attachment_count, is_description_truncated |
| 020, 060 | Pass (API) | Default sort newest (cursor `sort:newest`) |
| 022, 024, 026, 028 | Pass (API) | title, created_by.role (admin/owner), description_preview + is_description_truncated, attachment_count 1 |
| 025 | **Rewrite** | No "Station Manager" creator seen. Roles returned: owner, admin. Use Owner. |
| 030, 032 | Pass (API) | comment_count shown; comments off → list comment_mode off, comment_count null |
| 035, 036, 037 | Pass (API) | ack pending → acknowledged; ack off → required false, status null |
| 040, 086 | Pass (API) | Edited title and description shown, is_edited true (attachment change not tested) |
| 042 to 050, 052 | Pass (API) | Opening the detail marks it seen; seen and read_all are idempotent; read_all sets new_count 0 |
| 051 | Pass (API) + **dev bug** | The 2nd read_all updates 0. The 1st returned updated 1015 because it marks rows of deleted announcements; the dev is fixing it. |
| 053, 056, 058, 061, 067, 071 | App | |
| 054 | Pass (API) | run-3: after read_all, a new announcement is first, is_new, new_count 0 → 1 |
| 055 | 2nd driver | |
| 057 | Pass (API) | A 2nd login keeps session 1 valid; seen on session 1 → is_new false on session 2 |
| 059 | Pass (API) | `sort=oldest` works |
| 063, 066 | Pass (API) | `acknowledgement=required / acknowledged / not_required` (other values → 400). required = 0 results (empty) |
| 062, 064, 065, 068, 069 | Pass (API) | run-5: dev gave the params `unread_only` (true/false) and `has_attachments`. unread_only=true → only the 3 unread; + acknowledgement=required → 1; + sort=oldest → reversed; opening one → 2; after read_all → 0; unread_only=abc → 400, sort=abc → 400. new_count stays the same with any filter. |
| 072, 075, 082, 084, 085 | Pass (API) | Detail has title, creator, dates, attachments, comments, can_comment, can_reply, ack fields |
| 073 | Pass (API) | run-3: 10,000 characters saved and returned exactly, 100 line breaks kept |
| 074, 079, 080, 081, 087, 088, 089 | App | |
| 076, 078 | Pass (API) | run-3: dummy PDF, DOCX and XLSX upload; driver download 200, byte-identical, correct content-type and filename |
| 077 | Pass (API) for PNG | My hand-made dummy JPG was rejected on upload (400, likely not a valid image). Retry with a real photo. |
| 083, 115 | Pass (API) | comments off → can_comment false, post 400 "Comments are off" |
| 090, 091, 092, 095, 096 | Pass (API) | ack 200; repeat 200 "already acknowledged"; ack when not required → 400 |
| 093 | Pass (API) | 5 parallel acks → admin acknowledged = 1 |
| 094 | Pass (API) | Ack from 2 sessions at once → admin acknowledged = 1 |
| 097, 147 | Pass (API) | reset_acknowledgements → pending, ack again works |
| 098 | Pass (API) | |
| 099, 146 | Pass (API) | Edit without reset keeps acknowledged |
| 100, 122 | App | offline |
| 101 | Pass (API) | run-4: Raven's ack → 404; admin activity still acknowledged 0 (other-station driver) |
| 108, 112, 114, 138 | 2nd driver | Same station needed |
| 102, 135, 171 | Pass (API) | Deleted announcement: ack, comment, download all 404 "Announcement not found" |
| 103 | Pass (API) | Admin turns ack on → required, pending; ack 200 |
| 104 | Pass (API) | Admin turns ack off → hidden; ack 400 "does not need an acknowledgement" |
| 105 | Pass (API) | Web activity: acknowledged 1, seen 1 |
| 106 | Partial | Driver + admin comments seen; no 2nd driver |
| 107, 109, 110, 111, 130, 134 | Pass (API) | Post, reply to admin; author name + role + time; admin overview shows the driver comment |
| 113 | Partial | Admin reply seen in Everyone mode only |
| 116, 117, 118 | Pass (API) | Comments off 400; empty or whitespace → 400 "Write a comment first" |
| 119, 124 | Pass (API) | run-3: empty and whitespace replies 400; deleting own reply → is_reply true, parent and the other reply kept |
| 120 | Pass (API) | Emoji, special characters, accents, Chinese and line breaks are saved exactly as typed |
| 121 | **Finding** | 5 parallel posts → **5 comments created**. The server doesn't stop duplicates, so the app must block repeated taps. |
| 123 | Pass (API) | Delete own comment 200; again 200 is_duplicate |
| 125 | Pass (API) | Deleting the parent → replies_removed 1, admin reply gone |
| 126, 128 | App | API gives `can_delete` per comment |
| 127 | Pass (API), **update expected** | Returns **404** "Comment not found", which the dev says is intended. Change the expected result from 403 to 404. |
| 129 | **Rewrite** | An admin can't delete a driver's comment: 403 "Only the author can delete this comment". Use "admin deletes the admin's own comment" instead. |
| 131 | **FAIL** | After the admin turns comments Off, the driver detail returns `comments: null`, so existing comments disappear for the driver. The admin still sees them (`drv131-check.txt`). Expected: they stay visible. |
| 132 | Pass (API) | Post after Off → 400 |
| 133 | Pass (API) | Everyone → driver-comment mode: the driver still sees their own comment; the admin's top-level comment is hidden |
| 136, 140, 141, 148 | App | push |
| 137, 139, 143, 167 | **Not applicable** | SMS on publish was removed from AC8 (confirmed 2026-12-09). Drop these, or drop their SMS part (DRV-138 and DRV-139 push part stay). |
| 142 | Pass (API) | new_count goes up for each new announcement |
| 144 | Waiting for OK | notify_drivers true sends a push (and maybe an SMS) |
| 145 | Pass (API) | Every edit used notify_drivers false and was accepted (delivery needs the device) |
| 150 to 160 | **Blocked / confirm** | Need a newly added driver (adds a driver on staging). Sheet notes: conflict with web ANN-201/202 (151, 152) and web bug BUG-API-047. |
| 163, 170, 174 | Pass (API) | Deleted → gone from the list; detail, attachment and comment all 404 |
| 164, 165, 173 | Pass (API) | run-3: delete unread → new_count 2→1; delete read → new_count stays 2, total 8→7; deleted item leaves the acknowledgement=required list (1→0) |
| 172 | Partial (API) | Chad has 3 older announcements, so the list can't be emptied. After deleting all QA ones, new_count is 0 and no QA items are left. |
| 166, 168, 169 | App | |

## Summary (each case counted once, total 174)

| Result | Count | Cases |
|--------|-------|-------|
| Pass (API) | 95 | incl. DRV-051 (dev bug on the count) and DRV-127 (expect 404); run-3 added 054, 073, 076, 078, 119, 124, 145, 164, 165, 173 |
| Fail | 1 | DRV-131 |
| Finding | 1 | DRV-121 |
| Partial | 7 | DRV-106, 113, 172, 010, 011, 012, 070 |
| App only | 42 | |
| 2nd driver | 6 | |
| Blocked | 14 | 11 new driver (needs app access) + 149, 161, 162 (can't send to Chad on 578) |
| Waiting for OK | 2 | DRV-007 (All drivers on 477), DRV-144 (notify on edit) |
| Not applicable (SMS removed) | 4 | 137, 139, 143, 167 |
| Rewrite | 2 | DRV-025, DRV-129 |

Cleanup: every QA announcement was deleted (all 200).

## Observations (run-4)
- Mark all as read is per station: read_all on 578 left the 477 unread item unread (answers sheet note 5).
- In a 578 session, Chad can still open his own 477 announcement by id (200). He is a recipient, so this is fine unless the design says current station only.
