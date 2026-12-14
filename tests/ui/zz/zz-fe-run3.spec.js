// Temp (frontend checklist run 3, staging, 14 Dec): read-only. Nothing is sent, saved or created; drawers closed with Cancel.
const fs = require('fs');
const { test } = require('@playwright/test');
const SmsChatPage = require('../../../pages/SmsChatPage');
const D = process.env.FE_OUT;
const ST = D + '/state.json';
const out = (k, v) => { fs.appendFileSync(D + '/ui.txt', `${new Date().toISOString()} ${k} ${typeof v === 'string' ? v : JSON.stringify(v)}\n`); console.log(k, v); };
const shot = (page, n) => page.screenshot({ path: `${D}/${n}.png` }).catch(() => out('shot failed', n));
const ctxOf = (browser, extra = {}) => browser.newContext({ storageState: ST, baseURL: process.env.UI_BASE_URL, ...extra });
const go = (page, u, w = 7000) => page.goto(u, { waitUntil: 'domcontentloaded' }).then(() => page.waitForTimeout(w));
const watchErr = (page, tag) => { const e = []; page.on('console', (m) => m.type() === 'error' && e.push(tag() + ' :: ' + m.text().slice(0, 140))); page.on('pageerror', (x) => e.push(tag() + ' :: PAGEERROR ' + String(x).slice(0, 140))); page.on('response', (r) => { if (r.status() >= 400 && /lmdmax\.com/.test(r.url())) e.push(tag() + ' :: HTTP ' + r.status() + ' ' + r.url().replace(/https:\/\/[^/]+/, '').slice(0, 110)); }); return e; };
test.describe.configure({ mode: 'default' });
test.setTimeout(300000);

test('00 login and save state', async ({ page }) => {
  const p = new SmsChatPage(page); await p.login(); await page.waitForTimeout(3000);
  await page.context().storageState({ path: ST }); out('login', page.url());
});

test('N1 sidebar label + chevrons, 1280 and 900', async ({ browser }) => {
  const ctx = await ctxOf(browser, { viewport: { width: 1280, height: 800 } }); const page = await ctx.newPage();
  await go(page, '/v2/dashboard/daily-highlights'); await page.mouse.click(25, 40); await page.waitForTimeout(1500);
  const info = async () => page.evaluate(() => {
    const rows = [];
    for (const lbl of ['Notes, Tasks & Announcements', 'Chat', 'Other Actions']) {
      const el = [...document.querySelectorAll('span,p,div')].find((x) => x.childElementCount === 0 && x.textContent.trim() === lbl);
      if (!el) { rows.push({ lbl, found: false }); continue; }
      let row = el; for (let i = 0; i < 6 && row.parentElement; i++) { row = row.parentElement; if (row.querySelectorAll('svg').length >= 2 || /^(LI|A|BUTTON)$/.test(row.tagName)) break; }
      const b = el.getBoundingClientRect(); const rb = row.getBoundingClientRect();
      const svgs = [...row.querySelectorAll('svg')].map((s) => { const r = s.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width), vis: r.width > 0 && r.right <= rb.right + 1 }; });
      rows.push({ lbl, labelBox: { x: Math.round(b.x), w: Math.round(b.width), h: Math.round(b.height), right: Math.round(b.right) }, rowRight: Math.round(rb.right), lines: Math.round(b.height / parseFloat(getComputedStyle(el).lineHeight || 20)), svgs, overflow: el.scrollWidth > el.clientWidth });
    }
    return rows;
  });
  out('N1 1280', await info()); await shot(page, 'N1-1280');
  await page.setViewportSize({ width: 900, height: 700 }); await page.waitForTimeout(1500);
  out('N1 900', await info()); await shot(page, 'N1-900');
  await ctx.close();
});

test('S2a stored app version differs from bundle -> logged out on refresh', async ({ browser }) => {
  const ctx = await browser.newContext({ baseURL: process.env.UI_BASE_URL }); const page = await ctx.newPage();
  const p = new SmsChatPage(page); await p.login(); await go(page, '/v2/dashboard/daily-highlights', 4000);
  const before = await page.evaluate(() => { const r = JSON.parse(localStorage.getItem('persist:root')); const a = JSON.parse(r.auth); const old = a.APP_VERSION; a.APP_VERSION = 311.2026; r.auth = JSON.stringify(a); localStorage.setItem('persist:root', JSON.stringify(r)); return old; });
  out('S2a stored APP_VERSION before', before);
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(6000);
  out('S2a url after refresh', page.url().replace(/^https:\/\/[^/]+/, '')); await shot(page, 'S2a-version-change');
  await ctx.close();
});

test('S2b no accessible companies -> logged out', async ({ browser }) => {
  const ctx = await browser.newContext({ baseURL: process.env.UI_BASE_URL }); const page = await ctx.newPage();
  const p = new SmsChatPage(page); await p.login(); await go(page, '/v2/dashboard/daily-highlights', 4000);
  const before = await page.evaluate(() => { const r = JSON.parse(localStorage.getItem('persist:root')); const a = JSON.parse(r.auth); const n = (a.user?.accessible_company_ids || []).length; a.user.accessible_company_ids = []; r.auth = JSON.stringify(a); localStorage.setItem('persist:root', JSON.stringify(r)); return n; });
  out('S2b accessible companies before', before);
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(6000);
  out('S2b url after refresh', page.url().replace(/^https:\/\/[^/]+/, '')); await shot(page, 'S2b-no-companies');
  await ctx.close();
});

test('S3 Performance Chat filters hold together', async ({ browser }) => {
  const ctx = await ctxOf(browser); const page = await ctx.newPage(); const p = new SmsChatPage(page);
  const heads = []; page.on('request', (r) => { if (/messages\/v5\/get_message_head/.test(r.url())) heads.push(r.url().split('?')[1] || ''); });
  const step = async (name) => { await page.waitForTimeout(5000); const last = heads[heads.length - 1]; const body = await page.locator('body').innerText();
    out('S3 ' + name, { request: last, searchBox: await p.searchBox.inputValue().catch(() => '?'), empty: /no chats? found|no data/i.test(body), rows: (body.match(/\d{1,2}:\d{2}\s?(AM|PM)/gi) || []).length }); await shot(page, 'S3-' + name); };
  await p.open(); await step('1-open');
  await p.search('Chad'); await step('2-search');
  await p.openFilter().catch((e) => out('S3 openFilter', String(e).slice(0, 100)));
  const opts = await page.getByText(/^[A-Za-z][A-Za-z ]+ \(\d+\)$/).allInnerTexts().catch(() => []); out('S3 filter options', opts);
  const pick = opts.find((o) => /^active/i.test(o)) || opts[1];
  if (pick) { await p.chooseFilter(pick.replace(/ \(\d+\)$/, '')).catch((e) => out('S3 chooseFilter', String(e).slice(0, 100))); }
  await step('3-filter');
  const dateBtn = page.getByRole('button', { name: /roster|date/i }).first();
  out('S3 roster/date control visible', await dateBtn.isVisible().catch(() => false));
  await go(page, '/chat-v2', 4000); await go(page, '/chat', 1000); await step('4-after-switching-chats');
  await ctx.close();
});

test('G1 account screens (no reset email sent)', async ({ browser }) => {
  const ctx = await ctxOf(browser); const page = await ctx.newPage(); let cur = ''; const e = watchErr(page, () => cur);
  for (const u of ['/v2/dashboard/daily-highlights', '/profile', '/privacy-policy']) { cur = u; await go(page, u); out('G1 page ' + u, { url: page.url().replace(/^https:\/\/[^/]+/, ''), textlen: (await page.locator('body').innerText()).length }); await shot(page, 'G1-' + u.replace(/[^a-z0-9]+/gi, '_')); }
  // menu entries under the avatar
  cur = 'avatar-menu'; await go(page, '/v2/dashboard/daily-highlights', 4000);
  const links = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href')))]); out('G1 in-app links', links);
  // switch company AQWA -> DYY6 -> AQWA
  cur = 'switch'; const p = new SmsChatPage(page);
  for (const c of ['DYY6', process.env.CHAT_STATION_CODE]) { await p.selectStation(c).then(() => out('G1 switch to ' + c, 'ok')).catch((x) => out('G1 switch to ' + c, String(x).slice(0, 120))); await page.waitForTimeout(4000); }
  await shot(page, 'G1-after-switch');
  // forgot / reset password screen only opened, not submitted
  const anon = await browser.newContext({ baseURL: process.env.UI_BASE_URL }); const ap = await anon.newPage(); cur = 'signIn';
  const ae = watchErr(ap, () => cur); await go(ap, '/signIn', 4000);
  const forgot = ap.getByText(/forgot password/i).first(); out('G1 forgot link', await forgot.isVisible().catch(() => false));
  if (await forgot.isVisible().catch(() => false)) { cur = 'forgot'; await forgot.click(); await ap.waitForTimeout(3000); out('G1 forgot screen', ap.url().replace(/^https:\/\/[^/]+/, '')); await shot(ap, 'G1-forgot'); }
  cur = 'resetPassword'; await go(ap, '/resetPassword', 4000); out('G1 resetPassword', { url: ap.url().replace(/^https:\/\/[^/]+/, ''), textlen: (await ap.locator('body').innerText()).length }); await shot(ap, 'G1-reset');
  await anon.close();
  // logout in this context last (its own session)
  cur = 'logout'; await go(page, '/v2/dashboard/daily-highlights', 4000);
  out('G1 errors', [...new Set([...e, ...ae])].slice(0, 30));
  await ctx.close();
});

test('G1b logout (own session)', async ({ browser }) => {
  const ctx = await browser.newContext({ baseURL: process.env.UI_BASE_URL }); const page = await ctx.newPage();
  const p = new SmsChatPage(page); await p.login(); await go(page, '/v2/dashboard/daily-highlights', 4000);
  const btn = page.getByText(/^(log ?out|sign ?out)$/i).first();
  if (!(await btn.isVisible().catch(() => false))) { await page.locator('header .MuiAvatar-root, [data-testid="PersonIcon"], [aria-label*="account" i]').first().click().catch(() => {}); await page.waitForTimeout(1500); }
  await shot(page, 'G1b-menu');
  await btn.click({ timeout: 8000 }).then(() => page.waitForTimeout(4000)).catch((x) => out('G1b logout click', String(x).slice(0, 120)));
  out('G1b url after logout', page.url().replace(/^https:\/\/[^/]+/, '')); await shot(page, 'G1b-after-logout');
  await ctx.close();
});

test('G4 + G5 read-only sweep', async ({ browser }) => {
  const ctx = await ctxOf(browser); const page = await ctx.newPage(); let cur = ''; const e = watchErr(page, () => cur);
  const R = ['/v2/dashboard/daily-highlights', '/v2/dashboard/leaderboard', '/drivers', '/driver/weekly/33256', '/management/callouts', '/management/rescue', '/report/custom?nav_key=1', '/compare-drivers', '/settings', '/inventory', '/notes', '/tasks'];
  for (const u of R) { cur = u; await go(page, u); out('G sweep ' + u, { url: page.url().replace(/^https:\/\/[^/]+/, ''), textlen: (await page.locator('body').innerText()).length }); await shot(page, 'G-' + u.replace(/[^a-z0-9]+/gi, '_')); }
  out('G sweep errors', [...new Set(e)].slice(0, 40));
  await ctx.close();
});
