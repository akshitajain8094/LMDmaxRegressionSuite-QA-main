# Checklist verified on PRODUCTION – 3 Dec 2026 (08:30–08:40 UTC) – tested by Akshita

Account **arth@yopmail.com** (owner) on **LMDPAPAYA 2523 (DYY5)**. "Another ownership" = kulbhushn on WSWS 2196.
Only drivers messaged: **Chad Elnahal 216585** (arth); G section on **testsensorai@gmail.com** (32 DYY6 / 2193 ABS) with **Pedro 146149 and Andres Gonzalez rodriguez 73141**. Every text started "QA check - please ignore". API checks
(UI not repeated). Logs: `log.txt`, `cloud/log.txt`; results `*-results.json`.

| # | Staging | Prod | Prod result |
|---|---|---|---|
| B1 Create | Pass | **Pass** | create_broadcast → 204 (no id in the answer; found in the chat list) |
| B2 Double-click create | Pass | **Pass** | two identical creates at once → 204 + 409 "Broadcast is already being created"; one broadcast made |
| B3 Receivers outside ownership | Pass | **Pass** | receiver on station 2196 → 403 "Station not accessible" |
| B4 Send to existing broadcast | Pass | **Pass** | 200 |
| B5 Same message twice at once | Pass | **Pass** | 200 + 409 |
| B6 Long broadcast | Pass | **Pass** | 419 chars → 200; delivered [Chad] / total 1 |
| B7 Ticks per chunk | Blocked | Blocked | waiting for #1068 |
| B8 Resend only missed | Pass | **Not run** | needs Retry on a real broadcast (not allowed) |
| B9 Edit / delete | Pass | **Pass (one station)** | rename 200, delete 204; arth has one station, so "across stations" not possible |
| B10 Another ownership | Pass | **Pass** | kulbhushn on arth's broadcast: details / history / send / edit / delete → all 403 "Broadcast not accessible" |
| B11 History | Pass | **Pass** | 4 messages listed |
| B12 Attachment-only | Pass | **Pass** | image-only broadcast; row preview "image" |
| M1 Delivery status | Pass | **Pass** | direct message → "delivered" |
| M2 Long direct message | Pass | **Pass** | 418 chars stored whole, delivered |
| M3 Paging | Pass (v3 endless open) | **Pass** | v3 offset 100000 → 0 rows (endless paging not seen on prod); v4 200 |
| M4 Inbound SMS | Blocked | Blocked | needs a reply from Chad's phone / Twilio console |
| M5 Chat list + counts | Pass | **Pass** | list 280 ms, counts and unread 200 |
| M6 Large photo / empty | Pass | **Pass** | 6.9 MB photo 200; spaces-only 400 "Can not send empty message" |
| G1 Create a group | Pass | **Fail** | testsensorai on 32 DYY6, Pedro 146149 + Andres 73141: 1 member → 400 "At least 2 group members…" ✅; 2 members → **207, Twilio error 50439 adding the company number +1 908-975-1833**, no group created (52 older groups exist, so it worked before). UI: pop-up "Invalid Number … PAPAya LMD 1 +19089751833" (see G-rerun-2026-12-03). Staging API + UI pass |
| G2 Group attachment (LMD Cloud) | Pass (manual) | Not run | needs a group (G1 fails) + manual UI |
| G3 Secondary broadcasts | Pass | **Partly** | secondary (+1 908-676-7705) broadcast to Pedro + Andres: create 204, image only → list preview "image" ✅; two sends 0.15 s apart → 200 + 200, both kept – same as the staging API test (guard only shows while a big send is running; staging Pass came from the 56-driver UI test). Retry not tried. Broadcast deleted |
| G4 Sub-account stations | Partly | **Partly** | owner of 32 + 2193 on the secondary number; delivery list empty after 20 s (Pedro and Andres have dummy numbers). Sub-account not identified |
| C1 Name length | Pass | **Pass** | 50 → 200; 51 → 400 (create and rename) |
| C2 Default folder | Pass | **Pass** | cannot be moved / no folder inside; each ownership sees its own |
| C3 Folder moves | Pass | **Pass** | move into itself 400; two moves at once 200 + 409 |
| C4 Move / copy | Pass | **Pass** | move + copy + download OK; bad move 403 "Report not accessible" (same unclear text) |
| C5 Uploads | Pass (fixed) | **Pass** | no-extension file, nested path kept; other ownership's folder 404 |
| C6 Non-Latin names | Pass (fixed) | **Pass** | résumé / 履歴書 / резюме listed and downloaded with the right names |
| D1 Driver documents | Pass | Not run | |
| D2 Driver data | Pass | **Pass (read)** | kulbhushn → 403 on Chad's driver data; owner 200 |
| D3 Company logo | Pass (not by me) | Not run | needs Super Admin |
| E1 Upload validation | **Fail** | **Fail** | invalid week 202699 → 400 ✅; **week-32 file uploaded as week 42 → 200, 118 rows saved** ❌. Lower-case IDs not checkable (2523 has no DYY6 drivers) |
| E2 Extraction errors | Blocked | **Partly (same as staging)** | non-scorecard PDF → 400 "No driver rows were found… Nothing was saved" ✅; corrupt PDF → **502** "No /Root object!" ❌ (separate issue). File not named "DSPScorecard" → 400 |
| E3 Thresholds kept | Pass | **Pass** | thresholds unchanged after a 140-row upload |
| E4 Replace with fewer drivers | Pass | **Pass** | DA weekly 140 rows → replaced with 100 → 100 stored |
| E5 Weekly email | Pass | **Pass (inbox by hand)** | email data + bottom performers 200; send to e5qa-arth@yopmail.com 200 |
| R1 Working-device rate | Pass | **Pass** | 3 rows X / blank / Unknown, Y 6 N 26 → total 32 |
| R2 Reversed date ranges | Pass (fixed) | **Pass** | 12/12 suite tests (suspension test left out – it saves data) |
| R3 Dashboard after refactor | Pass | Pass | done 2 Dec (staging vs prod) |
| R4 Acknowledgement report | Pass | **Pass** | station 2196 → 403; own → 200 |
| W1 Write-up edits / refusals | **Fail** | **Fail** | edit 200 + updated_at changes ✅; **manager refusal without a note → 200** ❌. Driver refusal → 403 "Refusing to sign is disabled for this report" (setting on 2523, so the spaces-only reason could not be tested) |
| W2 Finalized reports | Pass (fixed) | **Pass** | signed write-up delete → 400 "Only draft or sent reports can be deleted." |
| W3 Reminders after deactivation | Pass (not by me) | Not run | needs Super Admin |
| W4 Notes | Pass | **Pass (notes)** | note 200; 3 MB note saved (same as staging); push after editing not checked |
| O1 Duplicate call-outs | Pass (fixed) | **Pass** | Chad, two at once, 2 rounds (21 + 20 Nov): 200 + 400 "Call-out already exists…", 1 saved each; round 3 (19 Nov) skipped – Chad already had 1 call-out there (not a duplicate). Test call-outs deleted |
| O2 Inactive rescuer | Pass | **Pass** | rescuer David Wood (inactive) → 400 "The rescuer must be an active driver assigned to this station" on create and on edit (valid rescue with Reetu 222880, then deleted) |
| O3 Inventory rules | Pass | **Pass** | delete assigned stock → 400; assign 5 with 1 left → 400 "Insufficient stock"; loss log edit records who. Stock, assignment, loss deleted |
| X1 Login / permissions | Pass (known bugs) | **Pass** | wrong password 401; app login 200; no token 401; other station 403; OTP for unknown email → **400** (staging gave 200) |
| X2 AI scope | N/A | N/A | feature doesn't exist |
| X3 Associated names | Partly | Not run | value not readable through the API |
| X4 No 502 on deploy | Pass | Not run | needs a prod deploy window |

## Left on prod (cannot be deleted from the app)
- 2523 week 42: scorecard (140 rows) and DA weekly (100 rows); 20 Oct working-device report (3 rows edited).
- One write-up for Chad with status "refused_to_sign" (W1 manager refusal); one signed write-up (W2).
- Chad received about 12 test SMS (broadcasts, direct messages and write-up links), all marked "QA check - please ignore".
- Test broadcasts, notes, other write-ups and LMD Cloud folders were deleted.
