# Regression – staging, 2 Dec 2026 (10:12–10:42 UTC) – tested by Akshita

Full suite with `--grep-invert @adds-data` (as `npm test`). Rehire excluded (standing rule). Raw results: `<group>.json`,
`<group>.log`, flat list `<group>-flat.json`.

| Group | Pass | Fail | Skipped |
|---|---|---|---|
| Core API + UI | 448 | 79 (60 known bugs) | 0 |
| Chat | 2 | 1 (known BUG-API-029) | 0 |
| Announcements | – | – | all tests are @adds-data → none ran |
| Reports | 19 | 13 | 10 |
| SMS UI | 15 | 15 | 64 (serial chains after a failure + @adds-data) |
| **Total** | **484** | **108** | **74** |

## Known bugs still failing (61)
BUG-API-001 ×27, BUG-API-003 ×15, BUG-API-015 ×4, BUG-API-004 ×2, BUG-API-014 ×2, BUG-API-005, BUG-API-026, BUG-API-027,
BUG-API-029 (chat), BUG-UI-001, BUG-UI-002 ×2, BUG-UI-003, BUG-UI-004, BUG-UI-005, BUG-UI-006, 1 SMS @knownbug.

## Already reported issues (not new)
- OTP for unregistered email / mobile / upper-case → 200 instead of 404 (otp-login TC-01–03).
- Week mismatch accepted (SC-06 = E1). Driver of the PDF not sent to curation (SC-08, Alseny Diallo).
- A file missing a required column is accepted (AA-05 All Alert, DA-08 DA Weekly, DR-05 Driver Report) – NEW-DA-missing-column-accepted.
- Look-up by one driver returns another driver's row (DA-04, SC-03 – alyssa caceres) – NEW-DA-lookup-other-driver.
- DYY1 driver 36363 week 34 rating 8.89 → 8.58 (7 scorecard tests, API + UI): changed by the NEW-RAT-01 onetime_rating call of 26 Nov – data, test expectation out of date.

## New / changed – to look at
| Test | Result | Likely cause |
|---|---|---|
| add-driver TC-02–05 | Duplicate message now lists every matching field ("email address and phone number already exists"); TC-05 expected "Similar drivers found" | Server message changed (check if intended) – test update or bug |
| driver-lifecycle TC-05 | Timeline entry `data[2]` has no `type` | New – timeline schema (maybe the W1 "edit" entry) |
| driver-scorecard TC-01, TC-24; journeys TC-02, TC-04 | Two week-34 rows for the driver; numbers 461 vs 938, POD 99.9% vs 100% | Duplicate week-34 scorecard rows on DYY1 – data issue to check |
| all-alert AA-02, driver-report DR-02 | 9 / 52 values differ from the file | New – needs a look (possibly data from earlier uploads) |
| curation CU-03, CU-04, CU-05 | Names with extra spaces not merged; record missing | Possibly affected by leftover AQWA curation records (E1); recheck |
| ui-reports SC-04 | No message when an image is chosen in the Scorecard slot | UI text changed or check removed |
| session TC-05 | Log Out in one tab did not log out the other within 30 s | New / flaky – rerun |
| SMS (15) | 6 timeouts (TC-070, 087, filters, 056, secondary 20…), TC-064 minimum-members note, TC-044 counter, TC-092 pins, group 51st char, TC-032 draft, TC-034 export, TC-113 auto message, TC-115 payroll number, Jump to Latest | Mixed – UI changes / slowness; rerun needed before logging |

## Rerun of the 43 unexplained failures (3 Dec, 05:55–06:17 UTC, workers=1, no retries)
- **Passed on rerun (flaky, not bugs):** driver-lifecycle TC-05 (timeline schema), session TC-05 (log out other tab).
- **Failed again (41):** add-driver TC-02–05 (message wording), 10 driver-scorecard API/UI tests (36363 week 34 = 8.58 and
  duplicate week-34 rows), all 13 reports tests, SC-04 UI, all 14 SMS UI tests.
- Reports caution: AQWA data was changed by this week's manual checks (E1 lower-case IDs → 70 curation records, R3 week 47 +
  19 Nov uploads, R1 20 Oct working-device file). DA-04 now fails on A3MMICQQHRH134 – one of the IDs from the E1 test – so
  AA-02, DR-02, CU-03–05 and DA-04 may be data, not code. Missing-column (AA-05, DA-08, DR-05), SC-06 and SC-08 are already-reported bugs.
