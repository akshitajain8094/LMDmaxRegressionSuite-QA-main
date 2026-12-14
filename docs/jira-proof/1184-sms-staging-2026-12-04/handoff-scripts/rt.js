// Platform / admin / call-out / week checks on staging. Read-only except C2 call-outs for Chad (deleted at end). No messages sent.
const fs = require('fs'); const OUT = process.argv[2]; const L = require('./lib')(OUT); const { log, call, sh, sleep, U, P } = L;
const ENV = Object.fromEntries(fs.readFileSync('C:/Users/Softsensor/Downloads/LMDmaxRegressionSuite-QA-main/.env.staging', 'utf8').split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const B = process.env.API_BASE_URL, H0 = { 'app-type': '2', Origin: process.env.UI_BASE_URL };
const R = {}; const rec = (k, v) => { R[k] = v; log(`  ${k}: ${sh(JSON.stringify(v)).slice(0, 420)}`); };
const as = async (email, pw, st) => { const lg = await (await fetch(U + '/users/v1/user/perf_login', { method: 'POST', headers: { ...H0, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw }) })).json(); if (!lg.data) return { err: lg.message };
  let d = lg.data; if (st) { const s = await (await fetch(U + '/users/v1/switch_company/' + st, { headers: { ...H0, 'x-access-token': d.token, 'x-access-user': d.account_id } })).json(); d = s.data || d; } return { h: { ...H0, 'x-access-token': d.token, 'x-access-user': d.account_id }, role: d.role ?? d.user_role ?? d.type }; };
const get = async (h, url) => { const r = await fetch(url.startsWith('http') ? url : P + url, { headers: h }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t }; };
const pk = (r) => ({ s: r.s, msg: r.j.message ?? sh(r.t).slice(0, 80), d: sh(JSON.stringify(r.j.data ?? null)).slice(0, 220) });
const post = async (h, p, body) => { const r = await fetch(P + p, { method: 'POST', headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t }; };
(async () => {
  log(`\n=== retest ${new Date().toISOString()}`);
  await L.login('477'); const AH = L.S.h;
  if (true) { /* */ } else {
  // X3: key from Chad's own thread on 477
  const th = await get(AH, '/messages/v3/get_message?driver_id=33256&offset=0&limit=200'); const m = th.t.match(/scorecard-link\/477\/A3D7TKWA5X4ZCT\/202647\/([A-Za-z0-9_-]+)/);
  rec('X3 key found', !!m);
  if (m) { for (const tid of ['A3D7TKWA5X4ZCT', 'x', 'NOSUCHDRIVER', 'A36HI1M57TVKN0']) { const r = await get(AH, `/scorecard/v1/get-link-data/477/${tid}/202647/${m[1]}`); rec('X3 ' + tid, { s: r.s, msg: r.j.message, drv: r.j.data?.driver_name, tid: r.j.data?.transporter_id }); } }
  const own = await get(AH, '/scorecard/v1/get-link-data/477/A3D7TKWA5X4ZCT/202647'); rec('X3 owner 477 Chad', { s: own.s, msg: own.j.message, drv: own.j.data?.driver_name });
  }
  // Q1 (also M10/M11 empty-input parts): nothing is sent with empty input
  rec('Q1 custom_report {}', pk(await post(AH, '/custom_report/v2/bulk_message', {})));
  rec('Q1 eoc []', pk(await post(AH, '/messages/v2/eoc/bulk_message', { eocList: [] })));
  rec('Q1 group {}', pk(await post(AH, '/group/v1/message', {})));
  // M2: force in_app to 41556 (not on allowlist, no app) – no real text can go out
  const f = new FormData(); f.append('to', '41556'); f.append('attachment', new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')], { type: 'image/png' }), 'qa.png'); f.append('dynamic_routing', 'true'); f.append('force_routing', 'in_app');
  const m2 = await fetch(P + '/messages/v1/send-report-image', { method: 'POST', headers: AH, body: f }); rec('M2 force in_app 41556', { s: m2.status, t: sh(await m2.text()).slice(0, 200) });
  // Q3: other company reads Chad's thread
  const other = await as(ENV.LOGIN_EMAIL, ENV.LOGIN_PASSWORD, ENV.TEST_STATION_ID);
  rec('Q3 other company get_message 33256', pk(await get(other.h, '/messages/v3/get_message?driver_id=33256&offset=0&limit=2')));
  fs.writeFileSync(OUT + '/retest.json', JSON.stringify(R, null, 1));
})().catch((e) => log('CRASH ' + e.stack));
