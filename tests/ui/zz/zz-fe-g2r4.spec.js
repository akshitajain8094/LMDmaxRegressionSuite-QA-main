// Temp (staging AQWA, 14 Dec, user-approved): G2 LMD Cloud in the UI – new QA folder, upload, move, share with Chad only,
// delete; workflow / attendance / Survey Monkey pages opened. R4 NCF Send picker: select, Remove All, close – final send NEVER pressed.
const fs = require('fs');
const { test } = require('@playwright/test');
const D = process.env.FE_OUT;
const out = (k, v) => { fs.appendFileSync(D + '/g2r4.txt', `${new Date().toISOString()} ${k} ${typeof v === 'string' ? v : JSON.stringify(v)}\n`); console.log(k, v); };
const shot = (page, n) => page.screenshot({ path: `${D}/${n}.png`, timeout: 15000 }).catch(() => out('shot failed', n));
const go = (page, u, w = 7000) => page.goto(u, { waitUntil: 'domcontentloaded' }).then(() => page.waitForTimeout(w));
const popText = async (page) => (await page.locator('[role="dialog"], [role="menu"], .MuiPopover-paper, .MuiDrawer-paper').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300);
const PDF = { name: 'qa-g2-1214.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF') };
const FOLDER = 'QA G2 1214';
test.describe.configure({ mode: 'default' }); test.setTimeout(300000);
test.use({ storageState: D + '/state.json' });
test.beforeEach(({ page }) => { page.setDefaultTimeout(12000); page.setDefaultNavigationTimeout(60000); });

async function rowMenu(page, name) {
  const row = page.getByText(name, { exact: true }).last(); const b = await row.boundingBox();
  await page.mouse.click(1183, b.y + b.height / 2); await page.waitForTimeout(1200); return popText(page);
}
async function pick(page, rx) { const it = page.getByRole('menuitem', { name: rx }).or(page.getByText(rx)).first(); await it.click(); await page.waitForTimeout(1500); }

test('G2 LMD Cloud: folder, upload, move, share (Chad), delete', async ({ page }) => {
  const calls = []; page.on('response', (r) => { if (/lmd_cloud/.test(r.url()) && r.request().method() !== 'GET') calls.push(`${r.status()} ${r.request().method()} ${r.url().replace(/^https:\/\/[^/]+/, '').slice(0, 90)}`); });
  const e = []; page.on('pageerror', (x) => e.push(String(x).slice(0, 120)));
  await go(page, '/lmd_cloud');
  // 1 new folder
  if (!(await page.getByText(FOLDER, { exact: true }).count())) { await page.getByRole('button', { name: /New Folder/ }).click(); await page.waitForTimeout(1500); out('G2 new folder dialog', await popText(page));
  await page.locator('[role="dialog"] input').first().fill(FOLDER); await shot(page, 'G2-1-new-folder');
  await page.locator('[role="dialog"]').getByRole('button', { name: /create|save|done|add/i }).last().click(); await page.waitForTimeout(4000);
  } out('G2 folder in list', await page.getByText(FOLDER, { exact: true }).count());
  // 2 upload at the top level
  if (!(await page.getByText(PDF.name, { exact: true }).count())) { const fc = page.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null);
  await page.getByRole('button', { name: /^Upload/ }).click(); await page.waitForTimeout(1500);
  const chooser = await fc; out('G2 upload: file chooser opened', !!chooser, ); out('G2 upload menu/dialog', await popText(page));
  if (chooser) await chooser.setFiles(PDF);
  else { const opt = page.getByText(/^(Upload )?Files?$/i).first(); const fc2 = page.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null); await opt.click().catch(() => {}); const ch2 = await fc2; if (ch2) await ch2.setFiles(PDF); else await page.locator('input[type=file]').first().setInputFiles(PDF); }
  await page.waitForTimeout(2500); const up = page.locator('[role="dialog"]').getByRole('button', { name: /upload|done|save/i }).last(); if (await up.isVisible().catch(() => false)) await up.click();
  await page.waitForTimeout(5000); await go(page, '/lmd_cloud', 5000);
  } out('G2 file in list', await page.getByText(PDF.name, { exact: true }).count()); await shot(page, 'G2-2-uploaded');
  // 3 move into the QA folder
  out('G2 file menu', await rowMenu(page, PDF.name)); await shot(page, 'G2-3-menu');
  await pick(page, /^Move To$/i); out('G2 move dialog', await popText(page)); await shot(page, 'G2-3-move-dialog');
  await page.locator('[role="dialog"]').getByText(FOLDER, { exact: true }).first().click().catch((x) => out('G2 move pick folder', String(x).slice(0, 80)));
  await page.locator('[role="dialog"]').getByRole('button', { name: /^move/i }).last().click().catch((x) => out('G2 move confirm', String(x).slice(0, 80)));
  await page.waitForTimeout(4000); await go(page, '/lmd_cloud', 5000);
  out('G2 after move: file at top level', await page.getByText(PDF.name, { exact: true }).count());
  await page.getByText(FOLDER, { exact: true }).last().click(); await page.waitForTimeout(5000);
  out('G2 file inside folder', await page.getByText(PDF.name, { exact: true }).count()); await shot(page, 'G2-4-in-folder');
  // 4 share with Chad only
  out('G2 file menu in folder', await rowMenu(page, PDF.name)); await pick(page, /^Share$/i); out('G2 share dialog', await popText(page)); await shot(page, 'G2-5-share');
  const search = page.locator('[role="dialog"] input').first(); await search.fill('Chad').catch(() => {}); await page.waitForTimeout(2500);
  await page.locator('[role="dialog"]').getByText('Chad Elnahal').first().click().catch((x) => out('G2 share pick Chad', String(x).slice(0, 80))); await page.waitForTimeout(800);
  out('G2 share selection', await popText(page)); await shot(page, 'G2-5-share-chad');
  await page.locator('[role="dialog"]').getByRole('button', { name: /^share/i }).last().click().catch((x) => out('G2 share confirm', String(x).slice(0, 80)));
  await page.waitForTimeout(4000); await shot(page, 'G2-6-shared');
  // 5 delete the file, then the folder
  out('G2 file menu (delete)', await rowMenu(page, PDF.name)); await pick(page, /^Delete$/i); await shot(page, 'G2-7-delete-confirm');
  await page.getByRole('button', { name: /^(delete|yes|confirm)$/i }).last().click().catch((x) => out('G2 delete confirm', String(x).slice(0, 80)));
  await page.waitForTimeout(4000); out('G2 file after delete', await page.getByText(PDF.name, { exact: true }).count());
  await go(page, '/lmd_cloud', 5000); out('G2 folder menu', await rowMenu(page, FOLDER)); await pick(page, /^Delete$/i);
  await page.getByRole('button', { name: /^(delete|yes|confirm)$/i }).last().click().catch((x) => out('G2 folder delete confirm', String(x).slice(0, 80)));
  await page.waitForTimeout(4000); await go(page, '/lmd_cloud', 5000); out('G2 folder after delete', await page.getByText(FOLDER, { exact: true }).count()); await shot(page, 'G2-8-cleaned');
  out('G2 LMD Cloud calls', calls); out('G2 page errors', e);
});

test('G2 workflow, attendance, Survey Monkey pages open', async ({ page }) => {
  const e = []; let cur = ''; page.on('pageerror', (x) => e.push(cur + ' ' + String(x).slice(0, 120)));
  for (const u of ['/workflow', '/workflow/bulk_upload/drivers', '/attendance', '/survey-monkey', '/templates']) { cur = u; await go(page, u, 6000); out('G2 page ' + u, { url: page.url().replace(/^https:\/\/[^/]+/, ''), len: (await page.locator('body').innerText()).length }); await shot(page, 'G2-page' + u.replace(/[^a-z0-9]+/gi, '_')); }
  out('G2 page errors', e);
});

test('R4 NCF Send picker (no final send)', async ({ page }) => {
  const sends = []; page.on('request', (r) => { if (/send|broadcast|message/i.test(r.url()) && r.method() === 'POST') sends.push(r.url()); });
  await go(page, '/report', 6000); await page.getByText('Negative Customer Feedback Report', { exact: true }).first().click(); await page.waitForTimeout(9000); await shot(page, 'R4-0-ncf');
  const sendBtn = page.getByRole('button', { name: /^Send$/ }).first(); out('R4 Send visible/enabled', [await sendBtn.isVisible().catch(() => false), await sendBtn.isEnabled().catch(() => false)]);
  await sendBtn.click().catch((x) => out('R4 Send click', String(x).slice(0, 80))); await page.waitForTimeout(3000);
  out('R4 after main Send', await popText(page)); await shot(page, 'R4-1-picker'); out('R4 POST sends so far (must be 0)', sends.length);
  const cnt = async () => ((await page.locator('body').innerText()).match(/\d+ Drivers? (of \d+ )?Selected|Selected[^\n]{0,20}\d+/i) || ['?'])[0];
  out('R4 count at open', await cnt());
  const boxes = page.locator('[role="dialog"] input[type="checkbox"], .MuiDrawer-paper input[type="checkbox"]'); const n = await boxes.count(); out('R4 checkboxes', n);
  for (let i = 0; i < Math.min(3, n); i++) await boxes.nth(i).click().catch(() => {});
  await page.waitForTimeout(800); out('R4 count after picking 3', await cnt()); await shot(page, 'R4-2-picked');
  await page.getByText('Remove All', { exact: true }).first().click().catch((x) => out('R4 Remove All', String(x).slice(0, 60))); await page.waitForTimeout(800); out('R4 count after Remove All', await cnt());
  await boxes.first().click().catch(() => {});
  await page.locator('[data-testid="CloseIcon"]').last().click().catch(() => page.keyboard.press('Escape')); await page.waitForTimeout(1500);
  await sendBtn.click().catch(() => {}); await page.waitForTimeout(2500); out('R4 count after close + reopen (expect 0)', await cnt()); await shot(page, 'R4-3-reopen');
  await page.locator('[data-testid="CloseIcon"]').last().click().catch(() => page.keyboard.press('Escape'));
  out('R4 POST sends at end (must be 0)', sends);
});
