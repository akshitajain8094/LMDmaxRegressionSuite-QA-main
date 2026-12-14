# Super Admin web still calls the old v3 admin list, so the paged v4 route (#1134) is not used

Priority: Low  
Type: Bug (frontend, Super Admin)  
Project: PWA

Environment: staging (staging-api.fleet.lmdmax.com, Super Admin web). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: U2 (Paged company admins) – #1134.

**Dev answer (7 Dec):** the limit is added on the backend in v4; the Super Admin frontend has not been changed yet and still uses the old v3.

**Steps to reproduce**
1. Log in as Super Admin on staging.
2. GET /lmd/prfsrv/super_admin/v4/admin/448?limit=3 → 3 rows + next_cursor; following it gives all 61 admins, no gaps or repeats ✅ (backend done).
3. GET /lmd/prfsrv/super_admin/v3/admin/448?limit=3 → 200 with **all 61** admins, no cursor (v3 has no paging, as expected per dev).
4. Super Admin web bundle (downloaded 6 Dec): the company admin list calls `/lmd/prfsrv/super_admin/v3/admin/${id}`; there is no call to v4.

**Expected**
The Super Admin web loads company admins from the paged v4 route.

**Actual**
The Super Admin web still uses v3, so the admin list loads all admins at once and the #1134 paging is not used.

Also checked (OK): v4 limit 0 / 1000 → 400 "limit must be an integer between 1 and 500"; a non-Super-Admin (owner) gets 403 "You are not allowed access" on v3 and v4.

**Attachments:** files in this folder.
