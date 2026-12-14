// Temp: read-only recon of the custom report page and the Negative Feedback report (R1-R4 #1281 #1285 #1307)
const { test, shot } = require('./fe');
const look = async (page, tag) => {
  const rq = []; page.on('request', (r) => ['xhr', 'fetch'].includes(r.resourceType()) && rq.push(r.method() + ' ' + r.url().replace(/https:\/\/[^/]+/, '').slice(0, 160)));
  return () => { console.log(tag, 'REQ\n  ' + [...new Set(rq.filter((x) => !/count|unread|notification|get_message_head|collect|socket/.test(x)))].join('\n  ')); };
};
test('recon custom', async ({ page }) => {
  test.setTimeout(180000);
  const dump = await look(page, 'custom');
  await page.goto('/report/custom?nav_key=1', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(10000);
  dump(); await shot(page, 'R0-custom');
  console.log('custom buttons', JSON.stringify((await page.locator('button:visible').allInnerTexts()).map((x) => x.trim()).filter(Boolean)));
  console.log('custom tabs', JSON.stringify(await page.getByRole('tab').allInnerTexts()));
  console.log('custom url', page.url());
});
test('recon negative feedback', async ({ page }) => {
  test.setTimeout(180000);
  await page.goto('/v2/dashboard/daily-highlights', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(6000);
  const links = await page.locator('a[href*="report"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
  console.log('report links', JSON.stringify(links));
});
