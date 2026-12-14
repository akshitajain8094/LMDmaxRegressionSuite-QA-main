// Blank upload for every daily/weekly report on staging AQWA 578, then re-upload the original (restore + proves the key).
const fs = require('fs'), path = require('path'); const OUT = process.argv[2]; const L = require('./lib')(OUT); const { log, P } = L;
const ROOT = 'C:/Users/Softsensor/Downloads/LMDmaxRegressionSuite-QA-main/'; const RF = ROOT + 'test-files/reports/';
const { readXlsx, xlsxBuffer } = require(ROOT + 'api/xlsx.js');
const TINY_PDF = ROOT + 'docs/jira-proof/batch-W-R-D-E-staging-2026-12-02/E2-files/2-not-a-scorecard_US_PAYA_DYY6_Week42_2026_en_DSPScorecard.pdf';
const BL = OUT + '/blank-files'; fs.mkdirSync(BL, { recursive: true });
const one = (d) => { const f = fs.readdirSync(RF + d)[0]; return RF + d + '/' + f; };
const R = [
  ['daily', 'negative_customer_feedback_daily_report', one('cdf-daily'), '2026-10-20'],
  ['daily', 'quality_report', one('daily-quality'), '2026-10-20'],
  ['daily', 'quality_rts_report', one('quality-rts'), '2026-10-20'],
  ['daily', 'safety_report', one('safety'), '2026-10-20'],
  ['daily', 'working_device_report', one('working-device'), '2026-10-20'],
  ['daily', 'all_alert_report', one('all-alert'), '2026-10-20'],
  ['daily', 'dvic_report', one('dvic'), '2026-10-21'],
  ['weekly', 'scorecard_report', RF + 'scorecard/US_PAYA_DYY6_Week42_2026_en_DSPScorecard.pdf', '202642'],
  ['weekly', 'pod_report', one('pod'), '202642'],
  ['weekly', 'da_weekly_overview_report', one('da-weekly-overview'), '202642'],
  ['weekly', 'negative_customer_feedback_report', one('negative-cdf-weekly'), '202642'],
  ['weekly', 'tenure_report', one('tenure'), '202642'],
  ['daily', 'delivery_concessions', one('delivery-concessions'), '2026-10-20'],
];
const isId = (v) => /^A[0-9A-Z]{10,14}$/i.test(String(v).trim());
const blankOf = (file) => { const name = path.basename(file), ext = path.extname(file).toLowerCase(), out = BL + '/' + name;
  if (ext === '.csv') { const first = fs.readFileSync(file, 'utf8').split(/\r?\n/)[0]; fs.writeFileSync(out, first + '\r\n'); }
  else if (ext === '.xlsx') { const rows = readXlsx(file); let i = rows.findIndex((r) => r.some(isId)); const h = rows.findIndex((r) => r[0] === 'S.No'); if (h >= 0) i = h + 1; fs.writeFileSync(out, xlsxBuffer(rows.slice(0, i < 0 ? 1 : i))); }
  else fs.copyFileSync(TINY_PDF, out);
  return out; };
const mime = (f) => ({ '.csv': 'text/csv', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.pdf': 'application/pdf' })[path.extname(f).toLowerCase()];
const up = async (type, report, file, when) => { const f = new FormData(); f.append('file', new Blob([fs.readFileSync(file)], { type: mime(file) }), path.basename(file)); f.append('report_name', report); f.append(type === 'daily' ? 'date' : 'week_number', when); f.append('replace', 'true');
  const r = await fetch(P + '/extract/v3/' + type, { method: 'POST', headers: L.S.h, body: f }); const t = await r.text(); let m = t; try { m = JSON.parse(t).message; } catch {} return { s: r.status, m: String(m).slice(0, 170) }; };
(async () => { log('\n=== blank upload, all reports ' + new Date().toISOString() + ' (AQWA 578)'); await L.login('578'); const res = [];
  for (const [type, report, file, when] of R) {
    const b = blankOf(file); const blank = await up(type, report, b, when); const orig = await up(type, report, file, when);
    res.push({ type, report, when, blank, restore: orig }); log(`  ${type} ${report} ${when}: BLANK ${blank.s} ${blank.m} || original ${orig.s} ${orig.m}`);
  }
  { const E = ROOT + 'docs/jira-proof/1184-sms-staging-2026-12-04/jira-drafts/16-BLANK-UPLOAD/blank-files/Report-Daily-2026-12-07.csv'; const r = await up('daily', 'e_mentor_report', E, '2026-12-07'); res.push({ type: 'daily', report: 'e_mentor_report', when: '2026-12-07', blank: r, restore: 'none (no data before)' }); log('  daily e_mentor_report 2026-12-07 EMPTY 0-byte: ' + r.s + ' ' + r.m); }
  fs.writeFileSync(OUT + '/blank-all.json', JSON.stringify(res, null, 1));
})().catch((e) => log('CRASH ' + e.stack));
