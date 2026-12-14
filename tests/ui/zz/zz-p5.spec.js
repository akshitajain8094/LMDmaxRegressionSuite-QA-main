// Temp: #5 Add Driver when the email/phone is on another account. Staging, arth on AQWA 578.
// Never sends a Super Admin request (only POST add driver).
const fs = require('fs');
const { test } = require('@playwright/test');
const { loginAs } = require('../../../api/auth');
const D = process.env.FE_OUT;
const out = (k, v) => fs.appendFileSync(D + '/p5.txt', k + ' ' + JSON.stringify(v) + '\n');
test('p5 add driver conflicts', async ({ playwright }) => {
  test.setTimeout(200000);
  const api = await playwright.request.newContext({ baseURL: process.env.API_BASE_URL });
  const u = await loginAs('CHAT_OWNER', process.env.CHAT_OWNER_EMAIL, process.env.CHAT_OWNER_PASSWORD, '578');
  const h = { 'x-access-token': u.token, 'x-access-user': u.account_id, 'app-type': '2', Origin: process.env.UI_BASE_URL };
  const n = String(Date.now()).slice(-7); const today = new Date().toISOString().slice(0, 10);
  const base = (i, over) => ({ name: 'Qa Pfive' + String.fromCharCode(97 + i) + ' Test' + n.slice(-3), transporter_id: 'AQAP5' + n + i, email: `qa.p5.${n}.${i}@yopmail.com`, phone: '555' + n.slice(-6) + i, netradyne_id: '', address: '1 Test St, Austin, TX 73301', hire_date: today, status: 'active', date_of_birth: null, work_anniversary: today, station_code: ['578'], ...over });
  const cases = [
    ['A new email+phone (control)', {}],
    ['B email of a driver at another company (Jordan, DYY1)', { email: 'jordan.whitaker.qa@yopmail.com' }],
    ['B2 same again (repeat)', { email: 'jordan.whitaker.qa@yopmail.com' }],
    ['C email of another company owner login (earth, TTT)', { email: process.env.REHIRE_B_EMAIL }],
    ['D phone only of Jordan, new email', { phone: '2025550143' }],
    ['E email+phone of Jordan', { email: 'jordan.whitaker.qa@yopmail.com', phone: '2025550143' }],
  ];
  let i = 0;
  for (const [k, over] of cases) {
    const body = base(i++, over);
    const r = await api.post('/lmd/usrsrv/drivers/v1/driver', { headers: h, data: body });
    let b = null; try { b = await r.json(); } catch {}
    const d = b && b.data; const c = (d && (d.conflicted || d.fuzzy_matches)) || [];
    out(k, { s: r.status(), msg: b && b.message, resolutionTimeText: /resolution time/i.test(JSON.stringify(b || {})), createdId: r.status() === 200 ? d && (d.id || d.driver_id) : undefined,
      conflicted: c.map((x) => ({ company_name: x.company_name, company_id: x.company_id, matched_on: x.matched_on, type: x.conflict_type, kind: x.conflict_kind, role: x.role || x.user_type, status: x.status })),
      dataKeys: d && typeof d === 'object' ? Object.keys(d).slice(0, 12) : null, trace: r.headers()['x-amzn-trace-id'] || null });
  }
});
