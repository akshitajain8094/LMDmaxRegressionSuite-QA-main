# Jira drafts – #1184 / #1240 staging run

Project PWA, type Bug. Create manually; attach the files in each folder.

## 1. [X3] Scorecard link opens another driver's scorecard – the key alone picks the record and the transporter id is ignored
Priority: High · Folder: jira-drafts/01-X3 · Attach: proof.json

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: X3 (Scorecard link, empty upload, names) – #1220, #1208, #1194.

**What went wrong**
The scorecard link texted to driver Chad Elnahal (station 477, transporter A3D7TKWA5X4ZCT, week 202647) opens **alyssa caceres'** scorecard (transporter A36HI1M57TVKN0). With the link's key, any transporter id in the URL (even a made-up one) returns the same alyssa scorecard. The key is only 6 digits.

**Steps to reproduce**
1. Open the scorecard link Chad received on 4 Dec 2026 08:55 UTC: `/scorecard-link/477/A3D7TKWA5X4ZCT/202647/<key>` (full link is in Chad's SMS thread on station 477). Alyssa caceres' scorecard opens.
2. `GET /lmd/prfsrv/scorecard/v1/get-link-data/477/x/202647/<key>` (also NOSUCHDRIVER, ARMVQWI17ZJKC) → 200 with the same alyssa data.
3. Logged in as the station owner on 477: `GET /scorecard/v1/get-link-data/477/A3D7TKWA5X4ZCT/202647` → alyssa caceres. On 578 the same transporter id correctly returns Chad. `477/x/202647` → 404.

**Expected**
The link opens only the scorecard of the driver it was sent to; a transporter id that does not match the key is refused.

**Actual**
Wrong driver's scorecard is shown to the driver; the transporter id in the link is not checked against the key.

**Also checked (OK):** company with no scorecard data (744) → 404 "Scorecard data not found for this driver"; week with no data → 404; wrong key → 400 "Invalid scorecard key".

---

## 2. [Q3] User from another company can read a driver's SMS thread, including phone-number change history
Priority: High · Folder: jira-drafts/02-Q3 · Attach: proof.json

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: Q3 (Logs and Redis metrics – cross-company access) – #1065, #1218, #1227.

**What went wrong**
A user logged in to a different company (allchat575, stations 541/542/295) can read the SMS thread of driver Chad Elnahal (33256), who belongs to station 477 of another company. The answer is 200 "All messages received successfully" and includes his phone-number change history.

**Steps to reproduce**
1. Log in as a user of company A (allchat575) and switch to station 541.
2. `GET /lmd/prfsrv/messages/v3/get_message?driver_id=33256&offset=0&limit=2` (33256 belongs to company B, station 477).
3. → 200 with company B's driver messages, e.g. "Unknown changed ${driver_name}'s phone number from 9295331164 to 9295331165".
4. For comparison, with the same login: `/perf_driver/v3/drivers/33256` → data null; `/e-signature/v1/get_report?driver_id=33256` → []; `/call_out/v2/attendance?driver_id=33256` → [].

**Expected**
403 or an empty result when the driver is not in the user's company/stations (and the access is logged).

**Actual**
200 with the other company's driver thread.

**Side issue in the same answer:** timeline text shows the raw placeholder `${driver_name}` and "Unknown" as the person who made the change.

Note: server-side logging and Redis metrics parts of Q3 need pod logs (not visible to QA).

---

## 3. [M4] POST /messages/v5/bulk_send_messages_to_drivers answers 200 "All messages sent successfully" when the allowlist blocks drivers
Priority: Medium · Folder: jira-drafts/03-M4 · Attach: proof.json

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M4 (Bulk v5) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /messages/v5/bulk_send_messages_to_drivers {data: {send_option: ["sms"], drivers: [{driver_id, message}]}}
1. drivers = [Chad] → 200 "All messages sent successfully" ✅
2. drivers = [Chad, 41556] → **200 "All messages sent successfully"**, 41556 listed success:true
3. drivers = [41556] → **200**, success:true
4. drivers = [Chad after he replied STOP] → 400 "All messages failed to send" ✅

**Expected**
2 → 207 "Some messages failed to send"; 3 → 400 "All messages failed to send"; total / successful / failed counts match what was sent.

**Actual**
Drivers blocked by the non-production allowlist are counted as sent. Opted-out drivers are handled correctly.

Related: M5, M6, M7 – same root cause (v5 send routes treat allowlist refusals as success).

---

## 4. [M5] POST /messages/v5/assignment_message answers 200 "All messages sent successfully" when the allowlist blocks drivers
Priority: Medium · Folder: jira-drafts/04-M5 · Attach: proof.json

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M5 (Van assignment) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /messages/v5/assignment_message {data: {send_option: ["sms"], drivers: [{driver_id, message}]}}
1. [Chad] → 200 ✅
2. [Chad, 41556] → **200 "All messages sent successfully"**, 41556 success:true
3. [41556] → **200**, success:true

**Expected**
2 → 207 with a per-driver error; 3 → 400 "All messages failed to send" (same answers as M4).

**Actual**
Allowlist refusals are reported as success.

Related: M4, M6, M7 (same root cause).

---

## 5. [M6] POST /messages/v5/quick_bulk_messages answers 200 "All messages sent successfully" when nobody was reached
Priority: Medium · Folder: jira-drafts/05-M6 · Attach: proof.json

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M6 (Quick bulk) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /messages/v5/quick_bulk_messages {data: {send_option: ["sms"], drivers: [{driver_id, message}]}}
1. [Chad] → 200 ✅
2. [Chad, 41556] → **200 "All messages sent successfully"**
3. [41556] → **200**, success:true – no message is stored in the driver's chat
4. send_option [] → 400 "send_option should not be empty" ✅

**Expected**
2 → 207; 3 → 400 "All messages failed to send".

**Actual**
Blanket 200. The web shows "Quick message sent to N drivers", so the user is told a message went out when it did not.

Related: M4, M5, M7 (same root cause).

---

## 6. [M7] POST /messages/v5/callout_message answers 200 "All messages sent successfully" for mixed and all-refused drivers
Priority: Medium · Folder: jira-drafts/06-M7 · Attach: proof.json

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M7 (Call-out message) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /messages/v5/callout_message {data: {send_option: ["sms"], drivers: [{driver_id, message}]}}
1. [Chad] → 200 ✅
2. [Chad, 41556] → **200 "All messages sent successfully"**
3. [41556] → **200**, success:true

**Expected**
Each driver gets their own outcome; the answer reflects partial (207) and total failure, never a blanket success.

**Actual**
Blanket 200. For comparison /call_out/v2/bulk_message handles the same drivers correctly: 201 / 207 "Some call-out messages were not sent" / 422 "No call-out message was sent".

Related: M4, M5, M6 (same root cause).

---

## 7. [M10] POST /messages/v2/eoc/bulk_message always answers 201 "ok", even when sends are refused; empty list gives 500
Priority: Medium · Folder: jira-drafts/07-M10 · Attach: proof.json

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M10 (EOC bulk – known gap) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /messages/v2/eoc/bulk_message {eocList: [...], dynamic_routing: false}
1. list with Chad only → 201 "ok"
2. list with Chad + 41556 → **201 "ok"**
3. list with 41556 only → **201 "ok"**
4. eocList [] → **500 "params missing"**

**Expected**
207 when some sends are refused, 422 when none were sent; an empty list → 400 with a clear message (not 500).

**Actual**
201 "ok" in every case; 500 for an empty list. Note: stations 477/578 have no EOC data, so the route could not be checked against real EOC rows.

---

## 8. [M11] POST /custom_report/v2/bulk_message answers 201 "ok" for allowlist-blocked drivers and leaks an internal error on an empty body
Priority: Medium · Folder: jira-drafts/08-M11 · Attach: proof.json

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M11 (Custom report bulk – known gap) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /custom_report/v2/bulk_message {list: [{driver_id, message}], dynamic_routing: false}
1. [Chad] → 201 "ok", delivered ✅
2. [Chad, 41556] → **201 "ok"**; 41556's message stored as failed "Not sent: recipient is not on the non-production allowlist"
3. [41556] → **201 "ok"**; stored as failed
4. [Chad after STOP] → 400 "Not sent: the driver opted out of text messages (replied STOP)" ✅
5. Empty body {} → **400 "Cannot read properties of undefined (reading 'length')"**

**Expected**
2 → 207, 3 → 422; empty body → clear validation message.

**Actual**
Blanket 201 "ok", so report rows can't tell who got the message; internal JS error shown to the caller.

---

## 9. [S5-M13] Dashboard insight send answers 200 when no driver was reached, and 200 instead of 207 when some were not
Priority: Medium · Folder: jira-drafts/09-S5-M13 · Attach: proof.json

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: S5 (insight sends) and M13 (Dashboard insights) – #1184 (#1055). Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /dashboard/v1/send_insights_message (daily, start/end date) and /dashboard/v1/send_insights_message_weekly (start/end week 202648); body: report_name "netradyneReport", driver_list [{driver_id, netradyne_id, transporter_id, driver_name}], template, category, metric_name, channels.
1. channels [] → 400 "channels must contain at least one valid channel" ✅
2. channels ["sms"], [Chad] → 200, delivered ✅
3. channels ["sms"], [Chad, 41556] → **200** "Message delivery was not fully confirmed (1 channel sends accepted…)"
4. channels ["sms"], [41556] → **200** "Message delivery was not fully confirmed (0 channel sends accepted…)"

**Expected**
3 → 207; 4 → an error, not 200.

**Actual**
200 in both cases. The per-driver results in the body are correct (Chad sms "accepted", 41556 sms "failed"); only the HTTP status is wrong. Daily and weekly behave the same. This route is behind the dashboard "Send Smart Suggestions" dialog.

S5 retry part is OK: broadcast Retry → 422 "No broadcast recipients could be reached", only the failed driver retried, list preview kept.

---

## 10. [M2] POST /messages/v1/send-report-image with force_routing in_app to a driver without the app answers 200 "Routed to in-app"
Priority: Medium · Folder: jira-drafts/10-M2 · Attach: proof.json

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M2 (Report image) – #1184. Test drivers: Chad Elnahal 33256 (allowlisted QA phone, station 477) and QA Refused 94470 41556 (fake 555 number, not on the non-production allowlist).

**Steps to reproduce**
POST /messages/v1/send-report-image (multipart): to=41556 (no app, allow_signin false), attachment=PNG, dynamic_routing=true, force_routing=in_app.

**Expected**
400 "Failed to deliver message via in-app".

**Actual**
**200 "Routed to in-app"** with a queue payload (action send_single_messages). The driver can't receive in-app messages, so nothing reaches them, but the sender is told it went out.

**Other cases OK:** Chad → 200 by SMS; 41556 without force → SMS fallback → 207 "message not sent: the recipient is not on the non-production allowlist".

---

## 11. [M3] GET /messages/v2/resend_link returns 200 but never sends the link, and gives no reason when the driver has opted out
Priority: Medium · Folder: jira-drafts/11-M3 · Attach: proof.json

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: M3 (Resend link) – #1184. Driver: Chad Elnahal 33256, station 477.

**Steps to reproduce**
1. Create a write-up for a driver whose number can receive texts, sent by SMS (POST /e-signature/v2/create with channels ["sms"]).
2. GET /messages/v2/resend_link/33256/<write-up id> → 200 with the old message data; **no SMS arrives**. With the message id instead → 200, empty data, nothing sent.
3. Driver replies STOP. Repeat step 2 → 200 with an empty message; **no refusal, no reason**.
4. Comparison: POST /e-signature/v2/resend {_id, channels:["sms"]} → 200 and the link arrives before STOP; 422 "All e-signature messages failed to send" with the opted-out reason after STOP ✅.

**Expected**
Reachable: the link arrives and the answer is 200. Opted-out: refused with the reason, nothing sent.

**Actual**
Always 200, never sends, never gives a reason. (Tested 5 Dec 2026 11:57–12:01 UTC; test write-up deleted.)

---

## 12. [Q1] Messaging routes leak an internal error and answer 500 for missing or empty input
Priority: Medium · Folder: jira-drafts/12-Q1 · Attach: proof.json

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: Q1 (Error text hidden) – #1240 (from #1149). Logged in as station owner, station 477.

**Steps to reproduce**
1. POST /lmd/prfsrv/custom_report/v2/bulk_message body {} → **400 "Cannot read properties of undefined (reading 'length')"** (internal JS error shown).
2. POST /lmd/prfsrv/messages/v2/eoc/bulk_message body {"eocList": []} → **500 "params missing"**.
3. POST /lmd/prfsrv/group/v1/message body {} → **500 "params missing"**.

**Expected**
Input mistakes → 400 with a clear message (e.g. "list is required"); a real 500 shows only "Internal Server Error"; no internal error text.

**Actual**
As above. OK: invalid JSON → 400 "Invalid JSON request body"; bad broadcast id → 400 "Invalid broadcast id".

---

## 13. [B4] Second open tab gets no broadcastUpdated / broadcastDeleted event – shows the old name and a deleted broadcast
Priority: Medium · Folder: jira-drafts/13-B4 · Attach: ui-b4-tab2-after-rename.png, ui-b4-tab2-after-delete.png, ui-notes.txt

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: B4 (Events, status codes and chunks) – #1144, #1143, #1167, #1189.

**Steps to reproduce**
1. Web, station owner, AQWA (578). Open the same broadcast in two tabs.
2. In tab 1 rename it (PATCH /messages/v3/edit_broadcast); wait 4 s.
3. Delete it (PATCH /messages/v3/delete_broadcast); wait 4 s.

**Expected**
Tab 2 receives broadcastUpdated, then broadcastDeleted, and updates.

**Actual**
Tab 2 received only messageStatus / messageStatusBroadcast events. No broadcastUpdated or broadcastDeleted arrived; the old name stayed and the deleted broadcast stayed open (screenshots attached).

OK: messageStatus carries the error field (twilio_error).

---

## 14. [UI-Retry] Floating chat-bot (CoPilot) button covers the broadcast Retry icon
Priority: Low · Folder: jira-drafts/14-UI-Retry · Attach: s5-ui-retry-covered-by-assistant-1280px.png, s5-ui-retry-covered-by-assistant-1700px.png, s5-ui-before-retry.png

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Found under checklist S5 (Failed broadcast retry).

**Steps to reproduce**
1. Web, SMS Chat, open a broadcast whose message was only partly sent ("Message sent to 1/2").
2. Try to click the Retry icon next to "Message sent to X/Y" (window 1280 px and 1700 px wide).

**Expected**
Retry is visible and clickable.

**Actual**
The floating chat-bot button sits on top of the Retry icon, so the click hits the chat-bot instead. Retry only works after hiding the chat-bot button.

---

## 15. [U2] GET /super_admin/v3/admin/:company_ownership_id ignores limit and returns all admins
Priority: Low · Folder: jira-drafts/15-U2 · Attach: proof.json

Environment: staging (staging.performance.lmdmax.com / staging-api.fleet.lmdmax.com). Found during the #1184 / #1240 dev → staging QA run (checklist "Staging QA checklist, 4 Dec 2026").
Checklist: U2 (Paged company admins) – #1134.

**Steps to reproduce**
1. Log in as Super Admin on staging.
2. GET /lmd/prfsrv/super_admin/v3/admin/448?limit=3 → 200 with **all 61** admins, no cursor.
3. GET /lmd/prfsrv/super_admin/v4/admin/448?limit=3 → 3 rows + next_cursor (following it: 61 unique, no gaps or repeats) ✅.

**Expected**
v3 with limit returns a paged result (checklist: "As super admin call GET /v4/admin/:id and v3 with limit → paged results").

**Actual**
v3 ignores limit. OK: v4 limit 0 / 1000 → 400 "limit must be an integer between 1 and 500"; a non-Super-Admin (owner) gets 403 "You are not allowed access" on v3 and v4.

---

---

## 16. [BLANK-UPLOAD] Blank daily and weekly reports cannot be uploaded
See jira-drafts/16-BLANK-UPLOAD/issue.md · Attach: proof.json, blank-files/
