# Driver App Announcements: API testing on staging (2026-12-09)

- **Driver:** Chad Elnahal (user 13848, company 477 PAPAYA). Logs in via `usrsrv /users/v1/user/perf_login`, `app-type: 3`, no company switch.
- **Admin (web):** arth, owner, switched to 477.
- **Base:** `/lmd/prfsrv/announcements/v1`.
- **Proof:** `run-1.json` (every response, tokens masked).
- **Cleanup:** the 3 QA announcements were deleted afterwards (200).

## Results

| ID | Check | Result | Status |
|----|-------|--------|--------|
| R1-a | List shows the new A1 with is_new, ack pending, attachment_count, comment_mode, truncated preview | 200 | Pass |
| R1-b | Cursor paging (`limit`, `data.pagination.next_cursor`, `has_more`) | p1 = 2, p2 = 1 with has_more false | Pass |
| R1-d | Driver token on the admin list | 403 | Pass |
| R1-del | Announcement the admin deleted is gone from the driver list | Not present | Pass |
| R2-a | Detail A1 | 200 | Pass |
| R2-b/c | Unknown id / malformed id | 404 / 400 "Invalid announcement id" | Pass |
| R2-d | No token | 401 | Pass |
| R2-e/f | Admin token on driver route / driver token on admin overview | 403 / 403 | Pass |
| R2-edit | After admin edit with reset_acknowledgements: is_edited true, new title, ack back to pending | as expected | Pass |
| R2-del | Detail / comment / ack on a deleted announcement | 404 / 404 / 404 | Pass |
| R3 | `PATCH /driver/:id/seen` and `/acknowledge` | 200; types other than seen/acknowledge give 400 "type must be one of seen, acknowledge" | Pass |
| R3-again | Ack twice | 200 "already acknowledged" (idempotent) | Pass |
| R3-noack | Ack when ack is not required | 400 "does not need an acknowledgement" | Pass |
| ADM-ACT1 | Web activity after the driver saw and acked | seen 1 (100%), acknowledged 1 (100%) | Pass |
| R4 | `read_all` | new_count 2 → 0; second call updated 0; no token 401 | Pass (see note 2) |
| R5-a | Driver comment (everyone) | 200, visible on the web overview | Pass |
| R5-b/c/d | Empty / 2001 chars / whitespace | 400 "Write a comment first" / "at most 2000 characters" / "Write a comment first" | Pass |
| R5-e | Driver reply to admin comment | 200 "Reply posted", parent_id set | Pass |
| R5-off | Comment when comments are off | 400 "Comments are off" | Pass |
| R5-dr | Driver top-level comment, mode "drivers comment, admins reply" | 200 | Pass |
| R6-b | Driver deletes own comment | 200; again: 200 with is_duplicate true | Pass |
| R6-a | Driver deletes admin's comment | 404 "Comment not found" | Pass (404 by design, dev confirmed) |
| R6-d | Bad comment id | 404 | Pass |
| R7-a/b | Download attachment / bad attachment id | 200 PNG bytes / 404 | Pass |

## Notes
1. **R6-a:** the 404 is by design. The dev confirmed drivers get "not found" so they can't tell someone else's comment exists. The sheet case DRV-127 should expect 404.
2. **R4 read_all count: real bug, the dev is fixing it.** read_all also marks recipient rows of deleted announcements, because deleting an announcement doesn't turn them off. That is the 1015. Nothing visible breaks, but the count is wrong.
3. **R3-seen:** opening the detail (GET) marks it seen, so the later PATCH seen shows is_duplicate.

Sheet v2 (174 cases) is mapped in TESTCASES.md. New findings: DRV-131 FAIL (comments disappear for the driver when the admin turns comments off), DRV-121 (the server allows duplicate comments).

## Not covered yet
- Per-case status: see TESTCASES.md.
- App UI cases (push notification, badge, screens) need the driver app.
- Audience checks (a driver not targeted can't see it) need a second staging driver.
