// PAG-14-06/07/08 pagination probe (fleet-performance-msrv = /lmd/prfsrv). STAGING ONLY, read-only GETs, sequential, no load.
const path = require('path'); const fs = require('fs');
const root = process.argv[2];
process.loadEnvFile(path.join(root, '.env.staging'));
const API = process.env.API_BASE_URL;
if (!/staging/.test(API)) throw new Error('staging only');
const UI = process.env.UI_BASE_URL; const P = '/lmd/prfsrv';
const out = []; const R = {};
const log = (...a) => { const l = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(l); out.push(l); };

async function call(method, url, headers = {}, body) {
  const t0 = performance.now();
  const r = await fetch(API + url, { method, headers: { 'app-type': '2', Origin: UI, 'content-type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined });
  const ms = Math.round(performance.now() - t0); const text = await r.text();
  let json; try { json = JSON.parse(text); } catch { json = null; }
  return { s: r.status, ms, json, bytes: text.length };
}
function rows(j) {
  const d = j?.data; if (Array.isArray(d)) return d;
  for (const k of ['data', 'rows', 'drivers', 'users', 'admins', 'list', 'result']) if (Array.isArray(d?.[k])) return d[k];
  return null;
}
function meta(j) {
  const d = j?.data && !Array.isArray(j.data) ? j.data : {};
  const m = {}; for (const k of ['count', 'total', 'total_count', 'totalCount', 'next_cursor', 'offset', 'limit', 'has_more']) { if (d[k] !== undefined) m[k] = d[k]; if (j?.[k] !== undefined) m['top.' + k] = j[k]; }
  if (j?.metadata) m.metadata = j.metadata; return m;
}
const idOf = x => x.id ?? x.driver_id ?? x.user_id ?? x.account_id ?? x.email;
async function probe(tag, url, h) {
  const r = await call('GET', url, h); const rr = rows(r.json);
  log(`  ${r.s} ${String(r.ms).padStart(5)}ms ${String(r.bytes).padStart(8)}B rows=${rr ? rr.length : '-'} meta=${JSON.stringify(meta(r.json))} ${url}${r.s >= 400 ? ' :: ' + JSON.stringify(r.json).slice(0, 160) : ''}`);
  (R[tag] ||= []).push({ url, s: r.s, ms: r.ms, bytes: r.bytes, rows: rr?.length ?? null, meta: meta(r.json), firstIds: rr?.slice(0, 5).map(idOf), keys: rr?.[0] ? Object.keys(rr[0]) : null });
  return { ...r, rr };
}
async function walk(tag, base, h, size) {
  const seen = new Set(); let dup = 0, pages = 0, ms = 0; const sep = base.includes('?') ? '&' : '?';
  for (let off = 0; off < 20000; off += size) {
    const r = await call('GET', `${base}${sep}limit=${size}&offset=${off}`, h); const rr = rows(r.json) || []; pages++; ms += r.ms;
    for (const x of rr) { const id = idOf(x); if (seen.has(id)) dup++; seen.add(id); }
    if (rr.length < size || pages > 60) break;
  }
  log(`  walk ${base} limit=${size}: pages=${pages} unique=${seen.size} duplicates=${dup} totalMs=${ms}`);
  (R[tag] ||= []).push({ walk: base, size, pages, unique: seen.size, dup, ms }); return seen;
}
async function login(email, pw, sid) {
  const lg = await call('POST', '/lmd/usrsrv/users/v1/user/perf_login', {}, { email, password: pw });
  if (lg.s !== 200) return null; let d = lg.json.data;
  if (sid) { const sw = await call('GET', '/lmd/usrsrv/users/v1/switch_company/' + sid, { 'x-access-token': d.token, 'x-access-user': d.account_id }); if (sw.s !== 200) return null; d = sw.json.data; }
  return { 'x-access-token': d.token, 'x-access-user': d.account_id };
}

(async () => {
  log(`=== PAG-14 probe ${new Date().toISOString()} ${API}`);
  const E = process.env;
  const owners = [['arth/578', E.CHAT_OWNER_EMAIL, E.CHAT_OWNER_PASSWORD, E.CHAT_STATION_ID], ['test/541', E.LOGIN_EMAIL, E.LOGIN_PASSWORD, E.TEST_STATION_ID], ['brothers/588', E.REHIRE_A_EMAIL, E.REHIRE_A_PASSWORD, E.REHIRE_A_STATION_ID]];

  // ---- PAG-14-06 driver_list
  log('\n##### PAG-14-06 GET /perf_driver/v3/driver_list');
  let ownerH = null;
  for (const [who, em, pw, sid] of owners) {
    const h = await login(em, pw, sid); if (!h) { log(`[${who}] login failed`); continue; } ownerH ||= h;
    log(`\n[${who}]`); const B = P + '/perf_driver/v3/driver_list';
    const all = await probe('06', B, h);
    await probe('06', B + '?fetch_all_company_drivers=true', h);
    await probe('06', B + '?fetch_all_company_drivers=false', h);
    await probe('06', B + '?limit=10', h);
    await probe('06', B + '?limit=10&offset=10', h);
    await probe('06', B + '?limit=10&fetch_all_company_drivers=true', h);
    await probe('06', B + '?page=2&page_size=10', h);
    await probe('06', B + '?limit=0', h); await probe('06', B + '?limit=-1', h); await probe('06', B + '?limit=abc', h); await probe('06', B + '?limit=100000', h);
    const w = await walk('06', B, h, 50);
    if (all.rr) { const full = new Set(all.rr.map(idOf)); const miss = [...full].filter(x => !w.has(x)).length; log(`  completeness: no-limit=${full.size} walk=${w.size} missingFromWalk=${miss}`); }
  }

  // ---- PAG-14-07 /v3/users (route not documented in repo: probe candidates)
  log('\n##### PAG-14-07 GET /v3/users');
  const saLg = await call('POST', '/lmd/usrsrv/users/v1/super_admin/login', {}, { email: E.SUPER_ADMIN_EMAIL, password: E.SUPER_ADMIN_PASSWORD });
  const SA = saLg.s === 200 ? { 'x-access-token': saLg.json.data.token, 'x-access-user': saLg.json.data.account_id } : null;
  log(`super admin login ${saLg.s}`);
  const userBases = ['/super_admin/v3/users', '/users/v3/users', '/user/v3/users', '/perf_user/v3/users', '/admin/v3/users', '/v3/users'];
  for (const [nm, h] of [['SA', SA], ['owner', ownerH]]) {
    if (!h) continue; log(`\n[${nm}] route discovery`);
    for (const b of userBases) {
      const r = await probe('07', P + b, h);
      if (r.s === 200) {
        await probe('07', P + b + '?limit=3', h); await probe('07', P + b + '?limit=3&offset=3', h); await probe('07', P + b + '?page=2&page_size=3', h);
        await probe('07', P + b + '?limit=0', h); await probe('07', P + b + '?limit=100000', h);
        if (r.rr) { const w = await walk('07', P + b, h, 25); const full = new Set(r.rr.map(idOf)); log(`  completeness: no-limit=${full.size} walk=${w.size} missingFromWalk=${[...full].filter(x => !w.has(x)).length}`); }
      }
    }
  }

  // ---- PAG-14-08 /super_admin/v3/admin/:company_ownership_id
  log('\n##### PAG-14-08 GET /super_admin/v3/admin/:company_ownership_id (448 = arth DSP)');
  if (SA) {
    const B3 = P + '/super_admin/v3/admin/448', B4 = P + '/super_admin/v4/admin/448';
    const all = await probe('08', B3, SA);
    await probe('08', B3 + '?limit=3', SA); await probe('08', B3 + '?limit=3&offset=3', SA); await probe('08', B3 + '?page=2&page_size=3', SA);
    await probe('08', B3 + '?limit=0', SA); await probe('08', B3 + '?limit=100000', SA);
    log('  -- v4 (paged replacement) for comparison');
    const v4a = await probe('08', B4 + '?limit=3', SA);
    const v4 = new Set(); let cur = null, pages = 0;
    do { const r = await call('GET', B4 + '?limit=20' + (cur ? '&cursor=' + encodeURIComponent(cur) : ''), SA); const rr = rows(r.json) || []; rr.forEach(x => v4.add(idOf(x))); cur = r.json?.data?.next_cursor ?? r.json?.next_cursor ?? r.json?.metadata?.next_cursor ?? null; pages++; } while (cur && pages < 50);
    if (all.rr) log(`  v3 no-limit=${new Set(all.rr.map(idOf)).size} v4 cursor-walk=${v4.size} pages=${pages}`);
    R['08'].push({ v4walk: v4.size, pages });
    if (ownerH) { log('  -- non-SA owner'); await probe('08', B3 + '?limit=3', ownerH); }
  }
  fs.writeFileSync(path.join(__dirname, 'result.txt'), out.join('\n'));
  fs.writeFileSync(path.join(__dirname, 'result.json'), JSON.stringify(R, null, 1));
})();
