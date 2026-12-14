// Temp, read-only: driver-list picker recon on /chat. Opens pickers (Broadcast, Start New Group), scrolls, closes. Sends nothing.
const fs = require('fs');
const { test } = require('@playwright/test');
const LoginPage = require('../../../pages/LoginPage');
const D = process.env.FE_OUT; const TAG = process.env.TEST_ENV || 'staging'; const ST = process.env.DL_STATION;
const out = (k, v) => fs.appendFileSync(D + '/dl.txt', `[${TAG}${ST ? ' ' + ST : ''}] ${k} ${JSON.stringify(v)}\n`);
const count = (j) => { const d = j && (j.data ?? j); if (Array.isArray(d)) return d.length; if (d && typeof d === 'object') { const ks = Object.keys(d).filter((k) => Array.isArray(d[k])).map((k) => k + ':' + d[k].length); const nums = Object.keys(d).filter((k) => typeof d[k] === 'number').map((k) => k + '=' + d[k]); return [...ks, ...nums].join(' ').slice(0, 120); } return null; };
const NOISE = /notification|unread|socket|collect|permissions|policy|perf-user|company_list|count$/;
test('driver-list picker recon', async ({ page }) => {
  test.setTimeout(300000);
  let log = false;
  page.on('response', async (r) => {
    const u = r.url(); if (!log || !['xhr', 'fetch'].includes(r.request().resourceType()) || NOISE.test(u)) return;
    let n = null; try { n = count(await r.json()); } catch {}
    out('REQ', { s: r.status(), u: u.replace(/https:\/\/[^/]+/, '').slice(0, 220), n });
  });
  const lp = new LoginPage(page); await lp.open(); await lp.login(process.env.LOGIN_EMAIL, process.env.LOGIN_PASSWORD);
  await page.waitForURL(/dashboard|chat/, { timeout: 40000 }); await page.waitForTimeout(3000);
  const go = async () => { await page.goto('/chat'); await page.waitForTimeout(8000); if (ST) { await page.getByRole('button', { name: /Tuv6|DYY5|WSWS|AQWA|DYY6/ }).first().click(); await page.waitForTimeout(800); await page.getByRole('menu').getByRole('button', { name: new RegExp(ST + '$') }).click(); await page.waitForTimeout(8000); } };
  for (const k of ['broadcast', 'group']) {
    await go(); log = true; out('CLICK', k);
    if (k === 'broadcast') await page.mouse.click(398, 82); else await page.getByRole('button', { name: /Start New Group/ }).click({ timeout: 8000 }).catch((x) => out('ERR', String(x).slice(0, 80)));
    await page.waitForTimeout(8000);
    out('HEADER ' + k, (await page.locator('body').innerText()).split('\n').filter((t) => /of \d+ Selected|Drivers\s*\(|Managers\s*\(/i.test(t)).slice(0, 4));
    await page.screenshot({ path: `${D}/dl-${TAG}${ST || ''}-${k}.png` });
    await page.mouse.move(260, 450);
    for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 2500); await page.waitForTimeout(400); }
    await page.waitForTimeout(3000);
    const rows = await page.evaluate(() => [...document.querySelectorAll('input[type=checkbox], input[type=radio], [role=checkbox]')].filter((x) => x.getBoundingClientRect().x < 470).length);
    out('END ' + k, { rowsInDom: rows, last: (await page.locator('body').innerText()).split('\n').filter(Boolean).slice(-6) });
    await page.screenshot({ path: `${D}/dl-${TAG}${ST || ''}-${k}-end.png` });
    log = false;
  }
});
