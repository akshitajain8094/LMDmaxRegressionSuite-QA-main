# Phase 3 retest (Jira tickets in TESTING): staging, 14 Dec 2026

**Run:** about 03:59 UTC as owner arth on AQWA 578. Raw results: `retest.json`.

**Clean-up:** the 3 QA files were deleted. My 11 Dec leftover `qa-1210-shared.pdf` was also deleted. The default folder is empty again.

| Ticket | Case | Result | What I saw |
|---|---|---|---|
| PWA-5590 | D1: onetime_rating without company | **Pass** | No params returns 400 "Ratings could not be recalculated. Please try again.", with no SQL or table names. `?week_number=202649` without company_id returns 200 "No data found" (uses the token's company). Control `company_id=578&week_number=202647` returns 200 "ok". |
| PWA-5588 | D4: driver id beyond bigint | **Pass** | `driver_docs/v2/get_documents_by_driver?driver_id=99999999999999999999` returns 400 "Invalid driver ID" (was 400 "Internal Server Error."). `-1` and `abc` return the same clean 400. Control 33256 returns 200. |
| PWA-5587 | L2: default-folder path in a different case or spacing | **Pass** | folderPath `Auto-SHARED  with Drivers`, `auto-shared_with_drivers` and `AUTO-SHARED WITH DRIVERS` each return 200. All three files are stored as `auto-shared_with_drivers/…` with parent = the default folder, listed inside "Auto-Shared with Drivers", and open on CloudFront (200). |
