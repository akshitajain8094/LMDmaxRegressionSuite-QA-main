// Temp (frontend checklist run 3, staging AQWA 578, 14 Dec): C4, C5, G3. Sends ONLY to Chad Elnahal 33256
// (1:1 chats and the two Chad-only QA broadcasts made by c45setup.js). User approved on 14 Dec.
const fs = require('fs');
const { test } = require('@playwright/test');
const D = process.env.FE_OUT;
const IDS = JSON.parse(fs.readFileSync(D + '/c45-setup.json')).ids;
const out = (k, v) => { fs.appendFileSync(D + '/sends.txt', `${new Date().toISOString()} ${k} ${typeof v === 'string' ? v : JSON.stringify(v)}\n`); console.log(k, v); };
const shot = (page, n) => page.screenshot({ path: `${D}/${n}.png` }).catch(() => out('shot failed', n));
const go = (page, u, w = 7000) => page.goto(u, { waitUntil: 'domcontentloaded' }).then(() => page.waitForTimeout(w));
const PNG = { name: 'qa-c45.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') };
const PDF = { name: 'qa-g3.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF') };
const TAG = 'QA check - please ignore';
test.describe.configure({ mode: 'default' });
test.setTimeout(300000);
test.use({ storageState: D + '/state.json' });

// The first rows of the chat list (text of each row, top first) and whether a row shows a failed marker
const listTop = (page, n = 3) => page.evaluate((n) => {
  const rows = [...document.querySelectorAll('li, [role="button"], div')].filter((e) => {
    const r = e.getBoundingClientRect(); return r.left < 470 && r.width > 300 && r.width < 400 && r.height > 40 && r.height < 80 && /\d{1,2}:\d{2}|Dec \d|Yesterday|Today/i.test(e.innerText);
  });
  const uniq = []; for (const r of rows) if (!uniq.some((u) => u.contains(r) || r.contains(u))) uniq.push(r);
  return uniq.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).slice(0, n).map((e) => ({
    text: e.innerText.replace(/\s+/g, ' ').slice(0, 110),
    failed: !!e.querySelector('[data-testid*="Error"], [data-testid*="Warning"], [data-testid*="Info"], [color="error"]') || /fail/i.test(e.innerText) || [...e.querySelectorAll('*')].some((x) => /rgb\(2(1\d|2\d|3\d|4\d|5\d), (\d|[1-9]\d), (\d|[1-9]\d)\)/.test(getComputedStyle(x).color)),
  }));
}, n);

async function send(page, text, file) {
  if (file) { await page.locator('input[type=file]').first().setInputFiles(file); await page.waitForTimeout(2000); }
  if (text) await page.getByPlaceholder('Type a message').fill(text);
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await page.waitForTimeout(7000);
}
async function openRow(page, name) { await page.getByText(name, { exact: false }).first().click(); await page.waitForTimeout(5000); }

for (const [id, label, url, bname] of [
  ['C4', 'second-number', '/chat-v2', IDS.secondaryName],
  ['C5', 'performance', '/chat', IDS.primaryName],
]) test(`${id} broadcast row after send (${label} chat, Chad-only broadcast)`, async ({ page }) => {
  const resp = []; page.on('response', (r) => { if (/broadcast$|\/broadcast\?|send_message/.test(r.url()) && r.request().method() === 'POST') resp.push(`${r.status()} ${r.url().replace(/^https:\/\/[^/]+/, '')}`); });
  await go(page, url); out(`${id} list before`, await listTop(page));
  await openRow(page, bname); await shot(page, `${id}-opened`);
  await send(page, `${TAG} (${id} text)`);
  out(`${id} after text: send responses`, resp.splice(0)); out(`${id} after text: list top (no refresh)`, await listTop(page));
  out(`${id} after text: message in thread`, (await page.locator('body').innerText()).includes(`(${id} text)`));
  await shot(page, `${id}-after-text`);
  if (id === 'C4') await send(page, '', PNG); else await send(page, `${TAG} (${id} with attachment)`, PNG);
  out(`${id} after image: send responses`, resp.splice(0)); out(`${id} after image: list top (no refresh)`, await listTop(page));
  await shot(page, `${id}-after-image`);
  if (id === 'C5') { await send(page, `${TAG} (${id} text again)`); out(`${id} after 3rd (text only): list top`, await listTop(page)); await shot(page, `${id}-after-text2`); }
});

test('G3 Performance Chat 1:1 with Chad: text, file, tag menu, search, export, profile tabs', async ({ page }) => {
  const e = []; page.on('pageerror', (x) => e.push(String(x).slice(0, 140))); page.on('response', (r) => { if (r.status() >= 400 && /lmdmax\.com/.test(r.url())) e.push(r.status() + ' ' + r.url().replace(/https:\/\/[^/]+/, '').slice(0, 100)); });
  await go(page, '/chat/33256/');
  await send(page, `${TAG} (G3 text)`); out('G3 text shown', (await page.locator('body').innerText()).includes('(G3 text)'));
  await send(page, '', PDF); await shot(page, 'G3-after-file');
  // tag menu on the last message (opened, not applied)
  await page.getByText(`${TAG} (G3 text)`).last().click({ button: 'right' }); await page.waitForTimeout(1500);
  out('G3 context menu', (await page.locator('[role="menu"], .MuiPopover-paper, .MuiMenu-paper').first().innerText().catch(() => 'no menu')).replace(/\s+/g, ' '));
  await page.getByText('Tags', { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(1500); await shot(page, 'G3-tags'); await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  // search
  await page.getByPlaceholder('Search Driver').last().fill('Chad'); await page.waitForTimeout(4000); out('G3 search Chad rows', (await listTop(page, 5)).map((r) => r.text.slice(0, 40)));
  // export (dialog opened, screenshot, closed)
  await page.getByRole('button', { name: /Export Chat/ }).click().catch((x) => out('G3 export', String(x).slice(0, 80))); await page.waitForTimeout(2500);
  out('G3 export dialog', (await page.getByRole('dialog').first().innerText().catch(() => 'no dialog')).replace(/\s+/g, ' ').slice(0, 200)); await shot(page, 'G3-export'); await page.keyboard.press('Escape');
  // driver profile tabs
  await page.getByText('Chad Elnahal').first().click().catch(() => {}); await page.waitForTimeout(3000);
  const tabs = await page.getByRole('tab').allInnerTexts(); out('G3 profile tabs', tabs);
  for (let i = 0; i < tabs.length; i++) { await page.getByRole('tab').nth(i).click(); await page.waitForTimeout(2500); await shot(page, `G3-tab-${i}`); }
  out('G3 errors', [...new Set(e)]);
});

test('G3 In-App Chat and Payroll chat with Chad', async ({ page }) => {
  await go(page, '/in-app-chat/individual/all'); await page.getByPlaceholder(/search/i).last().fill('Chad').catch(() => {}); await page.waitForTimeout(4000);
  await page.getByText('Chad Elnahal').first().click().catch((x) => out('G3 in-app open Chad', String(x).slice(0, 80))); await page.waitForTimeout(5000);
  out('G3 in-app url', page.url().replace(/^https:\/\/[^/]+/, ''));
  const box = page.getByPlaceholder(/type a message/i).first();
  if (await box.isVisible().catch(() => false)) { await box.fill(`${TAG} (G3 in-app)`); await page.keyboard.press('Enter'); await page.waitForTimeout(6000);
    out('G3 in-app text shown', (await page.locator('body').innerText()).includes('(G3 in-app)')); }
  await shot(page, 'G3-inapp');
  await go(page, '/payroll'); out('G3 payroll url', page.url().replace(/^https:\/\/[^/]+/, '')); await shot(page, 'G3-payroll');
});

test('G3 rename then delete the Chad-only Performance Chat broadcast (UI)', async ({ page }) => {
  await go(page, `/chat/${IDS.primary}?broadcast=true`);
  const hdr = page.getByText(IDS.primaryName).first(); await hdr.click().catch(() => {}); await page.waitForTimeout(2500);
  out('G3 broadcast info buttons', await page.getByRole('button').allInnerTexts().then((b) => b.filter((x) => x.trim()).slice(0, 30)));
  await shot(page, 'G3-broadcast-info');
  const edit = page.locator('[data-testid="EditIcon"], [data-testid="EditOutlinedIcon"], [data-testid="ModeEditOutlineOutlinedIcon"]').first();
  if (await edit.isVisible().catch(() => false)) { await edit.click(); await page.waitForTimeout(1000);
    const inp = page.locator('input[value*="QA C5 Chad"]').first();
    if (await inp.isVisible().catch(() => false)) { await inp.fill(IDS.primaryName + ' renamed'); await page.keyboard.press('Enter'); await page.waitForTimeout(3000); }
    out('G3 renamed shown', (await page.locator('body').innerText()).includes(IDS.primaryName + ' renamed')); await shot(page, 'G3-renamed'); }
  else out('G3 rename', 'no edit icon found');
  const del = page.getByRole('button', { name: /delete broadcast|delete/i }).first();
  if (await del.isVisible().catch(() => false)) { await del.click(); await page.waitForTimeout(1500); await shot(page, 'G3-delete-confirm');
    await page.getByRole('dialog').getByRole('button', { name: /delete|yes|confirm/i }).first().click().catch((x) => out('G3 delete confirm', String(x).slice(0, 80)));
    await page.waitForTimeout(4000); out('G3 after delete url', page.url().replace(/^https:\/\/[^/]+/, '')); await shot(page, 'G3-after-delete'); }
  else out('G3 delete', 'no delete button found');
});
