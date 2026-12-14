// PAG-14-07 GET /lmd/prfsrv/perf-user/v3/users (route from the web app: getAllUsers, called with no params).
// STAGING ONLY, read-only GETs, sequential, no load.
const path = require('path'); const fs = require('fs');
process.loadEnvFile(path.join(process.argv[2], '.env.staging'));
const API = process.env.API_BASE_URL; if (!/staging/.test(API)) throw new Error('staging only');
const UI = process.env.UI_BASE_URL; const E = process.env; const out = []; const R = [];
const log = (l) => { console.log(l); out.push(l); };
async function call(method, url, headers = {}, body) {
  const t0 = performance.now();
  const r = await fetch(API + url, { method, headers: { 'app-type': '2', Origin: UI, 'content-type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined });
  const ms = Math.round(performance.now() - t0); const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch {}
  return { s: r.status, ms, json, bytes: text.length };
}
const rows = (j) => { const d = j?.data; if (Array.isArray(d)) return d; for (const k of ['data', 'rows', 'users', 'list']) if (Array.isArray(d?.[k])) return d[k]; return null; };
const idOf = (x) => x.id ?? x.user_id ?? x.account_id ?? x.email;
async function login(email, pw, sid) {
  const lg = await call('POST', '/lmd/usrsrv/users/v1/user/perf_login', {}, { email, password: pw }); if (lg.s !== 200) return null; let d = lg.json.data;
  const sw = await call('GET', '/lmd/usrsrv/users/v1/switch_company/' + sid, { 'x-access-token': d.token, 'x-access-user': d.account_id }); if (sw.s !== 200) return null; d = sw.json.data;
  return { 'x-access-token': d.token, 'x-access-user': d.account_id };
}
(async () => {
  log(`=== PAG-14-07 ${new Date().toISOString()} ${API}`);
  const B = '/lmd/prfsrv/perf-user/v3/users';
  for (const [who, em, pw, sid] of [['arth/578', E.CHAT_OWNER_EMAIL, E.CHAT_OWNER_PASSWORD, E.CHAT_STATION_ID], ['test/541', E.LOGIN_EMAIL, E.LOGIN_PASSWORD, E.TEST_STATION_ID], ['brothers/588', E.REHIRE_A_EMAIL, E.REHIRE_A_PASSWORD, E.REHIRE_A_STATION_ID]]) {
    const h = await login(em, pw, sid); if (!h) { log(`[${who}] login failed`); continue; } log(`\n[${who}]`);
    let full = null;
    for (const q of ['', '?limit=3', '?limit=3&offset=3', '?page=2&page_size=3', '?limit=0', '?limit=-1', '?limit=abc', '?limit=100000']) {
      const r = await call('GET', B + q, h); const rr = rows(r.json); if (q === '') full = rr;
      const d = r.json?.data && !Array.isArray(r.json.data) ? Object.keys(r.json.data) : null;
      log(`  ${r.s} ${String(r.ms).padStart(5)}ms ${String(r.bytes).padStart(8)}B rows=${rr ? rr.length : '-'} dataKeys=${JSON.stringify(d)} metadata=${JSON.stringify(r.json?.metadata ?? null)} ${B + q}${r.s >= 400 ? ' :: ' + JSON.stringify(r.json).slice(0, 160) : ''}`);
      R.push({ who, url: B + q, s: r.s, ms: r.ms, bytes: r.bytes, rows: rr?.length ?? null, firstIds: rr?.slice(0, 5).map(idOf), keys: rr?.[0] ? Object.keys(rr[0]) : null });
    }
    if (full) { const a = await call('GET', B + '?limit=3', h), b = await call('GET', B + '?limit=3&offset=3', h); const sa = (rows(a.json) || []).map(idOf).join(), sb = (rows(b.json) || []).map(idOf).join(); log(`  offset=0 vs offset=3 same ids: ${sa === sb} (unique in full list: ${new Set(full.map(idOf)).size})`); }
  }
  fs.writeFileSync(path.join(__dirname, 'result-07.txt'), out.join('\n')); fs.writeFileSync(path.join(__dirname, 'result-07.json'), JSON.stringify(R, null, 1));
})();
