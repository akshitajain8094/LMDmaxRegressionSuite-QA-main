# Release checklist (Book1, 58 rows): staging run, 10 Dec 2026

**Run at:** about 12:06–12:15 UTC on staging, using arth's saved session for AQWA 578 and DYY6 477.

**Login service down:** staging usrsrv returns **503** for every request, so nobody can log in. This blocks:
- admin and driver tokens;
- the web UI;
- Add Driver and OTP.

The performance service (prfsrv) is up.

**No production calls were made.** No load testing on prod (user rule, 11 Dec). Rows that say "production" for a load or timing step, such as C103 (largest DSP), are staging only.

**Nothing was sent or created.** Every request was either a read or one the server refused (400/403).

**Raw results:** `api-run-1.json` and `api-run-2.json`.

## Removed: not Performance (7)

| Row | Why |
|---|---|
| 24–26 performance-super-admin:W3-T1/T2/T3 | performance-super-admin app (also our no-Super-Admin rule) |
| 48 C063, 54 C105, 55 C106 | performance-super-admin |
| 42 C016 | auto-coaching repo; Kubernetes secret check (cluster access) |

## Results (51 Performance rows)

| # | Test | Result | Note |
|---|---|---|---|
| 1 | P6-T1 owner | Partial | **No 500.** Owner on 578 and 477 gets 400 "No data found" because staging has no Netradyne messages, so the rows can't be checked. |
| 2 | P6-T2 admin | Blocked | Admin can't log in (usrsrv 503). |
| 3 | P6-T3 driver | Blocked | Driver token can't be fetched (usrsrv 503). |
| 4 | P6-T4 no messages | Pass (API) | 400 "No data found", no crash. No web screen calls this endpoint, so there's no UI to check. |
| 5 | P6-T5 query can't change company | Partial | `?company_id=541&req=x` and `?company_id=477&req=x` return 400 "No data found" with no rows from another company. There's no data anywhere, so a leak can't be fully ruled out. |
| 6 | P6-T6 sent report | Pass (API) | 200 on 578 and 477. Mobile app not checked. |
| 7 | PB-3-T1 own images | Pass (API) | Own 578 chat JPEG returns 200 (2.3 s, 174 KB). Old .html/.csv attachments return 400 "Failed to process image" (not images). UI viewer not run. |
| 8 | PB-3-T2 linked stations | Pass (API) | 477 and 744 attachments opened as 578 return 200. Ownership logo (company_logo/staging/448/…) returns 200 from both 578 and 477. |
| 9 | PB-3-T3 other DSP refused | Pass, with a finding | 541 driver-data key returns 403. Unlisted prefixes `chat/files/raw/` and `uploads/` return 403. http://, evil host and made-up Twilio URL return 400 "Invalid image path". No real Twilio media in Chad's chat, so the "Twilio still served" part is not tested. **Finding: our own announcement image (`announcement/staging/477//qa-dot_….png`, opened as 477) returns 400 "Invalid image path".** Keys with `//` (as the app stores announcement and e-sign files) are refused, even though `announcement` is on the allowed list. |
| 10 | PB-3-T4 legacy prefixes | Blocked | Needs a read-only SQL count. |
| 11 | PB-4-T1 normal attachments | Not run | Sends to Chad, so it needs your OK. |
| 12 | PB-4-T2 forward old message | Blocked | Web UI (login down). |
| 13 | PB-4-T3 crafted links | Pass | http, evil host, user:pw@, :8443 and example.com each return 400 "Invalid attachment link" on send_message. Broadcast with an evil link also returns 400. Nothing sent. |
| 14 | PB-4-T4 old app build | Blocked | Needs the 2.4.9 build. |
| 15–17 | PB-1-T1/T2/T3 email time zone | Not run | Sends write-ups to Chad and needs the yopmail inbox check (CAPTCHA, by hand). |
| 18–20 | PB-2-T1/T2/T3 reminder email | Not run | Same as above. T3 also needs an admin with emails off logged in. |
| 21 | PB-7-T1 nested upload | Not run | Uploads to AQWA LMD Cloud, so it needs your OK. |
| 22 | PB-7-T2 empty file | Not run | Needs your OK (if the fix were missing, it would store a file). |
| 23 | PB-7-T3 default folder | Not run | If the protection failed, it would rename or delete AQWA's "Auto-Shared with Drivers". Safer on a test company (Jupiter 747) once login is back. |
| 27–29 | performance-web:W1-T1/T2/T3 | Blocked | Web UI (login down). |
| 30 | W4-T1 version | **Fail signal on staging** | The live staging bundle has `312.2026`. Production has 812.2026. If staging replaces production, this is a downgrade. Check the promotion diff. |
| 31–32 | W4-T2/T3 | Blocked | Need a deploy. |
| 33 | PB-5-T1 file preview | Not run | Sends files to Chad. The existing JPEG is stored as image/jpeg and CSV as text/csv. |
| 34 | PB-5-T2 SVG/HTML | Pass (stored files) | Yesterday's SVG and HTML uploads are served as `application/octet-stream` with `Content-Disposition: attachment`. No new upload today. |
| 35 | PB-6-T1 name 100 vs 101 | Partial | 101 characters returns 400 "broadcastName must be 100 characters or less". Creating at 100 and renaming to 101 were not run (sends). |
| 36 | PB-6-T2 emoji/spaces | Partial | 99 characters + 2 emoji returns 400, so emoji count as characters. The 120-spaces case was not run (it would create a broadcast). |
| 37 | PB-9-T1 comments off (admin) | Pass (API) | "ghkjm" on 477 has comment_mode `off`. The overview still returns 2 comments (a thread plus a reply) and count 2. UI reply box not checked. |
| 38 | PB-9-T2 client relying on null | Partial | The list returns comment_count **2** (a number) and unread_comment_count null for the comments-off item. Driver app not checked. |
| 39–41 | performance-web:W7-T1/T2/T3 | Blocked | Add Driver (usrsrv) and web UI. |
| 43 | C017 deployment.yaml on prod | Blocked | Needs the production repo or cluster. |
| 44 | C059 | Partial | Same as PB-3. Damages viewer, supervisor and pod logs were not run. |
| 45 | C060 | Partial | Negative case: 400 for example.com. The positive LMD Cloud send was not run. |
| 46 | C061 | Not run | Write-up emails (sends). |
| 47 | C062 | Not run | LMD Cloud uploads (see PB-7). |
| 49 | C064 | Blocked | Web UI. |
| 50 | C065 | Blocked | Web UI and Add Driver. |
| 51 | C102 logo | Partial | 6 MB returns 400 "File too large" (20 s). SVG and PDF named .png return 400 "… is not a supported file type". Empty returns 400 "… is empty". The 4 MB PNG pass case was not run (it would change AQWA's logo). |
| 52 | C103 onetime_rating | Pass (timing) | 578 week 202647 returns 200 "ok" in 1.4 s. Weeks 202648 and 202649 return 200 "No data found". Without company_id it now returns 200 "ok" (it uses the token's company; yesterday this gave 400 with raw SQL). Ranks not compared. |
| 53 | C104 | Pass (API) | Same as PB-9-T1. |
| 56 | C107 | Blocked | Web UI. |
| 57 | C108 OTP | Blocked | usrsrv 503. |
| 58 | C109 | Fail signal | Same as W4-T1 (staging 312.2026). |

## Totals (51)

| Status | Count |
|---|---|
| Pass or Pass (API) | 10 |
| Partial | 8 |
| Fail signal | 2 (W4-T1, C109: version) |
| Not run, needs OK to send or upload | 13 |
| Blocked | 18 (13 of them because staging login is down) |

**New finding:** download_image refuses our own `announcement/…/477//file` keys with 400 "Invalid image path".

---

# Run 2: 11 Dec 2026, 05:32–05:50 UTC (staging only, login back up)

**Account:** arth on AQWA 578 (fresh login).

**Messages:** real messages went only to Chad 33256. Sent: 8 files, 2 broadcasts, 3 write-ups, 2 attachment links.

**Clean-up:**
- Test broadcasts deleted.
- WU2 and WU3 deleted. WU1 is signed and can't be deleted.
- QA LMD Cloud folders and files deleted. The deleted file returns 403 on CloudFront.
- Logo: re-uploaded the same image.

**Raw results:** `run2-sends.json`, `run2-lmd-cloud*.json`, `ui/ui.txt` and screenshots in `ui/`.

**No production calls. No load testing.**

## Updated results

| # | Test | Result | Note |
|---|---|---|---|
| 2 | P6-T2 admin | Pass | hellooodp (admin, QDASD 728) gets 400 "No data found", the same as the owners. No 500, no 403. gyani now gets **401 at login** (password changed?). |
| 3 | P6-T3 driver | Blocked | No driver login. Note: koala11 (promoted admin, role shown as "driver") passes the role check, which is expected for a promoted admin. |
| 11 | PB-4-T1 attachments send | Pass (API) | JPG, PNG, PDF, CSV and TXT each return 200. Links are `https://d2jilumhwuwrmw.cloudfront.net/message-attachment/578-…`. A PNG is stored as .jpg (converted). Resending an own CloudFront link as attachment_link returns 200. Broadcast with an image returns 200. Group: not run (needs 2 reachable members). Driver-app photo: not run. |
| 12 | PB-4-T2 forward old message | Blocked | No message with an S3 or Twilio link on AQWA (all of Chad's are CloudFront). |
| 15–17 | PB-1 email time zone | **Waiting for inbox check** | WU1 sent 05:32:25 UTC and signed 05:32:26. WU2 sent 05:32:27. WU3 sent 05:32:28 and resent 05:32:28. In wall-clock terms that is **12:32 AM ET on 11 Dec, 11:32 PM CT on 10 Dec, 9:32 PM PT on 10 Dec**. This covers the near-midnight case (T3). AQWA has no time_zone field in the API; zip 32432 is in the FL panhandle (Central). In arth@yopmail.com, check the "sent" and "signed" emails: if they show **Dec 11, 12:32 AM EST**, that is the Eastern-time bug (the DSP date is 10 Dec). |
| 18 | PB-2-T1 reminder | Waiting for inbox check | The scheduled reminder can't be triggered. The web "Resend" on WU3 returned 200. Expected: no admin email for it. |
| 19 | PB-2-T2 sent/signed/refused | Partial | Sent and signed done (see inbox). **Refused blocked:** the driver refusal returns 403 "Refusing to sign is disabled for this report" (AQWA company setting). |
| 20 | PB-2-T3 emails OFF | Waiting for inbox check | gyani@yopmail.com (perf_email off) should get nothing from 05:32 UTC. |
| 21 | PB-7-T1 nested upload | Pass | Created QA folders 3 levels deep: "QA probe 1210", then "2026 Q4", then "Week 50". A PDF uploaded into each level returns 200. A dropped folder inside "2026 Q4" returns 200. A PDF into "Auto-Shared with Drivers" returns 200. folderPath in different case, with double space or with a trailing "/" is accepted. A leading "/" returns 400 "Invalid folder path.". |
| 22 | PB-7-T2 empty file | Pass (API) | 400 "test.txt is empty." It is also refused together with a normal file (nothing stored). UI message not checked. |
| 23 | PB-7-T3 default folder | Pass (API) | Rename returns 400 "The default folder cannot be renamed.". Share returns 400 "…cannot be shared.". New folder inside returns 400 "Folders cannot be created inside the default folder.". Bulk delete returns 400 "…cannot be deleted." and nothing is removed. Whether the UI hides these options is not checked. |
| 27 / 49 | W1-T1 / C064 | Pass | Broadcast picker: "0 Driver of 151 Selected", "Select at least 2 members". Group picker: "1 of 171 Selected". Chat list loads. |
| 28 | W1-T2 stations blocked | Partial | Blocking the chat-list request shows **Retry** (not a blank list). The picker still loads 151 drivers. I couldn't find a separate "stations" request to block; the station list comes with login. |
| 29 | W1-T3 partial permission | Blocked | No admin with chat permission on one station only. |
| 33 | PB-5-T1 preview | Pass (stored type) | JPG/PNG are image/jpeg, PDF is application/pdf, CSV is text/csv, TXT is text/plain (shown inline). |
| 34 | PB-5-T2 SVG/HTML | Pass | SVG, HTML and a .txt containing `<html>` are all `application/octet-stream` + `Content-Disposition: attachment`. |
| 35 | PB-6-T1 | Pass (API) | A 100-character name creates the broadcast and keeps all 100 characters. Renaming to 101 returns 400 "broadcastName must be 100 characters or less". UI counter not checked. |
| 36 | PB-6-T2 | Pass (API) | A name of 120 spaces creates the broadcast with the default name "Chad Elnahal". |
| 37 | PB-9-T1 UI | Pass | DYY6 "ghkjm": the "Comments Off" label, comments "hiii" and reply "hiiii" are shown. There is no comment box and no Reply button. |
| 39 | W7-T1 | Partial | Add Driver drawer: blank Hire Date is filled with today **12/11/2026** (browser clock). Bulk-upload CSV not run (it would add drivers). |
| 40 | W7-T2 | Not run | The Birth Date field couldn't be typed into by the script; nothing saved. |
| 41 | W7-T3 / C065 | **Fail signal** | With the browser on Asia/Kolkata at 05:45 UTC (11:15 AM IST, 11 Dec), Hire Date defaults to **12/11/2026**. At that moment it was still **10 Dec** in US Central (AQWA zip) and Pacific, so the hire date is a day ahead of the DSP date. |
| 45 | C060 | Pass | An LMD Cloud file inside a folder (`lmd_cloud/staging/578/QA_Probe_Two/qa-cloud_….jpg`) sent as attachment_link to Chad returns 200, and download_image returns 200. The bad link returns 400 (run 1). |
| 46 | C061 | Waiting for inbox check | Same as PB-1/PB-2. Driver email to enhal776@yopmail.com for WU1–3. |
| 47 | C062 | Pass (API) | Same as PB-7. |
| 51 | C102 | **Fail (display), again** | A valid JPEG returns 200 "File uploaded successfully", but switch_company still shows the old logo key afterwards. The new upload doesn't replace company_logo (same as L4 on 9 Dec). |
| 56 | C107 | Pass | Opening broadcast A ("Chad Elnahal and QA Refused 94470") then B ("QA Refused 94470"): the page shows only B's name. DVIC threshold step not run (settings change). |
| 57 | C108 | Pass (step 1) | An unregistered email gets "OTP sent to …" (200). It doesn't reveal that the account doesn't exist. The registered-phone step was not run (real SMS). |

## Other findings

1. **download_image refuses own announcement and e-sign keys containing `//`** with 400 "Invalid image path" (run 1).
2. **Hire date a day ahead** for an admin in another zone (W7-T3), as above.
3. **Logo upload doesn't change the logo** (C102).
4. **create_folder without parent_id** (run 2, first try) returns 200 "Folder created successfully", but the folder "QA Safety Docs 1210" is never listed (not at root, not in Recent). It is left on AQWA and can't be found to delete. The web app always sends parent_id, so this is API-only. It is minor.
5. A deleted LMD Cloud file still shows under Recent ("qa-1210-shared.pdf") right after deletion.
6. gyani@yopmail.com gets 401 at login on staging (password changed).

## Totals (51, after run 2)

| Status | Count | Rows |
|---|---|---|
| Pass / Pass (API) | 24 | P6-T2, P6-T4, P6-T6, PB-3-T1/T2/T3, PB-4-T1, PB-4-T3, PB-5-T1/T2, PB-6-T1/T2, PB-7-T1/T2/T3, PB-9-T1, W1-T1, C060, C062, C064, C103, C104, C107, C108 |
| Partial | 7 | P6-T1, P6-T5 (no Netradyne data on staging), PB-2-T2 (refusal disabled on AQWA), PB-9-T2 (driver app), W1-T2, W7-T1, C059 |
| Fail / fail signal | 5 | W4-T1 and C109 (staging version 312.2026), W7-T3 and C065 (hire date a day ahead), C102 (logo not replaced) |
| Waiting for inbox check | 6 | PB-1-T1/T2/T3, PB-2-T1, PB-2-T3, C061 |
| Blocked | 8 | P6-T3 (no driver login), PB-3-T4 (SQL), PB-4-T2 (no legacy link), PB-4-T4 (old app build), W1-T3 (no partial-permission admin), W4-T2/T3 (need a deploy), C017 (prod repo) |
| Not run | 1 | W7-T2 (Birth Date field not reachable by the script) |

## Jira tickets raised (11 Dec 2026, project PWA)

| Ticket | Rows | Issue |
|---|---|---|
| PWA-5660 (Medium) | W7-T3, C065 | Blank Hire Date defaults to today by the browser clock, a day ahead of the DSP date |
| PWA-5661 (High) | C102 | Logo upload returns 200 but company_logo is not replaced |
| PWA-5662 (High) | PB-3-T3, C059 | download_image refuses own announcement/e-sign keys with "//" (400 "Invalid image path") |
| PWA-5663 (High) | W4-T1, C109 | Staging release version 312.2026 < production 812.2026 (sign-out on promotion) |
