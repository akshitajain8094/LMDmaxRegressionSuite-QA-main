const { test, shot } = require('./fe');
test('recon2', async ({ page }) => {
  test.setTimeout(240000); const rq = []; page.on('request', (r) => ['xhr', 'fetch'].includes(r.resourceType()) && rq.push(r.method() + ' ' + r.url().replace(/https:\/\/[^/]+/, '').slice(0, 140)));
  await page.goto('/report/custom?nav_key=1', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(9000);
  await page.getByText(/^POD Report/).first().click(); await page.waitForTimeout(1000);
  await page.getByText('Opportunities', { exact: true }).click(); await page.getByText('Success', { exact: true }).click(); await page.waitForTimeout(800);
  rq.length = 0; await page.getByRole('button', { name: 'Apply Filter' }).click(); await page.waitForTimeout(12000);
  console.log('APPLY url', page.url()); console.log('APPLY REQ\n  ' + [...new Set(rq.filter((x) => !/count|unread|notification|message_head|policy|permissions|company/.test(x)))].join('\n  '));
  console.log('custom buttons', JSON.stringify((await page.locator('main button:visible, button:visible').allInnerTexts()).map((x) => x.trim()).filter((x) => x && x.length < 30).slice(-12)));
  await shot(page, 'R0-custom-applied');
  const send = page.getByRole('button', { name: /^send$/i }).first();
  if (await send.count()) { await send.locator('xpath=following-sibling::button[1]').click().catch(() => send.click()); await page.waitForTimeout(1200); console.log('custom send menu', JSON.stringify(await page.getByRole('menuitem').allInnerTexts())); await shot(page, 'R0-custom-send-menu'); await page.keyboard.press('Escape'); }
  await page.goto('/report/weekly/negative_customer_feedback_report?nav_key=1', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(9000);
  const s2 = page.getByRole('button', { name: /^send$/i }).first();
  await s2.locator('xpath=following-sibling::button[1]').click().catch(() => {}); await page.waitForTimeout(1200);
  console.log('ncf send menu', JSON.stringify(await page.getByRole('menuitem').allInnerTexts())); await shot(page, 'R0-ncf-send-menu');
});
