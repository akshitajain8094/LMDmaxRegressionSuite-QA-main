# PWA-5508 – Netradyne curation default station selection – status (staging, 1 Dec 2026)

Account: arth@yopmail.com (owner). STN-A = DYY6 (477), STN-B = AQWA (578, upload station), STN-C = 545847 (734).
D1 = Christopher Veloz (33798, DYY6 only, no Netradyne ID). Page: Data Management → Curation → Netradyne
(https://staging.performance.lmdmax.com/management/curation/netradyne) → record → Link Driver → pick driver → Update.
Reports used: trimmed copies of "Drivers-Report(Oct-22-2026).csv" and the All Alert file (one test driver each, dates 2–24 Nov).
Every driver changed by a test was reset afterwards (Netradyne ID cleared, original stations).
Save calls seen: PATCH /lmd/usrsrv/drivers/v1/driver/<id> {netradyne_id, station_code} + PATCH /lmd/prfsrv/perf_driver/v2/update_associated_names.

Totals: 40 cases – **35 Pass, 2 Fail (UI: TC-019, TC-027), 1 N/A, 2 Not run (TC-036, TC-037 – left for now)**.
Evidence: log.txt (every request/response), TC-*.png screenshots, FAILURES.md (proof of the 2 failures).

| TC | Title | Layer | Status | Result / note |
|---|---|---|---|---|
| TC-001 | All Alert to other station – default | UI | Pass | Only DYY6 selected, AQWA not. (All Alert with the driver's EXACT name is matched directly and never reaches curation, so the record name used was "Christopher Qa5508", matched by first name.) TC-001.png |
| TC-002 | Driver Report to other station – default | UI | Pass | Only DYY6 selected. TC-002-default.png |
| TC-003 | All Alert to same station | UI | Pass | Only DYY6. TC-003.png |
| TC-004 | Driver Report to same station | UI | Pass | Only DYY6; after Update driver stays 477. TC-004.png |
| TC-005 | Update with default keeps driver in own station | UI+API | Pass | Driver stations stay ["477"] |
| TC-006 | Manually add upload station | UI+API | Pass | Saved ["477","578"]. TC-006.png |
| TC-007 | Manually add two stations | UI+API | Pass | Saved exactly ["477","578","734"]. TC-007.png |
| TC-008 | Record removed – All Alert | UI+API | Pass | Merged All Alert + Driver Report record removed after Update (TC-025 run) |
| TC-009 | Record removed – Driver Report | UI+API | Pass | Count 19 → 18, gone after refresh |
| TC-010 | Dropdown lists all stations | UI | Pass | 545847, AQWA, DYY6 listed; only DYY6 ticked |
| TC-011 | Netradyne ID saved on driver | UI+API | Pass | QAPWA5508VELOZ0001 saved on the driver. (Second half "future report does not return to curation" not checked separately) |
| TC-012 | Deselect all blocked | UI | Pass | Update disabled. Observation: no "station is required" text shown. TC-012-none.png |
| TC-013 | Cancel / close | UI | Pass | Record stays, driver unchanged |
| TC-014 | Update API fails (500) | UI (mocked) | Pass | Error toast "QA mocked 500" at +82 ms (first run missed it: checked after ~5 s); driver unchanged, record kept. proof/TC-014-at-300ms.png |
| TC-015 | Reopen popup | UI | Pass | Still only DYY6 |
| TC-016 | Switch driver resets default | UI | Pass | Record "caveen Qa5508" uploaded to DYY1 (744): picked "caveen" -> only AQWA; switched to "caveen B" -> only DYY6 (AQWA cleared); DYY1 never ticked. Nothing saved. TC-016.png |
| TC-017 | Clear driver | UI | Pass | Back clears the choice; Update not shown until a driver is picked |
| TC-018 | Replace assigned station | UI+API | Pass | Saved ["578"] only |
| TC-019 | Double-click Update | UI+API | **Fail** | 2 save requests sent (both 201); data still correct. See FAILURES.md, TC-019.png |
| TC-020 | Station-restricted user | UI | Pass (note) | burgos marlin (ma5@burgs.com, AQWA only): D1 (DYY6) is not offered as a match, only the Add Driver form (no DYY6, nothing saved). Note: Save there would create a 2nd "Christopher Veloz" in AQWA instead of linking. TC-020.png |
| TC-021 | Driver already on 2 stations (not upload) | UI | Pass | Default 545847 + DYY6, AQWA not ticked |
| TC-022 | Driver already on upload station | UI | Pass | Keshaun Coote: default AQWA + DYY6 (his own stations) |
| TC-023 | Single-location account | UI | Pass | mars (station 703 only), test driver "Marsqa Driver" (41402) added: popup shows no station picker (single station); Update saved station_code ["703"] (201); record removed. Netradyne ID cleared after; driver kept. TC-023.png |
| TC-024 | Same driver in reports to 2 stations | UI | Pass | One merged record; default DYY6 only |
| TC-025 | Same driver in All Alert + Driver Report | UI+API | Pass | One record (merged, with the Netradyne ID); after Update nothing left, no duplicate stations |
| TC-026 | Similar station names | UI+API | Pass | Report uploaded to DYY1 (744), driver on DYY6: only DYY6 ticked (DYY1 listed, not ticked); save station_code ["477"]. TC-026.png |
| TC-027 | Assigned station inactive | UI | **Fail** | No crash, AQWA not ticked, but the card shows "Assigned Stations: [object Object] ,DYY6" and the save silently keeps the inactive station (station_code ["734","477"]) though only DYY6 is shown ticked; no message. See FAILURES.md, TC-027.png |
| TC-028 | 50+ stations | UI | N/A | Max 5 stations per account on this product – cannot be set up |
| TC-029 | Refresh before Update | UI | Pass | Driver unchanged, record kept |
| TC-030 | Resolve several records in a row | UI+API | Pass | Christopher Veloz → 477 only, second driver → 578 only, both records removed (second driver was "Ammar" 38637, restored afterwards) |
| TC-031 | Two users resolve same record | UI+API | Pass (note) | arth Update 201, then gyani Update on the stale popup also 201 – no "already resolved" message; data OK (477 once, 0 records left). A different station choice by the 2nd user would silently overwrite. TC-031-gyani.png |
| TC-032 | No unintended sharing | UI+API | Pass | After default Update the driver is not on AQWA's Leaderboard (checked as owner via API; scheduling/scorecards not checked) |
| TC-033 | Payload has only assigned station | API | Pass | PATCH /lmd/usrsrv/drivers/v1/driver/33798 body station_code ["477"] – AQWA absent |
| TC-034 | DB mapping correct | DB | Pass (via API) | No DB access; API driver list shows exactly ["477"] after Update |
| TC-035 | Both report types same rule | UI | Pass | TC-001…004 all select only the assigned station |
| TC-036 | Old shared drivers unchanged by release | DB/API | Not run | Needs a snapshot from before the deployment. Steps below |
| TC-037 | Matching logic unchanged | UI+API | Not run | Needs a baseline from the previous build. Steps below |
| TC-038 | Manual sharing outside curation | UI | Pass (API) | Sharing via driver edit works (driver appears on AQWA); done through the edit API, not the Driver Management screen |
| TC-039 | Upload still fills curation | UI | Pass | Driver Report and All Alert uploads create records (exact-name All Alert rows are matched directly, not curated) |
| TC-040 | Cross-browser | UI | Pass | Firefox, WebKit (Safari engine) and Chromium: only DYY6 selected. TC-040-*.png. Real Edge / Safari not available here |

## How to run the cases that were not run / blocked

Common setup (as arth on staging): Workflow → Daily → Netradyne **Driver Report** → pick a date with no data → upload a
CSV in the Netradyne layout containing the test driver's row with **Total Events > 0** and a made-up Driver ID
(e.g. QAMANUAL0001). Drivers with 0 events are not saved and never reach curation. Then Data Management → Curation →
Netradyne → the driver's row → **Link Driver** → pick the driver card. After the test, clear the driver's Netradyne ID
and put back the original stations (driver profile → Edit).

- **TC-016** – needs two active drivers with the same FIRST name on different stations (e.g. "Sam A" on DYY6 and
  "Sam B" on AQWA). Upload a row named "Sam Qa" → Link Driver shows both → pick Sam A (expect DYY6 only) → Back →
  pick Sam B (expect AQWA only, DYY6 not ticked). Do not click Update.
- **TC-020** – log in as an admin who has AQWA only (burgos marlin ma5@burgs.com or scsc asdda@yopmail.com). Upload a
  row for a DYY6-only driver to AQWA, open Link Driver as that admin: expect DYY6 not offered/not assignable and AQWA
  not auto-ticked; Update must not assign DYY6.
- **TC-023** – use an account with one station: upload a row for one of its drivers, Link Driver → that station ticked
  → Update → record removed.
- **TC-026** – needs stations with similar codes (ask admin to create e.g. "DXX1" and "DXX1-2"). Driver on DXX1, upload
  to DXX1-2, expect only DXX1 ticked.
- **TC-027** – Super Admin deactivates the driver's station (e.g. a test station), upload to AQWA, Link Driver: no crash,
  AQWA not ticked, clear message if the driver cannot be assigned. Reactivate afterwards.
- **TC-028** – an account with 50+ stations: open the station dropdown in the popup, scroll and search, tick one.
- **TC-031** – two browsers (e.g. Chrome normal + Chrome incognito) logged in as two different admins of the same
  company (two different accounts: the same account logs the other session out). Both open the same record → pick the
  same driver → admin 1 Update → admin 2 Update: expect a clear "already resolved" message or no-op, and only one
  station mapping.
- **TC-036** – before a deployment, export the stations of drivers already shared across stations (API
  GET /lmd/prfsrv/perf_driver/v3/driver_list); after deployment compare – must be identical.
- **TC-037** – upload the same report on the old build and the new build; compare the "N drivers found" candidate lists
  per record – must be identical.
- **TC-040** – repeat TC-002 in Firefox, Edge and Safari: only the driver's own station ticked.
