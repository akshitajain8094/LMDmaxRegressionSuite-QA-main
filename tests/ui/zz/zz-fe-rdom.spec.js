// Temp recon: DOM around custom-report checkbox rows and the NCF Send control. Read-only.
const fs = require('fs');
const { test, D } = require('./fe');
test('dom', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/report/custom?nav_key=1', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(9000);
  await page.getByText(/^POD Report/).first().click(); await page.waitForTimeout(1000);
  const h = await page.evaluate(() => { const el = [...document.querySelectorAll('body *')].find((e) => e.children.length === 0 && e.textContent.trim() === 'Opportunities'); let p = el; for (let i = 0; i < 4 && p.parentElement; i++) p = p.parentElement; return p.outerHTML.slice(0, 3000); });
  await page.goto('/report/weekly/negative_customer_feedback_report?nav_key=1', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(9000);
  const s = await page.evaluate(() => { const el = [...document.querySelectorAll('button')].find((e) => /download/i.test(e.innerText)); return el ? el.parentElement.parentElement.outerHTML.slice(0, 4000) : 'none'; });
  fs.writeFileSync(D + '/rdom.txt', h + '\n\n=====\n\n' + s);
});
