// Temp (staging, 14 Dec): read-only – driver profile tabs from Chad's Performance Chat conversation.
const fs = require('fs'); const { test } = require('@playwright/test'); const D = process.env.FE_OUT;
test.use({ storageState: D + '/state.json' }); test.setTimeout(180000);
test('G3 profile tabs', async ({ page }) => {
  page.setDefaultTimeout(15000); page.setDefaultNavigationTimeout(60000);
  const e = []; page.on('pageerror', (x) => e.push(String(x).slice(0, 120))); page.on('response', (r) => { if (r.status() >= 400 && /lmdmax\.com/.test(r.url())) e.push(r.status() + ' ' + r.url().replace(/https:\/\/[^/]+/, '').slice(0, 100)); });
  await page.goto('/chat/33256/', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(7000);
  await page.mouse.click(431, 82); await page.waitForTimeout(3000); await page.screenshot({ path: D + '/G3f-profile.png' });
  const tabs = await page.getByRole('tab').allInnerTexts(); console.log('TABS', JSON.stringify(tabs));
  for (let i = 0; i < tabs.length; i++) { await page.getByRole('tab').nth(i).click(); await page.waitForTimeout(2500); await page.screenshot({ path: `${D}/G3f-tab-${i}.png` }); }
  console.log('ERRS', JSON.stringify([...new Set(e)]));
});
