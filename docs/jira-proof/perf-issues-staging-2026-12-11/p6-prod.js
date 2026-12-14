// P6-T1..T6 on PRODUCTION. Read-only GETs, one call each, sequential, no retries (no load). Creds from env, never written.
const API = 'https://production-api.fleet.lmdmax.com';
const base = { 'content-type': 'application/json', Origin: 'https://performance.lmdmax.com' };
const MSG = '/lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report';
const SENT = '/lmd/prfsrv/auto_coaching/v2/get_netradyne_sent_message_report';
const out = []; const log = l => { console.log(l); out.push(l); };
async function req(m, u, h, b) {
  const t0 = performance.now();
  const r = await fetch(API + u, { method: m, headers: { ...base, ...h }, body: b ? JSON.stringify(b) : undefined });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch {}
  const d = j?.data; const rows = Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : null;
  return { s: r.status, ms: Math.round(performance.now() - t0), j, t, rows, trace: r.headers.get('x-amzn-trace-id') || '' };
}
const show = (tag, r) => `  ${tag.padEnd(22)} ${r.s} ${String(r.ms).padStart(4)}ms rows=${r.rows ? r.rows.length : '-'} msg="${r.j?.message ?? ''}"${r.s >= 500 || !r.j ? ' :: ' + r.t.slice(0, 200) : ''}${r.rows?.length ? ' companies=' + JSON.stringify([...new Set(r.rows.map(x => x.company_id))]) + ' states=' + JSON.stringify(r.rows.reduce((c, x) => { const k = `sent=${x.msg_sent},del=${x.is_deleted}`; c[k] = (c[k] || 0) + 1; return c; }, {})) : ''}`;
(async () => {
  // Owner (T1, T4, T5, T6)
  const lg = await req('POST', '/lmd/usrsrv/users/v1/user/perf_login', { 'app-type': '2' }, { email: process.env.OE, password: process.env.OP });
  log(`[owner ${process.env.OE}] perf_login ${lg.s} role=${lg.j?.data?.role} key=${lg.j?.data?.api_role_key} stations=${JSON.stringify(lg.j?.data?.accessible_company_ids)}`);
  const ownerStations = lg.j?.data?.accessible_company_ids || [];
  if (lg.s === 200) for (const sid of ownerStations) {
    const sw = await req('GET', '/lmd/usrsrv/users/v1/switch_company/' + sid, { 'app-type': '2', 'x-access-token': lg.j.data.token, 'x-access-user': lg.j.data.account_id });
    if (sw.s !== 200) { log(` station ${sid}: switch ${sw.s}`); continue; }
    const h = { 'app-type': '2', 'x-access-token': sw.j.data.token, 'x-access-user': sw.j.data.account_id };
    log(` station ${sid} role=${sw.j.data.role} key=${sw.j.data.api_role_key}`);
    const r1 = await req('GET', MSG, h); log(show('T1/T4 message report', r1) + ' ' + r1.trace);
    const other = ownerStations.find(x => x !== sid) || '722';
    const r5 = await req('GET', `${MSG}?company_id=${other}&station_id=${other}&req=x`, h); log(show(`T5 ?company_id=${other}`, r5) + ' ' + r5.trace);
    const r6 = await req('GET', SENT, h); log(show('T6 sent (web)', r6) + ' ' + r6.trace);
    const r6m = await req('GET', SENT, { ...h, 'app-type': '3' }); log(show('T6 sent (app-type 3)', r6m) + ' ' + r6m.trace);
  }
  // Driver (T3) via driver-app login
  const dl = await req('POST', '/lmd/usrsrv/drivers/v1/driver/login', { 'app-type': '3' }, { email: process.env.DE, password: process.env.DP });
  log(`\n[driver ${process.env.DE}] drivers/v1/driver/login app-type 3: ${dl.s} "${dl.j?.message ?? ''}" role=${dl.j?.data?.role} key=${dl.j?.data?.api_role_key} stations=${JSON.stringify(dl.j?.data?.accessible_company_ids)}`);
  if (dl.s === 200) {
    const h = { 'app-type': '3', 'x-access-token': dl.j.data.token, 'x-access-user': dl.j.data.account_id };
    const r3 = await req('GET', MSG, h); log(show('T3 message report', r3) + ' ' + r3.trace);
    const r3s = await req('GET', SENT, h); log(show('T3 sent report', r3s) + ' ' + r3s.trace);
  }
  require('fs').writeFileSync(require('path').join(__dirname, 'p6-prod.txt'), out.join('\n'));
})();
