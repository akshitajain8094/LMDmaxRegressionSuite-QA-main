const { test, shot } = require('./fe');
test('custom apply', async ({ page }) => {
  test.setTimeout(150000);
  const rq = []; page.on('request', (r) => ['xhr', 'fetch'].includes(r.resourceType()) && rq.push(r.method() + ' ' + r.url().replace(/https:\/\/[^/]+/, '').slice(0, 200) + ' ' + (r.postData() || '').slice(0, 300)));
  await page.goto('/report/custom?nav_key=1', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(9000);
  await page.getByText(/^POD Report/).click(); await page.waitForTimeout(1500);
  { const b = await page.getByText(/^POD Report/).boundingBox(); await page.mouse.click(b.x - 18, b.y + b.height / 2); await page.waitForTimeout(1000); }
  for (const t of []) { const b = await page.getByText(t, { exact: true }).boundingBox(); await page.mouse.click(b.x - 18, b.y + b.height / 2); await page.waitForTimeout(800); }
  console.log('pod label', await page.getByText(/^POD Report/).innerText());
  rq.length = 0; await page.getByRole('button', { name: 'Apply Filter' }).click(); await page.waitForTimeout(10000);
  console.log(rq.filter((x) => !/count|unread|collect|notification/.test(x)).join('\n'));
  console.log('URL', page.url()); await shot(page, 'R-custom-applied');
});
