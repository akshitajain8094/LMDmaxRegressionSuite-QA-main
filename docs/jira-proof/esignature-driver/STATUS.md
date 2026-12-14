# Driver App E-signature (Write-up + Acknowledgement Form): staging 2026-12-09

- **Driver:** Chad Elnahal (driver_id 33256, company 477, app-type 3).
- **Other driver:** Raven / Amanaa (541).
- **Admin:** arth.
- **Proof:** `run-1.json`.
- **Sending:** email only (Chad's yopmail address); no SMS was sent.

Routes used:
- **Admin:** `POST /lmd/prfsrv/e-signature/v2/create` (multipart: e_sign_data, channels, files).
- **Driver list:** `GET /e-signature/v1/get_report` with the driver token.
- **Driver detail:** `GET /e-signature/v1/:id`.
- **Driver sign:** `POST /e-signature/v1/sign_form` (multipart: file, driver_id, driver_name, company_id, data_id). **Ask the dev to confirm this is the route the driver app uses.**

Leftovers: 2 signed QA reports on Chad, "QA ESG write-up …" and "QA ESG ack …". Signed reports cannot be deleted (ENV-004).

| Case | Result | Evidence |
|------|--------|----------|
| ESG-001 | Pass (API) | The driver list has both the new write-up and the acknowledgement |
| ESG-002 | Pass (API) | Raven: Chad's report is not in her list; GET by id → 404. Chad's list is only his own (15/15). |
| ESG-003 | App | Empty state |
| ESG-004 / 005 | Pass (API) | report_type `write-up` / `acknowledgement` in the list |
| ESG-006 / 007 / 008 | Pass (API) | Title, both incident types (Speeding, Seatbelt; no repeats), notes |
| ESG-009 / 010 | Pass (API) | The driver detail equals the admin detail on title, violation, notes, attachments, type, date, status, sender, created date, driver |
| ESG-011 | Pass (API) | created_by_name "Arth" (owner) |
| ESG-012 | Pass (API) | Same status values for both types: `sent` → `signed` (also `refused_to_sign`) |
| ESG-013 / 014 | Pass (API) | The PDF attachment is listed on both types and opens (200, application/pdf, byte-identical) |
| ESG-015, 019, 026, 027 | App | Offline / layout |
| ESG-016 / 020 / 022 | Pass (API) | Sign → 200; status `signed`; driver_sign_url + driver_sign_date set |
| ESG-017 / 021 | Pass (API) | Acknowledgement signed; the admin sees `signed` and the same signature |
| ESG-018 | Pass (API) | No signature → 400 "No file uploaded."; stays `sent` |
| ESG-023 / 025 | Pass (API) | Second sign → 400 "This form is already signed"; signature and date unchanged |
| ESG-024 | Pass (API) | 5 parallel signs → one 200, four 400 "already signed" |
| ESG-028 | Pass (API) | Chad's oldest write-up (2026-08-19) opens |
| ESG-029 | **Not run** | Needs an old unsigned write-up from before the update. Chad's unsigned ones are this week's QA records. Which record should I sign? |
| ESG-030 | **Blocked** | None of Chad's older reports has attachments |

Total: 23 Pass (API), 5 App, 1 Not run, 1 Blocked.

## Sheet relevance
- **All 30 cases are relevant**: each maps to an AC.
- **ESG-011:** says "Admin or Station Manager". As in the announcements sheet, I've only seen Owner/Admin senders.
- **Open question 2, status names:** the API uses `sent`, `signed`, `refused_to_sign`. Update the expected results to the app labels for these.
- **Gap:** the API has a `refused_to_sign` status and a driver refuse route (`refuse_form_driver`). The story and the sheet don't say whether the app shows "Refused" or lets the driver refuse. Add a case if the design has it.
- **Gap:** the existing reports list has a `warning-letter` type in older tests. Confirm the driver app only gets write-up and ack.

## Observations
- Create takes `report_type: "ack"`, but the driver list returns `"acknowledgement"` ("acknowledgement" on create → 400 "Expected one of: write-up, ack"). Fine, but the app must handle the read value.
- Attachment URLs are public CloudFront links with a double slash (`/477//qa-dummy_….pdf`). They open without login.
