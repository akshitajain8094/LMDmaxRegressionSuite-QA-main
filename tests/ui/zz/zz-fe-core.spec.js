const { test, shot } = require('./fe');
const LISTS = [['perf', '/chat', /messages\/v5\/get_message_head/], ['inapp', '/in-app-chat/individual/all', /chathead\/v5\/chat_head/], ['second', '/chat-v2', /messages_secondary\/v2\/get_message_head/]];
const MSGS = [['perf', '/chat/33256/', /messages\/v4\/get_message\?/], ['inapp', '/in-app-chat/individual/all/13848/4759', /chathead\/v3\/get_messages\//], ['second', '/chat-v2/33256/driver', /messages_secondary\/v1\/get_message\?/]];
const go = (page, u) => page.goto(u, { waitUntil: 'domcontentloaded' }).then(() => page.waitForTimeout(8000));
test('N1', async ({ page }) => {
  await go(page, '/v2/dashboard/daily-highlights'); await page.mouse.click(25, 40); await page.waitForTimeout(1500); await shot(page, 'N1-b-after-click');
  const lbl = page.getByText(/Notes, Tasks & Announcements/).first(); const b = await lbl.boundingBox(); console.log('N1 wide label box', JSON.stringify(b));
  await page.setViewportSize({ width: 900, height: 700 }); await page.waitForTimeout(1500); console.log('N1 narrow label box', JSON.stringify(await lbl.boundingBox())); await shot(page, 'N1-c-narrow');
});
for (const [n, u, rx] of LISTS) test('C1 ' + n, async ({ page }) => {
  await page.route(rx, (r) => r.abort()); await go(page, u); const bar = page.getByText(/couldn.t load chats/i);
  console.log('C1', n, 'bar', await bar.count()); await shot(page, `C1-${n}-blocked`); await page.unroute(rx);
  const retry = page.getByRole('button', { name: /retry/i }); console.log('C1', n, 'retry', await retry.count()); if (await retry.count()) { await retry.first().click(); await page.waitForTimeout(6000); }
  console.log('C1', n, 'bar after retry', await bar.count()); await shot(page, `C1-${n}-after-retry`);
});
for (const [n, u, rx] of MSGS) test('C2 ' + n, async ({ page }) => {
  await page.route(rx, (r) => r.abort()); await go(page, u); const err = page.getByText(/couldn.t load messages/i);
  console.log('C2', n, 'error', await err.count()); await shot(page, `C2-${n}-blocked`); await page.unroute(rx);
  const retry = page.getByRole('button', { name: /retry/i }); if (await retry.count()) { await retry.last().click(); await page.waitForTimeout(6000); }
  console.log('C2', n, 'error after retry', await err.count()); await shot(page, `C2-${n}-after-retry`);
});
