# PWA-5508 – failed cases: detailed proof

**Environment:** staging – web https://staging.performance.lmdmax.com, API https://staging-api.fleet.lmdmax.com
**Build:** web app as deployed on 1 Dec 2026 (bundle `UpdateDriver-Bt9kYDqg.js`)
**Account:** arth@yopmail.com (owner, ownership 448) – stations DYY6 (477), AQWA (578), DYY1 (744); 545847 (734) made inactive
**Driver used (D1):** Christopher Veloz – driver id 33798, transporter A1O6OV83L8COZ3, assigned to DYY6 only, no Netradyne ID
**Screen:** Data Management → Curation → Netradyne → record "Christopher Veloz" → **Link Driver** → driver card → **Update Driver** popup → **Update**
**Report used to create the record:** trimmed copy of `Drivers-Report(Oct-22-2026).csv` with one row (Christopher Veloz,
Driver ID `QAPWA5508VELOZ0001`, 2 events), uploaded to AQWA (Workflow → Daily → Netradyne Driver Report).
**Browser:** Chromium (Playwright), 1600×1000. Every run reset the driver afterwards (DYY6 only, Netradyne ID empty).

Evidence folder: `docs/jira-proof/PWA-5508-staging-2026-12-01/`
- `proof/` – second, recorded run (1 Dec 2026): screenshots, `proof-log.txt`, video `proof/video/*.webm` (all three cases)
- `log.txt` – first run, every request and response
- `TC-019.png`, `TC-027.png` – first-run screenshots

| TC | Status | Layer | Severity (suggested) |
|---|---|---|---|
| TC-019 Double-click Update | **Fail** | UI (API accepts the repeat) | Low |
| TC-027 Assigned station inactive | **Fail** | UI | Medium |
| ~~TC-014 Update API fails~~ | **Pass – corrected** | – | – |

---

## 1. TC-019 – Double-clicking Update saves twice — FAIL (UI)

**Expected (test case):** only one update is processed; one STN-A mapping, no duplicates, no error; record removed once.

**Actual:** the web app sends the driver update **twice**. Two different ways:

**a) Real double-click (first run, `dblclick`)** – two requests **2 ms apart**, both accepted:

```
PATCH /lmd/usrsrv/drivers/v1/driver/33798  {"netradyne_id":"QAPWA5508VELOZ0001","station_code":["477"]}  -> 201 "updated successfully"  (signature ...343681)
PATCH /lmd/usrsrv/drivers/v1/driver/33798  {"netradyne_id":"QAPWA5508VELOZ0001","station_code":["477"]}  -> 201 "updated successfully"  (signature ...343683)
PATCH /lmd/prfsrv/perf_driver/v2/update_associated_names  {"name":"Christopher Veloz","id":"33798"}       -> 200
```

**b) Second click after the first save finished (recorded run):** the button is disabled during the save, but the popup
stays open and Update becomes clickable again, so a second click saves again:

```
Update disabled right after the 1st click: true
request 1 at +42 ms    {"netradyne_id":"QAPWA5508VELOZ0001","station_code":["477"]}
request 2 at +1061 ms  {"netradyne_id":"QAPWA5508VELOZ0001","station_code":["477"]}
message: "Driver Updated Successfully" at +1504 ms
```

**Data afterwards:** correct – D1 stations ["477"] once, Netradyne ID saved once, curation record removed. So the
impact is extra requests (and two "updated" history entries), not wrong data.

**Root cause (web app code, `UpdateDriver` chunk):** the button's disabled rule is
`disabled: W || Q&&!H.netradyne_id || $&&!H.transporter_id || H.station_id.length===0` – the pending flag `W` only
takes effect after React re-renders, so two click events in the same moment (double-click) both start a save; and after
a successful save the popup is still open with the button enabled.
**API side:** `PATCH /lmd/usrsrv/drivers/v1/driver/{id}` has no protection against an identical repeat (both 201).

**Fix idea:** disable Update synchronously on the first click (ref/flag) and close the popup on success; optionally
make the API idempotent.

**Proof files:** `TC-019.png`, `log.txt` (section "--- TC-019"), `proof/TC-019-1-before.png`,
`proof/TC-019-2-after-two-clicks.png`, `proof/proof-log.txt`, video.

**Steps to reproduce by hand:** open the record → Link Driver → Christopher Veloz → DevTools → Network (filter
`drivers/v1/driver`) → double-click **Update** quickly → two PATCH requests appear.

---

## 2. TC-027 – Driver's assigned station is inactive — FAIL (UI)

**Setup:** arth made station 545847 (734) inactive. D1 assigned to DYY6 (477) **and** 734 (via driver edit). Report
uploaded to AQWA (578).

**Expected (test case):** handled gracefully – no crash, upload station not auto-selected, and **a clear message** if
the driver cannot be assigned.

**Actual (recorded run):**

| Check | Result |
|---|---|
| No crash | OK |
| Upload station (AQWA) not auto-selected | OK – dropdown ticks only DYY6 (list: AQWA, DYY1, DYY6) |
| Driver card "Assigned Stations" | **"DYY6 ,[object Object]"** – the inactive station is shown as `[object Object]` |
| Message about the inactive station | **None** |
| What Update saves | `PATCH /lmd/usrsrv/drivers/v1/driver/33798 {"netradyne_id":"QAPWA5508VELOZ0001","station_code":["477","734"]}` → 201 – the inactive 734 is saved although the dropdown shows only DYY6 ticked |

**Root cause (web app code, `UpdateDriver` chunk):**
- card: `value: R.stations.map(e => q(e.station_id)?.station_name ?? e).join(' ,')` – `q()` only knows the user's
  active stations, so for 734 it returns nothing and the code falls back to `e`, the whole station object →
  "[object Object]".
- dropdown: `showInactive: !1` hides 734, but the selected value list still contains it (taken from the driver's
  assigned stations), so it is sent on Update without being visible.

**Fix idea:** show the inactive station's name with an "(inactive)" label (or a warning), and either show it ticked in
the dropdown or leave it out of `station_code` on purpose with a message.

**Proof files:** `proof/TC-027-card.png` (card with "[object Object]"), `TC-027.png` (first run),
`proof/proof-log.txt` (card text, request body), `log.txt` ("--- TC-027"), video.

**Steps to reproduce by hand:** Super Admin deactivates a station the driver is on (here 545847) → upload a Netradyne
Driver Report with the driver (not exact-name-matched, events > 0) to another station → Netradyne curation → Link
Driver → pick the driver → look at "Assigned Stations" → Update with DevTools open.

---

## 3. TC-014 – Update API fails (500) — PASS (correction)

In my first report this was marked Fail ("no error message"). That was wrong: the first run only looked for a message
about 5 s after the click, when the toast had already gone. The recorded run checked every 200 ms:

- error toast **"QA mocked 500"** shown at **+82 ms** (red, top centre) – `proof/TC-014-at-300ms.png`
- popup stays open, D1 unchanged (DYY6 only, no Netradyne ID), record still in curation
- screenshots at 300 / 1000 / 2000 / 4000 ms in `proof/`

Note: the toast shows the server's raw message; with a real 500 the user sees whatever text the server returns.

---

## Not a failure – no validation text (TC-012)

Unticking every station disables Update (the update is blocked, as expected), but no text such as "station is
required" is shown. The case asks to confirm the message text. Screenshot: `TC-012-none.png`.
