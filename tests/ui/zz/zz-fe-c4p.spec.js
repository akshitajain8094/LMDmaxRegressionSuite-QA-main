// Temp (staging AQWA 578, 14 Dec): C4 Performance Chat half. One text send to the user's own broadcast
// "janeil and jjiaa" (made for A3). Staging blocks both recipients, so the send fails and nothing is delivered.
const fs = require('fs');
const { test } = require('@playwright/test');
const D = process.env.FE_OUT;
const BID = '6b1fb13c2222399250443d93';
const out = (k, v) => { fs.appendFileSync(D + '/c4p.txt', `${new Date().toISOString()} ${k} ${typeof v === 'string' ? v : JSON.stringify(v)}\n`); console.log(k, v); };
const shot = (page, n) => page.screenshot({ path: `${D}/${n}.png` }).catch(() => out('shot failed', n));
test.setTimeout(240000);
test.use({ storageState: D + '/state.json' });

const listTop = (page, n = 4) => page.evaluate((n) => {
  const rows = [...document.querySelectorAll('li, [role="button"], div')].filter((e) => {
    const r = e.getBoundingClientRect(); return r.left < 470 && r.width > 300 && r.width < 400 && r.height > 40 && r.height < 80 && /\d{1,2}:\d{2}|Dec \d|Yesterday|Today/i.test(e.innerText);
  });
  const uniq = []; for (const r of rows) if (!uniq.some((u) => u.contains(r) || r.contains(u))) uniq.push(r);
  return uniq.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).slice(0, n).map((e) => ({
    text: e.innerText.replace(/\s+/g, ' ').slice(0, 110),
    failedMarker: !!e.querySelector('[data-testid*="Error"], [data-testid*="Warning"], [data-testid*="Info"], [data-testid*="Replay"], [data-testid*="Refresh"]') || /fail|retry|not sent|0\/\d/i.test(e.innerText),
  }));
}, n);

test('C4 Performance Chat: failed broadcast send, list row marker', async ({ page }) => {
  page.setDefaultNavigationTimeout(60000);
  const resp = []; page.on('response', async (r) => { if (/\/messages\/v3\/broadcast/.test(r.url()) && r.request().method() === 'POST') resp.push(`${r.status()} ${(await r.text().catch(() => '')).slice(0, 160)}`); });
  await page.goto(`/chat/${BID}?broadcast=true`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(8000);
  out('url', page.url().replace(/^https:\/\/[^/]+/, ''));
  if (/signIn/.test(page.url())) { out('STOP', 'session expired'); return; }
  out('list before', await listTop(page)); await shot(page, 'C4p-0-opened');
  await page.getByPlaceholder('Type a message').fill('QA check - please ignore (C4 perf)');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await page.waitForTimeout(8000);
  out('send response', resp.splice(0));
  out('toasts', await page.locator('.Toastify__toast, [role="alert"], .MuiSnackbar-root').allInnerTexts().catch(() => []));
  out('thread shows "Message sent to"', ((await page.locator('body').innerText()).match(/Message sent to[^\n]{0,20}/g) || []).slice(-2));
  out('list after (no refresh)', await listTop(page)); await shot(page, 'C4p-1-after-send');
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(8000);
  out('list after refresh', await listTop(page)); await shot(page, 'C4p-2-after-refresh');
});
