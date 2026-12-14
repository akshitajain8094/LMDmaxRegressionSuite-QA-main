// Temp (staging, 14 Dec, read-only): C7 follow-up – station filter inside New Broadcast / New Group, then ✕ and main filter.
const fs = require('fs'); const { test } = require('@playwright/test'); const D = process.env.FE_OUT;
const out = (k, v) => { fs.appendFileSync(D + '/c7b.txt', `${new Date().toISOString()} ${k} ${typeof v === 'string' ? v : JSON.stringify(v)}\n`); console.log(k, v); };
const pop = async (page) => (await page.locator('.MuiPopover-paper, .MuiDrawer-paper, [role="presentation"], [role="dialog"]').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300);
test.use({ storageState: D + '/state.json' }); test.setTimeout(240000);
for (const [tag, start] of [['broadcast', (p) => p.mouse.click(398, 82)], ['group', (p) => p.getByRole('button', { name: /Start New Group/ }).click()]]) test('C7b ' + tag, async ({ page }) => {
  page.setDefaultTimeout(12000); page.setDefaultNavigationTimeout(60000);
  const reqs = []; page.on('request', (r) => { if (/get_message_head|get_candidate|driver_list/.test(r.url())) reqs.push(r.url().replace(/^https:\/\/[^/]+/, '').split('?')[1]?.slice(0, 140)); });
  await page.goto('/chat', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(7000);
  await start(page); await page.waitForTimeout(5000); out(tag + ' creating: list request', reqs.slice(-1));
  await page.mouse.click(431, 166); await page.waitForTimeout(2000); const f = await pop(page); out(tag + ' creating: station filter', f); out(tag + ' creating: 545847 offered', /545847/.test(f));
  await page.screenshot({ path: `${D}/C7b-${tag}-creating-filter.png` }); await page.keyboard.press('Escape'); await page.waitForTimeout(800);
  await page.mouse.click(87, 82); await page.waitForTimeout(4000); out(tag + ' after ✕: list request', reqs.slice(-1));
  await page.locator('[data-testid="FilterAltIcon"], [data-testid="FilterListIcon"]').first().click().catch(() => page.mouse.click(366, 82)); await page.waitForTimeout(2000);
  const g = await pop(page); out(tag + ' after ✕: main filter', g); out(tag + ' after ✕: 545847 still in main filter', /545847/.test(g));
  await page.screenshot({ path: `${D}/C7b-${tag}-after-cancel.png` });
});
