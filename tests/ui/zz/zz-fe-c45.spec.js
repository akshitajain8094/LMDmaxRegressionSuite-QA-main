// C4/C5 (#1304): broadcast row after a send. Fake drivers 41555/41556 (active only for this run), real SMS only to Chad.
const { test, shot, D } = require('./fe');
const SmsChatPage = require('../../../pages/SmsChatPage');
const IMG = require('path').join(__dirname, '../../../test-files/announcements/qa-sample.png');
const CH = [['perf', '/chat'], ['second', '/chat-v2']];
const CASES = [['C4', ['QA Refused 94470', process.env.FAKE2]], ['C5', ['Chad Elnahal']]];
for (const [ch, url] of CH) for (const [c, members] of CASES) test(`${c} ${ch}`, async ({ page }) => {
  test.setTimeout(240000);
  const p = new SmsChatPage(page); const nm = `QA ${c} ${ch} ${Date.now() % 100000}`;
  await page.goto(url, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(7000);
  await p.startBroadcast();
  for (const m of members.filter(Boolean)) await p.pickDriver(m);
  if (await p.minMembersNote.isVisible().catch(() => false)) { console.log(c, ch, 'min members note:', await p.minMembersNote.innerText()); }
  await p.setName(nm); await p.createBroadcastButton.click(); await page.waitForTimeout(3000);
  console.log(c, ch, 'created', nm, 'url', page.url());
  const top = async (lbl) => { await page.waitForTimeout(8000); const list = page.getByText(nm, { exact: true }).first();
    const row = list.locator('xpath=ancestor::*[contains(@class,"MuiListItem") or self::li][1]');
    const t = (await (await row.count() ? row : list.locator('xpath=../..')).innerText().catch(() => '?')).replace(/\n/g, ' | ');
    const firstRow = (await page.locator('[class*="MuiListItem"]').first().innerText().catch(() => '?')).replace(/\n/g, ' | ');
    console.log(c, ch, lbl, 'ROW:', t.slice(0, 160), '|| TOP:', firstRow.slice(0, 80)); await shot(page, `${c}-${ch}-${lbl}`); };
  await p.send(`QA check - please ignore (${c} ${ch} text)`); await top('after-text');
  await page.locator('input[type=file]').first().setInputFiles(IMG); await page.waitForTimeout(1500); await p.sendButton.click(); await top('after-image');
  require('fs').appendFileSync(D + '/c45-made.txt', nm + '\n');
});
