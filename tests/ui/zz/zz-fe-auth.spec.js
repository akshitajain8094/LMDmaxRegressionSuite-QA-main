const { test } = require('@playwright/test');
const SmsChatPage = require('../../../pages/SmsChatPage');
test('auth', async ({ page }) => { test.setTimeout(300000); await new SmsChatPage(page).login(); await page.waitForTimeout(3000);
  await page.context().storageState({ path: process.env.FE_OUT + '/state.json' }); console.log('saved', page.url()); });
