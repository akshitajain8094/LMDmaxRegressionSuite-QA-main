// Temp: frontend checklist N2-N4 (#1093) on staging 477 (DYY6). Announcements only to Chad; cleaned up at the end.
const fs = require('fs');
const { test, shot, D, errs } = require('./fe');
const AnnouncementsPage = require('../../../pages/AnnouncementsPage');
const B = process.env.API_BASE_URL, ORG = process.env.UI_BASE_URL, A = B + '/lmd/prfsrv/announcements/v1';
const out = (k, v) => { console.log(k, typeof v === 'string' ? v : JSON.stringify(v)); fs.appendFileSync(D + '/ann.txt', k + ' ' + JSON.stringify(v) + '\n'); };
const api = async (h, m, url, body) => { const r = await fetch(url, { method: m, headers: { ...h, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }); let j = {}; try { j = await r.json(); } catch {} return { s: r.status, j }; };
const login = async (e, p, at, st) => { const H = { 'app-type': at, Origin: ORG }; const l = await api(H, 'POST', B + '/lmd/usrsrv/users/v1/user/perf_login', { email: e, password: p }); let h = { ...H, 'x-access-token': l.j.data.token, 'x-access-user': l.j.data.account_id }; if (st) { const s = await api(h, 'GET', B + '/lmd/usrsrv/users/v1/switch_company/' + st); h = { ...H, 'x-access-token': s.j.data.token, 'x-access-user': s.j.data.account_id }; } return h; };
// Text that should be Title Case: flag words of 4+ letters that start lowercase (small words allowed)
const SMALL = new Set(['with', 'from', 'into', 'over', 'than', 'that', 'this', 'your', 'have', 'been', 'will', 'more', 'when']);
const notTitle = (t) => t.split(/\s+/).some((w, i) => /^[a-z]{4,}/.test(w) && !(i > 0 && SMALL.has(w)));
const grab = async (page, where) => {
  const q = async (sel) => (await page.locator(sel).allInnerTexts()).map((x) => x.trim().replace(/\s+/g, ' ')).filter((x) => x && x.length < 60);
  const items = { tabs: await q('[role=tab]'), buttons: await q('button:visible'), headings: await q('h1:visible,h2:visible,h3:visible,h4:visible,h5:visible,h6:visible'), menu: await q('[role=menuitem]:visible'), dialog: await q('[role=dialog] h2:visible,[role=dialog] h6:visible,[role=dialog] button:visible') };
  const bad = {}; for (const [k, v] of Object.entries(items)) { const b = [...new Set(v.filter(notTitle))]; if (b.length) bad[k] = b; }
  const body = await page.locator('body').innerText();
  out('N2 ' + where, { notTitleCase: bad, driveApp: [...new Set(body.match(/LMD Driv\w* app/gi) || [])] });
};

test.skip('N2 Title Case across Announcements', async ({ page }) => {
  test.setTimeout(300000); const e = errs(page); const ap = new AnnouncementsPage(page);
  await page.goto('/v2/dashboard/daily-highlights'); await ap.selectStation('DYY6');
  await ap.openListing(); await page.waitForTimeout(3000); await grab(page, 'listing'); await shot(page, 'N2-listing');
  const sort = page.getByRole('button', { name: /sort|newest|oldest/i }).first();
  if (await sort.isVisible().catch(() => false)) { await sort.click(); await page.waitForTimeout(800); await grab(page, 'sort-menu'); await shot(page, 'N2-sort-menu'); await page.keyboard.press('Escape'); }
  const more = page.locator('button[aria-label*="more" i], button:has(svg[data-testid*="MoreVert"])').first();
  if (await more.isVisible().catch(() => false)) { await more.click(); await page.waitForTimeout(800); await grab(page, 'row-menu'); await shot(page, 'N2-row-menu'); await page.keyboard.press('Escape'); }
  const create = page.getByRole('button', { name: /new announcement|create/i }).first();
  if (await create.isVisible().catch(() => false)) { await create.click(); await page.waitForTimeout(3000); await grab(page, 'create'); await shot(page, 'N2-create'); await page.goBack(); await page.waitForTimeout(2000); }
  const first = page.getByRole('heading').filter({ hasText: /\S/ }).nth(1);
  const ad2 = await login(process.env.ANN_OWNER_EMAIL, process.env.ANN_OWNER_PASSWORD, '2', process.env.ANN_STATION_ID); const fid = (await api(ad2, 'GET', A + '/list?limit=5&sort=newest')).j.data.announcements[0].announcement_id; await ap.openDetails(fid); await page.waitForTimeout(4000);
  out('N2 details url', page.url()); await grab(page, 'details'); await shot(page, 'N2-details');
  for (const t of ['Activity', 'History']) { const tab = page.getByRole('tab', { name: new RegExp(t, 'i') }); if (await tab.isVisible().catch(() => false)) { await tab.click(); await page.waitForTimeout(2000); await grab(page, t); await shot(page, 'N2-' + t); } }
  out('N2 console errors', e);
});

test('N3 detail card for >10 drivers', async ({ page }) => {
  test.setTimeout(240000); const ap = new AnnouncementsPage(page);
  const ad = await login(process.env.ANN_OWNER_EMAIL, process.env.ANN_OWNER_PASSWORD, '2', process.env.ANN_STATION_ID);
  const list = (await api(ad, 'GET', A + '/list?limit=50&sort=newest')).j.data;
  const items = list.announcements || list.items || list || [];
  const n = (x) => { const a = x.audience || {}; return Number(a.recipients ?? a.count ?? a.total ?? a.recipient_count ?? a.sent_to ?? (a.user_ids || a.drivers || []).length ?? 0); };
  out("N3 audience sample", items.slice(0, 3).map((x) => x.audience));
  out('N3 list keys', Object.keys(items[0] || {}));
  const big = items.filter((x) => n(x) > 10).sort((a, b) => n(b) - n(a))[0];
  out('N3 pick', big ? { id: big.announcement_id || big._id, title: big.title, n: n(big) } : 'none with >10 drivers');
  if (!big) return;
  const id = big.announcement_id || big._id;
  await page.goto('/v2/dashboard/daily-highlights'); await ap.selectStation('DYY6'); await ap.openListing(); await page.waitForTimeout(2000);
  out('N3 station', await page.locator('header, body').first().innerText().then((t) => (t.match(/DYY6|AQWA/) || [])[0]));
  await ap.card(big.title).click(); await page.waitForTimeout(1500); await page.waitForTimeout(4000); await shot(page, 'N3-details');
  const body = await page.locator('main, body').first().innerText();
  out('N3 details text', { driversSelected: body.match(/\d+\s+Drivers? Selected/gi), more: body.match(/\+\s?\d+\s+More/gi), comments: body.match(/Comments[^\n]{0,30}/gi) });
  const hist = page.getByRole('tab', { name: /history/i }); if (await hist.isVisible().catch(() => false)) { await hist.click(); await page.waitForTimeout(2500); await shot(page, 'N3-history'); }
  await page.getByRole('tab', { name: /overview/i }).click().catch(() => {}); await page.getByRole('button', { name: /^edit$/i }).first().click().catch(() => {}); await page.waitForTimeout(4000); out('N3 edit url', page.url()); await page.mouse.wheel(0, 5000); await page.waitForTimeout(1000); await shot(page, 'N3-edit-footer');
  const eb = await page.locator('body').innerText(); out('N3 edit text', { driversSelected: eb.match(/\d+\s+Drivers? Selected/gi), more: eb.match(/\+\s?\d+\s+More/gi) });
});

test.skip('N4 earlier comments readable when comments are off', async ({ page }) => {
  test.setTimeout(300000); const ap = new AnnouncementsPage(page); const made = [];
  const ad = await login(process.env.ANN_OWNER_EMAIL, process.env.ANN_OWNER_PASSWORD, '2', process.env.ANN_STATION_ID);
  const dr = await login(process.env.DE, process.env.DP, '3');
  try {
    const chad = (await api(ad, 'GET', B + '/lmd/prfsrv/perf-user/v3/users')).j.data.find((u) => u.role === 'driver' && !u.is_deleted && u.name === process.env.ANN_DRIVER_NAME);
    const body = (t) => ({ title: 'QA N4 ' + t + ' ' + Date.now(), description: 'QA check - please ignore.', audience_type: 'selected', user_ids: [String(chad.id)], comment_mode: 'everyone', acknowledgement_enabled: false, attachment_ids: [] });
    const b1 = body('with comments'); const a1 = (await api(ad, 'POST', A + '/create', { ...b1, request_id: crypto.randomUUID() })).j.data.announcement_id; made.push(a1);
    const ac = (await api(ad, 'POST', A + '/' + a1 + '/comments', { text: 'QA admin comment' })).j.data.comment_id;
    await api(ad, 'POST', A + '/' + a1 + '/comments', { text: 'QA admin reply', reply_to_id: ac });
    await api(dr, 'POST', A + '/driver/' + a1 + '/comments', { text: 'QA driver comment' });
    const off1 = await api(ad, 'PATCH', A + '/update/' + a1, { ...b1, comment_mode: 'off', notify_drivers: false, reset_acknowledgements: false, request_id: crypto.randomUUID() });
    const b2 = body('no comments'); const a2 = (await api(ad, 'POST', A + '/create', { ...b2, comment_mode: 'off', request_id: crypto.randomUUID() })).j.data.announcement_id; made.push(a2);
    out('N4 setup', { a1, a2, off: off1.s });
    await page.goto('/v2/dashboard/daily-highlights'); await ap.selectStation('DYY6');
    await ap.openDetails(a1); await page.waitForTimeout(5000); await page.mouse.wheel(0, 3000); await page.waitForTimeout(1000); await shot(page, 'N4-a-off-with-comments');
    const t = await page.locator('body').innerText();
    const box = await page.locator('textarea:visible, [contenteditable=true]:visible, input[placeholder*="comment" i]:visible').count();
    const reply = await page.getByRole('button', { name: /^reply$/i }).count();
    out('N4 off with comments', { adminComment: t.includes('QA admin comment'), adminReply: t.includes('QA admin reply'), driverComment: t.includes('QA driver comment'), commentBoxes: box, replyButtons: reply, offText: t.match(/comments? (are )?off[^\n]{0,40}/gi) });
    // Delete own comment still works
    const own = page.getByText('QA admin comment', { exact: true }).first();
    const ownBlock = own.locator('xpath=ancestor::*[.//button][1]');
    const del = ownBlock.getByRole('button', { name: /delete/i }).first();
    let delMenu = await del.isVisible().catch(() => false);
    if (!delMenu) { await ownBlock.locator('button').last().click().catch(() => {}); await page.waitForTimeout(800); delMenu = await page.getByRole('menuitem', { name: /delete/i }).isVisible().catch(() => false); out('N4 own comment menu', await page.getByRole('menuitem').allInnerTexts().catch(() => [])); if (delMenu) await page.getByRole('menuitem', { name: /delete/i }).click(); }
    else await del.click();
    if (delMenu) { await page.waitForTimeout(800); await shot(page, 'N4-b-delete-confirm'); await page.getByRole('dialog').getByRole('button', { name: /delete/i }).click().catch(() => {}); await page.waitForTimeout(2500); }
    out('N4 delete own', { deleteOffered: delMenu, stillThere: (await page.locator('body').innerText()).includes('QA admin comment') });
    await shot(page, 'N4-c-after-delete');
    await ap.openDetails(a2); await page.waitForTimeout(5000); await page.mouse.wheel(0, 3000); await page.waitForTimeout(1000); await shot(page, 'N4-d-off-no-comments');
    const t2 = await page.locator('body').innerText();
    out('N4 off no comments', { offText: t2.match(/[^\n]*comments? (are )?(turned )?off[^\n]{0,60}/gi), editButton: await page.getByRole('button', { name: /edit/i }).count(), boxes: await page.locator('textarea:visible').count() });
  } finally { for (const id of made) out('N4 cleanup ' + id, (await api(ad, 'DELETE', A + '/' + id)).s); }
});
