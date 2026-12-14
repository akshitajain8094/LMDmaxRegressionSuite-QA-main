// Temp (frontend checklist run 3b, staging, 14 Dec): read-only follow-ups – S3 filter, G1 logout, G4/G5 via the sidebar,
// Settings sub-pages opened (nothing saved).
const fs = require('fs');
const { test } = require('@playwright/test');
const SmsChatPage = require('../../../pages/SmsChatPage');
const D = process.env.FE_OUT;
const out = (k, v) => { fs.appendFileSync(D + '/ui-b.txt', `${new Date().toISOString()} ${k} ${typeof v === 'string' ? v : JSON.stringify(v)}\n`); console.log(k, v); };
const shot = (page, n) => page.screenshot({ path: `${D}/${n}.png` }).catch(() => out('shot failed', n));
const go = (page, u, w = 7000) => page.goto(u, { waitUntil: 'domcontentloaded' }).then(() => page.waitForTimeout(w));
const path = (page) => page.url().replace(/^https:\/\/[^/]+/, '');
test.describe.configure({ mode: 'default' });
test.setTimeout(300000);

test.describe('with saved session', () => {
  test.use({ storageState: D + '/state.json' });

  test('S3 filter + search + switching chats', async ({ page }) => {
    const heads = []; page.on('request', (r) => { if (/messages\/v5\/get_message_head/.test(r.url())) heads.push(decodeURIComponent(r.url().split('?')[1] || '')); });
    const step = async (n) => { await page.waitForTimeout(5000); out('S3 ' + n, { lastRequest: heads[heads.length - 1], search: await page.getByPlaceholder('Search Driver').last().inputValue().catch(() => '?'), body: (await page.locator('body').innerText()).match(/No (chats?|data|results?)[^\n]*/i)?.[0] ?? '' }); await shot(page, 'S3b-' + n); };
    await go(page, '/chat'); await step('1-open');
    const funnel = page.locator('[data-testid="FilterAltIcon"], [data-testid="FilterListIcon"], [data-testid="FilterAltOutlinedIcon"]').first();
    out('S3 funnel found', await funnel.count());
    await funnel.click({ timeout: 10000 }).catch(() => page.mouse.click(366, 82)); await page.waitForTimeout(2500);
    const panel = (await page.locator('.MuiPopover-paper, .MuiDrawer-paper, [role="dialog"], [role="presentation"]').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    out('S3 filter panel', panel.slice(0, 600)); await shot(page, 'S3b-2-filter-panel');
    const opt = page.getByText(/^Active \(\d+\)$/).first();
    if (await opt.isVisible().catch(() => false)) { await opt.click(); await page.getByRole('button', { name: /apply/i }).first().click().catch(() => {}); }
    else await page.keyboard.press('Escape');
    await step('3-filter-active');
    await page.getByPlaceholder('Search Driver').last().fill('Chad'); await step('4-search-after-filter');
    await page.locator('[data-testid="SensorsIcon"], [data-testid="PodcastsIcon"]').first().click().catch(() => {}); await step('5-broadcast-icon');
    await go(page, '/chat-v2', 4000); await go(page, '/chat', 1000); await step('6-after-switching-chats');
  });

  test('G4/G5/G6 pages via the sidebar + Settings sub-pages (no save)', async ({ page }) => {
    const e = []; let cur = ''; page.on('pageerror', (x) => e.push(cur + ' :: ' + String(x).slice(0, 140))); page.on('console', (m) => m.type() === 'error' && e.push(cur + ' :: ' + m.text().slice(0, 140)));
    page.on('response', (r) => { if (r.status() >= 400 && /lmdmax\.com/.test(r.url())) e.push(cur + ' :: HTTP ' + r.status() + ' ' + r.url().replace(/https:\/\/[^/]+/, '').slice(0, 100)); });
    await go(page, '/v2/dashboard/daily-highlights'); await page.mouse.click(25, 40); await page.waitForTimeout(1500);
    for (const grp of ['Notes, Tasks & Announcements', 'Data Management', 'Other Actions', 'Report']) {
      await page.getByText(grp, { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(1500);
    }
    const links = await page.evaluate(() => [...document.querySelectorAll('a[href^="/"], [role="button"], li')].map((a) => ({ t: a.innerText?.trim().split('\n')[0], h: a.getAttribute('href') })).filter((x) => x.t && x.t.length < 40));
    out('sidebar entries', [...new Map(links.map((l) => [l.t + '|' + l.h, l])).values()].slice(0, 60));
    await shot(page, 'G-sidebar-open');
    const hrefs = [...new Set(links.map((l) => l.h).filter(Boolean))];
    for (const h of hrefs) { cur = h; await go(page, h, 6000); out('G page ' + h, { url: path(page), textlen: (await page.locator('body').innerText()).length }); await shot(page, 'G-b-' + h.replace(/[^a-z0-9]+/gi, '_')); }
    // Settings sub-pages: open each, screenshot, no save
    cur = '/settings'; await go(page, '/settings', 4000);
    for (const s of ['Admins', 'Set threshold', 'Email reporting', 'E-signature', 'Rate your drivers', 'In-app communication', 'Message channel configuration', 'Sms push notifications', 'Reminders']) {
      cur = 'settings:' + s; await page.getByText(s, { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(3000);
      const main = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
      out('settings ' + s, { url: path(page), switches: await page.locator('input[type="checkbox"]').count(), text: main.slice(main.indexOf(s), main.indexOf(s) + 300) });
      await shot(page, 'G6-' + s.replace(/[^a-z0-9]+/gi, '_'));
    }
    out('G errors', [...new Set(e)].slice(0, 40));
  });
});

test('G1b logout via the avatar menu (own session)', async ({ page }) => {
  const p = new SmsChatPage(page); await p.login(); await go(page, '/v2/dashboard/daily-highlights', 4000);
  await page.mouse.click(1253, 27); await page.waitForTimeout(2000);
  const menu = (await page.locator('.MuiPopover-paper, .MuiMenu-paper, [role="menu"]').last().innerText().catch(() => 'no menu')).replace(/\s+/g, ' ');
  out('G1b avatar menu', menu); await shot(page, 'G1b-avatar-menu');
  const lo = page.getByText(/^(log ?out|sign ?out)$/i).first();
  await lo.click({ timeout: 8000 }).catch((x) => out('G1b logout', String(x).slice(0, 100))); await page.waitForTimeout(3000);
  const confirm = page.getByRole('dialog').getByRole('button', { name: /log ?out|yes|confirm/i }).first();
  if (await confirm.isVisible().catch(() => false)) { await confirm.click(); await page.waitForTimeout(4000); }
  out('G1b url after logout', path(page)); await shot(page, 'G1b-after-logout');
  await page.goBack().catch(() => {}); await page.waitForTimeout(3000); out('G1b back button after logout', path(page));
});
