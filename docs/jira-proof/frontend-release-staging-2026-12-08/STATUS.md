# Frontend release – staging status, 8 Dec 2026

Web: staging.performance.lmdmax.com, Chrome (Playwright), owner Arth, AQWA 578. Screenshots in this folder.

| ID | Status | Notes |
|---|---|---|
| N1 | Fail | Label reads "Notes, Tasks & Announcements". Narrow window (900 px): the label does not wrap, runs to the sidebar edge, and the chevron is gone (Chat / Other Actions keep theirs). Wide: the chevron sits further right than the other rows' chevrons. N1-b-after-click.png, N1-c-narrow.png |
| C1 | Pass | Chat list request blocked → red "Couldn't load chats" + Retry in Performance Chat, In-App Chat, second-number chat; Retry loads the list. C1-*.png |
| C2 | Pass (main flow) | Messages request blocked → "Couldn't load messages" + Retry in all 3 chats; Retry loads the history. Filter and search-jump parts not run. C2-*.png |
| S1 | Pass | Every API call forced to 401, then an action → /signIn in ~2 s, no refresh. S1-after-401.png |
| L1 | Pass (default folder) | "Auto-Shared with Drivers" menu: Rename, Move To, Copy To, Delete, Share, Revoke Access disabled; only Download enabled. Other-folder rename: see G2. L1-b-default-menu.png |
| Sweep | Info | 15 screens opened, none blank, no HTTP ≥400. Console errors: In-App Chat CORS error on /maxsrv/dsp-pm-request/v1/check_registered; custom report `<svg> viewBox "0 0 1.5rem 1.5rem"` error. |

## Run 2 – 10 Dec 2026

| ID | Status | Notes |
|---|---|---|
| N2 | Pass | |
| N3 | Partial | Read-only check on existing "safety policy" All Drivers announcement (DYY6, 82 recipients); no new broadcast sent. |
| N4 | Pass | |
| N5 | 25/48 | Most failures are old sentence-case wording in the spec (needs the D3 spec update). Real issues: description counter allows "10,001 / 10,000"; attachment link opens without login (ANN-117, known); ADMIN_B gets 401 on staging. |
| R1 | Pass (note) | `custom_report/v2/report_data` aborted or forced to 500 → spinner stops, shows "No Data Found", no page error. No error message, so a failure looks like an empty week. R/R1-500.png |
| R2 | **Fail** | `custom_report/v2/filter_list` aborted or forced to 500 → Custom Report spins forever (still spinning after 30 s); no filter panel, no Weekly/Daily, no Apply, no error or Retry. User is stuck until reload. R/R2-x-500.png, R/R2-x-abort.png |
| R3 | Not run | Custom report "Send Message" stays disabled: AQWA W49 POD has no data. Needs a week/report with rows. |
| R4 | Blocked | NCF "Send" is a split button: arrow menu = channel checkboxes (In-App Chat / SMS Chat); picker opens from the main Send. Not clicked – waiting for confirmation it only opens a picker and does not send to AQWA drivers. |

## Run 3 – 14 Dec 2026 (staging, arth, AQWA 578) – evidence in run3-2026-12-14/
Real sends only to Chad Elnahal (33256), as approved. Test broadcasts "QA C5 Chad 0424" (Performance Chat) and "QA C4 Chad 0424" (second-number) were made with Chad as the only member; both were deleted afterwards. One setting was changed and put back (G6).

| ID | Status | Notes |
|---|---|---|
| N1 (PWA-5585) | **Pass (retest)** | At 1280 px and 900 px the label wraps to 2 lines, nothing is cut off, and its chevron lines up with the Chat and Other Actions chevrons (x 197 / 133). N1-1280.png, N1-900.png |
| R2 | Fail (from run 2) | Bug report written as a draft for the user to raise (Jira is read-only for QA automation): JIRA-DRAFT-R2.md |
| C3 | Not run | Needs Chad to send a message from the driver app while the admin's request is blocked. Waiting for the user. |
| C4 | **Partial** | Second-number chat, Chad-only broadcast; staging blocks second-number sends, so the send reaches nobody (422 "No broadcast recipients could be reached"). Toast reads "Message saved, but no driver could be reached". Without a refresh, the row moves to the top with the text, then with "image". Inside the broadcast each message shows red "Message sent to 0/1" with Retry. **But neither the broadcast row nor Chad's row in the list is marked failed, even after a refresh.** Performance Chat rows do show a red (!) for failed messages. C4-after-text.png, C4-after-image.png, C4-after-refresh.png. The Performance Chat half is not run: it needs an unreachable driver, which is outside the Chad-only approval. |
| C5 | **Pass** | Performance Chat, Chad-only broadcast: text, then text + picture, then text only. Each send (200) moves the row to the top of Recent Chats with that message, without a refresh. The picture send shows "image", the next text send replaces it, and nothing is marked failed. C5-after-*.png |
| C6 | Blocked | Needs drivers replying on the second-number chat, but staging blocks second-number SMS, Chad's included. |
| S2 | **Pass** | (a) Stored app version changed in the browser, then refresh → /signIn. (b) Company list emptied in the browser, then refresh → /signIn. Simulated in the browser, without deploying or removing access. S2a/S2b png |
| S3 | **Pass** | Active filter + search "Chad" → request `keyword=Chad&filter=active`. Opening a chat and going Back keeps both, and the list is never reset to all. S3b-*.png, S3c-after-back.png |
| G1 | **Pass** | Dashboard, profile and switching AQWA → DYY6 → AQWA all work. Forgot password → /resetPassword (not submitted). Avatar → Log Out → /signIn, and Back stays on /signIn. No console errors. |
| G2 | Not run | Needs LMD Cloud uploads and deletes, a workflow run and an e-signature send. Not covered by the approval. |
| G3 | **Pass** | Performance Chat with Chad: text and PDF sent, right-click menu shows "Reply with quotes / Tags", search works, Export Chat → Download gives "Chad Elnahal.pdf". In-App Chat text to Chad shown. Broadcast details (☰) → rename (200 edit_broadcast, new name in the list without a refresh) → Delete Chat (204, row gone). Driver panel opens; small nit: a stray ";" under "Please select a station code to access driver reports." (G3f-profile.png). /payroll goes back to the dashboard (no payroll access for arth). |
| G4 | **Pass** | Callouts, Rescue, Bulk Upload, driver weekly page, Admins all load. |
| G5 | **Pass (pages)** | Daily highlights, leaderboard, Report, custom report, Compare all load. Only console error: the known custom-report `<svg> viewBox "0 0 1.5rem 1.5rem"`. Quick message, write-up and promote driver not run (they would message or change drivers). |
| G6 | **Pass** | E-signature → "Refuse to Sign" → Write Up ticked: POST refuse_permission `{is_active:true, types:["writeup"]}` 200, still ticked after a reload. Then unticked: `types:[]` 200, still unticked after a reload, as it was before. Notes, Tasks, Inventory and all Settings sub-pages open. G6e-*.png |

## Run 4 – 14 Dec 2026, 13:40–14:10 IST (staging AQWA)
| ID | Status | Notes |
|---|---|---|
| C7 | **Pass (Performance Chat broadcast)** | Main list with "All Stations" asks for 578, 744, **734** (= 545847 Inactive), 477. New Broadcast: its station filter offers only AQWA, DYY1, DYY6, and the driver list asks for 578, 744, 477 (inactive left out). After ✕ the main filter still lists "545847 (Inactive)" and the list includes 734 again. Group, In-App and second-number parts not covered (time). C7b-*.png, c7b.txt |
| C8 | Not run | Needs an admin with Performance Chat on only some stations; none set up. |
| R3 | Blocked | POD custom report has no rows this week on DYY6 or AQWA, so Send Message stays disabled. R3-*.png |
| R4 | **Pass** | NCF → Send opens the in-table picker: "6 of 104 Drivers Selected" (the 6 drivers it can message). Rows not matched to a driver show "Driver Not Found" and can't be ticked. Remove All → 0, Select All → 6, ✕ closes, reopen → 6. Next never pressed; 0 send requests. R4b-*.png |
| G2 | **Pass (LMD Cloud + pages)** | UI: New Folder "QA G2 1214" (dialog: name 0/50, colour, Save) → Upload → File (qa-g2-1214.pdf) → Move To the QA folder → Share with **Chad only** (Drivers(01), cloud_sharing 200) → Delete file → Delete folder (delete_upload 200 ×2); nothing left. Workflow, Bulk Upload, Templates open with no page errors. /attendance and /survey-monkey go back to the dashboard (no such pages for arth). E-signature and template sends not run in this round (e-signature send already checked in phase 3 W1–W7). G2-*.png, G2b-*.png |
| C3 | **Not completed** | Four windows (13:53–13:59, 14:06–14:11, 14:37–14:43 and 14:45–14:52 IST) with the In-App Chat conversation open and the messages request blocked. No message from Chad arrived: the live socket only showed online-status events, and the conversation had no new message even after a reload. With the request blocked, the loaded history stayed on screen (11 messages, no error, no blank page), but the 'driver sends a message' trigger never happened. Needs a message from Chad's LMD Drive app during a window. C3-*.png, c3-try1.txt, c3.txt |

| G2 (sends) | **Partial** | 14:40 IST, Chad only: e-signature write-up via the API (`e-signature/v2/create`) → 200 "Success", no failed records (g2-sends.json). Template list 200, but the template text wasn't picked up, so the message to Chad was sent with only the QA tag. The template send itself was not checked. |
| G2 (template, retry 14:47 IST) | **Pass** | Template "FICO Score below 800 (Weekly)" (DYY6 template; no AQWA template has text) sent to Chad: 200, stored with the name filled in ("Hey Chad Elnahal, …"), no raw ${…}, status sent. With the LMD Cloud UI flow, pages and the e-signature send, **G2 = Pass**. |
| C3 (14:52 IST) | **Not completed** | Chad's message "Hiiii" (Driver App) arrived at 14:44, between windows 3 and 4. In window 4 Chad was online (user 13848 in the live status events) but sent nothing. In every window, with the messages request blocked, the loaded history stayed (no error, no blank page), but the 'driver sends a message' trigger never fell inside a window. |
| C3 (window 5, 17:33–17:44 IST) | **Pass** | Chad sent "Hi" from the Driver App at 17:35 while the In-App Chat messages request was blocked. The page tried to refetch twice (get_messages/4759 and single_chat_head/4759, both blocked). The loaded history (11 messages) stayed on screen for the full 9 minutes: no blank screen, no error, no page errors. The chat list row updated to "Hi 05:35 PM" with an unread badge (from the live socket). The new bubble only showed after unblocking and reloading. run3-2026-12-14/C3-1-after.png, C3-2-reloaded.png, c3.txt |
| C4 (Performance Chat, 17:47 IST) | **Fail** | One text to the "janeil and jjiaa" broadcast: 422, toast "Message saved, but no driver could be reached", thread "Message sent to 0/2" + Retry. The janeil and jjiaa driver rows get the red (!) icon, but the broadcast row has none, before or after refresh. Same as the second-number half, so C4 fails in both chats. Draft updated: JIRA-DRAFT-C4.md. run3-2026-12-14/C4p-*.png, c4p.txt |
