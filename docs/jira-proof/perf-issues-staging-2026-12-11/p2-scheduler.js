// Scheduler-side read-only probe (P1 list, P2 reminders config, P3/D4 board data). STAGING ONLY, sequential GETs.
const path = require('path');
const root = process.argv[2];
process.loadEnvFile(path.join(root, '.env.staging'));
const API = process.env.API_BASE_URL;
if (!/staging/.test(API)) throw new Error('staging only');
const UI = 'https://staging.scheduler.lmdmax.com';
const accounts = [
  ['test', process.env.LOGIN_EMAIL, process.env.LOGIN_PASSWORD, 541],
  ['arth', process.env.CHAT_OWNER_EMAIL, process.env.CHAT_OWNER_PASSWORD, 578],
  ['brothers', process.env.REHIRE_A_EMAIL, process.env.REHIRE_A_PASSWORD, 588],
  ['earth', process.env.REHIRE_B_EMAIL, process.env.REHIRE_B_PASSWORD, 700],
];
async function call(method, url, headers = {}, body, appType = '8') {
  const t0 = performance.now();
  const r = await fetch(API + url, { method, headers: { 'app-type': appType, Origin: UI, 'content-type': 'application/json', 'client-time-zone': 'America/Chicago', ...headers }, body: body ? JSON.stringify(body) : undefined });
  const ms = Math.round(performance.now() - t0);
  const text = await r.text(); let json; try { json = JSON.parse(text); } catch { json = null; }
  return { s: r.status, ms, json, bytes: text.length, text };
}
const rows = j => { const d = j?.data; for (const c of [d, d?.data, d?.rows, d?.drivers, d?.list]) if (Array.isArray(c)) return c; return null; };
const today = new Date(); const iso = d => d.toISOString().slice(0, 10);
const wkStart = new Date(today); wkStart.setDate(today.getDate() - today.getDay());
const wkEnd = new Date(wkStart); wkEnd.setDate(wkStart.getDate() + 6);
(async () => {
  const out = []; const log = l => { console.log(l); out.push(l); };
  for (const [who, email, pw, sid] of accounts) {
    // try scheduler login variants
    let lg = await call('POST', '/lmd/usrsrv/users/v1/user/perf_login', {}, { email, password: pw }, '2');
    log(`\n[${who}] perf_login ${lg.s}`);
    if (lg.s !== 200) continue;
    const d = lg.json.data;
    log(`  scheduler_permissions=${JSON.stringify(d.scheduler_permissions).slice(0, 200)} accessible=${JSON.stringify(d.accessible_company_ids).slice(0, 200)}`);
    const sw = await call('GET', '/lmd/usrsrv/users/v1/switch_company/' + sid, { 'x-access-token': d.token, 'x-access-user': d.account_id }, null, '8');
    log(`  switch_company(app-type 8) ${sid}: ${sw.s}`);
    if (sw.s !== 200) continue;
    const h = { 'x-access-token': sw.json.data.token, 'x-access-user': sw.json.data.account_id };
    const urls = [
      `/lmd/schsrv/scheduler_driver/v2/driver_list_scheduler?limit=2500&offset=0&start_date=${iso(wkStart)}&end_date=${iso(wkEnd)}`,
      `/lmd/schsrv/scheduler_driver/v2/driver_list_scheduler?limit=350&offset=0&start_date=${iso(wkStart)}&end_date=${iso(wkEnd)}`,
      `/lmd/schsrv/scheduler_driver/v2/driver_list_scheduler?limit=50&offset=0&start_date=${iso(wkStart)}&end_date=${iso(wkEnd)}`,
      `/lmd/schsrv/scheduler_driver/v2/driver_list_scheduler?limit=50&offset=50&start_date=${iso(wkStart)}&end_date=${iso(wkEnd)}`,
      `/lmd/schsrv/scheduler_driver/v2/driver_list_scheduler?limit=5000&offset=0&start_date=${iso(wkStart)}&end_date=${iso(wkEnd)}`,
      `/lmd/usrsrv/drivers/v1/drivers/all_stations?limit=2500&is_deleted=false`,
      `/lmd/schsrv/schedule/v1/driver_wrt_dates?single=false&date=${iso(today)}`,
      `/lmd/schsrv/schedule/v1/driver_wrt_dates?single=true&date=${iso(today)}`,
      `/lmd/usrsrv/company_permissions/v1/get_reminders`,
      `/lmd/schsrv/sch_notify/v1/receive?limit=20&offset=0`,
      `/lmd/schsrv/sch_comp_pref/v1/sch_comp_prefs`,
      `/lmd/prfsrv/call_out/v2/call_out?date=${iso(today)}`,
    ];
    for (const u of urls) {
      const r = await call('GET', u, h);
      const rr = rows(r.json);
      const ids = rr ? new Set(rr.map(x => x.id ?? x.driver_id ?? x.user_id)) : null;
      log(`  ${r.s} ${String(r.ms).padStart(5)}ms ${String(r.bytes).padStart(8)}B rows=${rr ? rr.length : '-'} firstId=${rr?.[0] ? (rr[0].id ?? rr[0].driver_id) : '-'} ${u}`);
      if (/get_reminders|sch_comp_prefs/.test(u) || r.s >= 400 || !rr) log('     body: ' + r.text.slice(0, 500));
    }
  }
  require('fs').writeFileSync(path.join(__dirname, 'p2-scheduler.txt'), out.join('\n'));
})();
