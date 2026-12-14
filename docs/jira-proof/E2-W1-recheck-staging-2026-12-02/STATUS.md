# E2 + W1 recheck – staging, 2 Dec 2026 (08:27 UTC, during the deploy)

Evidence: `log.txt`. E2 on AQWA 578 as ma5@burgs; W1 on DYY1 541 as Chat Account0 (driver Jordan Whitaker 38267).

| # | Check | Earlier today | Now | Result |
|---|---|---|---|---|
| E2 | Excel / PNG as scorecard | 400 | 400 "Invalid file name: Must include DSPScorecard, Invalid file format: Supported types are [pdf]" | ✅ |
| E2 | Corrupt PDF named like a scorecard | 502 | 502 "No /Root object! - Is this really a PDF?" (extractor 500) | ⚠️ still 502 (should be 400) |
| E2 | PDF that is not a scorecard, named like one | **200, week 42 emptied (0 rows)** | **400 "No driver rows were found in this file. Nothing was saved; check that it is the right report for the selected week and try again."** – week 42 kept 140 rows | ✅ **fixed** |
| W1 | Edit a write-up | updated_at not changed (BUG-API-017) | 200; title changed; updated_at 08:27:01.555 → 08:27:04.582; timeline has the edit | ✅ **BUG-API-017 fixed** |
| W1 | Manager records a refusal with no note | 200 accepted | 200 accepted → refused_to_sign | ❌ still open |
| W1 | Driver refusal with only spaces as reason | 200 accepted | 200 accepted → refused_to_sign | ❌ still open |

Left on staging: 3 refused test write-ups on Jordan Whitaker ("QA W1 manager refuse …", "QA W1 manager refuse note …",
"QA W1 driver refuse …") – refused forms cannot be deleted. The "with a note" refusal shows an empty reason in the
record – the field name I sent (`refused_reason`) may not be the one the web uses; not counted as a bug.
