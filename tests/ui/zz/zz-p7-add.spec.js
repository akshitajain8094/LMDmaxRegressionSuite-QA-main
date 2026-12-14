// Temp: P7 setup – arth (staging AQWA owner) adds a throwaway admin via Settings → Admins → Add Admin.
// Env: P7_NAME, P7_EMAIL (yopmail), P7_PHONE (555…), P7_PW, P7_STATIONS ("AQWA,DYY6")
const fs = require('fs');
const { test, D } = require('./fe');
const out = (k, v) => fs.appendFileSync(D + '/p7add.txt', k + ' ' + JSON.stringify(v) + '\n');
test('p7 add admin', async ({ page }) => {
  test.setTimeout(180000);
  page.on('request', (r) => { if (/users\/v2\/admin/.test(r.url())) out('REQ', { m: r.method(), body: (r.postData() || '').replace(/"password":"[^"]*"/, '"password":"***"') }); });
  page.on('response', async (r) => { if (/users\/v2\/admin/.test(r.url())) out('RES', { s: r.status(), body: (await r.text().catch(() => '')).slice(0, 400) }); });
  await page.goto('/settings', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(6000);
  await page.getByText(/^Admins/).first().click(); await page.waitForTimeout(4000);
  await page.getByRole('button', { name: /add admin/i }).first().click(); await page.waitForTimeout(2000);
  const dlg = page.locator('[role=dialog]').last();
  await dlg.getByLabel(/^Name/).fill(process.env.P7_NAME);
  await dlg.getByLabel(/^Email/).fill(process.env.P7_EMAIL);
  await dlg.getByLabel(/^Phone/).fill(process.env.P7_PHONE);
  await dlg.getByLabel(/^Password/).fill(process.env.P7_PW);
  // stations: open the Assign Station select and tick the wanted codes
  await dlg.getByText(/^Assign Station/).first().click().catch(() => {});
  await dlg.locator('[role=combobox], [aria-haspopup=listbox]').first().click().catch(() => {}); await page.waitForTimeout(1500);
  out('options', await page.locator('[role=option], [role=listbox] li, [role=menu] li').allInnerTexts());
  for (const code of process.env.P7_STATIONS.split(',')) {
    const opt = page.locator('[role=option], [role=listbox] li, [role=menu] li').filter({ hasText: new RegExp('\\b' + code + '\\b') }).first();
    const sel = await opt.getAttribute('aria-selected').catch(() => null);
    if (sel !== 'true') await opt.click().catch((e) => out('pick fail ' + code, String(e).slice(0, 80)));
    await page.waitForTimeout(500);
  }
  await page.keyboard.press('Escape'); await page.waitForTimeout(800);
  await page.screenshot({ path: D + '/p7-add-filled-' + process.env.P7_NAME + '.png' });
  await dlg.getByRole('button', { name: /^add admin$/i }).click(); await page.waitForTimeout(6000);
  out('after', (await page.locator('body').innerText()).split('\n').filter((t) => /success|exist|error|wrong|already/i.test(t)).slice(0, 5));
  await page.screenshot({ path: D + '/p7-add-done-' + process.env.P7_NAME + '.png' });
});
