// Temp (frontend run 3d, staging AQWA, 14 Dec): G3 rename + delete of the Chad-only QA broadcast via the row "•••" menu;
// G6 E-signature Refuse to Sign → Write Up ticked, reload, unticked, reload (user approved one setting saved + reverted).
const fs = require('fs');
const { test } = require('@playwright/test');
const D = process.env.FE_OUT;
const IDS = JSON.parse(fs.readFileSync(D + '/c45-setup.json')).ids;
const out = (k, v) => { fs.appendFileSync(D + '/ui-d.txt', `${new Date().toISOString()} ${k} ${typeof v === 'string' ? v : JSON.stringify(v)}\n`); console.log(k, v); };
const shot = (page, n) => page.screenshot({ path: `${D}/${n}.png`, timeout: 15000 }).catch(() => out('shot failed', n));
const go = (page, u, w = 7000) => page.goto(u, { waitUntil: 'domcontentloaded' }).then(() => page.waitForTimeout(w));
test.describe.configure({ mode: 'default' });
test.setTimeout(240000);
test.use({ storageState: D + '/state.json' });
test.beforeEach(({ page }) => { page.setDefaultTimeout(15000); page.setDefaultNavigationTimeout(60000); });

async function openRowMenu(page, nameRx) {
  const name = page.getByText(nameRx).first(); await name.hover(); await page.waitForTimeout(800);
  const nb = await name.boundingBox(); await page.mouse.move(425, nb.y + nb.height / 2); await page.waitForTimeout(500);
  await page.mouse.click(425, nb.y + nb.height / 2); await page.waitForTimeout(1500);
  return (await page.locator('[role="menu"], .MuiPopover-paper, .MuiMenu-paper').last().innerText().catch(() => 'no menu')).replace(/\s+/g, ' ');
}

test('G3 rename then delete the Chad-only broadcast', async ({ page }) => {
  const calls = []; page.on('response', (r) => { if (/edit_broadcast|delete_broadcast/.test(r.url())) calls.push(`${r.status()} ${r.request().method()} ${r.url().replace(/^https:\/\/[^/]+/, '')} ${(r.request().postData() || '').slice(0, 120)}`); });
  await go(page, '/chat');
  out('G3 row menu', await openRowMenu(page, new RegExp('^' + IDS.primaryName + '$'))); await shot(page, 'G3d-row-menu');
  const ren = page.getByText(/^(Rename|Edit)( Broadcast)?$/i).first();
  if (await ren.isVisible().catch(() => false)) {
    await ren.click(); await page.waitForTimeout(1500); await shot(page, 'G3d-rename-open');
    const inp = page.locator(`input[value="${IDS.primaryName}"]`).first();
    if (await inp.isVisible().catch(() => false)) { await inp.fill(IDS.primaryName + ' renamed'); }
    else out('G3 rename input', (await page.locator('[role="dialog"]').last().innerText().catch(() => 'no dialog')).replace(/\s+/g, ' ').slice(0, 200));
    const save = page.getByRole('button', { name: /^(save|update|rename|done|confirm)/i }).last();
    if (await save.isVisible().catch(() => false)) await save.click(); else await page.keyboard.press('Enter');
    await page.waitForTimeout(4000);
    out('G3 renamed shown in list', await page.getByText(IDS.primaryName + ' renamed', { exact: true }).count()); await shot(page, 'G3d-renamed');
  } else { out('G3 rename', 'no rename item'); await page.keyboard.press('Escape'); }
  out('G3 delete menu', await openRowMenu(page, new RegExp('^' + IDS.primaryName)));
  const del = page.getByText(/^Delete( Broadcast)?$/i).first();
  if (await del.isVisible().catch(() => false)) {
    await del.click(); await page.waitForTimeout(1500); await shot(page, 'G3d-delete-confirm');
    out('G3 delete dialog', (await page.locator('[role="dialog"]').last().innerText().catch(() => 'no dialog')).replace(/\s+/g, ' ').slice(0, 200));
    await page.locator('[role="dialog"]').last().getByRole('button', { name: /delete|yes|confirm/i }).last().click().catch((x) => out('G3 delete confirm', String(x).slice(0, 80)));
    await page.waitForTimeout(5000); out('G3 rows left after delete', await page.getByText(new RegExp('^' + IDS.primaryName)).count()); await shot(page, 'G3d-after-delete');
  } else out('G3 delete', 'no delete item');
  out('G3 API calls', calls);
});

test('G6 Refuse to Sign → Write Up: tick, reload, untick, reload', async ({ page }) => {
  const saves = []; page.on('response', (r) => { if (['PATCH', 'PUT', 'POST'].includes(r.request().method()) && /lmdmax\.com/.test(r.url()) && !/log|track|analytics/i.test(r.url())) saves.push(`${r.status()} ${r.request().method()} ${r.url().replace(/^https:\/\/[^/]+/, '').slice(0, 100)} ${(r.request().postData() || '').slice(0, 200)}`); });
  const chip = () => page.getByText('Write Up', { exact: true }).first().locator('xpath=ancestor::*[.//*[starts-with(@data-testid,"CheckBox")]][1]');
  const ticked = async () => { const id = await chip().locator('[data-testid^="CheckBox"]').first().getAttribute('data-testid').catch(() => null); return id === null ? 'unknown' : id === 'CheckBoxIcon'; };
  await go(page, '/settings/e-signature'); const start = await ticked(); out('G6 Write Up ticked at start', start);
  if (start !== false) { out('G6', 'not starting from a known unticked state – stopped, nothing changed'); await shot(page, 'G6d-0-start'); return; }
  await page.getByText('Write Up', { exact: true }).first().click(); await page.waitForTimeout(3000);
  const saveBtn = page.getByRole('button', { name: /^save/i }).first();
  if (await saveBtn.isVisible().catch(() => false)) { await saveBtn.click(); await page.waitForTimeout(3000); }
  out('G6 tick: ticked now', await ticked()); out('G6 tick: save calls', saves.splice(0)); await shot(page, 'G6d-1-ticked');
  await go(page, '/settings/e-signature'); out('G6 after reload (expect true)', await ticked()); await shot(page, 'G6d-2-reloaded');
  await page.getByText('Write Up', { exact: true }).first().click(); await page.waitForTimeout(3000);
  if (await saveBtn.isVisible().catch(() => false)) { await saveBtn.click(); await page.waitForTimeout(3000); }
  out('G6 untick: save calls', saves.splice(0));
  await go(page, '/settings/e-signature'); out('G6 after revert + reload (expect false)', await ticked()); await shot(page, 'G6d-3-reverted');
});
