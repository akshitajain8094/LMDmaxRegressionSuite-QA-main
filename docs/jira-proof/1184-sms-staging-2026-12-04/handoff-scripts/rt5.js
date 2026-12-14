// UI-Retry setup: partly-sent broadcast (Chad + 41556) on 578. mode: make | clean <bid>
const fs = require('fs'); const OUT = process.argv[2]; const L = require('./lib')(OUT); const { log, call, fd, sleep, TAG, U } = L; const [mode, bid0] = process.argv.slice(3);
(async () => { await L.login('578'); const XS = { 'x-stations-check': '578' };
  if (mode === 'make') {
    log('  41556 active ' + (await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'active', id: [41556], type: 'single' })).s);
    const name = 'QA Retry ' + Date.now(); const rl = JSON.stringify([{ driver_id: '33256', name: 'Chad Elnahal', stations: ['578'] }, { driver_id: '41556', name: 'QA Refused 94470', stations: ['578'] }]);
    const c = await call('POST', '/messages/v3/create_broadcast', fd({ broadcastName: name, receiverList: rl, message: `${TAG} (Retry UI retest)` }), XS); log('  create ' + c.s + ' ' + c.j.message); await sleep(5000);
    const h = ((await call('GET', '/messages/v5/get_message_head?offset=0&limit=40&station_ids=578&filter=broadcast_lists')).j.data || []).find((x) => String(x.name || '').includes(name));
    log('  bid ' + h?.broadcast_id); fs.writeFileSync(OUT + '/bid.txt', String(h?.broadcast_id));
  } else {
    log('  delete ' + (await call('PATCH', '/messages/v3/delete_broadcast', { list: [bid0] }, XS)).s);
    log('  41556 inactive ' + (await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'inactive', id: [41556], type: 'single' })).s);
  } })().catch((e) => log('CRASH ' + e.stack));
