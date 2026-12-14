# Prod issues #5, #6, #7 – QA results, 10 Dec 2026

## 7. Logins rejected within a second – prod, our test accounts

POST `/lmd/usrsrv/users/v2/user/login` (RTS) and `/v1/user/perf_login` (performance web). Times include network (~250 ms).

| Case | App type | Result | Branch (per dev note) |
|---|---|---|---|
| Control: owner, right password | 1 | 200, token | – |
| Email not found | 1 / perf 2 | 401 "Invalid Credentials" (~1 s) | L801-812 |
| Wrong password (admin) | 1 | 401 "Invalid Credentials" (~1.2 s) | L867-881 |
| Driver (non-promoted) → RTS | 1 and 2 | **403 "You are not authorised." in ~290 ms**, the fastest reject | L820-836 role gate |
| Owner / admin with app_type 4 (FleetMax) | 4 | **200, token issued** | Dev note says app_type 4 needs fleetmax_technician/vendor → 403. Owner and admin get in. Ask dev: is owner/admin allowed, or is the gate not applied? |
| Same driver on perf_login | 2 | 200, token (performance web lets this driver in) | – |

Findings:
- Most likely "within a second" bucket: **drivers trying RTS** → 403 in under 0.3 s, message "You are not authorised." with no hint to use the driver app. Matches 4 driver/control_tower accounts in the P7 data.
- Email-not-found and wrong-password give the same message (fine for security), so users can't tell which. Password reset is the path.
- Audit reason (`res.locals.audit.login`) cannot be checked by QA: needs the 57 accounts' audit rows from the devs, grouped by reason. Recommend the reason-enum ticket.

## 6. Netradyne report – see ../prod-issues-1-3-6-2026-12-10/RESULT.md

Staging and prod (4 stations, driver_report + driver_report_mmd):
- No 500 with any input.
- Empty dates → 200, latest data (no 4xx). Checklist expects 4xx → **Fail vs checklist**.
- End before start → 200 empty (no 4xx) → **Fail vs checklist**.
- Invalid date → 400, but raw DB message naming the collection (`netradyne_driver_report_v2_production`) → **Fail (message)**.
- `company_id`/`station_id` in the query is ignored; another station's id returns none of its rows → Pass (no leak).
- Station comes from the token (one station per token), so "multi-station aggregated" is not reachable from the web app as called today.
- Development build: **not run** – needs a dev login (our staging/prod logins were not used there).
- Team action: fix is only on development; no production PR, so prod cannot be signed off.
- Performance web has no "message report" caller (only driver_report, driver_report_mmd, email_reporting).

## 5. Add driver when the email is on another account – staging

> **11 Dec correction:** cross-company email/phone is allowed at Add Driver by design (conflict only for the same company; cross-company is checked at sign-in grant). So case C (200) is **expected**, not a bug, and the 409s in B/D/E were triggered by the same-company match at 578 (Jordan also exists there). Case E "missing 541 row" is informational only. JIRA-DRAFT-5.4.md withdrawn.

Staging, arth on AQWA 578, POST /lmd/usrsrv/drivers/v1/driver. Raw: p5-staging.txt. No Super Admin request sent.

| Case | Result |
|---|---|
| A new email + phone (control) | 200, driver 42473 (deactivated after) |
| B email of a driver at another company (Jordan, DYY1 541) | 409 "email address and station already exists"; conflicted lists PAPAYA 578 and PAPAYA LMD 541 with matched_on; requires_super_admin key present. Pass |
| B2 same again | Identical 409 (no extra row visible from the API). Pass |
| **C email of another company's owner login (earth, TTT)** | **200, driver 42474 created with no conflict** (deactivated after). The prod #5 case ("email already on a login account") is not detected on staging when the account is an owner |
| D phone only | 409, matched_on includes phone. Pass |
| E email + phone | 409 "Multiple conflicts found" but **only the 578 rows; the other company (541) match is missing, and requires_super_admin is absent** |
| "resolution time" text | Not present in any response. Pass |
| 500 | None on staging |

Notes: Jordan also matches at 578 itself, labelled cross_company / driver_different_station: label looks wrong for the caller's own station.
Not run: prod (permission block), Super Admin request (user rule), shadow row in DB (needs DB), MMD company (none).
