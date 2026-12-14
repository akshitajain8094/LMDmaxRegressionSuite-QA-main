// Temp: #5 on PROD. arth adds drivers at DYY5 (2523) clashing with Tuv6 (other company) test driver kamran and owner
// kulbhushn. Never sends a Super Admin request. Any driver that gets created is deactivated at the end.
const fs = require('fs');
const { test } = require('@playwright/test');
const { loginAs } = require('../../../api/auth');
const D = process.env.FE_OUT;
const out = (k, v) => fs.appendFileSync(D + '/p5prod.txt', k + ' ' + JSON.stringify(v) + '\n');
const envOf = (f) => Object.fromEntries(fs.readFileSync(f, 'utf8').split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
test('p5 prod add driver conflicts', async ({ playwright }) => {
  test.setTimeout(240000);
  const P = envOf('.env.production'); const A = envOf('.env.production-arth');
  const api = await playwright.request.newContext({ baseURL: P.API_BASE_URL });
  const H = (u) => ({ 'x-access-token': u.token, 'x-access-user': u.account_id, 'app-type': '2', Origin: P.UI_BASE_URL });
  // read kamran's email/phone at Tuv6 (read only)
  const k = await loginAs('kulbhushn', P.LOGIN_EMAIL, P.LOGIN_PASSWORD, '722');
  const list = await (await api.get('/lmd/prfsrv/perf_driver/v3/driver_list', { headers: H(k), params: { limit: '1000', offset: '0' } })).json();
  const rows = Array.isArray(list.data) ? list.data : Object.values(list.data || {}).find(Array.isArray) || [];
  const kam = rows.find((x) => String(x.email).toLowerCase() === 'kem@yopmail.com');
  out('kamran found', { found: !!kam, hasPhone: !!(kam && kam.phone) });
  if (!kam) return;
  const u = await loginAs('arth', A.LOGIN_EMAIL, A.LOGIN_PASSWORD, '2523');
  const n = String(Date.now()).slice(-7); const today = new Date().toISOString().slice(0, 10);
  const base = (i, over) => ({ name: 'Qa Pfive' + 'abcdefg'[i] + ' Prod' + n.slice(-3), transporter_id: 'AQAP5' + n + i, email: `qa.p5.${n}.${i}@yopmail.com`, phone: '555' + n.slice(-6) + i, netradyne_id: '', address: '1 Test St, Austin, TX 73301', hire_date: today, status: 'active', date_of_birth: null, work_anniversary: today, station_code: ['2523'], ...over });
  const cases = [
    ['A new email+phone (control)', {}],
    ['B email of a driver at another company (kamran, Tuv6)', { email: kam.email }],
    ['B2 same again (repeat)', { email: kam.email }],
    ['C email of another company owner login (kulbhushn)', { email: P.LOGIN_EMAIL }],
    ['D phone only of kamran, new email', { phone: kam.phone }],
    ['E email+phone of kamran', { email: kam.email, phone: kam.phone }],
  ];
  const created = [];
  let i = 0;
  for (const [name, over] of cases) {
    const body = base(i++, over);
    const t0 = Date.now(); const r = await api.post('/lmd/usrsrv/drivers/v1/driver', { headers: H(u), data: body });
    let b = null; try { b = await r.json(); } catch {}
    const d = b && b.data; const c = (d && (d.conflicted || d.fuzzy_matches)) || [];
    const id = r.status() === 200 && d ? (d.id || d.driver_id) : undefined; if (id) created.push({ id, name: body.name });
    out(name, { s: r.status(), ms: Date.now() - t0, msg: b && b.message, resolutionTimeText: /resolution time/i.test(JSON.stringify(b || {})), createdId: id,
      conflicted: c.map((x) => ({ company_name: x.company_name, company_id: x.company_id, matched_on: x.matched_on, type: x.conflict_type, kind: x.conflict_kind, role: x.role || x.user_type, status: x.status, hasName: !!x.name, hasEmail: !!x.email })),
      dataKeys: d && typeof d === 'object' && !Array.isArray(d) ? Object.keys(d).slice(0, 12) : null });
  }
  for (const c of created) {
    const r1 = await api.post('/lmd/prfsrv/inactive_drivers/v2/save_inactive_driver', { headers: H(u), params: { driver_id: c.id }, multipart: { inactiveData: JSON.stringify({ driver_name: c.name, inactive_date: today, reason_type: 'business_decision', reasons: ['QA test driver'], note: 'QA #5 prod check, deactivated' }) } });
    const r2 = await api.patch('/lmd/usrsrv/drivers/v1/statusUpdate', { headers: H(u), data: { status: 'inactive', id: [c.id], type: 'single' } });
    out('cleanup ' + c.id, { reason: r1.status(), inactive: r2.status() });
  }
});
