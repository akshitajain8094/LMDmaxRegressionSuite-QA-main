// M3: write-up for Chad, then resend (reachable). Usage: node m3.js <out> create | resend <id> <label>
const fs = require('fs'); const L = require('./lib')(process.argv[2]); const { log, call, fd, sh, sleep, TAG } = L; const [mode, wid, lab] = process.argv.slice(3);
(async () => { await L.login('477'); log(`\n=== M3 ${mode} ${lab ?? ''} ${new Date().toISOString()}`);
  let id = wid;
  if (mode === 'create') { const c = await call('POST', '/e-signature/v2/create', fd({ e_sign_data: JSON.stringify([{ status: 'sent', key: 'QaM3' + Date.now(), driver_id: '33256', driver_name: 'Chad Elnahal', report_date: '2026-12-05', report_type: 'write-up', title: 'QA M3 resend link', violation: ['Speeding'], notes: '<p>QA check - please ignore</p>', message: `${TAG} (M3 write-up) Link :- \${link}`, sent_from: 'message' }]), channels: '["sms"]' }));
    id = (c.j.data || [])[0]?._id; log(`  create: ${c.s} ${c.j.message} failed_records ${JSON.stringify(c.j.failed_records)} id ${id}`); fs.writeFileSync(process.argv[2] + '/m3id.txt', id); await sleep(4000); }
  const before = new Date().toISOString();
  const rl = await call('GET', `/messages/v2/resend_link/33256/${id}`); log(`  resend_link GET /messages/v2/resend_link/33256/${id}: ${rl.s} ${rl.j.message ?? ''} ${sh(rl.t).slice(0, 200)}`);
  await sleep(5000);
  const er = await call('POST', '/e-signature/v2/resend', { _id: id, channels: ['sms'] }); log(`  e-sign resend: ${er.s} ${er.j.message} failed_records ${JSON.stringify(er.j.failed_records ?? null)}`);
  await sleep(7000);
  const rows = ((await call('GET', '/messages/v3/get_message?driver_id=33256&offset=0&limit=6')).j.data || []).filter((m) => m.created_at >= before && !m.is_driver);
  rows.forEach((m) => log(`  Chad thread new: "${sh(m.message).slice(0, 60)}" | ${m.status} | ${m.category} | ${sh(m.error_message ?? '')}`)); if (!rows.length) log('  Chad thread: nothing new sent');
})();
