// Temp, read-only: Netradyne driver report (#6) input checks. GET only.
const fs = require('fs');
const { test } = require('@playwright/test');
const { loginAs } = require('../../../api/auth');
const D = process.env.FE_OUT; const TAG = process.env.TEST_ENV || 'staging';
const out = (k, v) => fs.appendFileSync(D + '/nd.txt', `[${TAG}] ${k} ${JSON.stringify(v)}\n`);
const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const rowsOf = (b) => { const d = b && b.data; if (Array.isArray(d)) return d.length; if (d && typeof d === 'object') { const k = Object.keys(d).find((x) => Array.isArray(d[x])); return k ? k + ':' + d[k].length : Object.keys(d).slice(0, 6).join(','); } return null; };
const STATIONS = (process.env.ND_STATIONS || '').split(',').filter(Boolean);
test('netradyne driver_report inputs', async ({ playwright }) => {
  test.setTimeout(300000);
  const api = await playwright.request.newContext({ baseURL: process.env.API_BASE_URL });
  for (const st of STATIONS) {
    const u = await loginAs('LOGIN', process.env.LOGIN_EMAIL, process.env.LOGIN_PASSWORD, st);
    const h = { 'x-access-token': u.token, 'x-access-user': u.account_id, 'app-type': '2', Origin: process.env.UI_BASE_URL };
    const other = STATIONS.find((x) => x !== st);
    const cases = [
      ['valid 7d', `start=${day(8)}&end=${day(1)}`], ['valid 30d', `start=${day(31)}&end=${day(1)}`], ['valid 90d', `start=${day(91)}&end=${day(1)}`], ['valid 1y', `start=${day(366)}&end=${day(1)}`],
      ['empty dates', 'start=&end='], ['no params', ''], ['end before start', `start=${day(1)}&end=${day(30)}`], ['invalid date', 'start=2026-13-45&end=2026-02-31'], ['garbage', 'start=abc&end=xyz'], ['future', `start=${day(-10)}&end=${day(-20)}`],
      ['bad netradyne_id', `start=${day(31)}&end=${day(1)}&netradyne_id=%27%22%3C`],
    ];
    if (other) cases.push(['leak: station_id=' + other, `start=${day(31)}&end=${day(1)}&station_id=${other}&company_id=${other}`]);
    for (const path of ['driver_report', 'driver_report_mmd']) {
      for (const [k, q] of cases) {
        const t0 = Date.now(); const r = await api.get(`/lmd/prfsrv/netradyne_driver/v2/${path}?${q}`, { headers: h, timeout: 90000 }).catch((e) => ({ err: String(e).slice(0, 80) }));
        if (r.err) { out(`${st} ${path} ${k}`, r); continue; }
        let b = null; try { b = await r.json(); } catch {}
        out(`${st} ${path} ${k}`, { s: r.status(), ms: Date.now() - t0, msg: b && (b.message || b.error), rows: rowsOf(b), corr: r.headers()['x-correlation-id'] || r.headers()['x-request-id'] || null });
      }
    }
  }
});
