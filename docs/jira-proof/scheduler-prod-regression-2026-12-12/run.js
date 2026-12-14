// PRODUCTION scheduler regression — READ-ONLY. Only POST is login (auth). Every other call is a single GET, sequential, small limits.
// Usage: node run.js <repoRoot>
const path = require('path'), fs = require('fs');
const root = process.argv[2];
const UI = 'https://scheduler.lmdmax.com';
const envs = [
  ['prod-722', '.env.production', 'LOGIN_EMAIL', 'LOGIN_PASSWORD', 'TEST_STATION_ID'],
  ['prod-arth-2523', '.env.production-arth', 'CHAT_OWNER_EMAIL', 'CHAT_OWNER_PASSWORD', 'CHAT_STATION_ID'],
];
const readEnv = f => Object.fromEntries(fs.readFileSync(path.join(root, f), 'utf8').split(/\r?\n/).filter(l => /^[A-Z_]+=/.test(l)).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')]));
const iso = d => d.toISOString().slice(0, 10);
const today = new Date(); const ws = new Date(today); ws.setDate(today.getDate() - today.getDay()); const we = new Date(ws); we.setDate(ws.getDate() + 6);
const S = iso(ws), E = iso(we), T = iso(today);
const mask = s => s.replace(/\+?\d{10,}/g, '<num>').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '<email>');
const out = []; const log = l => { console.log(l); out.push(l); };
const results = [];

async function call(API, method, url, headers, body, appType = '8') {
  if (method !== 'GET' && !/perf_login$/.test(url)) throw new Error('non-GET blocked: ' + url);
  const t0 = performance.now();
  const r = await fetch(API + url, { method, headers: { 'app-type': appType, Origin: UI, 'content-type': 'application/json', 'client-time-zone': 'America/Chicago', ...headers }, body: body ? JSON.stringify(body) : undefined });
  const ms = Math.round(performance.now() - t0); const text = await r.text(); let json; try { json = JSON.parse(text); } catch { json = null; }
  return { s: r.status, ms, json, text, rid: r.headers.get('x-request-id') };
}
const count = j => { const d = j?.data; for (const c of [d, d?.data, d?.rows, d?.drivers, d?.list]) if (Array.isArray(c)) return c.length; return d && typeof d === 'object' ? 'obj:' + Object.keys(d).length : '-'; };

(async () => {
  log(`Scheduler PROD read-only regression — ${new Date().toISOString()} — week ${S}..${E}`);
  for (const [name, file, ek, pk, sk] of envs) {
    const env = readEnv(file); const API = env.API_BASE_URL; const sid = env[sk];
    if (!/production-api/.test(API)) { log(`[${name}] skipped: not prod API`); continue; }
    const lg = await call(API, 'POST', '/lmd/usrsrv/users/v1/user/perf_login', {}, { email: env[ek], password: env[pk] }, '2');
    log(`\n[${name}] station ${sid} login ${lg.s} ${lg.ms}ms role=${lg.json?.data?.role}`);
    if (lg.s !== 200) { log('  body: ' + mask(lg.text.slice(0, 300))); results.push({ env: name, ep: 'login', s: lg.s }); continue; }
    const sw = await call(API, 'GET', '/lmd/usrsrv/users/v1/switch_company/' + sid, { 'x-access-token': lg.json.data.token, 'x-access-user': lg.json.data.account_id });
    log(`  switch_company ${sid}: ${sw.s} ${sw.ms}ms`);
    results.push({ env: name, ep: 'switch_company', s: sw.s, ms: sw.ms });
    if (sw.s !== 200) { log('  body: ' + mask(sw.text.slice(0, 300))); continue; }
    const h = { 'x-access-token': sw.json.data.token, 'x-access-user': sw.json.data.account_id };
    // fetch rule ids first so rule-dependent endpoints get real ids
    const rules = await call(API, 'GET', '/lmd/schsrv/schedule_rule/v1/all/schedule_rule', h);
    const rd = rules.json?.data; const rarr = Array.isArray(rd) ? rd : Object.values(rd || {}).filter(Array.isArray).flat();
    const ids = rarr.map(r => r.id).filter(Boolean).slice(0, 5).join(',');
    const urls = [
      ['schedule_rule/all', null, rules],
      ['driver_list_scheduler', `/lmd/schsrv/scheduler_driver/v2/driver_list_scheduler?limit=50&offset=0&start_date=${S}&end_date=${E}`],
      ['get_all_schedule', `/lmd/schsrv/schedule/v1/get_all_schedule/${sid}?start_date=${S}&end_date=${E}&pg=true`],
      ['driver_wrt_dates(week)', `/lmd/schsrv/schedule/v1/driver_wrt_dates?single=false&date=${T}`],
      ['driver_wrt_dates(day)', `/lmd/schsrv/schedule/v1/driver_wrt_dates?single=true&date=${T}`],
      ['schedule_rule_rating', ids ? `/lmd/schsrv/schedule_rule/v1/schedule_rule_rating?ids=${ids}&start_date=${S}` : null],
      ['get_route_count', `/lmd/schsrv/schedule_route_count/v1/get_route_count?start_date=${S}&end_date=${E}&company_id=${sid}`],
      ['get_all_route_count', ids ? `/lmd/schsrv/schedule_route_count/v1/get_all_route_count?start_date=${S}&end_date=${E}&company_id=${sid}&schedule_rule_id=${ids}&mmd_view=false` : null],
      ['driver_weightage', `/lmd/schsrv/rating_weightage/v1/driver_weightage?name=rating`],
      ['all_availability', `/lmd/schsrv/scheduler_driver/v1/all_availability`],
      ['vehicle_type', `/lmd/schsrv/driver_van/v1/vehicle_type`],
      ['driver_time_off', `/lmd/schsrv/time_off/v1/driver_time_off`],
      ['get_permissions', `/lmd/schsrv/scheduler_user/v1/scheduler_permission/get_permissions`],
      ['all_user_permissions', `/lmd/schsrv/scheduler_user/v1/all_user_permissions`],
      ['all_role', `/lmd/schsrv/role/v1/all_role`],
      ['all_company_roles', `/lmd/schsrv/role/v1/all_company_roles`],
      ['voice_config', `/lmd/schsrv/voice_assistant/v1/voice_config`],
      ['sch_notify/receive', `/lmd/schsrv/sch_notify/v1/receive?limit=20&offset=0`],
      ['sch_comp_prefs', `/lmd/schsrv/sch_comp_pref/v1/sch_comp_prefs`],
      ['get_reminders', `/lmd/usrsrv/company_permissions/v1/get_reminders`],
      ['call_out(today)', `/lmd/prfsrv/call_out/v2/call_out?date=${T}`],
    ];
    for (const [label, u, pre] of urls) {
      if (!u && !pre) { log(`  SKIP ${label} (no schedule rule ids)`); results.push({ env: name, ep: label, s: 'skip' }); continue; }
      const r = pre || await call(API, 'GET', u, h);
      const okBody = r.json?.success !== false;
      log(`  ${r.s} ${String(r.ms).padStart(5)}ms items=${count(r.json)} ${label}${r.s >= 400 || !okBody ? '\n     body: ' + mask(r.text.slice(0, 400)) + ' rid=' + r.rid : ''}`);
      results.push({ env: name, ep: label, s: r.s, ms: r.ms, success: r.json?.success, items: count(r.json), rid: r.rid });
    }
  }
  const bad = results.filter(r => r.s !== 'skip' && (r.s >= 400 || r.success === false));
  log(`\nTOTAL ${results.length} | OK ${results.filter(r => r.s === 200 && r.success !== false).length} | FAIL ${bad.length} | SKIP ${results.filter(r => r.s === 'skip').length}`);
  fs.writeFileSync(path.join(__dirname, 'result.txt'), out.join('\n'));
  fs.writeFileSync(path.join(__dirname, 'result.json'), JSON.stringify(results, null, 2));
})();
