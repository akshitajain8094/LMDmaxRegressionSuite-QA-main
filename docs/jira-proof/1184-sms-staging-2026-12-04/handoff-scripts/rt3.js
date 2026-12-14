const fs = require('fs'); const OUT = process.argv[2]; const L = require('./lib')(OUT); const { log, call, fd, sh, sleep, TAG, U } = L;
const XS = { 'x-stations-check': '477' }; const R = {}; const rec = (k, v) => { R[k] = v; log(`  ${k}: ${sh(JSON.stringify(v)).slice(0, 300)}`); };
const pk = (r) => ({ s: r.s, msg: r.j.message, d: sh(JSON.stringify(r.j.data ?? null)).slice(0, 160) });
const CHAD = { driver_id: '33256', name: 'Chad Elnahal', transporter_id: 'A3D7TKWA5X4ZCT', netradyne_id: 'scsc' }, QA = { driver_id: '41556', name: 'QA Refused 94470', transporter_id: '', netradyne_id: '' };
(async () => {
  await L.login('477'); log(`\n=== retest M13 + M3 ${new Date().toISOString()}`); const day = new Date().toISOString().slice(0, 10);
  rec('41556 active', (await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'active', id: [41556], type: 'single' })).s);
  try {
    const ins = (ty, ids) => call('POST', '/dashboard/v1/' + ty, { ...(ty === 'send_insights_message' ? { start: day, end: day } : { start: 202648, end: 202648 }), report_name: 'netradyneReport', driver_list: ids.map((d) => ({ driver_id: d.driver_id, netradyne_id: d.netradyne_id, transporter_id: d.transporter_id, driver_name: d.name })), template: `${TAG} (insight) Hi \${name}`, category: 'speeding', metric_name: 'speeding', channels: ['sms'] }, XS);
    for (const ty of ['send_insights_message', 'send_insights_message_weekly']) for (const [k, ids] of [['mixed', [CHAD, QA]], ['refused', [QA]]]) rec(`M13 ${ty} ${k}`, pk(await ins(ty, ids)));
  } finally { rec('41556 inactive', (await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'inactive', id: [41556], type: 'single' })).s); }
  // M3
const c = await call('POST', '/e-signature/v2/create', fd({ e_sign_data: JSON.stringify([{ status: 'sent', key: 'QaM3' + Date.now(), driver_id: '33256', driver_name: 'Chad Elnahal', report_date: '2026-12-05', report_type: 'write-up', title: 'QA M3 resend link', violation: ['Speeding'], notes: '<p>QA check - please ignore</p>', message: `${TAG} (M3 write-up) Link :- \${link}`, sent_from: 'message' }]), channels: '["sms"]' }));
  const id = (c.j.data || [])[0]?._id; rec('M3 write-up create', { s: c.s, msg: c.j.message, id }); await sleep(5000);
  const before = new Date().toISOString();
  const rl = await call('GET', `/messages/v2/resend_link/33256/${id}`); rec('M3 resend_link', pk(rl)); await sleep(8000);
  const rows = ((await call('GET', '/messages/v3/get_message?driver_id=33256&offset=0&limit=6')).j.data || []).filter((m) => m.created_at >= before && !m.is_driver);
  rec('M3 new texts in Chad thread after resend_link', rows.map((m) => `${sh(m.message).slice(0, 50)} | ${m.status}`));
  if (id) rec('M3 delete write-up', (await call('DELETE', '/e-signature/v1/' + id)).s);
  fs.writeFileSync(OUT + '/retest-m13-m3.json', JSON.stringify(R, null, 1));
})().catch((e) => log('CRASH ' + e.stack));
