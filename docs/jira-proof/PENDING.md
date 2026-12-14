# Pending – to come back to (recorded 2 Dec 2026)

| Item | Where we stopped | What is needed | Evidence |
|---|---|---|---|
| M3 Driver chat history paging (UI) | API v4 OK (283 msgs, no dup/gap); UI scrolled to top but no older page loaded (only 10) | Scroll Chad's chat by hand on AQWA; if nothing older loads → bug | messaging-…/STATUS.md, M3-scrolled.png |
| M3 (API v3) | v3 `get_message` offset paging never ends (repeats 7 "phone changed" notes even at offset 9000) | Decide if v3 is still used (mobile?) → log bug | messaging-…/log.txt |
| M4 Inbound SMS | Blocked | Twilio console: replay inbound (same MessageSid); text an unowned number; dead-letter log (dev) | messaging-…/STATUS.md |
| M5 Unread counts | Speed OK (288/277 ms); unread was 0 everywhere | One inbound reply (Chad RingCentral) → open chat → count drops | messaging-…/STATUS.md |
| PWA-5508 TC-036 / TC-037 | Left for now | Pre-deploy snapshot / old build | PWA-5508-…/STATUS.md |
| PWA-5508 on production | Not started (question stopped) | Prod driver (Tuv6), dates, scope; kulbhushn: Tuv6 722 + WSWS 2196, curation empty | – |
| Christopher Veloz (staging 33798) Netradyne ID | Someone linked "Christopher Herrera" (ID JJUA2YZ…) to him during the run; our reset cleared it | Restore the ID? | PWA-5508-…/log.txt (part 4 start) |
| Suite fix | `api/sms.js createGroup` sends driver ids; server now needs `{name, phone, role, driver_id, stations:[ids]}` | Update the helper | – |
| Open bugs to log | PWA-5508 TC-019 (double save), TC-027 ([object Object]); CoPilot covers Retry; B6 (2/2) count | Draft Jira | FAILURES.md / STATUS.md |
| C5 / C6 UI recheck | API passes after the fix (2 Dec) | Upload a nested folder and "résumé.pdf" in the web app, download it | cloud-G3-G4-D1-…/STATUS.md |
| G4 Sub-account stations | Allowlist-blocked sends show failed (-1) ✅ | Which station has a Twilio sub-account; send + inbound there | cloud-G3-G4-D1-…/STATUS.md |
| D1 "driver sharing the same driver id" | Cross-ownership access refused (403) ✅ | A pair of drivers sharing an id, if such data exists | cloud-G3-G4-D1-…/log.txt |
| W3, D3 | Need Super Admin (standing rule: none) | Your OK to use Super Admin, or test by hand | batch-W-R-D-E-…/STATUS.md |
| R3 Dashboard vs production | N/A on staging | A week loaded identically on staging and prod | – |
| E5 weekly email | Pass (API + UI) 2 Dec; inbox behind yopmail CAPTCHA; no week with a non-numeric rank | Check e5qa-arth@yopmail.com by hand; a week with a non-numeric rank | E5-staging-2026-12-02/STATUS.md |
| X2 realtime topics; X3 stored associated name | Partly | UI/DB check of the saved name; realtime test | batch-E3-X4-…/STATUS.md |
| X4 deploy / scale-in | Not run | A deploy window from dev | – |
| AQWA 20 Oct working-device data | Uploaded by the R1 restore (no data there before) | Leave or ask dev to remove | batch-E3-X4-…/log.txt |
| SC-09 transporter ID change → 409 | Seen 2 Dec | Check why the edit is refused | – |
| AQWA curation: 70 lower-case transporter IDs | Left by the E1 lower-case test (2 Dec); the app cannot delete curation entries | Dev clean-up of transporter-ID curation records like "a3mmicqqhrh134" on AQWA (578) | batch-W-R-D-E-…/log.txt |
| G3 Retry "only the failed driver" | All secondary sends fail at the dev allowlist (-1), so every driver counts as failed | A secondary number that delivers to Chad (allowlist) to show Retry reaching only Allister | cloud-G3-G4-D1-…/STATUS.md |
