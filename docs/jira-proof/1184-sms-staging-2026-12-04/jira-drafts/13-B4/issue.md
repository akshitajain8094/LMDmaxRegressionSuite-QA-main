# Second open tab gets no broadcastUpdated / broadcastDeleted event – shows the old name and a deleted broadcast

Priority: Medium  
Type: Bug  
Project: PWA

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

**Attachments:** files in this folder.
