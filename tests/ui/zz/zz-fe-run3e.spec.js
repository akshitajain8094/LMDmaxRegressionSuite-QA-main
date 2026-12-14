// Temp (staging AQWA, 14 Dec, user-approved): G3 rename + delete of the Chad-only QA broadcast via its details panel;
// G6 E-signature Refuse to Sign → Write Up ticked, reload, unticked, reload.
const fs = require('fs'); const { test } = require('@playwright/test');
const D = process.env.FE_OUT; const IDS = JSON.parse(fs.readFileSync(D + '/c45-setup.json')).ids;
const out = (k, v) => { fs.appendFileSync(D + '/ui-e.txt', `${new Date().toISOString()} ${k} ${typeof v === 'string' ? v : JSON.stringify(v)}\n`); console.log(k, v); };
const shot = (page, n) => page.screenshot({ path: `${D}/${n}.png`, timeout: 15000 }).catch(() => out('shot failed', n));
const go = (page, u, w = 7000) => page.goto(u, { waitUntil: 'domcontentloaded' }).then(() => page.waitForTimeout(w));
test.describe.configure({ mode: 'default' }); test.setTimeout(240000);
test.use({ storageState: D + '/state.json' });
test.beforeEach(({ page }) => { page.setDefaultTimeout(15000); page.setDefaultNavigationTimeout(60000); });

test('G3 rename + delete broadcast from its details panel', async ({ page }) => {
  const calls = []; page.on('response', (r) => { if (/edit_broadcast|delete_broadcast/.test(r.url())) calls.push(`${r.status()} ${r.request().method()} ${r.url().replace(/^https:\/\/[^/]+/, '')} ${(r.request().postData() || '').slice(0, 120)}`); });
  await go(page, `/chat/${IDS.primary}?broadcast=true`); await page.mouse.click(431, 82); await page.waitForTimeout(2500); await shot(page, "G3e-panel");
  await page.mouse.click(726, 88); await page.waitForTimeout(1500); await shot(page, 'G3e-rename-open');
  const inp = page.locator(`input[value="${IDS.primaryName}"]`).first();
  out('G3 rename input visible', await inp.isVisible().catch(() => false));
  await inp.fill(IDS.primaryName + ' renamed'); await page.keyboard.press('Enter'); await page.waitForTimeout(1500);
  const ok = page.locator('[data-testid="CheckIcon"], [data-testid="DoneIcon"], [data-testid="CheckCircleIcon"]').first();
  if (await ok.isVisible().catch(() => false)) await ok.click();
  const sv = page.getByRole('button', { name: /^(save|update)$/i }).first(); if (await sv.isVisible().catch(() => false)) await sv.click();
  await page.waitForTimeout(4000);
  out('G3 renamed in list / header (no refresh)', { list: await page.getByText(IDS.primaryName + ' renamed', { exact: true }).count() }); await shot(page, 'G3e-renamed');
  await page.getByText('Delete Chat', { exact: true }).click(); await page.waitForTimeout(1500); await shot(page, 'G3e-delete-confirm');
  await page.getByRole('button', { name: 'Delete', exact: true }).last().click(); await page.waitForTimeout(5000);
  out('G3 rows left after delete', await page.getByText(new RegExp('^' + IDS.primaryName)).count()); out('G3 url after delete', page.url().replace(/^https:\/\/[^/]+/, '')); await shot(page, 'G3e-after-delete');
  out('G3 API calls', calls);
});

test('G6 Refuse to Sign → Write Up: tick, reload, untick, reload', async ({ page }) => {
  const saves = []; page.on('response', (r) => { if (['PATCH', 'PUT', 'POST'].includes(r.request().method()) && /lmdmax\.com/.test(r.url())) saves.push(`${r.status()} ${r.request().method()} ${r.url().replace(/^https:\/\/[^/]+/, '').slice(0, 100)} ${(r.request().postData() || '').slice(0, 200)}`); });
  const btn = () => page.getByRole('button', { name: 'Write Up', exact: true }).first();
  // MUI CheckBoxOutlineBlank path starts "M19 5v14H5V5h14"; CheckBox (ticked) starts "M19 3H5"
  const ticked = async () => { const d = await btn().locator('svg path').first().getAttribute('d').catch(() => null); return d === null ? 'unknown' : d.startsWith('M19 3') ? true : d.startsWith('M19 5') ? false : 'unknown:' + d.slice(0, 20); };
  await go(page, '/settings/e-signature'); const start = await ticked(); out('G6 Write Up ticked at start', start);
  if (start !== false) { out('G6', 'not a known unticked start – stopped, nothing changed'); return; }
  await btn().click(); await page.waitForTimeout(3000);
  out('G6 tick: now', await ticked()); out('G6 tick: save calls', saves.splice(0)); await shot(page, 'G6e-1-ticked');
  await go(page, '/settings/e-signature'); out('G6 after reload (expect true)', await ticked()); await shot(page, 'G6e-2-reloaded');
  if ((await ticked()) === true) { await btn().click(); await page.waitForTimeout(3000); out('G6 untick: save calls', saves.splice(0)); }
  await go(page, '/settings/e-signature'); out('G6 after revert + reload (expect false)', await ticked()); await shot(page, 'G6e-3-reverted');
});
