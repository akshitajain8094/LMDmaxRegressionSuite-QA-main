// Retest sends: Chad 33256 (real) + 41556 (fake 555, not allowlisted). 41556 activated then set inactive again.
const fs = require('fs'); const OUT = process.argv[2]; const L = require('./lib')(OUT); const { log, call, sh, sleep, TAG, U } = L;
const XS = { 'x-stations-check': '477' }; const R = {}; const rec = (k, v) => { R[k] = v; log(`  ${k}: ${sh(JSON.stringify(v)).slice(0, 300)}`); };
const pk = (r) => ({ s: r.s, msg: r.j.message, ...(r.j.failed_records ? { failed: r.j.failed_records } : {}) });
const CHAD = { driver_id: '33256', name: 'Chad Elnahal' }, QA = { driver_id: '41556', name: 'QA Refused 94470' };
const SETS = [['mixed', [CHAD, QA]], ['refused', [QA]]];
(async () => {
  await L.login('477'); log(`\n=== retest sends ${new Date().toISOString()}`);
  rec('41556 active', (await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'active', id: [41556], type: 'single' })).s);
  try {
    const v5 = (u, ids) => call('POST', u, { data: { send_option: ['sms'], drivers: ids.map((d) => ({ driver_id: d.driver_id, message: `${TAG} (${u.split('/').pop()})` })) } }, XS);
    for (const u of ['/messages/v5/bulk_send_messages_to_drivers', '/messages/v5/assignment_message', '/messages/v5/quick_bulk_messages', '/messages/v5/callout_message'])
      for (const [k, ids] of SETS) rec(`${u.split('/').pop()} ${k}`, pk(await v5(u, ids)));
    for (const [u, body] of [['/custom_report/v2/bulk_message', (ids) => ({ list: ids.map((d) => ({ driver_id: d.driver_id, message: `${TAG} (custom bulk)` })), dynamic_routing: false })],
      ['/messages/v2/eoc/bulk_message', (ids) => ({ eocList: ids.map((d) => ({ driver_id: d.driver_id, message: `${TAG} (eoc bulk)` })), dynamic_routing: false })]])
      for (const [k, ids] of SETS) rec(`${u} ${k}`, pk(await call('POST', u, body(ids), XS)));
    const day = new Date().toISOString().slice(0, 10);
    const ins = (ty, ids) => call('POST', '/dashboard/v1/' + ty, { report_name: 'QA', driver_list: ids.map((d) => ({ driver_id: d.driver_id, name: d.name, driver_name: d.name })), template: `${TAG} (insight)`, category: 'safety', metric_name: 'speeding', channels: ['sms'], week_number: 202648, date: day, start_date: day, end_date: day, start_week: 202648, end_week: 202648 }, XS);
    for (const ty of ['send_insights_message', 'send_insights_message_weekly']) for (const [k, ids] of SETS) rec(`M13 ${ty} ${k}`, pk(await ins(ty, ids)));
  } finally {
    rec('41556 inactive', (await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'inactive', id: [41556], type: 'single' })).s);
  }
  fs.writeFileSync(OUT + '/retest-sends.json', JSON.stringify(R, null, 1));
})().catch((e) => log('CRASH ' + e.stack));
