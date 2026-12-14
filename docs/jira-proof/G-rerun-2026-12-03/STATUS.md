# G section rerun – API + UI – production and staging – 3 Dec 2026 – tested by Akshita

- **Prod:** testsensorai@gmail.com, owner of 32 DYY6 + 2193 ABS; drivers Pedro 146149 and Andres Gonzalez rodriguez 73141. Primary +1 908-975-1833, secondary +1 908-676-7705.
- **Staging:** arth on AQWA 578; drivers Chad Elnahal 33256 and janeil 37766.

No Retry was used. Test groups and broadcasts were deleted.

| # | Prod API | Prod UI | Staging API | Staging UI | Result |
|---|---|---|---|---|---|
| G1 Create a group | 1 member → 400 ✅; 2 drivers → **207, Twilio 50439 on the company number +19089751833**, no group | Create Group → pop-up **"Invalid Number – This group can't be created because the following invalid numbers are selected: PAPAya LMD 1 +19089751833"** (`prod-ui-G1-after-create.png`) | 1 member → 400 ✅; 2 drivers → 204, group made, message 200 ✅ | Create Group → 204 ✅ | **Prod Fail / staging Pass** – the station's own number is refused by Twilio on prod (52 older groups exist on prod, so it worked before) |
| G1 UI suite (TC-075/076/077/082) | – | TC-076 ✅; TC-075 and TC-077 fail at the group-name step (name not confirmed – test issue, same as the 2 Dec regression); TC-082 skipped (no invalid driver set) | – | TC-076 ✅, TC-082 ✅; TC-075 / TC-077 same test issue | The test's name step needs updating (click ✓) |
| G2 Group attachment from LMD Cloud | – | not possible (no group on prod) | – | not run | manual |
| G3 Secondary broadcasts | create 204; image only → preview "image" ✅; 2 sends 0.15 s apart → 200 + 200, both kept | TC-021 list/search ✅, TC-017 send from secondary ✅, TC-023 PNG ✅ | same as prod: 204, "image" ✅, 200 + 200 | TC-021 ✅; TC-017 / TC-023 fail – the search opened Chad's profile instead of the secondary thread (test navigation) | **Partly** – the duplicate guard is not seen with 2 drivers on either environment (staging Pass of 2 Dec came from the 56-driver two-tab UI test) |
| G4 Sub-account stations | delivery list empty after 20 s (dummy numbers) | – | empty (dev allowlist) | – | **Partly** – sub-account not identified |

Proof: `prod-ui.json`, `stg-ui.json`, `prod-ui-*.png`, `stg-ui-*.png`, `prod-ui-G1-*.png`, `staging-ui-G1-*.png`, `log.txt`.
