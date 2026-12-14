const { test, shot } = require('./fe');
const R = ['/v2/dashboard/daily-highlights', '/v2/dashboard/leaderboard', '/templates', '/management/callouts', '/management/rescue', '/inventory', '/lmd_cloud', '/workflow', '/announcements', '/chat', '/chat-v2', '/in-app-chat/individual/all', '/in-app-chat/company/all', '/driver/weekly/33256', '/report/custom?nav_key=1'];
test('sweep', async ({ page }) => {
  test.setTimeout(400000);
  const e = []; let cur = ''; page.on('console', (m) => m.type() === 'error' && e.push(cur + ' :: ' + m.text().slice(0, 140))); page.on('pageerror', (x) => e.push(cur + ' :: PAGEERROR ' + String(x).slice(0, 140)));
  const bad = []; page.on('response', (r) => { if (r.status() >= 400 && /lmdmax\.com/.test(r.url())) bad.push(cur + ' :: ' + r.status() + ' ' + r.url().replace(/https:\/\/[^/]+/, '').slice(0, 110)); });
  for (const u of R) { cur = u; await page.goto(u, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(7000);
    const len = (await page.locator('body').innerText()).length; console.log('PAGE', u, '->', page.url().replace(/https:\/\/[^/]+/, ''), 'textlen', len);
    await shot(page, 'G-' + u.replace(/[^a-z0-9]+/gi, '_')); }
  console.log('ERRORS', e.length); [...new Set(e)].slice(0, 25).forEach((x) => console.log(' E', x));
  console.log('HTTP>=400', bad.length); [...new Set(bad)].slice(0, 25).forEach((x) => console.log(' H', x));
});
