const { test, shot } = require('./fe');
test('L1 default folder menu', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/lmd_cloud', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(8000); await shot(page, 'L1-a-cloud');
  const f = page.getByText('Auto-Shared with Drivers', { exact: false }).first(); console.log('default folder', await f.count());
  const row = f.locator('xpath=ancestor::*[.//button][1]');
  await row.locator('button').last().click().catch(async () => { await f.click({ button: 'right' }); });
  await page.waitForTimeout(1500); await shot(page, 'L1-b-default-menu');
  const items = page.getByRole('menuitem'); const n = await items.count(); const out = [];
  for (let i = 0; i < n; i++) out.push((await items.nth(i).innerText()).trim() + (await items.nth(i).getAttribute('aria-disabled') === 'true' ? ' [disabled]' : ''));
  console.log('default menu:', out.join(' | '));
});
test('S1 401 logout', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/v2/dashboard/daily-highlights', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(7000);
  const ls = await page.evaluate(() => Object.keys(localStorage)); console.log('localStorage keys', ls.join(','));
  const ck = (await page.context().cookies()).map((c) => c.name); console.log('cookies', ck.join(','));
  // force 401 on every API call (simulates an expired token) and take an action that calls the API
  await page.route(/staging-api\.fleet\.lmdmax\.com/, (r) => r.fulfill({ status: 401, contentType: 'application/json', body: '{"message":"Unauthorized"}' }));
  const t0 = Date.now(); await page.getByRole('tab', { name: 'Leaderboard' }).click();
  await page.waitForURL(/login|signin|sign-in|\/$/i, { timeout: 20000 }).catch(() => {});
  console.log('after 401 url', page.url(), 'ms', Date.now() - t0); await shot(page, 'S1-after-401');
});
