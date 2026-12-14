const { test } = require('@playwright/test');
const AnnouncementsPage = require('../../../pages/AnnouncementsPage');
test('auth ann DYY6', async ({ page }) => { test.setTimeout(240000); const ap = new AnnouncementsPage(page); await ap.open(); await page.waitForTimeout(3000);
  await page.context().storageState({ path: process.env.FE_OUT + '/state-ann.json' }); console.log('saved', page.url(), await ap.stationButton.innerText()); });
