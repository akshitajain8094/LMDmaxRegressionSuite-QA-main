# PWA-5487 – staging, 8 Dec 2026 (read-only)

New company **Jupiter** (company 747, ownership 591, station FFF), owner login. Weekly threshold created 2026-12-08 16:18 UTC (company registration). 0 drivers, no reports uploaded.

| TC | Result | Evidence |
|---|---|---|
| TC-01 Overall Standing on by default | Pass (default) | `GET /threshold/v3/threshold/overview_report` → `overall_standing: enable true` (doc created 16:57 UTC); every other DA Weekly Overview field off. No DA Weekly Overview has been uploaded yet, so "on after upload" is still to confirm. |
| TC-03 Show Rank in Scorecard on by default | Pass | `GET /driver_rating/v2/weightage` → `ranking_in_scorecard: true` (doc created 17:02 UTC). `rating_in_scorecard: false`. |
| TC-04 to TC-09, TC-14, TC-15 | Not run | Need drivers and an uploaded week (DA Weekly Overview + Scorecard) in Jupiter. |
| TC-10/11 existing company unchanged | Info | MARS 703 (created 13 Nov): `ranking_in_scorecard: false`, unchanged. AQWA 578: rank on (set earlier). |
