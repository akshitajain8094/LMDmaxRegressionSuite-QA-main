// Temp (release checklist 10 Dec, staging): UI checks. Nothing is created or saved; forms are closed with Cancel.
const fs = require('fs');
const { test } = require('@playwright/test');
const SmsChatPage = require('../../../pages/SmsChatPage');
const LoginPage = require('../../../pages/LoginPage');
const D = process.env.FE_OUT;
const out = (k, v) => { fs.appendFileSync(D + '/ui.txt', `${new Date().toISOString()} ${k} ${typeof v === 'string' ? v : JSON.stringify(v)}\n`); console.log(k, v); };
const shot = (page, n) => page.screenshot({ path: `${D}/${n}.png` });
const watch = (page) => { const calls = []; page.on('response', (r) => { const u = r.url(); if (/stations|station_list|get_message_head|driver_list|perf-user|get_candidate/i.test(u)) calls.push(`${r.status()} ${r.request().method()} ${u.replace(/^https:\/\/[^/]+/, '').slice(0, 140)}`); }); return calls; };
test.describe.configure({ mode: 'default' });
test.setTimeout(240000);

test('W1-T1 / C064 broadcast + group creation lists drivers (AQWA)', async ({ page }) => {
  const calls = watch(page); const p = new SmsChatPage(page);
  await p.login(); await p.open(); await page.context().storageState({ path: D + '/state-rel.json' }); await page.waitForTimeout(4000); await shot(page, 'W1-chat-list');
  await p.startBroadcast(); await page.waitForTimeout(6000);
  out('W1 broadcast picker count', await p.selectedCount.first().innerText().catch(() => 'no count'));
  out('W1 min members note', await p.minMembersNote.first().innerText().catch(() => '-'));
  await shot(page, 'W1-broadcast-picker');
  await page.keyboard.press('Escape'); await page.goto('/chat'); await page.waitForTimeout(3000);
  await Promise.race([p.startGroup(), page.waitForTimeout(20000).then(() => { throw new Error('startGroup did not open in 20 s'); })]).catch((e) => out('W1 group', String(e).slice(0, 150))); await page.waitForTimeout(6000);
  out('W1 group picker count', await p.selectedCount.first().innerText().catch(() => 'no count'));
  out('W1 network', calls);
  await shot(page, 'W1-group-picker').catch(() => out('W1 group screenshot', 'timed out'));
});

test('W1-T2 stations request blocked while New Broadcast is open', async ({ browser }) => {
  const ctx = await browser.newContext({ storageState: D + '/state-rel.json', baseURL: process.env.UI_BASE_URL }); const page = await ctx.newPage();
  const calls = watch(page); const blocked = [];
  await page.route(/station/i, (r) => { const u = r.request().url(); if (/\/lmd\//.test(u) && r.request().method() === 'GET' && !/switch_company/.test(u)) { blocked.push(u.replace(/^https:\/\/[^/]+/, '').slice(0, 120)); return r.abort(); } return r.continue(); });
  const p = new SmsChatPage(page);
  await page.goto('/chat'); await page.waitForTimeout(8000);
  await p.startBroadcast().catch((e) => out('W1-T2 startBroadcast', String(e).slice(0, 120)));
  await page.waitForTimeout(15000);
  out('W1-T2 blocked requests', blocked);
  const body = await page.locator('body').innerText();
  out('W1-T2 error/empty text seen', (body.match(/(no active station[^\n]*|retry[^\n]*|something went wrong[^\n]*|failed[^\n]*|error[^\n]*)/gi) || []).slice(0, 5));
  out('W1-T2 picker count', await p.selectedCount.first().innerText().catch(() => 'no count'));
  out('W1-T2 spinners visible', await page.locator('[role="progressbar"], .MuiCircularProgress-root, .MuiSkeleton-root').count());
  await shot(page, 'W1-T2-stations-blocked');
  out('W1-T2 network', calls); await ctx.close();
});

test('C107 open broadcast A then B: details show only B', async ({ browser, request }) => {
  const ctx = await browser.newContext({ storageState: D + '/state-rel.json', baseURL: process.env.UI_BASE_URL }); const page = await ctx.newPage();
  const auth = JSON.parse(JSON.parse(JSON.parse(fs.readFileSync(D + '/state-rel.json')).origins[0].localStorage.find((x) => x.name === 'persist:root').value).auth).user;
  const r = await request.get(process.env.API_BASE_URL + '/lmd/prfsrv/messages/v5/get_message_head?offset=0&limit=50&station_ids=578&filter=broadcast', { headers: { 'x-access-token': auth.token, 'x-access-user': String(auth.account_id), 'app-type': '2' } });
  const heads = ((await r.json()).data || []).filter((h) => h.broadcast_id || h.is_broadcast).slice(0, 2);
  out('C107 broadcasts', heads.map((h) => ({ id: h.broadcast_id || h._id, name: h.broadcastName || h.name })));
  if (heads.length < 2) return out('C107', 'fewer than 2 broadcasts on AQWA');
  const [A, B] = heads; const nm = (h) => h.broadcastName || h.name;
  for (const [lbl, h] of [['A', A], ['B', B]]) { await page.goto(`/chat/${h.broadcast_id || h._id}?broadcast=true`); await page.waitForTimeout(6000);
    const info = page.getByRole('button', { name: /info|details/i }).or(page.locator('[data-testid="InfoOutlinedIcon"], [data-testid="InfoIcon"]')).first();
    if (await info.isVisible().catch(() => false)) { await info.click(); await page.waitForTimeout(2500); }
    await shot(page, 'C107-broadcast-' + lbl); }
  const body = await page.locator('body').innerText();
  out('C107 after opening B: shows B name / shows A name', { B: body.includes(nm(B)), A: body.includes(nm(A)), A_name: nm(A), B_name: nm(B) });
  await ctx.close();
});

test('PB-9-T1 admin view of comments-off announcement (DYY6 ghkjm)', async ({ browser }) => {
  const ctx = await browser.newContext({ storageState: D + '/state-rel.json', baseURL: process.env.UI_BASE_URL }); const page = await ctx.newPage();
  const p = new SmsChatPage(page); await page.goto('/announcements'); await p.selectStation('DYY6'); await page.waitForTimeout(5000);
  await page.getByText('ghkjm', { exact: true }).first().click(); await page.waitForTimeout(5000);
  const body = await page.locator('body').innerText();
  out('PB-9-T1 page text has comments hiii/hiiii', { hiii: /\bhiii\b/.test(body), reply: /hiiii/.test(body), offLabel: (body.match(/comments? (are )?(turned )?off[^\n]*/i) || [null])[0] });
  out('PB-9-T1 comment/reply inputs', await page.locator('textarea, input[placeholder*="comment" i], input[placeholder*="reply" i], [contenteditable="true"]').count());
  out('PB-9-T1 reply buttons', await page.getByRole('button', { name: /^reply$/i }).count());
  await shot(page, 'PB-9-T1-comments-off');
  const tab = page.getByRole('tab', { name: /comment/i }).or(page.getByText(/^Comments?( \(\d+\))?$/)).first();
  if (await tab.isVisible().catch(() => false)) { await tab.click(); await page.waitForTimeout(3000); await shot(page, 'PB-9-T1-comments-tab');
    out('PB-9-T1 inputs on comments tab', await page.locator('textarea, input[placeholder*="comment" i], input[placeholder*="reply" i], [contenteditable="true"]').count()); }
  await ctx.close();
});

test('W7-T1 / C065 Add Driver drawer: blank hire date default (not saved)', async ({ browser }) => {
  const ctx = await browser.newContext({ storageState: D + '/state-rel.json', baseURL: process.env.UI_BASE_URL, timezoneId: 'Asia/Kolkata' }); const page = await ctx.newPage();
  await page.goto('/v2/dashboard/leaderboard'); await page.waitForTimeout(6000);
  await page.getByRole('button', { name: /add driver/i }).first().click(); await page.waitForTimeout(3000);
  const dlg = page.getByRole('dialog').filter({ hasText: 'Add Driver' });
  const fields = await dlg.locator('input').evaluateAll((els) => els.map((e) => ({ name: e.name || e.getAttribute('aria-label') || e.placeholder || e.id, value: e.value })).filter((x) => /hire|birth|anniv|date/i.test(x.name + x.value) || /\d{2}\/\d{2}\/\d{4}/.test(x.value)));
  out('W7 date fields (browser zone Asia/Kolkata)', fields);
  out('W7 drawer text near dates', ((await dlg.innerText()).match(/(Hire Date|Birth ?Date|Work Anniversary)[^\n]*\n?[^\n]*/gi) || []).slice(0, 6));
  await shot(page, 'W7-add-driver-drawer');
  // invalid birth date typed, then Save NOT pressed: only look for the inline message
  const birth = dlg.getByRole('textbox', { name: /birth/i }).first();
  if (await birth.isVisible().catch(() => false)) { await birth.click(); await birth.fill('02/30/1990'); await page.keyboard.press('Tab'); await page.waitForTimeout(1000);
    out('W7-T2 message after 02/30/1990', ((await dlg.innerText()).match(/(Pick a date[^\n]*|invalid[^\n]*|valid date[^\n]*)/gi) || ['none']).slice(0, 3)); await shot(page, 'W7-T2-invalid-birth'); }
  await page.getByRole('button', { name: 'Cancel', exact: true }).first().click().catch(() => page.keyboard.press('Escape'));
  await ctx.close();
});

test('C108 OTP sign-in with an unregistered email', async ({ browser }) => {
  const ctx = await browser.newContext({ baseURL: process.env.UI_BASE_URL }); const page = await ctx.newPage();
  const otp = []; page.on('response', (r) => { if (/otp/i.test(r.url())) otp.push(`${r.status()} ${r.url().replace(/^https:\/\/[^/]+/, '')}`); });
  const lp = new LoginPage(page); await lp.open(); await lp.requestOtp('qa-unregistered-1210@yopmail.com'); await page.waitForTimeout(4000);
  const body = await page.locator('body').innerText();
  out('C108 unregistered: messages', (body.match(/(invalid[^\n]*|not (found|registered)[^\n]*|otp[^\n]*sent[^\n]*|no account[^\n]*|does not exist[^\n]*)/gi) || []).slice(0, 4));
  out('C108 OTP calls', otp); await shot(page, 'C108-unregistered');
  await ctx.close();
});
