# Frontend release checklist – staging web, 8 Dec 2026

Source: the QA checklist screenshots shared on 8 Dec. Status: Pass / Fail / Blocked / Not run.

## Announcements
| ID | Ticket | Title | Steps | Expected | Status | Notes |
|---|---|---|---|---|---|---|
| N1 | #1093 | Sidebar name | Sidebar expanded/collapsed, laptop width and narrow window | Reads "Notes, Tasks & Announcements"; wraps to 2 lines if needed, chevron stays, nothing cut or overlapping | Not run | |
| N2 | #1093 | Title Case across Announcements | List, create, edit, details, Activity/History tabs; sort menu, row menu, delete/review/save-changes dialogs, empty state | Tabs, buttons, labels, badges, menus, dialog titles, empty-state headings in Title Case; helper text/toasts/user text sentence case; "LMD Drive app" everywhere | Not run | |
| N3 | #1093 | Detail card and driver lists | Announcement for >10 drivers; open details, Edit footer, History tab | "24 Drivers Selected" style; comments row "Off" when off; summary ends "+9 More"; Edit footer and History lists lowercase as Figma | Not run | |
| N4 | #1093 (needs backend, high) | Earlier comments readable when comments are off | Post with comments on, add comment + reply; edit, switch comments off; open details as admin; repeat with no comments | Earlier comments/replies read-only, no box, no Reply; Delete own comment works. No comments → "comments off" empty state with Edit for editors | Not run | |
| N5 | #1093 | Announcements end to end | Create, edit, save, activity, delete, with attachment and description | All work as before; only wording changed | Not run | |

## Chat
| ID | Ticket | Title | Steps | Expected | Status | Notes |
|---|---|---|---|---|---|---|
| C1 | #1270 (simulate failure, high) | "Couldn't load chats" with Retry | Performance Chat, In-App Chat, second-number chat: block chat list request, reload; unblock, Retry | Red "Couldn't load chats" bar with Retry, no empty list/endless spinner; Retry loads | Not run | |
| C2 | #1270 (simulate failure, high) | "Couldn't load messages" with Retry | Open a conversation in each chat with messages request blocked; Performance Chat also with filter and search jump; unblock, Retry | "Couldn't load messages" + Retry instead of history; Retry loads; failed search jump/filter also shows Retry | Not run | |
| C3 | #1270 (simulate failure) | Loaded history stays after a failed refresh | In-App Chat open conversation; block messages request; driver sends a message (socket refresh) | Messages on screen stay; no error replaces them; page not blank | Not run | |
| C4 | #1304 (high) | Broadcast row moves after a send that reached nobody | Broadcast whose only driver can't be reached; send text then image; Performance Chat and second-number chat | Without refresh the row moves to top with that message (or "image"), marked failed; message shows inside the broadcast | Not run | |
| C5 | #1304 (high) | Broadcast row after a normal send | Send to reachable broadcast, with and without attachment | Row moves to top with new message, not failed; attachments on the row are this message's | Not run | |
| C6 | #1304 | Second-number list keeps every update | Second-number chat: broadcast to drivers who reply straight away | Broadcast row and replying drivers' rows all update; none stale until refresh | Not run | |
| C7 | #1290 (needs backend, high) | Only active stations while creating a broadcast or group | Inactive station selected in filter; start broadcast in Performance Chat; open station picker; cancel; repeat for group and In-App and second-number chat | Inactive station not offered and its drivers not listed while creating; after cancel the filter shows earlier stations incl. inactive | Not run | |
| C8 | #1290 (high) | Stations without chat permission are left out | Admin with Performance Chat on only some stations; each chat: station filter, create broadcast | Only permitted stations offered/listed; normal lists still show all permitted stations, active or not | Not run | |

## Custom reports
| ID | Ticket | Title | Steps | Expected | Status | Notes |
|---|---|---|---|---|---|---|
| R1 | #1281 (simulate failure, high) | Table stops loading on errors | Open custom report; block its data request and reload; then make it return an error | Spinner stops, table empty, never spins forever | Not run | |
| R2 | #1285 (simulate failure, high) | Date filter survives a failed request | Weekly and daily custom report with filter request blocked; pick dates by hand and load | Default date range instead of crash/blank; can still choose dates and load | Not run | |
| R3 | #1307 (high) | Send Message selection in a custom report | Custom report → Send Message; select drivers, check count, Remove All; select again, close with X, reopen | No crash/blank; count matches; Remove All → 0; close clears, reopens at 0 | Not run | |
| R4 | #1307 | Send Message in other reports | Standard report with Send Message (e.g. Negative Feedback summary and detail), select drivers | Count, Remove All, Close as before; right illustration per view | Not run | |

## LMD Cloud
| ID | Ticket | Title | Steps | Expected | Status | Notes |
|---|---|---|---|---|---|---|
| L1 | #1300 (high) | Default folder cannot be renamed | Menu on "Auto-Shared with Drivers"; menu on another folder | Rename disabled on default folder (like Delete, Move, Copy, Share); other folders rename normally | Not run | |

## Session and app state
| ID | Ticket | Title | Steps | Expected | Status | Notes |
|---|---|---|---|---|---|---|
| S1 | #1298 (high) | Logged out straight away after a 401 | Log in; expire session (logout other tab or delete token); take an API action | Login screen at once, no refresh needed | Not run | |
| S2 | #1298 | Other auto-logout cases | User whose access to every company is removed; deploy new version while logged in and refresh | Both log the user out, as before | Not run | |
| S3 | #1293 | Chat list filter state holds together | Performance Chat: change search, filter, roster date, stations in turn, switching chats | Each change keeps the others; never resets to "all"; empty state only when really no chats | Not run | |

## Regression sweep (type-only clean-ups, ~440 files)
| ID | Ticket | Title | Steps | Expected | Status | Notes |
|---|---|---|---|---|---|---|
| G1 | #1072 (high) | Login and account screens | Log in/out, forgot and reset password, switch company, profile, privacy policy | As before, no blank screen, no console errors | Not run | |
| G2 | #1072 | LMD Cloud, workflow, e-signature, templates | Upload/move/share/delete in LMD Cloud; create and run workflow; send e-signature doc and template message; open attendance and Survey Monkey | As before | Not run | |
| G3 | #1073 (high) | Chat screens | Performance, In-App, second-number, Payroll chat: send text and file, tag message, search, export, driver profile tabs, rename and delete broadcast | As before | Not run | |
| G4 | #1073 | Drivers and management | Drivers list, driver page, edit driver, management screens | As before | Not run | |
| G5 | #1074 (high) | Dashboard and reports | Dashboard: daily highlights, quick message, write-up, leaderboard, notes, promote driver; standard reports, custom report, Compare Drivers | Load and act as before; numbers match production for same week | Not run | |
| G6 | #1074 | Settings, inventory, notes, tasks | Change a setting and save; add inventory item; create note and task | As before | Not run | |
