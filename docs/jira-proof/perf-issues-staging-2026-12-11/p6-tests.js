// P6-T1..T6 Netradyne message report. STAGING ONLY, read-only GETs, sequential.
const path = require('path');
process.loadEnvFile(path.join(process.argv[2], '.env.staging'));
const API = process.env.API_BASE_URL;
if (!/staging/.test(API)) throw new Error('staging only');
const base = { 'content-type': 'application/json', Origin: process.env.UI_BASE_URL };
const E = process.env;
const users = [
  ['allchat575', E.LOGIN_EMAIL, E.LOGIN_PASSWORD],
  ['arth', E.CHAT_OWNER_EMAIL, E.CHAT_OWNER_PASSWORD],
  ['brothers', E.REHIRE_A_EMAIL, E.REHIRE_A_PASSWORD],
  ['earth', E.REHIRE_B_EMAIL, E.REHIRE_B_PASSWORD],
  ['ADMIN_B gyani', E.ADMIN_B_EMAIL, E.ADMIN_B_PASSWORD],
  ['PROMOTED koala11', E.PROMOTED_ADMIN_EMAIL, E.PROMOTED_ADMIN_PASSWORD],
];
const MSG = '/lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report';
const SENT = '/lmd/prfsrv/auto_coaching/v2/get_netradyne_sent_message_report';
const out = []; const log = l => { console.log(l); out.push(l); };
async function get(url, h, at = '2') {
  const t0 = performance.now();
  const r = await fetch(API + url, { headers: { ...base, 'app-type': at, ...h } });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch {}
  const d = j?.data; const rows = Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : Array.isArray(d?.rows) ? d.rows : null;
  return { s: r.status, ms: Math.round(performance.now() - t0), j, t, rows, trace: r.headers.get('x-amzn-trace-id') };
}
const line = (tag, r, u) => `  ${tag.padEnd(14)} ${r.s} ${String(r.ms).padStart(4)}ms rows=${r.rows ? r.rows.length : '-'} msg="${r.j?.message ?? ''}" ${u}${r.s >= 500 || !r.j ? ' :: ' + r.t.slice(0, 200) : ''}${r.rows?.length ? ' companies=' + JSON.stringify([...new Set(r.rows.map(x => x.company_id ?? x.station_id))]) : ''}`;
(async () => {
  const withData = [];
  for (const [who, email, pw] of users) {
    if (!email) continue;
    const lr = await fetch(API + '/lmd/usrsrv/users/v1/user/perf_login', { method: 'POST', headers: { ...base, 'app-type': '2' }, body: JSON.stringify({ email, password: pw }) });
    const lg = await lr.json().catch(() => ({}));
    if (lr.status !== 200) { log(`[${who}] login ${lr.status}`); continue; }
    log(`\n[${who}] role=${lg.data.role} api_role_key=${lg.data.api_role_key} stations=${JSON.stringify(lg.data.accessible_company_ids)}`);
    for (const sid of lg.data.accessible_company_ids || []) {
      const sr = await fetch(API + '/lmd/usrsrv/users/v1/switch_company/' + sid, { headers: { ...base, 'app-type': '2', 'x-access-token': lg.data.token, 'x-access-user': lg.data.account_id } });
      if (sr.status !== 200) { log(` station ${sid}: switch ${sr.status}`); continue; }
      const sw = (await sr.json()).data;
      const h = { 'x-access-token': sw.token, 'x-access-user': sw.account_id };
      log(` station ${sid} (role on station: ${sw.role ?? sw.api_role_key ?? '?'})`);
      const r1 = await get(MSG, h); log(line('T1/T2/T4', r1, MSG));
      if (r1.rows?.length) withData.push([who, sid]);
      const other = sid == 541 ? 578 : 541;
      const r5 = await get(`${MSG}?company_id=${other}&req=x&station_id=${other}`, h); log(line('T5 other co', r5, `?company_id=${other}&req=x`));
      const r6 = await get(SENT, h); log(line('T6 sent (web)', r6, SENT));
      const r6m = await get(SENT, h, '3'); log(line('T6 sent (app3)', r6m, SENT));
    }
  }
  // T3-ish: no token / bad token (driver token not available)
  log('\n[no driver login available] auth checks:');
  log(line('no token', await get(MSG, {}), MSG));
  log(line('bad token', await get(MSG, { 'x-access-token': 'abc', 'x-access-user': '1' }), MSG));
  log('\nstations with rows: ' + JSON.stringify(withData));
  require('fs').writeFileSync(path.join(__dirname, 'p6-tests.txt'), out.join('\n'));
})();
