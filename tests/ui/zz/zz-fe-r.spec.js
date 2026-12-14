// Temp: frontend checklist R1-R4 (#1281 #1285 #1307) on staging. No message is sent (driver picker only).
const fs = require('fs');
const { test, shot, D, errs } = require('./fe');
const out = (k, v) => { console.log(k, JSON.stringify(v)); fs.appendFileSync(D + '/r.txt', k + ' ' + JSON.stringify(v) + '\n'); };
const spinners = (page) => page.locator('[role=progressbar]:visible, .MuiCircularProgress-root:visible').count();
const openCustom = async (page) => { await page.goto('/report/custom?nav_key=1', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(9000); };
const tick = async (page, re) => {
  const ok = await page.evaluate((src) => {
    const rx = new RegExp(src); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const els = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) if (rx.test(n.textContent.trim()) && n.parentElement.offsetParent) els.push(n.parentElement);
    for (const el of els) { let p = el; for (let i = 0; i < 6 && p; i++, p = p.parentElement) { const cb = p.querySelector('input[type=checkbox], input[type=radio], [role=checkbox], [role=radio]'); if (cb) { cb.click(); return { checked: cb.checked ?? cb.getAttribute('aria-checked') }; } } }
    return null;
  }, re.source);
  out('tick ' + re.source, ok); await page.waitForTimeout(700);
};
const pickPod = async (page) => { await page.getByText(/^POD Report/).first().click(); await page.waitForTimeout(800); await tick(page, /^Opportunities$/); await tick(page, /^Success$/); };
const NOISE = /collect|count|unread|notification|message_head|policy|permissions|company|socket|filter_list|report_list|perf-user|driver_list|threshold/;
const apply = async (page) => { const rq = []; const h = (r) => { if (['xhr', 'fetch'].includes(r.resourceType()) && !NOISE.test(r.url())) rq.push(r.url()); }; page.on('request', h); await page.getByRole('button', { name: 'Apply Filter' }).click(); await page.waitForTimeout(12000); page.off('request', h); return rq; };
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

test('R1 custom table stops loading on errors', async ({ page }) => {
  test.setTimeout(300000); const e = errs(page);
  await openCustom(page); await pickPod(page); const rq = await apply(page);
  out('R1 normal apply', { requests: rq.map((u) => u.replace(/https:\/\/[^/]+/, '').slice(0, 140)), rows: await page.locator('tbody tr').count(), url: page.url() }); await shot(page, 'R1-0-normal');
  if (!rq.length) { out('R1', 'no data request on Apply: cannot simulate'); return; }
  const RX = new RegExp(esc(new URL(rq[rq.length - 1]).pathname));
  const modes = [['blocked', (r) => r.abort()], ['500', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"success":false,"message":"QA forced error"}' })]];
  for (const [tag, handler] of modes) {
    await page.route(RX, handler); await openCustom(page); await pickPod(page);
    await page.getByRole('button', { name: 'Apply Filter' }).click(); await page.waitForTimeout(20000);
    out('R1 ' + tag, { path: RX.source, spinnersAfter20s: await spinners(page), rows: await page.locator('tbody tr').count(), pageErrors: e.filter((x) => /PAGEERROR/.test(x)) }); await shot(page, 'R1-' + tag);
    await page.unroute(RX);
  }
});

test('R2 date filter survives a failed filter request', async ({ page }) => {
  test.setTimeout(300000); const e = errs(page); const FL = /custom_report\/v2\/filter_list/;
  for (const [tag, h] of [['abort', (r) => r.abort()], ['500', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"success":false,"message":"QA forced error"}' })]]) {
    await page.route(FL, h); await openCustom(page); await page.waitForTimeout(21000);
    out('R2 filter_list ' + tag + ' after 30s', { spinner: await page.locator('.MuiCircularProgress-root:visible, [role=progressbar]:visible, svg circle:visible').count(), applyBtn: await page.getByRole('button', { name: /apply filter/i }).count(), weeklyRadio: await page.getByRole('radio', { name: 'Weekly' }).count(), pageErrors: e.filter((x) => /PAGEERROR/.test(x)) });
    await shot(page, 'R2-x-' + tag); await page.unroute(FL);
  }
  if (process.env.R2_ONLY) return;
  await page.route(FL, (r) => r.abort());
  await openCustom(page); await shot(page, 'R2-a-weekly-blocked');
  const tf = async () => (await page.locator('input:visible').evaluateAll((xs) => xs.map((x) => x.value).filter(Boolean))).slice(0, 4);
  out('R2 weekly blocked', { blank: (await page.locator('body').innerText()).trim().length < 50, timeFrame: await tf(), applyButtons: await page.getByRole('button', { name: 'Apply Filter' }).count(), pageErrors: e.filter((x) => /PAGEERROR/.test(x)) });
  await tick(page, /^Daily$/); await page.waitForTimeout(5000); await shot(page, 'R2-b-daily-blocked');
  out('R2 daily blocked', { blank: (await page.locator('body').innerText()).trim().length < 50, timeFrame: await tf(), pageErrors: e.filter((x) => /PAGEERROR/.test(x)) });
  // choose a date by hand from the picker
  const cal = page.locator('button:has(svg[data-testid*="Calendar"]), [aria-label*="calendar" i], [aria-label*="choose date" i]').first();
  if (await cal.count()) { await cal.click(); await page.waitForTimeout(1200); await shot(page, 'R2-c-picker'); const day = page.getByRole('gridcell', { name: /^1$/ }).or(page.getByRole('button', { name: /^1$/ })).first(); await day.click().catch(() => {}); await page.waitForTimeout(800); }
  out('R2 picked', { timeFrame: await tf() });
  await page.unroute(FL);
  await tick(page, /^Weekly$/); await page.waitForTimeout(3000); await pickPod(page); await page.getByRole('button', { name: 'Apply Filter' }).click(); await page.waitForTimeout(12000);
  out('R2 after unblock + apply', { spinners: await spinners(page), rows: await page.locator('tbody tr').count(), url: page.url() }); await shot(page, 'R2-d-after-apply');
});

const pickerFlow = async (page, tag) => {
  const send = page.getByRole('button', { name: /^send( message)?$/i }).first();
  out(tag + ' buttons', await page.getByRole('button').evaluateAll((xs) => xs.map((x) => x.innerText.trim()).filter(Boolean).slice(0, 25)));
  if (!(await send.count())) { out(tag, 'no Send button'); return; }
  const e = errs(page);
  const open = async () => { await send.locator('xpath=following-sibling::button[1]').click({ timeout: 10000 }).catch((x) => out(tag + ' arrow', String(x).slice(0, 120))); await page.waitForTimeout(800); await page.getByText('SMS Chat', { exact: true }).last().click({ timeout: 10000 }).catch((x) => out(tag + ' sms item', String(x).slice(0, 120))); await page.waitForTimeout(3000); };
  await open(); await shot(page, tag + '-a-open');
  const dlg = page.getByRole('dialog').last();
  const count = async () => ((await dlg.innerText().catch(() => '')).match(/[^\n]*\d+[^\n]*(selected|drivers?)[^\n]*|[^\n]*(selected|drivers?)[^\n]*\d+[^\n]*/gi) || []).slice(0, 4);
  const boxes = dlg.locator('input[type=checkbox]'); const n = await boxes.count();
  for (let i = 1; i < Math.min(n, 4); i++) await boxes.nth(i).check({ force: true }).catch(() => {});
  await page.waitForTimeout(800);
  out(tag + ' selected 3', { checkboxes: n, checked: await dlg.locator('input[type=checkbox]:checked').count(), countText: await count() }); await shot(page, tag + '-b-selected');
  const rm = dlg.getByRole('button', { name: /remove all/i });
  if (await rm.count()) { await rm.first().click(); await page.waitForTimeout(800); }
  out(tag + ' Remove All', { found: await rm.count(), checked: await dlg.locator('input[type=checkbox]:checked').count(), countText: await count() }); await shot(page, tag + '-c-removed');
  for (let i = 1; i < Math.min(n, 3); i++) await boxes.nth(i).check({ force: true }).catch(() => {});
  const x = dlg.getByRole('button', { name: /close/i }).or(dlg.locator('button:has(svg[data-testid*="Close"])')).first();
  if (await x.count()) await x.click(); else await page.keyboard.press('Escape');
  await page.waitForTimeout(1200); await open();
  out(tag + ' reopened', { checked: await page.getByRole('dialog').last().locator('input[type=checkbox]:checked').count(), countText: await count(), pageErrors: e.filter((y) => /PAGEERROR/.test(y)) }); await shot(page, tag + '-d-reopened');
  await page.keyboard.press('Escape');
};

test('R3 Send Message selection in a custom report', async ({ page }) => {
  test.setTimeout(300000);
  await openCustom(page); await pickPod(page); await apply(page);
  await pickerFlow(page, 'R3');
});

test('R4 Send Message in Negative Customer Feedback', async ({ page }) => {
  test.setTimeout(300000);
  await page.goto('/report/weekly/negative_customer_feedback_report?nav_key=1', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(9000);
  await pickerFlow(page, 'R4');
});
