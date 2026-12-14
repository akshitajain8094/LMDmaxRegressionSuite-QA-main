// Temp (staging AQWA, 14 Dec, user-approved): G2 share qa-g2-1214.pdf with Chad ONLY, then delete file and QA folder.
// R4 NCF in-table picker: count, pick, Remove All, ✕, reopen. "Next" (the send step) is never pressed.
const fs = require('fs'); const { test } = require('@playwright/test'); const D = process.env.FE_OUT;
const out = (k, v) => { fs.appendFileSync(D + '/g2r4b.txt', `${new Date().toISOString()} ${k} ${typeof v === 'string' ? v : JSON.stringify(v)}\n`); console.log(k, v); };
const shot = (page, n) => page.screenshot({ path: `${D}/${n}.png`, timeout: 15000 }).catch(() => {});
const go = (page, u, w = 7000) => page.goto(u, { waitUntil: 'domcontentloaded' }).then(() => page.waitForTimeout(w));
const FILE = 'qa-g2-1214.pdf', FOLDER = 'QA G2 1214';
test.describe.configure({ mode: 'default' }); test.setTimeout(300000); test.use({ storageState: D + '/state.json' });
test.beforeEach(({ page }) => { page.setDefaultTimeout(12000); page.setDefaultNavigationTimeout(60000); });
const menu = async (page, name) => { const b = await page.getByText(name, { exact: true }).last().boundingBox(); await page.mouse.click(1183, b.y + b.height / 2); await page.waitForTimeout(1200); };

test('G2 share with Chad, then delete file and folder', async ({ page }) => {
  const calls = []; page.on('response', (r) => { if (/lmd_cloud/.test(r.url()) && r.request().method() !== 'GET') calls.push(`${r.status()} ${r.request().method()} ${r.url().replace(/^https:\/\/[^/]+/, '').slice(0, 80)} ${(r.request().postData() || '').slice(0, 160)}`); });
  await go(page, '/lmd_cloud'); await page.getByText(FOLDER, { exact: true }).last().click(); await page.waitForTimeout(5000);
  await menu(page, FILE); await page.getByText(/^Share$/).last().click(); await page.waitForTimeout(3000);
  await page.getByPlaceholder('Search Drivers').fill('Chad'); await page.waitForTimeout(3000);
  const rows = await page.locator('text=/^Chad Elnahal$/').count(); out('G2 share: Chad rows', rows);
  await page.getByText('Chad Elnahal', { exact: true }).first().click(); await page.waitForTimeout(800);
  out('G2 share: drivers tab label', await page.getByText(/^Drivers\(\d+\)$/).first().innerText().catch(() => '?'));
  await shot(page, 'G2b-1-chad-picked');
  await page.getByPlaceholder('Type a message').last().fill('QA check - please ignore (G2 share)').catch(() => {});
  await page.getByRole('button', { name: 'Send', exact: true }).last().click(); await page.waitForTimeout(5000); await shot(page, 'G2b-2-shared');
  await go(page, '/lmd_cloud'); await page.getByText(FOLDER, { exact: true }).last().click(); await page.waitForTimeout(5000); await shot(page, 'G2b-3-folder-after-share');
  // delete file
  await menu(page, FILE); await page.getByText(/^Delete$/).last().click(); await page.waitForTimeout(1500); await shot(page, 'G2b-4-delete-confirm');
  await page.getByRole('button', { name: /^(delete|yes|confirm)$/i }).last().click().catch((x) => out('G2 delete file confirm', String(x).slice(0, 60))); await page.waitForTimeout(4000);
  out('G2 file left in folder', await page.getByText(FILE, { exact: true }).count());
  // delete folder
  await go(page, '/lmd_cloud'); await menu(page, FOLDER); await page.getByText(/^Delete$/).last().click(); await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /^(delete|yes|confirm)$/i }).last().click().catch((x) => out('G2 delete folder confirm', String(x).slice(0, 60))); await page.waitForTimeout(4000);
  await go(page, '/lmd_cloud', 5000); out('G2 after cleanup: file / folder rows', [await page.getByText(FILE, { exact: true }).count(), await page.getByText(FOLDER, { exact: true }).count()]); await shot(page, 'G2b-5-cleaned');
  out('G2 calls', calls);
});

test('R4 NCF in-table picker (Next never pressed)', async ({ page }) => {
  const posts = []; page.on('request', (r) => { if (r.method() === 'POST' && /send|broadcast|message/i.test(r.url())) posts.push(r.url()); });
  const cnt = async () => (await page.getByText(/of \d+ Drivers? Selected/).first().innerText().catch(() => '?')).replace(/\s+/g, ' ');
  await go(page, '/report', 6000); await page.getByText('Negative Customer Feedback Report', { exact: true }).first().click(); await page.waitForTimeout(9000);
  await page.getByRole('button', { name: /^Send$/ }).first().click(); await page.waitForTimeout(3000);
  out('R4 count at open', await cnt()); await shot(page, 'R4b-1-open');
  const boxes = page.locator('tbody input[type="checkbox"]'); out('R4 row checkboxes', await boxes.count());
  let ticked = 0; for (let i = 0; i < (await boxes.count()) && ticked < 2; i++) if (!(await boxes.nth(i).isChecked())) { await boxes.nth(i).click(); ticked++; }
  await page.waitForTimeout(800); out('R4 count after ticking 2 more', await cnt()); await shot(page, 'R4b-2-ticked');
  await page.getByText('Remove All', { exact: true }).first().click(); await page.waitForTimeout(1000); out('R4 count after Remove All', await cnt()); await shot(page, 'R4b-3-removed');
  await page.getByText('Select All', { exact: true }).first().click(); await page.waitForTimeout(1000); out('R4 count after Select All', await cnt());
  await page.getByText(/of \d+ Drivers? Selected/).first().locator('xpath=preceding::*[name()="svg"][1]').click().catch(() => page.mouse.click(329, 141)); await page.waitForTimeout(2000);
  out('R4 after ✕: picker shown', await page.getByText(/of \d+ Drivers? Selected/).count()); await shot(page, 'R4b-4-closed');
  await page.getByRole('button', { name: /^Send$/ }).first().click().catch(() => {}); await page.waitForTimeout(2500); out('R4 count after reopen', await cnt()); await shot(page, 'R4b-5-reopen');
  await page.mouse.click(329, 141); out('R4 send POSTs (must be 0)', posts);
});
