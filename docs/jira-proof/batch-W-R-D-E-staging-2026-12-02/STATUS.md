# W1–W4, R1–R4, D2, D3, E1–E5 – status (staging, 2 Dec 2026)

Accounts: Chat Account0 (DYY1 541, ownership 281) = "own"; arth (AQWA 578, ownership 448) = "other" / report station.
Evidence: `log.txt` (own checks) and the suite results quoted below. Everything created was deleted (write-ups that
were not refused, notes, driver-data file); AQWA week 42 was re-uploaded at the end (clean-up passed).
Note: `test-files/reports/` had been deleted in the working copy – restored from git so the report tests could run.

| # | Case | API | UI | Status | Note |
|---|---|---|---|---|---|
| W1 | Write-up edits and refusals | ⚠️ | – | **Fail (refusal not validated)** | Edit → driver timeline gets `writeup / edit` by Chat Account0 ✅ (suite TC-04 also passes). Refusal **without a note is accepted**: manager "refused" with no note → 200, driver refusal with no reason → 200 (status `refused_to_sign`). Still open: BUG-API-017 – editing does not change `updated_at` (suite TC-06 fails). |
| W2 | Finalized reports | ✅ | – | **Pass** | Suite TC-05: deleting a signed write-up is refused – BUG-API-016 now fixed. |
| W3 | Reminders after deactivation | – | – | **Not run** | Needs Super Admin (deactivate a customer) – standing rule: no Super Admin requests. |
| W4 | Announcements and notes | ✅ notes | – | **Pass (notes) / not checked (push)** | Normal note saves (200). 3 MB and 12 MB notes are accepted; 30 MB → **413 "This note is too large to save. Please shorten it and try again."** (JSON, not a network error). "No new push for an edited announcement" needs a driver app – not checked. |
| R1 | Working-device rate | – | – | **Not run** | Needs a working-device report with values other than Y/N uploaded for a week, then the dashboard rate. |
| R2 | Reversed date ranges | ✅ | – | **Pass** | All 13 BUG-API-002 tests pass now (call-outs, dashboard drivers, weekly insights, suspension, attendance, extras, delivery, e-Mentor, EOC, Netradyne, quality, rescue graph, rescue list) – fixed. |
| R3 | Dashboard after refactor | – | – | **N/A here** | Compares staging with production for the same week; the two have different data. Needs a week loaded identically in both. |
| R4 | Acknowledgement report | ✅ | – | **Pass** | `get_report` with `station_id=578` (another company) → 403 "You do not have access to this station."; with `company_id=578` the parameter is ignored – only the logged-in company's rows (541). |
| D2 | Driver data is scoped | ✅ | – | **Pass** | arth on a DYY1 driver (Jordan 38267): upload, list and delete driver data → all 403 "Driver not accessible"; the owner's upload / list / delete work. |
| D3 | Company logo | – | – | **Not run** | Super Admin upload – standing rule: no Super Admin requests. |
| E1 | Weekly upload validation | ❌ | – | **Fail (week mismatch, lower-case IDs)** | ✅ **Invalid week / date refused**: week_number 202660 / 202600 / abc → 400 "… is an invalid week", nothing stored (latest week stays 202647); Driver Report date 2026-13-45 → 400 "Invalid start/end date". ✅ **Padded IDs** ("  A2TRX0B63S9A5D  ") are trimmed and match. ❌ **Lower-case IDs** (DA Weekly W42, 70 rows like "a3mmicqqhrh134") are stored lower-case, **not matched**, and **70 records went to curation** (count 163 → 233) – they stay there after the original file was re-uploaded. ❌ **Week mismatch** (suite SC-06): week-32 PDF uploaded as week 42 → 200 accepted, week 42 numbers changed (restored after). |
| E2 | Extraction errors | ⚠️ | – | **Fail (non-scorecard PDF accepted)** | Wrong type (Excel, PNG) → 400 "Invalid file name: Must include DSPScorecard, Invalid file format: Supported types are [pdf]" ✅. Corrupt PDF named like a scorecard → **502** with the extractor's reason "No /Root object! - Is this really a PDF?" ✅ (status 502 rather than 400). ❌ **A PDF that is not a scorecard, named like one → 200 accepted and week 42 replaced with an EMPTY scorecard (0 driver rows)** – restored right after (140 rows, 72.9 Great). Large upload: 20.2 MB week-42 PDF → 200 in **56 s**, no timeout ✅ (slow); week 42 kept 140 rows. |
| E3 | Thresholds kept | ✅ partly | – | **Partly** | Threshold change saved and put back (threshold TC-01); empty value refused (TC-02); **non-number value still accepted** (TC-03, BUG-API-015). "Still there after a week upload" not checked in one flow. |
| E4 | Replace a scorecard week | ✅ partly | – | **Partly** | Re-uploading week 42 asks before replacing and replaces without duplicates (SC-12). Replacement with **fewer drivers** (dropped drivers' ratings removed) not tested. |
| E5 | Weekly email and scorecard report | – | – | **Not run** | Needs the weekly email send (email setup) and a week with a non-numeric rank. |

Other results from this run (not checklist items): SC-09 – changing a driver's transporter ID now answers **409**
(conflict), so that test cannot finish; SC-03 – Chad's scorecard query also returns alyssa caceres's row (known staging
data issue); SC-08 – Alseny Diallo (not in the app) is not in curation after the upload.
