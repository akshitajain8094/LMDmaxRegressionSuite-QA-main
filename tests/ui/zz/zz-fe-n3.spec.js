// Temp: N3 (#1093) detail card for an announcement to 82 drivers ("safety policy", 477). Read-only.
const { test, shot, D } = require('./fe');
test.use({ storageState: D + '/state-ann.json' });
const AnnouncementsPage = require('../../../pages/AnnouncementsPage');
const ID = '6af40ba27278298defcf4dc4';
const nav = (page, path) => page.evaluate((p) => { history.pushState({}, '', p); dispatchEvent(new PopStateEvent('popstate')); }, path);
test('N3', async ({ page }) => {
  test.setTimeout(180000); const ap = new AnnouncementsPage(page);
  await ap.openListing(); await page.waitForTimeout(2000); console.log('station', await ap.stationButton.innerText());
  await nav(page, '/announcements/' + ID); await page.waitForTimeout(5000); await shot(page, 'N3-details');
  const t = await page.locator('body').innerText();
  console.log('N3 details', JSON.stringify({ selected: t.match(/[^\n]*Selected[^\n]*/gi), more: t.match(/[^\n]*\+\s?\d+[^\n]*/g), comments: t.match(/[^\n]*Comments?[^\n]*/gi) }));
  const h = page.getByRole('tab', { name: /history/i }); await h.click(); await page.waitForTimeout(2500); await shot(page, 'N3-history');
  console.log('N3 history', JSON.stringify((await page.locator('body').innerText()).match(/[^\n]*(drivers?|selected|\+\s?\d+)[^\n]*/gi)?.slice(0, 8)));
  await nav(page, '/announcements/' + ID + '/edit'); await page.waitForTimeout(5000); await page.mouse.wheel(0, 6000); await page.waitForTimeout(1000); await shot(page, 'N3-edit-footer');
  console.log('N3 edit', JSON.stringify((await page.locator('body').innerText()).match(/[^\n]*(selected|\+\s?\d+ more)[^\n]*/gi)));
});
