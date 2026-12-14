// temp helper for the frontend checklist run
const { test: base, expect } = require('@playwright/test');
const D = process.env.FE_OUT;
const test = base.extend({});
test.use({ storageState: D + '/state.json' });
const shot = (page, n) => page.screenshot({ path: `${D}/${n}.png` });
const errs = (page) => { const e = []; page.on('console', (m) => m.type() === 'error' && e.push(m.text().slice(0, 160))); page.on('pageerror', (x) => e.push('PAGEERROR ' + String(x).slice(0, 160))); return e; };
module.exports = { test, expect, D, shot, errs };
