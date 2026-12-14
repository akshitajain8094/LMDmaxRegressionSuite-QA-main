// Temp (frontend run 3c, staging AQWA, 14 Dec): C4 after refresh, G3 export + rename/delete of the Chad-only QA broadcast,
// G6 one setting saved then reverted (E-signature "Refuse to Sign" → Write Up), S3 switching chats. User approved 14 Dec.
const fs = require('fs');
const { test } = require('@playwright/test');
const D = process.env.FE_OUT;
const IDS = JSON.parse(fs.readFileSync(D + '/c45-setup.json')).ids;
const out = (k, v) => { fs.appendFileSync(D + '/ui-c.txt', `${new Date().toISOString()} ${k} ${typeof v === 'string' ? v : JSON.stringify(v)}\n`); console.log(k, v); };
const shot = (page, n) => page.screenshot({ path: `${D}/${n}.png`, timeout: 15000 }).catch(() => out('shot failed', n));
const go = (page, u, w = 7000) => page.goto(u, { waitUntil: 'domcontentloaded' }).then(() => page.waitForTimeout(w));
test.describe.configure({ mode: 'default' });
test.setTimeout(240000);
test.use({ storageState: D + '/state.json' });
test.beforeEach(({ page }) => { page.setDefaultTimeout(15000); page.setDefaultNavigationTimeout(60000); });

test('C4 second-number list after a refresh: failed marker?', async ({ page }) => {
  await go(page, '/chat-v2', 9000);
  const rows = await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => e.childElementCount === 0 && /^(QA C4 Chad 0424|Chad Elnahal)$/.test(e.textContent.trim())).map((e) => {
    let row = e; for (let i = 0; i < 5; i++) row = row.parentElement; return { name: e.textContent.trim(), text: row.innerText.replace(/\s+/g, ' ').slice(0, 80), icons: [...row.querySelectorAll('svg')].map((s) => s.getAttribute('data-testid') || s.getAttribute('color') || getComputedStyle(s).color) };
  }));
  out('C4 rows after refresh', rows); await shot(page, 'C4-after-refresh');
});

test('G3 export chat (Chad 1:1)', async ({ page }) => {
  await go(page, '/chat/33256/');
  const btn = page.getByRole('button', { name: /Export/i }).or(page.getByText(/Export Chat/i)).first();
  out('G3 export control visible', await btn.isVisible().catch(() => false));
  const dl = page.waitForEvent('download', { timeout: 20000 }).catch(() => null);
  await btn.click().catch((x) => out('G3 export click', String(x).slice(0, 100))); await page.waitForTimeout(3000);
  const pop = (await page.locator('[role="dialog"], .MuiPopover-paper, .MuiMenu-paper').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
  out('G3 export panel', pop.slice(0, 300)); await shot(page, 'G3-export-panel');
  const go2 = page.getByRole('button', { name: /^(export|download)$/i }).last();
  if (await go2.isVisible().catch(() => false)) await go2.click().catch(() => {});
  const d = await dl; out('G3 export download', d ? d.suggestedFilename() : 'no download in 20 s');
  if (d) await d.saveAs(D + '/G3-export-' + d.suggestedFilename()).catch(() => {});
  await page.keyboard.press('Escape');
});

test('G3 rename then delete the Chad-only broadcast from its row menu', async ({ page }) => {
  await go(page, '/chat');
  const row = page.getByText(IDS.primaryName, { exact: true }).first();
  await row.hover(); await page.waitForTimeout(800);
  const more = row.locator('xpath=ancestor::*[.//*[@data-testid="MoreHorizIcon"]][1]').locator('[data-testid="MoreHorizIcon"]').first();
  await more.click().catch(async () => { await row.click({ button: 'right' }); }); await page.waitForTimeout(1500);
  const menu = (await page.locator('[role="menu"], .MuiPopover-paper, .MuiMenu-paper').last().innerText().catch(() => 'no menu')).replace(/\s+/g, ' ');
  out('G3 row menu', menu); await shot(page, 'G3-row-menu');
  const ren = page.getByRole('menuitem', { name: /rename|edit/i }).or(page.getByText(/^(Rename|Edit)( Broadcast)?$/i)).first();
  if (await ren.isVisible().catch(() => false)) {
    await ren.click(); await page.waitForTimeout(1500); await shot(page, 'G3-rename-open');
    const inp = page.locator('[role="dialog"] input, input[value*="QA C5 Chad"]').first();
    await inp.fill(IDS.primaryName + ' renamed').catch((x) => out('G3 rename fill', String(x).slice(0, 80)));
    await page.getByRole('button', { name: /save|update|rename|done/i }).last().click().catch(() => page.keyboard.press('Enter'));
    await page.waitForTimeout(4000); out('G3 renamed in list', await page.getByText(IDS.primaryName + ' renamed').count()); await shot(page, 'G3-renamed');
  } else out('G3 rename', 'no rename item');
  await page.keyboard.press('Escape');
  const row2 = page.getByText(new RegExp('^' + IDS.primaryName)).first(); await row2.hover(); await page.waitForTimeout(800);
  await row2.locator('xpath=ancestor::*[.//*[@data-testid="MoreHorizIcon"]][1]').locator('[data-testid="MoreHorizIcon"]').first().click().catch(async () => { await row2.click({ button: 'right' }); });
  await page.waitForTimeout(1500);
  const del = page.getByRole('menuitem', { name: /delete/i }).or(page.getByText(/^Delete( Broadcast)?$/i)).first();
  if (await del.isVisible().catch(() => false)) {
    await del.click(); await page.waitForTimeout(1500); await shot(page, 'G3-delete-confirm');
    await page.getByRole('dialog').getByRole('button', { name: /delete|yes|confirm/i }).last().click().catch((x) => out('G3 delete confirm', String(x).slice(0, 80)));
    await page.waitForTimeout(5000); out('G3 broadcast rows left after delete', await page.getByText(new RegExp('^' + IDS.primaryName)).count()); await shot(page, 'G3-after-delete');
  } else out('G3 delete', 'no delete item');
});

test('G6 E-signature: tick Write Up for Refuse to Sign, reload, untick, reload', async ({ page }) => {
  const saves = []; page.on('response', (r) => { if (/setting|e-sign|esign|company/i.test(r.url()) && ['PATCH', 'PUT', 'POST'].includes(r.request().method())) saves.push(`${r.status()} ${r.request().method()} ${r.url().replace(/^https:\/\/[^/]+/, '').slice(0, 100)} ${(r.request().postData() || '').slice(0, 160)}`); });
  const cb = () => page.getByText('Write Up', { exact: true }).first();
  const state = () => cb().locator('xpath=ancestor::*[.//input[@type="checkbox"]][1]').locator('input[type="checkbox"]').first().isChecked().catch(() => 'unknown');
  await go(page, '/settings/e-signature'); out('G6 Write Up ticked at start', await state()); await shot(page, 'G6-0-start');
  const start = await state(); if (start !== false) { out('G6', 'not starting from unticked – stopped, nothing changed'); return; }
  await cb().click(); await page.waitForTimeout(3000);
  const saveBtn = page.getByRole('button', { name: /^save/i }).first();
  if (await saveBtn.isVisible().catch(() => false)) { await saveBtn.click(); await page.waitForTimeout(3000); }
  out('G6 save calls (tick)', saves.splice(0)); await shot(page, 'G6-1-ticked');
  await go(page, '/settings/e-signature'); out('G6 after reload (expect true)', await state()); await shot(page, 'G6-2-reloaded');
  await cb().click(); await page.waitForTimeout(3000);
  if (await saveBtn.isVisible().catch(() => false)) { await saveBtn.click(); await page.waitForTimeout(3000); }
  out('G6 save calls (untick)', saves.splice(0));
  await go(page, '/settings/e-signature'); out('G6 after revert + reload (expect false)', await state()); await shot(page, 'G6-3-reverted');
});

test('S3 state after switching chats', async ({ page }) => {
  const heads = []; page.on('request', (r) => { if (/messages\/v5\/get_message_head/.test(r.url())) heads.push(decodeURIComponent(r.url().split('?')[1] || '')); });
  await go(page, '/chat'); await page.locator('[data-testid="FilterAltIcon"], [data-testid="FilterListIcon"]').first().click().catch(() => page.mouse.click(366, 82)); await page.waitForTimeout(2000);
  await page.getByText(/^Active \(\d+\)$/).first().click(); await page.getByRole('button', { name: 'Apply Filter' }).click(); await page.waitForTimeout(3000);
  await page.getByPlaceholder('Search Driver').last().fill('Chad'); await page.waitForTimeout(4000);
  out('S3 before switching', heads[heads.length - 1]);
  await page.getByText('Chad Elnahal').first().click(); await page.waitForTimeout(3000);
  out('S3 after opening a chat', { req: heads[heads.length - 1], search: await page.getByPlaceholder('Search Driver').last().inputValue() });
  await page.goBack(); await page.waitForTimeout(4000);
  out('S3 after back', { req: heads[heads.length - 1], search: await page.getByPlaceholder('Search Driver').last().inputValue() }); await shot(page, 'S3c-after-back');
});
