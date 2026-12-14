# M14 auto-coaching: staging, 8 Dec 2026

Endpoint: `POST /lmd/prfsrv/messages/v1/autocoaching`, signed service call (x-service: auto-coaching, x-timestamp, x-nonce, x-signature = HMAC-SHA256 over service, method, path without /lmd/prfsrv, timestamp, nonce and the sha256 of the canonical JSON body).
Body: `{ company_id, company_ownership_id, to: <driver_id>, message }`

## Signature checks (09:5x UTC)
| Call | Result |
|---|---|
| No signature headers | 401 "Service signature missing" ✅ |
| Wrong signature | 401 "Invalid service signature" ✅ |
| Old timestamp | 401 "Service signature expired" ✅ |
| Nonce not a UUID | 401 "Invalid nonce" ✅ |
| Signed, body missing fields | 400 "company_id is required", then "company_ownership_id is required", "driver id (to) is required", "message is required" ✅ |
| Signed, made-up driver | 400 "Driver id not found" ✅ |

## Sends (10:06 UTC)
| Case | Answer | Stored message | Result |
|---|---|---|---|
| Chad 33256 on 477 (opted in) | 200 "Message routed successfully" | status **delivered** | ✅ |
| 41556 on 578 (not on the staging allowlist) | **200 "Message routed successfully"** | status **failed**, "Not sent: recipient is not on the non-production allowlist" | ❌ The answer says success, but nothing was sent. The main chat send returns 207 for the same driver. |
| Allister 40136 on 578 (invalid number) | 400 "Not sent: the driver's number is a landline or cannot receive texts" | not stored | ✅ |
| Chad opted out | not run | | Chad texted START before the run; needs STOP again |

41556 was set active only for the run and is inactive again.
Proof: m14.json (answers) and m14-thread.json (stored messages).

## Re-run 10:14 UTC
Same result: Chad 200 delivered ✅; 41556 200 "Message routed successfully" but stored as failed (allowlist) ❌; Allister 400 ✅. Proof: m14-rerun-1014.json, m14-thread-rerun-1014.json.
