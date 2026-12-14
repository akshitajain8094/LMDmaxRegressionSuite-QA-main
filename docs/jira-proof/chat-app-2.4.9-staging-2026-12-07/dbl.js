const L = require('./lib')(process.argv[2]); const { log, call, fd, sleep, TAG, U, P } = L; const XS = { 'x-stations-check': '578' };
const raw = async (m, p, b, json) => { const r = await fetch(P + p, { method: m, headers: { ...L.S.h, ...XS, ...(json ? { 'Content-Type': 'application/json' } : {}) }, body: json ? JSON.stringify(b) : b }); return r.status; };
(async () => { await L.login('578'); await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'active', id: [41556], type: 'single' });
  try { const name = 'QA dbl ' + Date.now(); await raw('POST', '/messages/v3/create_broadcast', fd({ broadcastName: name, receiverList: JSON.stringify([{ driver_id: '41556', name: 'QA', stations: ['578'] }, { driver_id: '40136', name: 'AL', stations: ['578'] }]), message: TAG })); await sleep(3000);
    const bid = ((await call('GET', '/messages/v5/get_message_head?offset=0&limit=40&station_ids=578&filter=broadcast_lists')).j.data || []).find((x) => String(x.name || '').includes(name))?.broadcast_id; const out = [];
    for (let i = 0; i < 5; i++) { const send = () => raw('POST', '/messages/v3/broadcast', fd({ message: `${TAG} (dbl ${i})`, broadcast_id: bid })); out.push((await Promise.all([send(), send()])).join('+')); await sleep(1500); }
    log(`  app-type ${process.env.APP_TYPE} double send x5 (same text, at the same time): ${out.join(' | ')}`);
    await raw('PATCH', '/messages/v3/delete_broadcast', { list: [bid] }, true);
  } finally { await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'inactive', id: [41556], type: 'single' }); } })();
