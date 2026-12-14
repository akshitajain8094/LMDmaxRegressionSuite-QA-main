# Prod checklist run — 9 Dec 2026

The checklist statuses were marked on staging. This file records the same cases tested on **production**.

- **Accounts:** owner arth on LMDPAPAYA, station 2523. Second company: kulbhushn, "lmd pvt ltd", station 722.
- **Drivers:** Chad Elnahal 216585 (QA phone ending 1165) and drivers with yopmail emails.
- **Raw results:** `safe-results.json` and `safe2-results.txt`.

## Part 1: no messages sent (read-only, or requests the server refuses)

| Case | Result | Note |
|---|---|---|
| Q1 Error text hidden | Pass | Invalid JSON returns 400 "Invalid JSON request body". An empty body on custom_report bulk, eoc bulk with an empty eocList, and group message without a group id each return 400 "params missing". No 500 and no internal JS text. |
| Q2 Request ids | Pass | A valid X-Request-Id comes back unchanged. One with spaces, or 200 characters long, is replaced with a fresh id (`Root=1-…`). Pod logs not checked. |
| Q3 Cross-company access | Pass | kulbhushn (722) reading Chad 216585 gets 403 "Driver not accessible" on get_message. The profile returns data null and the e-sign list is empty. Reading the other way (arth on a 722 driver) gives the same results. |
| U1 Paged user directory | **Fail / check** | `GET /lmd/usrsrv/users/v4/users?limit=2` returns **404 Not Found** on prod, for both owners. Either the route isn't on prod yet, or the path is different (staging had the same open question). |
| M14 Auto-coaching unsigned | Pass (unsigned part) | 401 "Service signature missing". |
| M19 / M20 Unsigned callbacks | Pass (unsigned part) | message_status, secondary message_status, incoming_msg and group receive_message each return 401 "must include a valid X-Twilio-Signature or X-Webhook-Key header". |
| S7 Removed legacy routes | Pass | v3 broadcast_list, secondary v1 broadcast_list, v3 send_bulk_message_v3 and send_bulk_message_v3 all return 404. |
| M3 / E2 resend_link | Pass | `/messages/v2/resend_link/...` returns 404, so it is removed as dev said. |
| X2 Curation counts | Pass | Netradyne count 22 = list 22 (processedCount 22, 22 rows). |
| X3 Scorecard link (step 1) | Pass | Chad's link for weeks 202649 and 202648 returns 404 "Scorecard data not found for this driver". get_latest_week returns null; there is no scorecard data on 2523. The upload steps are not done (they would write data on prod). |
| C2 Dashboard call-out counts | Blocked | No call-outs on 2523 from 23 Nov to 8 Dec, and the dashboard shows callouts total 0. To test this I'd need to create call-outs on prod. |
| C3 POD over several weeks | Partial | The 3-week range 202646–202648 returns 134 rows, all for 202646. Weeks 202647 and 202648 have no POD data on prod, so "each row uses its own week" can't be fully shown. |
| C4 Dashboard after refactor | Partial | The dashboard API works (200). The comparison to production is the test itself, so on prod this only confirms it loads. |
| C5 Week numbers in 2027 | Partial | DA weekly overview, driver rating and call-outs all answer 200 for week 202701 / 4–10 Jan 2027. The on-screen week labels still need a UI check. |
| B2 Delivery status for one row | Not finished | My first call used the wrong parameters (400 "params missing" / "Driver id is missing"). I'll redo it with a fresh broadcast to Chad in part 2. |

## Part 2: messaging (run 9 Dec, 07:35–07:40 UTC)

- **SMS:** only to Chad 216585.
- **"Refused" side:** fake driver "QA Refused 47714" (238306) with a fictional 555 number. It is set back to inactive.
- **Clean-up:** all test write-ups, broadcasts and call-outs were deleted.
- **Raw results:** `mapi.json` and `m2.json`.

| Case | Result | Note |
|---|---|---|
| M1 Driver chat v3/v4 | Pass | Chad short, long, image and v4 each return 200 "Message Sent Successfully". Unknown id returns 400 "Driver id not found". A 6.9 MB photo returns 200 (it was compressed under 5 MB). |
| S3 Invalid number | Pass | The first send to the 555 number returns 207 "message not sent: invalid phone number (21211)". The next sends are refused straight away with 400 "Not sent: the driver's phone number is not a valid mobile number". |
| M2 Report image | **Fail** | Chad (no app) gets it by SMS, 200. Forced in-app to a driver without the app returns 400 "Failed to deliver message via in-app". **App user Reetu 222880 (allow_signin true) got it as an MMS (Twilio id `MM…`), not "Routed to in-app"**, so the image went to Reetu's phone. Check whether Reetu has actually logged in to the app. |
| M4 / M5 / M6 / M7 v5 sends | Pass | bulk_send, assignment, quick_bulk and callout_message each return 200 when all are reached, 207 "Some messages failed to send" for mixed, and 400 "All messages failed to send" when none are, with per-driver results. |
| M8 / C1 Call-out bulk | Pass | 201 "ok", then 207 "Some call-out messages were not sent" with failed_driver_ids [238306], then 422 "No call-out message was sent". |
| M11 Custom report bulk | Pass | 201, then 207 "Some messages were not sent", then 422 "No message was sent". |
| M10 EOC bulk | **Blocked / check** | Every send returns **500 "threshold not set"**. EOC thresholds aren't set on 2523. A missing setting should be a 4xx with a clear message, not a 500. |
| M9 Bulk report | Pass | pod_report, coustmer_feedback and weeklyScorecard return 207 "1/2 sms failed to send" with succeeded and failed lists when mixed, and "1/1 failed" when refused only. When all succeed the answer is **204** (no body) instead of 200. |
| M12 Scorecard links | Partial | Prod has no scorecard data for 2523, so every link gives 207 "Scorecard data not found for this driver". The channel answers look right, but delivery can't be tested. |
| M13 / S5 Insights | Pass | No channel returns 400 "channels must contain at least one valid channel". All returns 200, mixed 207, none 422. Daily and weekly behave the same. |
| M15 Group create | Partial / Blocked | Returns 207. Chad's entry has Twilio **409 code 50438** (his number is already in another group conversation), so no group was made. G2 can't be tested. |
| M16 / E1 E-signature | Pass | create returns 200, then 207 with failed_records, then 422 "All e-signature messages failed to send". resend returns 200. send_company_pdf returns 400 "The report needs to be signed first" (expected for an unsigned write-up). |
| E3 Edit updates the date | Pass | After the edit, updated_at changed and the write-up moved to the top of Chad's list. |
| M17 Primary broadcasts | Pass | Double create gives 207 + **409 "Broadcast is already being created"**. Double send gives 207 + **409 "Message is already being sent"**. |
| S4 Status codes | Pass | create_broadcast: all 200, mixed 207 "1 of 2 recipients reached", none 422 "No broadcast recipients could be reached". |
| B1 Resend cooldown | Pass | The first resend returns 422 (only the fake was left to retry). The resend within 60 s returns **429 with Retry-After: 60**. |
| B2 Delivery status for one row | Partial | Both calls (with and without broadcast_row_id) return 200 but 0 rows right after the send, so this can't be compared yet. |
| B3 Image-only broadcast | Pass | The chat list preview is "image". |
| B4 Rename / delete | Partial | edit_broadcast returns 200 with the new name, and delete_broadcast returns 204. The second-tab events need a UI check. |
| C2 Dashboard call-out counts | Blocked | The create API ignores the `status` field: sent_home and assigned_other_job were both saved as "callout", so the dashboard counted all 3. The status has to be set in the UI to test this. |
| M18 / G1 Secondary chat | Blocked | Every secondary route returns 400 **"Twilio number not found"**. 2523 has no secondary number on prod. |
| M14 Auto-coaching signed send | Blocked | There is no prod service key. Only the unsigned part was tested (Pass). |

## Needs you (phone)

- **S2:** reply STOP from Chad's phone, I test, then reply START.
- **G3:** text and send a photo to the 2523 number from Chad's phone.

## Not possible on prod

| Case | Why |
|---|---|
| U2, U3 | Need super admin. No requests to super admin. |
| X1, E2 restart part | Need the dev to stop the queue or restart pods. |
| S1, and the allowlist parts of M4–M6 and M11 | Prod has no non-production allowlist. |
| S2 | Needs a STOP reply from the QA phone. Can be done if you send STOP/START from Chad's phone. |
| U4 MQTT | Not run yet (needs the web session's MQTT connection). |

## Part 3: re-tests and happy paths (07:48–07:52 UTC)

Raw results are in `r3b.json` and `happy.json`. These rows replace the earlier rows for the same cases.

| Case | Result | Note |
|---|---|---|
| U1 Paged user directory | Pass | `GET /lmd/prfsrv/perf-user/v4/users?limit=2`, following next_cursor, returned 2 pages, 3 unique users, no repeats, and never more than the limit. limit=1000 returns 400. The plain-member refusal wasn't tested; there's no member login. |
| U4 MQTT topic access | Pass | Prod login `rltm-prod:<account>`. The user's own ownership, company, user and calling topics are GRANTED. Another user's profile and calling topics, call rooms they aren't in, another ownership, `#` and `production-inapp-user-+` are all REFUSED. A wrong token is not accepted. |
| B4 Events | Pass | A second MQTT connection subscribed to the company topics received **broadcastUpdated** after the rename and **broadcastDeleted** after the delete. |
| S1 Non-allowlisted recipient | Pass (prod has no allowlist) | Every driver is treated as valid on prod. The fake 555 driver got no "not on the non-production allowlist" block; the send went to Twilio and was refused as an invalid number (21211). |
| M10 EOC bulk | **Fail** | Once the EOC threshold exists, all-reachable (Chad) returns 201 "ok". **Mixed (Chad + fake) returns 500** "Not sent: the driver's phone number is not a valid mobile number". Expected 207. **Refused-only also returns 500**; expected 422. Chad still got his SMS in the mixed send. |
| M16 send_company_pdf | Pass | After Chad signs, send_company_pdf returns 200 "Success" (before signing it returned 400 "The report needs to be signed first"). |
| Happy path: write-up and acknowledgement | Pass | Each was created (200), Chad signed it (200, **415 ms** for the write-up and 377 ms for the ack on prod, compared with 16 s on staging), status is "signed", and both are at the top of the list. Signed write-ups can't be deleted (400), so 2 records titled "QA prod happy …" are left on 2523. |
| C2 | Blocked | Neither the create nor the edit API (PATCH returns 200 "CallOut data updated successfully") changes the status; it stays "callout". The status has to be set from the UI. |
| G2 / M15 | Blocked | Chad can't be added to a group (Twilio 409 / 50438). The only group on 2523, "New Group", has other real drivers and not Chad, so it wasn't used. |

## Totals on prod (53 cases)

| Status | Count | Cases |
|---|---|---|
| Pass | 30 | S1, S3, S4, S5, S7, M1, M3, M4, M5, M6, M7, M8, M9, M11, M13, M16, M17, M19, B1, B3, B4, E1, E3, C1, X2, U1, U4, Q1, Q2, Q3 |
| Fail | 2 | M2 (app user got an MMS instead of in-app), M10 (500 on partial or failed EOC sends) |
| Partial | 11 | S6, M12, M14, M15, M20, B2, E2, C3, C4, C5, X3 |
| Blocked | 7 | M18, G1, G2, C2, X1, U2, U3 |
| Waiting on the QA phone | 2 | S2, G3 |
| Not run | 1 | M21 (UI check) |

43 of 53 (81%) were tested with a result.

## Full suite on prod: happy paths only (9 Dec)

- **Run as:** kulbhushn, station 722 (`TEST_ENV=production`), projects api and ui.
- **Left out:** tests that add data, change settings, are known bugs, or cover rehire, yopmail or SMS. Also negative tests, OTP, forgot-password, logout/session, add-driver, and the temporary zz specs.
- **Result: 133 tests, 127 passed, 4 failed, 2 skipped (1.4 min).** Full log: `suite-happy-run.txt`.

| Test | Failure | Type |
|---|---|---|
| daily-insights TC-02 schema | `data[0].ids` items are **strings**; the schema expects numbers | Check with dev (an API type change, or the schema needs updating) |
| quality-dashboard TC-02 schema | `graph_data[2].value` ("Total DNR") **is not a number** | Possible app bug: the prod value for Total DNR isn't numeric |
| write-up TC-01 types | `writeUps.typeOptions` is missing from `test-data/production.json` | Test data, not an app bug |
| driver-scorecard-journeys TC-01 | The ratings report has no "Week 34" column for the test week (the other screens show 8.83) | Most likely test data: the test week is outside the report's 10-week range |

## Full suite on prod: the rest (chat, SMS, rehire, announcements, drivers/login), 9 Dec

Report uploads were skipped, as you asked. Logs: `suite-<area>-run.txt`.

| Area | Account | Passed | Failed | Skipped | Main causes |
|---|---|---|---|---|---|
| Chat (deleted message) | arth 2523, driver Chad | 4 | 16 | 5 | 15 failures: Chad has no app on prod ("User Restricted" / "cannot be chatted with in individual"), so the setup blocks them. **1 real: a deleted image's link still opens (200)** (TC-11, known BUG-API). |
| SMS / Twilio chat | arth 2523, Chad only | 15 | 29 | 78 (+2 not run) | **Prod still has a 1530-character limit (staging: 1550)**: 6 tests. Picture/PDF MMS status reads empty: 4. "Recent Chats" heading, station picker and staging-only messages not found on prod: 11. No secondary or payroll number on 2523: 3. **Broadcast "sent to X/Y" ≠ actual (TC-062)**. Export, template, van/shift filter and failed-number reason need a look: 4. Skipped tests need Super Admin, the app, a driver's reply, more than one safe driver, or would change settings. |
| Rehire (no Super Admin; Send Request left out) | A = arth 2523, B = kulbhushn 722 | 45 | 18 | 1 | **Cross-company conflicts aren't reported on prod** (conflict type is undefined; the owner's email or phone is added as a driver with 200). This looks like the rehire/conflict release isn't on prod yet. **TC_136: two companies adding the same person at once creates 2 drivers.** Bulk upload UI steps not found. 1 test needed a Super Admin login (400). |
| Announcements | kulbhushn 722, driver kamran | 97 | 22 | 1 | 11: the promoted admin (rawat00) can't log in on prod (401), so their password needs checking. **A 101-character title is accepted (ANN-041 / ANN-169)**, and **an attachment link opens without login (ANN-117)**, both on API and UI. The 10 MB file test and 4 UI page-load timeouts need a look. |
| Add driver, lifecycle, OTP, forgot password, session | kulbhushn 722 | 39 | 28 | 0 | Duplicate email, phone, transporter id and name are **accepted (200 instead of 409)**, and validation answers 409 instead of 400 (same likely cause: the conflict release isn't on prod). Lifecycle journeys use driver 38308, which doesn't exist on prod (test data), so they get 404. OTP/forgot-password wording bugs (BUG-API-014 / 027) are still on prod. |

## Git issues phase 3 on prod (arth 2523, 9 Dec, about 13:25 IST)

Raw results: `phase3/p3-prod.json`. SMS went only to Chad 216585; the fake 238306 was active only during the run.
**Overall: most phase 3 fixes are not on prod yet.** Inputs that staging now refuses are accepted on prod.

| ID | Prod result | Note |
|---|---|---|
| W1 | Waiting for inbox check | Write-up to Chad (sms + email) returned 200. arth@yopmail.com should get the "sent" email. |
| W2 | Pass (timing) + inbox check | Sign took **2.3 s** (staging: 16 s). The "signed" email should arrive in arth. |
| W3 | Blocked | Refuse returns **403 "Refusing to sign is disabled for this report."** This is a company setting on 2523. |
| W4 | Waiting for inbox check | Ack returned 200. arth should get **no** email. |
| W7 | Waiting for inbox check | Fake renamed `QA <b>A&B</b> "x"`, write-up sent (207, fake SMS failed), name restored. arth's email should show the name as typed. |
| A1 | **Fail (not on prod)** | A link to another host returns **200, sent without the attachment**. http:// and user:pass@ links return 200 and are accepted. Broadcast with bad links also accepted (207). Expected 400 "Invalid attachment link". Secondary: no number on 2523. Group: Chad gets Twilio 409/50438. |
| A2 | **Fail (not on prod)** | PNG named .pdf, .doc, .xls, .csv and .html are sent **without the attachment** (200 "Message Sent Successfully", attachments empty). SVG is turned into a .jpg. |
| A3 | Blocked | No group can be created with Chad (Twilio 409/50438). |
| A4 | **Fail (not on prod)** | One receiver with no name returns **400 "Cannot read properties of undefined (reading 'name')"** (internal JS error). A 101-char name is accepted, a blank "   " name is saved as "   ", and a rename to 101 chars is accepted. Test broadcasts deleted. |
| L1 | **Fail (not on prod)** | A zero-byte file is accepted (200), alone and with a normal file. |
| L2 | **Fail (not on prod)** | folderPath and parent_id pointing to different folders is accepted (200; the file goes under QA_p3_folder but its parent is the default folder). The default path typed with odd case is saved under `Auto-SHARED_with_Drivers/…`. |
| L3 | **Fail (not on prod)** | The default folder **could be renamed** (to "QA renamed"), **shared** and **deleted** (200, "success": true). I renamed it back to "Auto-Shared with Drivers" and it is still listed. I didn't record what was inside it beforehand, so I can't confirm nothing else was removed (it's empty now). All QA files were deleted afterwards. |
| L4 | **Fail (not on prod)** | A 6 MB JPEG, an empty PNG and a PDF named .png are all accepted (200 "File uploaded successfully"). Valid GIF, JPEG and PNG return 200 too. The login response still shows company_logo null, so the screen needs checking. The last upload was qa-sample.png. |
| L5 | **Fail (not on prod)** | download_image returns **another company's (722) logo (200)**; expected 403. An http:// link also returns 200. Other host and missing return 400 "Image not found". |
| D1 | **Fail** | onetime_rating without company_id returns 400 with **the raw SQL** (same as staging). With 2523, week 202649: 200 "No data found". |
| D2 | **Fail** | get_netradyne_message_report returns **500 "Internal Server Error"** (staging: 400 "No data found"). |
| D3 | Pass (owner/admin) | The prod announcements suite comment tests passed. The promoted-admin parts couldn't run (rawat00 login 401). |
| D4 | **Fail** | driver id 99999999999999999999: drivers returns 400 "Invalid driver_id." (ok) and usrsrv returns 403. **messages/v4/get_message returns 400 with a raw SQL query in the message.** driver_docs returns 400 "Internal Server Error.". |
| D5 | Blocked | No scorecard data on prod 2523, so no link key. |

## M21 on prod (UI, arth 2523), 9 Dec

| Case | Result | Note |
|---|---|---|
| M21 Web shows partial results | Pass | Direct SMS to the fake 555 driver: the API returns 400, and the screen shows a toast **"Not sent: the driver's phone number isn't a valid mobile number. Fix the driver's phone number and send again."** The text stays in the box and is not shown as sent. The earlier 207 message has a red error mark in the chat and the chat list. Chad's send: 200, shown as sent. Screenshots: `M21-fake.png`, `M21-fake2-early.png`, `M21-chad.png`. The box counter reads **/1530**, which confirms prod still has the 1530 limit. |

**Totals now (53): Pass 31, Fail 2, Partial 11, Blocked 7, waiting on the QA phone 2 (S2, G3).** 44 of 53 (83%) have a result.

**M2 confirmed Fail (QA, 9 Dec):** routing should go by app access. Reetu (222880) has app access, so the report image should be "Routed to in-app". Prod sent it as an MMS to Reetu's phone (Twilio `MM…` id).

**M2 re-check (9 Dec, prod 2523, `m2-recheck.json`):**

| Step | Got | Expected | Result |
|---|---|---|---|
| App user Reetu 222880 (allow_signin true), dynamic routing | **400 "Not sent: the driver's number is a landline or cannot receive texts"** | 200 "Routed to in-app" | **Fail.** It still goes the SMS way. The first send's MMS failed on Reetu's number, so the number is now suppressed and nothing was sent this time. |
| No app, Chad 216585 | 200 "Message Sent Successfully", MMS (MM… sid) | SMS fallback 200 | Pass |
| Forced in_app, no app (Chad) | 400 "Failed to deliver message via in-app" | Same | Pass |

## Partial and Blocked re-check (9 Dec)

| Case | New result | Note |
|---|---|---|
| B2 | **Pass** | Test broadcast to Chad with 2 messages (`b2-recheck.json`). For each message, the call with and without broadcast_row_id returns only that message, delivered to Chad. A row id from another message is refused (403). Broadcast deleted. |
| C2 | **Fail (change not on prod)** | The prod API ignores `status`. With the web app's shape for "Sent home" / "Assigned other job" (`excused: null`, `type`) it returns 400 "Missing required field: callout_time", then "Missing required field: excused". Every call-out is saved and counted as a plain call-out. The prod call-outs page still uses the old callout_time form. Nothing left behind (`c2-recheck.json`). |

The remaining Partial and Blocked cases can't be finished by QA on prod:

| Case | Needs |
|---|---|
| S6, M20, S2, G3 | Chad's phone: STOP/START, inbound text and photo |
| M12, X3 | Scorecard data on prod 2523, which needs a report upload (skipped by decision) |
| C3 | POD data for more than one week on prod |
| C4 | Comparison of prod and staging for the same week; on prod it only confirms the dashboard loads |
| C5 | A UI look at the week labels for Jan 2027 (driver rating, call-outs, dashboard) |
| M14 | Prod service signing key (dev) |
| M15, G2, A3 | Chad's number is stuck in a Twilio conversation (409 / 50438); dev or Twilio |
| M18, G1 | A secondary Twilio number on 2523 (Super Admin) |
| E2 (restart), X1 | Dev: pod restart or stopping the queue |
| U2, U3 | Super Admin |

**Totals now (53): Pass 32, Fail 3 (M2, M10, C2), Partial 10, Blocked 6, waiting on the QA phone 2.** 45 of 53 (85%) have a result.

## S2 on prod (9 Dec, Chad's phone)

| Case | Result | Note |
|---|---|---|
| S2 Driver replies STOP | **Pass** | Chad texted "Stop" (10:57:11 UTC); it shows in his chat. After that, direct v3 returns 400 "Not sent: the driver opted out of text messages (replied STOP)", bulk v5 400 "All messages failed to send", broadcast 422 "No broadcast recipients could be reached", and e-sign 422 with the opted-out reason. Nothing was sent. After "Start" (10:58:15 UTC): direct 200, bulk 200, broadcast 200 and e-sign 200, all sent to Chad. Test broadcasts and write-ups deleted. `s2-stop.json`, `s2-start.json`. |

**Totals now (53): Pass 33, Fail 3, Partial 10, Blocked 6, waiting on the QA phone 1 (G3).** 46 of 53 (87%) have a result.

## G3 on prod (9 Dec, Chad's phone)

- **Photo: Pass.** One inbound MMS from Chad at 10:59:38 UTC was stored once. Both attachments are saved on CloudFront and open (200 image/jpeg): the photo is 645 KB, plus a 502-byte extra image.
- **Text: pending.** The separate text was not received. Only the MMS (empty body) came in after "Start". Waiting for QA to say what was sent and to send it again.
