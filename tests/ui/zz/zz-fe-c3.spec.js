// Temp (staging, 14 Dec): C3 – In-App Chat with Chad open, messages request blocked, Chad sends from the driver app
// (user sends by hand). Loaded history must stay on screen. Nothing is sent by this test.
const fs = require('fs');
const { test } = require('@playwright/test');
const D = process.env.FE_OUT; const UNTIL = Number(process.env.C3_UNTIL); // epoch ms to stop watching
const out = (k, v) => { fs.appendFileSync(D + '/c3.txt', `${new Date().toISOString()} ${k} ${typeof v === 'string' ? v : JSON.stringify(v)}\n`); console.log(k, v); };
test.use({ storageState: D + '/state.json' }); test.setTimeout(900000);
test('C3 loaded history stays after a failed refresh', async ({ page }) => {
  page.setDefaultNavigationTimeout(60000);
  const e = []; page.on('pageerror', (x) => e.push(String(x).slice(0, 140)));
  const blocked = []; const live = [];
  page.on('websocket', (ws) => { live.push('ws ' + ws.url().slice(0, 80)); ws.on('framereceived', (f) => { if (String(f.payload).length < 2000) live.push('frame ' + String(f.payload).slice(0, 120)); }); });
  await page.goto('/in-app-chat/individual/all/13848/4759', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(10000);
  const snap = async () => page.evaluate(() => { const t = document.body.innerText; return { len: t.length, hasChad: /Chad/.test(t), bubbles: (t.match(/\d{1,2}:\d{2}\s?(AM|PM)/gi) || []).length, err: (t.match(/couldn.t load messages|something went wrong|error/i) || [null])[0] }; });
  const before = await snap(); out('C3 loaded', before); await page.screenshot({ path: D + '/C3-0-loaded.png' });
  await page.route(/chathead\/v3\/get_messages|chathead\/v3\/get_message\b|chathead\/v5\/single_chat_head/, (r) => { blocked.push(new Date().toISOString().slice(11, 19) + ' ' + r.request().url().replace(/^https:\/\/[^/]+/, '').slice(0, 110)); return r.abort(); });
  fs.writeFileSync(D + '/C3-READY', new Date().toISOString());
  out('C3 READY – messages request now blocked; waiting for Chad to send', new Date(UNTIL).toISOString());
  let i = 0;
  while (Date.now() < UNTIL) { await page.waitForTimeout(15000); const s = await snap(); if (s.len !== before.len || s.err || blocked.length) out('C3 t+' + (++i * 15) + 's', { ...s, blocked: blocked.length }); }
  const after = await snap(); out('C3 end', { before, after, blockedRequests: blocked, pageErrors: e, liveEvents: live.filter((x) => !/ping|pong/i.test(x)).slice(-8) });
  await page.screenshot({ path: D + '/C3-1-after.png' });
  await page.unrouteAll({ behavior: "ignoreErrors" }); await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(8000);
  out('C3 after unblock + reload', await snap()); await page.screenshot({ path: D + '/C3-2-reloaded.png' });
});
