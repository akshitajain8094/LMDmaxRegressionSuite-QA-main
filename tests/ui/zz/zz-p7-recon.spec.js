// Temp recon (no save): Settings → admin list and Add Admin form, as arth on staging.
const fs = require('fs');
const { test, D } = require('./fe');
const out = (k, v) => fs.appendFileSync(D + '/p7r.txt', k + ' ' + JSON.stringify(v) + '\n');
test('p7 recon', async ({ page }) => {
  test.setTimeout(180000);
  page.on('request', (r) => { if (['xhr', 'fetch'].includes(r.resourceType()) && /admin|permission|user_station|station_access/i.test(r.url())) out('REQ', r.method() + ' ' + r.url().replace(/https:\/\/[^/]+/, '').slice(0, 160)); });
  await page.goto('/settings', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(8000);
  out('settings text', (await page.locator('body').innerText()).split('\n').filter(Boolean).slice(0, 60));
  await page.screenshot({ path: D + '/p7-settings.png' });
  const tab = page.getByText(/^(Admin|Admins|Users|User Management|Admin & Owner|Manage Users)/).first();
  if (await tab.count()) { await tab.click(); await page.waitForTimeout(5000); out('admin tab text', (await page.locator('body').innerText()).split('\n').filter(Boolean).slice(0, 80)); await page.screenshot({ path: D + '/p7-admins.png' }); }
  const add = page.getByRole('button', { name: /add (admin|user)/i }).first();
  if (await add.count()) { await add.click(); await page.waitForTimeout(3000); out('add form', (await page.locator('[role=dialog], form').last().innerText().catch(() => '')).split('\n').filter(Boolean)); await page.screenshot({ path: D + '/p7-add-form.png' }); }
});
