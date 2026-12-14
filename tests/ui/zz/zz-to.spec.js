// Temp, read-only: time-off records (#3). GET only - no approve/decline.
const fs = require('fs');
const { test } = require('@playwright/test');
const { loginAs } = require('../../../api/auth');
const D = process.env.FE_OUT; const TAG = process.env.TEST_ENV || 'staging';
const out = (k, v) => fs.appendFileSync(D + '/to.txt', `[${TAG}] ${k} ${JSON.stringify(v)}\n`);
const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
test('time-off records', async ({ playwright }) => {
  test.setTimeout(200000);
  const api = await playwright.request.newContext({ baseURL: process.env.API_BASE_URL });
  for (const st of (process.env.ND_STATIONS || '').split(',').filter(Boolean)) {
    const u = await loginAs('LOGIN', process.env.LOGIN_EMAIL, process.env.LOGIN_PASSWORD, st);
    const h = { 'x-access-token': u.token, 'x-access-user': u.account_id, 'app-type': '2', Origin: process.env.UI_BASE_URL };
    for (const approved of ['', 'true', 'false']) {
      const r = await api.get('/lmd/schsrv/time_off/v1/driver_time_off', { headers: h, params: { date: day(400), end_date: day(-120), ...(approved ? { approved } : {}) } });
      let b = null; try { b = await r.json(); } catch {}
      const d = b && b.data; const rows = Array.isArray(d) ? d : Object.entries(d || {}).flatMap(([g, a]) => (Array.isArray(a) ? a.map((x) => ({ ...x, _g: g })) : []));
      const ft = {}; rows.forEach((x) => { const k = 'form_time_off=' + (x.form_time_off === undefined ? 'MISSING' : x.form_time_off); ft[k] = (ft[k] || 0) + 1; });
      const stat = {}; rows.forEach((x) => { const k = x._g + ":" + String(x.status ?? x.approved ?? ""); stat[k] = (stat[k] || 0) + 1; });
      out(`${st} approved=${approved || 'any'}`, { s: r.status(), msg: b && b.message, n: rows.length, formTimeOff: ft, status: stat, keys: rows[0] ? Object.keys(rows[0]).slice(0, 25) : (d && typeof d === 'object' ? Object.keys(d).slice(0, 10) : null) });
    }
  }
});
