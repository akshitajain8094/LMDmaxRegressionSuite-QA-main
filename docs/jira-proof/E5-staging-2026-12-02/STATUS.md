# E5 – Weekly scorecard email – status (staging, 2 Dec 2026, AQWA 578, arth)

| Check | Result |
|---|---|
| Email data = scorecard (API) | ✅ week 42: all 6 "key focus" top-5 driver lists (following distance, distractions, speeding, DSB, DC DPMO, CDF DPMO) are the same drivers, same order and same values as the scorecard (30/30). Drivers with "No Data" (52 for safety metrics) are left out, not shown as 0/NaN. |
| Bottom performers | ✅ Madelyn Almonte (CDF DPMO 15873, poor), alyssa caceres (DC DPMO 22284.1, poor), Ammar Hamad Khalafalla (CDF DPMO 1692, fair) – values match the scorecard. |
| Page (UI) | ✅ Settings → Email reporting → Scorecard (`/settings/email_reporting/scorecard_email`): week 47, 72.9 Great, 3 key factors, bottom performers; no NaN / undefined / [object Object] on the page or in the 6,085-char email HTML. Screenshot E5-scorecard-email-page.png. |
| Send | ✅ "Send Email" → `send_mail` 200 "ok". The request carried the 18 saved recipients; it was **intercepted and sent only to e5qa-arth@yopmail.com** (nobody else got it). Email HTML saved: ui-email-content.html. Subject "LMDmax Scorecard Report for Week(47) for DSP TTND". |
| Inbox | ⚠️ not confirmed automatically – yopmail shows a Cloudflare CAPTCHA. Open https://yopmail.com/en/?login=e5qa-arth by hand. |
| Non-numeric rank | Not covered – AQWA weeks 42/47 have no non-numeric rank (ranks are numbers or empty). |

Note: AQWA week 47 holds the same file as week 42 (same 140 rows), so the week-47 email shows week-42 numbers – expected.
Note: the saved recipient list includes non-test addresses (devow12@gmail.com, testadmin6@test.com) – a real "Send Email" on AQWA would reach them.
