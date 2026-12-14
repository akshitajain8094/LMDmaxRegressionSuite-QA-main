# Handoff: #1184 / #1240 staging QA, state on 7 Dec 2026

Read this first, then STATUS.md (full running log) and JIRA-DRAFTS.md (index of drafted bugs).

## Who and what
- The user is QA on the LMDmax Performance app and is credited as "Akshita" on reports. The bugs go to Jira project **PWA** (softsensordc.atlassian.net).
- The task is the checklist "Staging QA checklist: development → staging, 4 Dec 2026" (#1184 / #1240), sections P, S, M, B, G, E, C, X, U, Q.
- **Everything is tested on STAGING.** For each item, give Pass/Fail/Blocked plus notes to paste. Failures get issue drafts with proof under `docs/jira-proof/`.
- **Jira:** only DRAFT issues with attachments. The user creates them manually. Never create issues yourself.

## Standing rules (from the user, always in force)
1. Ask before doing anything; don't assume. Use few tokens and keep replies short.
2. **Never send anything that creates a request to Super Admin.** Leave rehire alone.
3. **Real SMS:** only to Chad Elnahal, driver 33256. He is the QA RingCentral phone, on stations 477 and 578.
   - Ask before any send.
   - Never message other real drivers.
   - Allister 40136 has an invalid number.
4. **QA test drivers 41555 / 41556** (fake 555 numbers, not on the allowlist):
   - Activate only for a test, and set them back to inactive afterwards.
   - Endpoint: `PATCH {usrsrv}/drivers/v1/statusUpdate {status, id:[41556], type:'single'}`.
5. **Credentials are private.**
   - Read env files without printing their values.
   - Keep secrets out of proof files (no emails or tokens).
6. **Report uploads:** allowed on AQWA 578 with an old date or week (daily 2026-10-20/21, weekly 202642). Always re-upload the original afterwards.
7. **Blank reports MUST be accepted on upload.** This is the user's rule, so a refusal is a bug.

## Environment and how to run
- **API:** https://staging-api.fleet.lmdmax.com (`/lmd/prfsrv` = P, `/lmd/usrsrv` = U).
- **Web:** https://staging.performance.lmdmax.com
- **Main account:** arth (owner). Stations: 477 (Chad), 578 = AQWA (reports, chat), 744.
- **Env files:**
  - Repo `.env.staging` holds the Playwright settings, the Super Admin login, and the other-company user allchat575 (LOGIN_EMAIL, TEST_STATION_ID 541).
  - The scripts use a small env file with arth's login only: API_BASE_URL, UI_BASE_URL, LOGIN_EMAIL, LOGIN_PASSWORD. It was in the old session's scratchpad as `.env.stg-arth`; recreate it from arth's credentials.
- **Scripts:** copied to `handoff-scripts/`. `lib.js` exports `{log, call, fd, login(station), sh, sleep, P, U, S, TAG}`. Run them like this:
  `NODE_OPTIONS="--dns-result-order=ipv4first --no-network-family-autoselection" node --env-file=<arth env> handoff-scripts/rt.js <outdir>`
  (lib/papi read the repo `.env.staging` by absolute path; check the paths inside.)
- **Playwright:** `npx playwright test tests/ui/<file> --project=ui`. Login page objects are in `pages/`; for the SMS chat use `SmsChatPage` (`.login()`, `.openBroadcast(id)`). Write temporary specs as `tests/ui/zz-*.spec.js` and delete them afterwards.
- **MQTT (realtime):**
  - Address: `wss://rabbitmq.fleet.lmdmax.com/ws`, subprotocol `mqtt`.
  - Login: user `rltm-stage:<account_id>`, password = login token.
  - Topics: `staging-company-ownership-<id>`, `staging-company-<id>`, `staging-inapp-user-<user_id>`.
  - `u4.js` and `rt4.js` contain a minimal client.
- **Super Admin:**
  - Login: `U/users/v1/super_admin/login`.
  - Admin list: `P/super_admin/v3|v4/admin/:ownership`.
  - Permission toggle: `PATCH P/super_admin/v3/update_company_permissions {company_ownership_id, scheduler_login|allow_pmrs_only_access, app_type:8}`. Flags must stay scheduler on, PMRS off.
- **Report upload:** `POST P/extract/v3/daily` (file, report_name, date, replace) and `P/extract/v3/weekly` (week_number). Sample files are in `test-files/reports/`.

## Drafted Jira issues (jira-drafts/NN-*/issue.md + proof) and retest of 7 Dec 2026
Dev said all were fixed. Retest results are in `retest-2026-12-07/`.

| Draft | Retest 7 Dec |
|---|---|
| 01-X3 Scorecard link opens another driver (alyssa caceres instead of Chad, 477, week 202647) | **Still fails**; any transporter id returns alyssa |
| 02-Q3 Other company can read Chad's SMS thread | Fixed (403 "Driver not accessible") |
| 03-M4 / 04-M5 / 05-M6 / 06-M7 v5 sends give 200 for blocked drivers | Fixed (207 mixed / 400 blocked) |
| 07-M10 EOC bulk always 201 "ok" | **Still fails** for mixed/blocked (empty list now 400) |
| 08-M11 Custom report bulk | Fixed (207 / 422; empty body 400) |
| 09-S5-M13 Insight send statuses | Fixed (207 / 422, daily and weekly) |
| 10-M2 force in_app gives 200 | Fixed (400 in_app_not_delivered) |
| 11-M3 resend_link never sends | Route now **404 "API Not Found"**; ask dev if removed. The opt-out part needs a STOP reply from Chad's phone |
| 12-Q1 Internal error / 500 on empty input | Fixed (400 "params missing") |
| 13-B4 No broadcastUpdated/Deleted event | Fixed (both arrive on the MQTT ownership topic) |
| 14-UI-Retry CoPilot button covers Retry | **Still fails** at 1280 and 1700 px (`retest-2026-12-07/ui-retry-*.png`) |
| 15-U2 Super Admin web still calls v3 admin list | Dev: backend v4 done, Super Admin frontend not changed yet. Not rechecked |
| 16-BLANK-UPLOAD Blank daily/weekly reports refused | **Still fails**: 13 reports 400; empty e-Mentor CSV (UI: Workflow → Daily → Ementor Report) 502 "No columns to parse from file" |

## Checklist items still open
- **C2:** Blocked. Attendance & Extras is off for arth's company. Need to know which account has it, or a switch for it (ask the user).
- **C3:** waiting for the user's Pass/Fail call. Each week returns only its own rows; the range is ignored.
- **C5:** partly done. Offered a read-only check of the driver rating and dashboard week for Jan 2027.
- **X1:** Blocked. **X2:** Netradyne list 15 vs count 16; recheck against Super Admin/eMentor (read-only, offered). **X3 step 3:** upload for a curated name with a space (ask who uploads and which file).
- **U1:** Blocked (no /v4/users route). **U3:** Pass (event received; the scheduler tab change is mobile-only). **U4:** Pass.
- **Older items:**
  - G3: inbound SMS from Chad's phone.
  - M19: jjiaa SMS.
  - Delete the leftover group "QA prod G1 1796292624150".
  - B4: long-message check on the phone.
- **PWA-5491 (logout) retest:** done; proof is in `docs/jira-proof/PWA-5491-retest-staging-2026-12-07/`.

## Suggested next step
Tell the user the 7 Dec retest result (table above). Ask the dev about M3 (resend_link 404). Then ask the user which open item to do next.
