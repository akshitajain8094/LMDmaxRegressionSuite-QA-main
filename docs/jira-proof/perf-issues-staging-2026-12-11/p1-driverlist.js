// P1 driver list cap probe. STAGING ONLY, read-only GETs, sequential (no load).
const path = require('path');
const root = process.argv[2];
process.loadEnvFile(path.join(root, '.env.staging'));
const API = process.env.API_BASE_URL;
if (!/staging/.test(API)) throw new Error('staging only');
const UI = process.env.UI_BASE_URL;

const accounts = [
  ['test', process.env.LOGIN_EMAIL, process.env.LOGIN_PASSWORD],
  ['arth', process.env.CHAT_OWNER_EMAIL, process.env.CHAT_OWNER_PASSWORD],
  ['brothers', process.env.REHIRE_A_EMAIL, process.env.REHIRE_A_PASSWORD],
  ['earth', process.env.REHIRE_B_EMAIL, process.env.REHIRE_B_PASSWORD],
];

async function call(method, url, headers = {}, body) {
  const t0 = performance.now();
  const r = await fetch(API + url, {
    method,
    headers: { 'app-type': '2', Origin: UI, 'content-type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const ms = Math.round(performance.now() - t0);
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch { json = null; }
  return { s: r.status, ms, json, bytes: text.length, trace: r.headers.get('x-amzn-trace-id') };
}

function rows(j) {
  const d = j?.data;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.data)) return d.data;
  if (Array.isArray(d?.rows)) return d.rows;
  if (Array.isArray(d?.drivers)) return d.drivers;
  return null;
}
function total(j) {
  const d = j?.data;
  return d?.count ?? d?.total ?? d?.total_count ?? d?.totalCount ?? j?.count ?? j?.total ?? null;
}

(async () => {
  const out = [];
  const log = (...a) => { const l = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(l); out.push(l); };
  for (const [who, email, pw] of accounts) {
    const lg = await call('POST', '/lmd/usrsrv/users/v1/user/perf_login', {}, { email, password: pw });
    if (lg.s !== 200) { log(`[${who}] login ${lg.s}`); continue; }
    const d = lg.json.data;
    const stations = d.stations || d.companies || d.station_list || d.user_companies || [];
    log(`[${who}] login ok; login keys: ${Object.keys(d).join(',')}; stations: ${JSON.stringify(stations).slice(0, 600)}`);
    const ids = new Set((Array.isArray(stations) ? stations : []).map(s => s.id || s.company_id || s.station_id).filter(Boolean));
    for (const k of ['TEST_STATION_ID', 'CHAT_STATION_ID', 'ANN_STATION_ID', 'REHIRE_A_STATION_ID', 'REHIRE_B_STATION_ID']) ids.add(Number(process.env[k]));
    for (const sid of ids) {
      const sw = await call('GET', '/lmd/usrsrv/users/v1/switch_company/' + sid, { 'x-access-token': d.token, 'x-access-user': d.account_id });
      if (sw.s !== 200) continue;
      const h = { 'x-access-token': sw.json.data.token, 'x-access-user': sw.json.data.account_id };
      log(`\n[${who}] station ${sid}`);
      const urls = [];
      for (const lim of [100, 350, 351, 700, 701, 2500, 5000]) urls.push(`/lmd/usrsrv/drivers/v1/drivers?limit=${lim}`);
      urls.push('/lmd/usrsrv/drivers/v1/drivers', '/lmd/usrsrv/drivers/v1/drivers?limit=abc', '/lmd/usrsrv/drivers/v1/drivers?limit=-1', '/lmd/usrsrv/drivers/v1/drivers?limit=0');
      for (const lim of [700, 2500]) urls.push(`/lmd/usrsrv/drivers/v1/drivers/all_stations?limit=${lim}&is_deleted=false`);
      urls.push('/lmd/usrsrv/drivers/v1/all_drivers?limit=500', '/lmd/usrsrv/drivers/v1/all_drivers?limit=2500');
      urls.push('/lmd/prfsrv/scheduler_driver/v2/driver_list_scheduler?limit=2500&offset=0');
      urls.push('/lmd/prfsrv/perf_driver/v3/driver_list?limit=1000');
      for (const u of urls) {
        const r = await call('GET', u, h);
        const rr = rows(r.json);
        log(`  ${r.s} ${String(r.ms).padStart(5)}ms ${String(r.bytes).padStart(8)}B rows=${rr ? rr.length : '-'} total=${total(r.json)} ${u}${r.s >= 400 ? ' :: ' + JSON.stringify(r.json).slice(0, 160) : ''}`);
      }
      // paging consistency with small pages
      const seen = new Map(); let dup = 0, pages = 0, t = 0;
      for (let off = 0; off < 5000; off += 50) {
        const r = await call('GET', `/lmd/usrsrv/drivers/v1/drivers?limit=50&offset=${off}`, h);
        const rr = rows(r.json) || []; pages++; t += r.ms;
        for (const x of rr) { const id = x.id || x.driver_id; if (seen.has(id)) dup++; seen.set(id, 1); }
        if (rr.length < 50) break;
      }
      log(`  paging limit=50: pages=${pages} unique=${seen.size} duplicates=${dup} totalMs=${t}`);
    }
  }
  require('fs').writeFileSync(path.join(__dirname, 'p1-driverlist.txt'), out.join('\n'));
})();
