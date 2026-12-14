// Temp (staging, 14 Dec, read-only): C7 inactive station while creating a broadcast/group; R3 custom report Send Message
// selection on DYY6. Nothing is sent or created: pickers are opened and closed.
const fs = require('fs');
const { test } = require('@playwright/test');
const SmsChatPage = require('../../../pages/SmsChatPage');
const D = process.env.FE_OUT;
const out = (k, v) => { fs.appendFileSync(D + '/ui-4.txt', `${new Date().toISOString()} ${k} ${typeof v === 'string' ? v : JSON.stringify(v)}\n`); console.log(k, v); };
const shot = (page, n) => page.screenshot({ path: `${D}/${n}.png`, timeout: 15000 }).catch(() => out('shot failed', n));
const go = (page, u, w = 7000) => page.goto(u, { waitUntil: 'domcontentloaded' }).then(() => page.waitForTimeout(w));
const body = async (page) => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
test.describe.configure({ mode: 'default' }); test.setTimeout(240000);
test.use({ storageState: D + '/state.json' });
test.beforeEach(({ page }) => { page.setDefaultTimeout(15000); page.setDefaultNavigationTimeout(60000); });

for (const [tag, url] of [['perf', '/chat'], ['second', '/chat-v2']]) test(`C7 ${tag}: inactive station in filter, then create broadcast`, async ({ page }) => {
  const reqs = []; page.on('request', (r) => { if (/station|driver_list|get_candidate|candidates/i.test(r.url()) && r.method() === 'GET') reqs.push(r.url().replace(/^https:\/\/[^/]+/, '').slice(0, 160)); });
  await go(page, url);
  await page.locator('[data-testid="FilterAltIcon"], [data-testid="FilterListIcon"]').first().click().catch(() => page.mouse.click(tag === 'perf' ? 366 : 315, 82));
  await page.waitForTimeout(2000);
  const inact = page.getByText(/545847 \(Inactive\)/).first(); out(`C7 ${tag} inactive station in filter`, await inact.isVisible().catch(() => false));
  await inact.click().catch(() => {}); await page.waitForTimeout(500); await shot(page, `C7-${tag}-1-filter`);
  await page.getByRole('button', { name: 'Apply Filter' }).click().catch(() => {}); await page.waitForTimeout(4000);
  out(`C7 ${tag} list request after filter`, reqs.slice(-2));
  reqs.length = 0;
  await page.locator('[data-testid="SensorsIcon"], [data-testid="PodcastsIcon"]').first().click().catch(() => page.getByRole('button', { name: /Broadcast/ }).first().click().catch(() => {}));
  await page.waitForTimeout(6000); await shot(page, `C7-${tag}-2-new-broadcast`);
  const st = page.getByText(/Select Station|All Stations|Stations?$/).first(); await st.click().catch(() => {}); await page.waitForTimeout(2000); await shot(page, `C7-${tag}-3-station-picker`);
  const b = await body(page);
  out(`C7 ${tag} creating: 545847 offered`, /545847/.test(b)); out(`C7 ${tag} creating: requests`, reqs.slice(0, 6));
  out(`C7 ${tag} creating: picker text`, (b.match(/(Select Station|All Stations)[^]{0,200}/) || [''])[0]);
  await page.keyboard.press('Escape'); await page.getByRole('button', { name: /cancel|close/i }).first().click().catch(() => {}); await page.locator('[data-testid="CloseIcon"]').first().click().catch(() => {});
  await page.waitForTimeout(2000);
  await page.locator('[data-testid="FilterAltIcon"], [data-testid="FilterListIcon"]').first().click().catch(() => page.mouse.click(tag === 'perf' ? 366 : 315, 82)); await page.waitForTimeout(2000);
  out(`C7 ${tag} after cancel: filter panel`, (await page.locator('.MuiPopover-paper, .MuiDrawer-paper, [role="presentation"]').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300));
  await shot(page, `C7-${tag}-4-filter-after-cancel`);
});

test('R3 custom report Send Message selection (DYY6 and AQWA, no send)', async ({ page }) => {
  const p = new SmsChatPage(page);
  for (const st of ['DYY6', 'AQWA']) {
    await go(page, '/v2/dashboard/daily-highlights', 4000); await p.selectStation(st).catch((x) => out('R3 station ' + st, String(x).slice(0, 80)));
    await go(page, '/report/custom?nav_key=1', 9000);
    await page.getByText(/^POD Report/).first().click().catch(() => {}); await page.waitForTimeout(800);
    for (const t of ['Opportunities', 'Success']) await page.getByText(t, { exact: true }).first().click().catch(() => {});
    await page.getByRole('button', { name: 'Apply Filter' }).click().catch(() => {}); await page.waitForTimeout(12000);
    const rows = await page.locator('tbody tr').count(); out('R3 ' + st + ' rows', rows); await shot(page, 'R3-' + st + '-table');
    const sm = page.getByRole('button', { name: /Send Message/i }).first();
    out('R3 ' + st + ' Send Message enabled', await sm.isEnabled().catch(() => 'not found'));
    if (rows > 0 && await sm.isEnabled().catch(() => false)) {
      await sm.click(); await page.waitForTimeout(3000); await shot(page, 'R3-' + st + '-1-picker');
      const cnt = async () => ((await body(page)).match(/\d+ Drivers? (of \d+ )?Selected|Selected[^.]{0,30}\d+/i) || ['?'])[0];
      out('R3 count at open', await cnt());
      const boxes = page.locator('[role="dialog"] input[type="checkbox"], .MuiDrawer-paper input[type="checkbox"]');
      const n = await boxes.count(); for (let i = 0; i < Math.min(3, n); i++) await boxes.nth(i).click().catch(() => {});
      await page.waitForTimeout(800); out('R3 count after picking 3', await cnt()); await shot(page, 'R3-' + st + '-2-picked');
      await page.getByText('Remove All', { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(800); out('R3 count after Remove All', await cnt());
      for (let i = 0; i < Math.min(2, n); i++) await boxes.nth(i).click().catch(() => {});
      await page.locator('[data-testid="CloseIcon"]').last().click().catch(() => page.keyboard.press('Escape')); await page.waitForTimeout(1500);
      await sm.click(); await page.waitForTimeout(2500); out('R3 count after close + reopen', await cnt()); await shot(page, 'R3-' + st + '-3-reopen');
      await page.locator('[data-testid="CloseIcon"]').last().click().catch(() => page.keyboard.press('Escape'));
      out('R3 page errors', 'see screenshots'); break;
    }
  }
});
