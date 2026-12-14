// P3/D4: does a callout reach the Scheduler board live? STAGING ONLY. Adds one callout (driver 38395, 2026-12-08, AQWA 578), deletes it after.
const path = require('path'); const fs = require('fs');
const root = process.argv[2]; process.loadEnvFile(path.join(root, '.env.staging'));
const API = process.env.API_BASE_URL; if (!/staging/.test(API)) throw new Error('staging only');
const { chromium } = require(root + '/node_modules/playwright');
const DRIVER = '38395', DATE = '2026-12-08', SHIFT = '264785', SID = 578;
const H = { 'content-type': 'application/json', Origin: process.env.UI_BASE_URL };
const log = []; const T0 = Date.now(); const L = (...a) => { const l = `[${((Date.now() - T0) / 1000).toFixed(1)}s] ` + a.join(' '); console.log(l); log.push(l); };
async function api(m, u, h, b, at = '2') { const r = await fetch(API + u, { method: m, headers: { ...H, 'app-type': at, ...h }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); let j; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t }; }
(async () => {
  const lg = await api('POST', '/lmd/usrsrv/users/v1/user/perf_login', {}, { email: process.env.CHAT_OWNER_EMAIL, password: process.env.CHAT_OWNER_PASSWORD });
  const sw = (await api('GET', '/lmd/usrsrv/users/v1/switch_company/' + SID, { 'x-access-token': lg.j.data.token, 'x-access-user': lg.j.data.account_id })).j.data;
  const A = { 'x-access-token': sw.token, 'x-access-user': sw.account_id };
  const drivers = (await api('GET', '/lmd/usrsrv/drivers/v1/drivers?limit=700', A)).j.data;
  const d = (Array.isArray(drivers) ? drivers : drivers.data).find(x => String(x.id) === DRIVER);
  const NAME = d ? (d.name || `${d.first_name ?? ''} ${d.last_name ?? ''}`.trim()) : 'QA driver';
  L('driver', DRIVER, NAME);
  const shiftNow = async () => { const r = await api('GET', `/lmd/schsrv/schedule/v1/get_all_schedule/${SID}?start_date=2026-12-06&end_date=2026-12-12&pg=true`, A, null, '8'); for (const arr of Object.values(r.j.data || {})) if (Array.isArray(arr)) { const x = arr.find(s => String(s.id) === SHIFT); if (x) return x; } return null; };
  const before = await shiftNow(); fs.writeFileSync(path.join(__dirname, 'p3/shift-before.json'), JSON.stringify(before, null, 1));
  const existing = (await api('GET', `/lmd/prfsrv/call_out/v2/call_out?date=${DATE}`, A)).j?.data || [];
  L('existing callouts on', DATE, 'for driver:', existing.filter(c => String(c.driver_id) === DRIVER).length);

  // Board in browser
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1700, height: 1000 } })).newPage();
  let armed = false; const frames = [];
  p.on('websocket', ws => ws.on('framereceived', f => { if (!armed) return; const s = String(f.payload).replace(/[^\x20-\x7e]/g, '.'); frames.push(s); L('WS<', ws.url().includes('rabbitmq') ? 'mqtt' : 'socket', s.slice(0, 400)); }));
  p.on('request', r => { if (armed && /\/lmd\//.test(r.url())) L('BOARD REQ', r.method(), r.url().replace(/^https:\/\/[^/]+/, '').slice(0, 160)); });
  await p.goto('https://staging.scheduler.lmdmax.com/', { waitUntil: 'networkidle' });
  await p.locator('input[type=text], input[type=email]').first().fill(process.env.CHAT_OWNER_EMAIL);
  await p.locator('input[type=password]').first().fill(process.env.CHAT_OWNER_PASSWORD);
  await p.locator('button[type=submit], button:has-text("Sign In"), button:has-text("Login")').first().click();
  await p.waitForURL(/schedule/, { timeout: 30000 }); await p.waitForLoadState('networkidle'); await p.waitForTimeout(4000);
  const bodyText = async () => (await p.locator('body').innerText()).replace(/\s+/g, ' ');
  const tBefore = await bodyText(); await p.screenshot({ path: path.join(__dirname, 'p3/10-board-before.png'), fullPage: true });
  const cnt = t => (t.match(/call ?out/gi) || []).length;
  L('board loaded; "call out" mentions:', cnt(tBefore));

  // Add the callout
  armed = true;
  const tAdd = Date.now();
  const add = await api('POST', '/lmd/prfsrv/call_out/v2/call_out', A, { callOut: [{ name: NAME, callout_time: 'Call Out - Same Day', excused: 'No', driver_id: DRIVER, date: DATE, reason: 'QA P3/D4 staging board-latency test, will be deleted' }] });
  L('POST callout', add.s, add.t.slice(0, 300));

  let shiftChangedAt = null, domChangedAt = null, lastShift = JSON.stringify(before);
  for (let i = 0; i < 30; i++) {
    await p.waitForTimeout(2000);
    const s = await shiftNow(); const js = JSON.stringify(s);
    if (!shiftChangedAt && js !== lastShift) { shiftChangedAt = Date.now(); L('API get_all_schedule: shift changed', ((shiftChangedAt - tAdd) / 1000).toFixed(1) + 's after POST'); fs.writeFileSync(path.join(__dirname, 'p3/shift-after.json'), JSON.stringify(s, null, 1)); }
    const t = await bodyText();
    if (!domChangedAt && t !== tBefore) { domChangedAt = Date.now(); L('BOARD DOM changed (no reload)', ((domChangedAt - tAdd) / 1000).toFixed(1) + 's after POST; "call out" mentions:', cnt(t)); }
  }
  await p.screenshot({ path: path.join(__dirname, 'p3/11-board-60s-no-reload.png'), fullPage: true });
  const tNoReload = await bodyText();
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(5000);
  const tReload = await bodyText(); await p.screenshot({ path: path.join(__dirname, 'p3/12-board-after-reload.png'), fullPage: true });
  L('summary: WS frames after POST =', frames.length, '; DOM changed without reload =', !!domChangedAt, '; reload differs from no-reload view =', tReload !== tNoReload, '; "call out" before/60s/reload =', cnt(tBefore), cnt(tNoReload), cnt(tReload));
  fs.writeFileSync(path.join(__dirname, 'p3/board-text.txt'), `BEFORE\n${tBefore}\n\n60s NO RELOAD\n${tNoReload}\n\nAFTER RELOAD\n${tReload}`);
  armed = false; await b.close();

  // Cleanup: delete the callout(s) this test added
  const after = (await api('GET', `/lmd/prfsrv/call_out/v2/call_out?date=${DATE}`, A)).j?.data || [];
  for (const c of after.filter(c => String(c.driver_id) === DRIVER && /QA P3\/D4/.test(c.reason || ''))) {
    const del = await fetch(API + `/lmd/prfsrv/call_out/v2/call_out?_id=${c._id}&driver_id=${DRIVER}&date=${encodeURIComponent(c.date)}`, { method: 'DELETE', headers: { ...H, 'app-type': '2', ...A } });
    L('DELETE callout', c._id, del.status, (await del.text()).slice(0, 150));
  }
  fs.writeFileSync(path.join(__dirname, 'p3/callout-board-log.txt'), log.join('\n'));
})();
