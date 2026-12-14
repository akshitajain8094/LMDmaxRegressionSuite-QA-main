// Platform / admin / call-out / week checks on staging. Read-only except C2 call-outs for Chad (deleted at end). No messages sent.
const fs = require('fs'); const OUT = process.argv[2]; const L = require('./lib')(OUT); const { log, call, sh, sleep, U, P } = L;
const ENV = Object.fromEntries(fs.readFileSync('C:/Users/Softsensor/Downloads/LMDmaxRegressionSuite-QA-main/.env.staging', 'utf8').split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const B = process.env.API_BASE_URL, H0 = { 'app-type': '2', Origin: process.env.UI_BASE_URL };
const R = {}; const rec = (k, v) => { R[k] = v; log(`  ${k}: ${sh(JSON.stringify(v)).slice(0, 420)}`); };
const as = async (email, pw, st) => { const lg = await (await fetch(U + '/users/v1/user/perf_login', { method: 'POST', headers: { ...H0, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw }) })).json(); if (!lg.data) return { err: lg.message };
  let d = lg.data; if (st) { const s = await (await fetch(U + '/users/v1/switch_company/' + st, { headers: { ...H0, 'x-access-token': d.token, 'x-access-user': d.account_id } })).json(); d = s.data || d; } return { h: { ...H0, 'x-access-token': d.token, 'x-access-user': d.account_id }, role: d.role ?? d.user_role ?? d.type }; };
const get = async (h, url) => { const r = await fetch(url.startsWith('http') ? url : P + url, { headers: h }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t }; };
const pk = (r) => ({ s: r.s, msg: r.j.message ?? sh(r.t).slice(0, 80), d: sh(JSON.stringify(r.j.data ?? null)).slice(0, 220) });
(async () => {
  log(`\n=== papi ${new Date().toISOString()}`);
  const arth = await L.login('477'); const AH = L.S.h;
  // U1 paged users
  for (const u of ['/users/v4/users?limit=3', '/users/v4/users?limit=3&cursor=']) rec('U1 arth ' + u, pk(await get(AH, U + u)));
  const kb = await as(ENV.PROMOTED_ADMIN_EMAIL, ENV.PROMOTED_ADMIN_PASSWORD); rec('U1 koala11 login', { ok: !!kb.h, role: kb.role, err: kb.err });
  if (kb.h) rec('U1 koala11 v4/users', pk(await get(kb.h, U + '/users/v4/users?limit=3')));
  // U2 super admin (read only)
  const sa = await (await fetch(U + '/users/v1/super_admin/login', { method: 'POST', headers: { ...H0, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: ENV.SUPER_ADMIN_EMAIL, password: ENV.SUPER_ADMIN_PASSWORD }) })).json();
  const SH = sa.data ? { ...H0, 'x-access-token': sa.data.token, 'x-access-user': sa.data.account_id } : null; rec('U2 super admin login', { ok: !!SH });
  if (SH) {
    for (const u of ['/users/v4/admin/448?limit=3', '/users/v3/admin/448?limit=3', '/users/v4/users?limit=3']) rec('U2 SA ' + u, pk(await get(SH, U + u)));
    const p1 = await get(SH, U + '/users/v4/admin/448?limit=2'); const cur = p1.j.data?.next_cursor ?? p1.j.next_cursor ?? p1.j.metadata?.next_cursor ?? p1.j.data?.cursor;
    if (cur) rec('U2 SA v4 page 2', pk(await get(SH, U + '/users/v4/admin/448?limit=2&cursor=' + encodeURIComponent(cur))));
  }
  for (const u of ['/users/v4/admin/448?limit=3', '/users/v3/admin/448?limit=3']) rec('U2 arth (not SA) ' + u, pk(await get(AH, U + u)));
  // Q3 cross company: allchat575 (station 541) reads arth/477 data
  const other = await as(ENV.LOGIN_EMAIL, ENV.LOGIN_PASSWORD, ENV.TEST_STATION_ID); rec('Q3 other login', { ok: !!other.h, err: other.err });
  if (other.h) {
    rec('Q3 driver 33256 profile', pk(await get(other.h, '/perf_driver/v3/drivers/33256')));
    rec('Q3 Chad messages', pk(await get(other.h, '/messages/v3/get_message?driver_id=33256&offset=0&limit=1')));
    rec('Q3 Chad e-sign list', pk(await get(other.h, '/e-signature/v1/get_report?offset=0&limit=1&driver_id=33256')));
  }
  // C2 call-out statuses
  const types = await get(AH, '/management_types/v1/get_management_types?type=callout'); const opts = (types.j.data || []).flatMap((x) => x.options || []); rec('C2 call-out types', opts);
  const date = '2026-11-12'; const att = async () => { const r = await get(AH, `/graph/v2/attendance_dashboard?start=${date}&end=${date}`); return sh(JSON.stringify(r.j.data)).slice(0, 300); };
  const dd = async () => { const r = await get(AH, `/dashboard/v1/dashboard_data?date=${date}`); const s = JSON.stringify(r.j.data || {}); const m = s.match(/"call_?outs?[^"]*":[^,}]*/gi) || []; return m.slice(0, 6); };
  const before = { att: await att(), dash: await dd() }; rec('C2 before', before);
  const pick = (re) => opts.find((o) => re.test(o)); const made = [];
  for (const t of [pick(/sent\s*home/i), pick(/assign.*other|other.*job/i), pick(/sick/i) || opts[0]].filter(Boolean)) {
    const r = await call('POST', '/call_out/v2/call_out', { callOut: [{ name: 'Chad Elnahal', callout_time: t, excused: 'No', driver_id: '33256', date, reason: 'QA check C2 ' + t }] }); rec('C2 add ' + t, { s: r.s, msg: r.j.message }); made.push(t); await sleep(500);
  }
  await sleep(2000); rec('C2 after', { att: await att(), dash: await dd() });
  const list = await get(AH, `/call_out/v2/call_out?date=${date}`); const mine = (list.j.data?.callOuts || list.j.data || []).filter?.((x) => String(x.reason || '').startsWith('QA check C2')) || [];
  for (const x of mine) { const r = await call('DELETE', `/call_out/v2/call_out?_id=${x._id}&driver_id=${x.driver_id}&date=${x.date ?? date}`); log(`  C2 delete ${x.callout_time}: ${r.s}`); }
  rec('C2 cleaned', mine.length);
  // C3 POD 3 weeks
  for (const q of ['?start_week=202644&end_week=202646', '?week_number=202644&end_week_number=202646', '?start=202644&end=202646']) rec('C3 pod ' + q, pk(await get(AH, '/pod/v2/pod_report' + q)));
  // C5 week numbers around Jan 2027
  for (const d of ['2026-12-31', '2027-01-01', '2027-01-03', '2027-01-04', '2027-01-10']) {
    const a = await get(AH, `/dashboard/v1/dashboard_data?date=${d}`); const c = await get(AH, `/call_out/v2/call_out?date=${d}`);
    rec('C5 ' + d, { dash: a.s, dashWeek: JSON.stringify(a.j.data ?? {}).match(/"week[a-z_]*":"?[0-9-]+/gi)?.slice(0, 3), callout: c.s, coWeek: JSON.stringify(c.j.data ?? c.j.metadata ?? {}).match(/"week[a-z_]*":"?[0-9-]+/gi)?.slice(0, 3) });
  }
  for (const w of [202653, 202701, 202702]) rec('C5 rating week ' + w, pk(await get(AH, `/driver_rating/v2/get_driver_rating?driver_id=33256&week_number=${w}`)));
  rec('C5 latest week', pk(await get(AH, '/scorecard/v2/get_latest_week')));
  // X3 link with no current week
  rec('X3 link no week', pk(await get({ 'app-type': '2' }, '/scorecard/v1/get-link-data/477/A3D7TKWA5X4ZCT/202648')));
  fs.writeFileSync(OUT + '/papi.json', JSON.stringify(R, null, 1));
})().catch((e) => log('CRASH ' + e.stack));
