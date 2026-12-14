# PWA-5490 retest: staging, 8 Dec 2026 (~10:27 UTC)

Station: test-data station; driver Jordan Whitaker (38267, test driver, fake contact details). Owner login (arth).
Each item was created as "sent", then signed or refused, then `DELETE /lmd/prfsrv/e-signature/v1/<id>` was sent.
(Create answers 422 "All e-signature messages failed to send" because Jordan's number is not allowlisted; the record is still saved.)

| Report | Final state | DELETE answer | Still there after delete | Result |
|---|---|---|---|---|
| Write-up | signed by driver | 400 "Only draft or sent reports can be deleted." | yes, signed | ✅ |
| Write-up | refused by driver | 400 "Only draft or sent reports can be deleted." | yes, refused_to_sign | ✅ |
| Write-up | refused by manager | 400 "Only draft or sent reports can be deleted." | yes, refused_to_sign | ✅ |
| Acknowledgement | signed by driver | 400 "Only draft or sent reports can be deleted." | yes, signed | ✅ |
| Acknowledgement | refused by driver | 400 "Only draft or sent reports can be deleted." | yes, refused_to_sign | ✅ |
| Write-up (control) | sent | 200 "Report deleted successfully." | no (404) | ✅ |

Result: **Pass on staging.** Signed and refused write-ups and acknowledgements can no longer be deleted; sent ones can.
Not checked: production (the dev notes the production source still has the old behaviour).
Proof: pwa5490-run1.json (write-ups), pwa5490-run2-ack.json (acknowledgements).
The signed and refused test items stay on Jordan's list (they can't be deleted, by design).
