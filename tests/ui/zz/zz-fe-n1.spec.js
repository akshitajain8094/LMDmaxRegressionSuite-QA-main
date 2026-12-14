const { test, shot } = require('./fe');
test('N1 sidebar', async ({ page }) => {
  test.setTimeout(150000); let t = Date.now(); const lap = (s) => { console.log(s, Date.now() - t); t = Date.now(); };
  await page.goto('/v2/dashboard/daily-highlights', { waitUntil: 'domcontentloaded' }); lap('goto');
  await page.waitForTimeout(6000); await shot(page, 'N1-a-collapsed'); lap('shot');
  await page.mouse.click(25, 40); await page.waitForTimeout(1500); await shot(page, 'N1-b-after-click'); lap('shot2');
  console.log('label', JSON.stringify(await page.getByText(/Notes.*Tasks/i).allInnerTexts()));
  await page.setViewportSize({ width: 900, height: 700 }); await page.waitForTimeout(1500); await shot(page, 'N1-c-narrow'); lap('shot3');
});
