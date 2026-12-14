# Jira drafts – git issues phase 3 (staging, 9 Dec 2026)

Project PWA, type Bug. Create manually; attach the files listed in each ticket (all in this folder).

---

## 1. LMD Cloud: file uploaded to the default folder with a different case/spacing in folderPath is stored outside the folder (#1297, L2)

**Priority:** High | **Environment:** Staging API (company Jupiter 747) | **Attach:** p3l2.json

**Description**
The upload accepts the default-folder path in any case or spacing (expected by #1297), but the file is saved under the path exactly as typed. The file does not appear inside "Auto-Shared with Drivers"; it only shows in Recent.

**Steps to reproduce**
1. Log in as Owner and get the default folder: `GET /lmd/prfsrv/lmd_cloud/v1/list_cloud` → "Auto-Shared with Drivers", `aws_key` = `auto-shared_with_drivers`.
2. `POST /lmd/prfsrv/lmd_cloud/v1/upload_files?folderPath=Auto-SHARED%20%20with%20Drivers&parent_id=<default folder _id>` with one PNG (`files`).
3. Open the default folder in LMD Cloud (`GET list_cloud?path=auto-shared_with_drivers`).

**Actual result**
* Step 2 answers 200 and stores the file with `parent_id` = default folder, but `aws_key` = `Auto-SHARED_with_Drivers/qa-l2-def_….png`.
* The default folder shows nothing; the file is only listed by `list_cloud?path=Auto-SHARED_with_Drivers` and in Recent.

**Expected result**
The default-folder path matches whatever its case or spacing, and the file is stored in the default folder (`auto-shared_with_drivers/…`) and shown there.

---

## 2. Driver documents: a driver id beyond bigint answers 400 "Internal Server Error." (#1292, D4)

**Priority:** Medium | **Environment:** Staging API (AQWA 578)

**Description**
#1292 should refuse driver ids that do not fit in bigint cleanly. Most driver routes do, but the driver documents route still passes the database error through.

**Steps to reproduce**
1. Log in as Owner (AQWA 578).
2. `GET /lmd/prfsrv/driver_docs/v2/get_documents_by_driver?driver_id=99999999999999999999`

**Actual result**
400 `{"message":"Internal Server Error."}`. For comparison:
* `/perf_driver/v3/drivers/99999999999999999999` → 400 "Invalid driver_id."
* `/messages/v4/get_message?driver_id=99999999999999999999` → 403 "Driver not accessible"
* `driver_id=33256` on the same route → 200.

**Expected result**
A clean refusal ("Invalid driver_id" / not found / not allowed), not a server error message.

---

## 3. E-sign: driver signing a write-up takes ~16 s since the admin "signed" email was added (#1238, W2)

**Priority:** High | **Environment:** Staging API (AQWA 477, driver Chad Elnahal 33256) | **Attach:** w.json

**Description**
#1238 sends a "signed" email to admins when the driver signs a write-up; the sign must not be slowed or blocked by the email. The sign request took 16.1 seconds.

**Steps to reproduce**
1. Send a write-up to a driver (`POST /e-signature/v2/create`, report_type "write-up", channels sms + email).
2. As the driver, sign it: `POST /lmd/prfsrv/e-signature/v1/sign_form` (multipart: file, driver_id, driver_name, company_id, data_id).
3. Time the response.

**Actual result**
200 "File sucessfully uploaded" after **16,104 ms** (9 Dec, 11:50:07 IST, write-up 6b18f3016715fe137dea1cdf). Other calls in the same run took under 1 s (e.g. refuse 200 at once).

**Expected result**
Signing answers quickly; the admin email is sent in the background and does not delay the driver.

*(Typo in the response too: "sucessfully".)*

---

## 4. One-time rating: missing company answers 400 with the raw SQL query (#1296, D1)

**Priority:** Medium | **Environment:** Staging API (AQWA 578)

**Description**
When the company is not passed, the error message shows the database query.

**Steps to reproduce**
1. Log in as Owner (AQWA 578).
2. `GET /lmd/prfsrv/driver_rating/v2/onetime_rating` (or `?week_number=202649`, without company_id).

**Actual result**
400 `Undefined binding(s) detected when compiling FIRST. Undefined column(s): [companies.id] query: select "companies"."company_ownership_id" from "companies" where "companies"."id" = ? limit ?`

**Expected result**
400 with a plain message (e.g. "company_id is required"); no SQL or table names in the response.

*(With company_id=578 and week 202647 the rating runs fine: 200 "ok", ratings unchanged, ranks 1–8 follow the ratings.)*
