# E5 – non-numeric rank + "Scorecard data not found" – staging, 3 Dec 2026 – tested by Akshita

Staging AQWA 578 as arth (admin), week 42 (2026). Emails were intercepted in the browser and sent **only to
e5qa-arth@yopmail.com** (the 18 saved recipients did not get them).

| Check | API | UI | Result |
|---|---|---|---|
| Week with rank "-" / "N/A" → low performers load without those drivers | Week 42: 118 drivers, 6 with a rank, **112 without a rank** (shown "-"/"N/A"; ranks are never stored as text – scanned all weeks on staging + prod). `scorecard_bottom_performers?week_number=202642` → 200; list = Madelyn Almonte (rank 6), alyssa caceres (5), Ammar Hamad Khalafalla (3), Andre Cirino (1) – **0 drivers without a rank** | Settings → Email reporting → Week 42: Per Metric and Overall Low Performers both load (`email-week42-per.png`, `email-week42-overall.png`) | ✅ **Pass** |
| Weekly email sends | – | "Send Email" → pop-up "The following drivers are not yet part of the system" → Send → `send_mail` **200 "ok"** for both tabs; subject "LMDmax Scorecard Report for Week(42) for DSP TTND" | ✅ **Pass** (inbox to be seen by hand) |
| Scorecard page of a driver with no data that week | `GET /scorecard/v1/get-link-data/578/897857636376/202642` (driver "abc" 40843) → **404** "Scorecard data not found for this driver", code SCORECARD_NOT_FOUND (was 400). Driver with data → 200 | `/scorecard-link/578/897857636376/202642` as the logged-in admin → **"Scorecard data not found for this driver"** (`scorecard-link-nodata.png`); Madelyn Almonte's page shows her week-42 scorecard, Rank 6th/119 | ✅ **Pass** |

Notes
- The two tabs keep their own week: switching to "Overall Low Performers" shows week 47 until week 42 is picked again.
- Driver → Weekly for the no-data driver shows "No Data Found" (not this message) – that is a different page.
- On Per Metric, the pop-up lists Andre Cirino (rank 1) as "not yet part of the system" (no driver with his transporter ID on AQWA).
