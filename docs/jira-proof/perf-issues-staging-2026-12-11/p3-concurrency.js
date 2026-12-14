// Light concurrency on STAGING only: largest station (588) driver lists. Levels 1,5,10,20; 3 rounds each.
const path = require('path');
process.loadEnvFile(path.join(process.argv[2], '.env.staging'));
const API = process.env.API_BASE_URL;
if (!/staging/.test(API)) throw new Error('staging only');
const H = { 'content-type': 'application/json', Origin: process.env.UI_BASE_URL };
const pct = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
(async () => {
  const lg = await (await fetch(API + '/lmd/usrsrv/users/v1/user/perf_login', { method: 'POST', headers: { ...H, 'app-type': '2' }, body: JSON.stringify({ email: process.env.REHIRE_A_EMAIL, password: process.env.REHIRE_A_PASSWORD }) })).json();
  const sw = await (await fetch(API + '/lmd/usrsrv/users/v1/switch_company/588', { headers: { ...H, 'app-type': '8', 'x-access-token': lg.data.token, 'x-access-user': lg.data.account_id } })).json();
  const auth = { 'x-access-token': sw.data.token, 'x-access-user': sw.data.account_id };
  const targets = [
    ['usrsrv drivers?limit=700', '/lmd/usrsrv/drivers/v1/drivers?limit=700', '2'],
    ['schsrv driver_list_scheduler 2500', '/lmd/schsrv/scheduler_driver/v2/driver_list_scheduler?limit=2500&offset=0&start_date=2026-12-06&end_date=2026-12-12', '8'],
    ['prfsrv perf_driver v3 1000', '/lmd/prfsrv/perf_driver/v3/driver_list?limit=1000', '2'],
  ];
  const out = [];
  for (const [name, url, at] of targets) {
    for (const n of [1, 5, 10, 20]) {
      const ms = []; const codes = {};
      for (let round = 0; round < 3; round++) {
        await Promise.all(Array.from({ length: n }, async () => {
          const t0 = performance.now();
          const r = await fetch(API + url, { headers: { ...H, 'app-type': at, ...auth } });
          await r.arrayBuffer();
          ms.push(Math.round(performance.now() - t0)); codes[r.status] = (codes[r.status] || 0) + 1;
        }));
        await new Promise(r => setTimeout(r, 500));
      }
      const l = `${name.padEnd(36)} conc=${String(n).padStart(2)} n=${ms.length} p50=${pct(ms, .5)} p95=${pct(ms, .95)} max=${Math.max(...ms)} codes=${JSON.stringify(codes)}`;
      console.log(l); out.push(l);
    }
  }
  require('fs').writeFileSync(path.join(__dirname, 'p3-concurrency.txt'), out.join('\n'));
})();
