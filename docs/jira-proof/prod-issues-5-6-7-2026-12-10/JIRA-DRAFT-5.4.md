> **WITHDRAWN 11 Dec 2026 – not a bug.** Business rule (confirmed by QA): Add Driver with an email/phone used in a *different company* is allowed; the conflict blocks the add only within the *same company*. Cross-company conflict is checked when sign-in access is granted. 5.4 (200, driver created) is expected. The 409s seen in 5.2/5.6 came from same-company matches (staging: Jordan also exists at AQWA 578; prod: our own 5.4 test driver at 2523, same transporter id/phone).

# Jira draft (PWA)

**Title:** Add Driver accepts an email that belongs to another company's owner login – no conflict, driver created

**Type:** Bug · **Priority:** High · **Environment:** Production and Staging · **Component:** Add Driver (fleet-users-msrv `POST /drivers/v1/driver`)
**Related:** Prod issue #5 "Add driver fails when email on another account" (15 events)

## Summary
When an admin adds a driver using an email that is already the login of an **owner of another company**, the API returns **200 and creates the driver**. No conflict is raised, so the Request Super Admin flow is never offered. The same email then belongs to two accounts in two companies. Clashes with another company's *driver* are caught correctly (409), so the gap is specific to owner/admin login accounts.

## Steps to reproduce (prod, 10 Dec 2026 12:07 UTC)
1. Log in to the Performance web app as the owner of DYY5 (company LMDPAPAYA, 2523).
2. Drivers → Add Driver. Use the email of the owner of another company (lmd pvt ltd, Tuv6/WSWS – `kulb…@gmail.com`, role owner, user 40226). Other fields new.
3. Save.

## Expected
409 conflict listing the existing account (company name, `matched_on: ["email"]`), with the Request Super Admin option – the same as when the email belongs to another company's driver.

## Actual
`200 "ok"`: driver **238901** created at 2523 with the owner's email, status active. `conflicted` is empty.

| | Prod | Staging |
|---|---|---|
| Owner email of another company | 200, driver 238901 created | 200, driver 42474 created (owner of TTT 700) |
| Driver email of another company (control) | 409, other company listed, `requires_super_admin: true` | 409, same |

## Evidence
- `evidence-prod-5.4-5.6/5.4-0-email-owner-account.json` – the email logs in as **owner** (user 40226)
- `evidence-prod-5.4-5.6/5.4-1-add-driver-owner-email.json` – request + 200 response (driver 238901)
- `evidence-prod-5.4-5.6/5.4-2-created-driver-profile.json` – profile shows the owner's email
- `evidence-prod-5.4-5.6/5.6-2-email-only.json` – control: another company's *driver* email → 409 with the other company listed
- Staging: `p5-staging.txt` case C (driver 42474)
- Screenshots: (attach Add Driver success toast + driver profile)

## Impact
- Two accounts share one email across companies; later sign-in, password reset or driver-app access may land on the wrong account.
- Likely related to the 15 prod "add driver" failures (#5) – the conflict path does not recognise owner/admin logins. We could not reproduce the **500** itself with our accounts; the devs' log entries for #5 should show the exact payload.

## Notes for the dev
- Conflict detection: `driverConflictDetectionService.js` `driverCrossCompNRoleConflicts()` (~line 100) – owner/admin users do not seem to be matched.
- Test drivers 238901 (prod) and 42474 (staging) were deactivated after the test. No Super Admin request was sent.

---

## Separate small finding (staging only – does not reproduce on prod)
**Email + phone clash drops the other-company match.** On staging, adding a driver with *both* the email and phone of a driver at another company (DYY1 541) returns 409 "Multiple conflicts found" listing only the caller's station (578); the other company's match and `requires_super_admin` are missing. Email-only and phone-only each list it. On prod the same case lists the other company (722) and `requires_super_admin: true`. Evidence: `p5-staging.txt` case E vs B/D; prod `evidence-prod-5.4-5.6/5.6-1-email-and-phone.json`. Check whether staging is behind prod or has a regression.
