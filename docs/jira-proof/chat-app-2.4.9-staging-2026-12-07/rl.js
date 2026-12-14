// Rate-limit check as given app-type: 40 single sends to 41556, 15 broadcast creates + 25 sends to 41556+Allister. No real texts.
const fs = require('fs'); const OUT = process.argv[2]; const L = require('./lib')(OUT); const { log, call, fd, sleep, TAG, U, P } = L; const XS = { 'x-stations-check': '578' };
const raw = async (m, p, b, json) => { const r = await fetch(P + p, { method: m, headers: { ...L.S.h, ...XS, ...(json ? { 'Content-Type': 'application/json' } : {}) }, body: json ? JSON.stringify(b) : b }); let j = {}; try { j = await r.json(); } catch {} return { s: r.status, msg: j.message, ra: r.headers.get('retry-after') }; };
const rl = JSON.stringify([{ driver_id: '41556', name: 'QA Refused 94470', stations: ['578'] }, { driver_id: '40136', name: 'Allister Allman', stations: ['578'] }]);
const tally = (a) => Object.entries(a.reduce((o, r) => ((o[r.s] = (o[r.s] || 0) + 1), o), {})).map(([k, v]) => `${k}x${v}`).join(' ');
(async () => { await L.login('578'); log(`\n=== rate limit app-type ${process.env.APP_TYPE} ${new Date().toISOString()}`); const made = [];
  log('  41556 active ' + (await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'active', id: [41556], type: 'single' })).s);
  try {
    const a = []; for (let i = 0; i < 40; i++) { a.push(await raw('POST', '/messages/v3/send_message', fd({ message: `${TAG} (rl ${i})`, to: '41556' }))); if (a.at(-1).s === 429) break; }
    log(`  single send x${a.length}: ${tally(a)} ${a.find((x) => x.s === 429) ? JSON.stringify(a.find((x) => x.s === 429)) : ''}`);
    const c = []; let first; for (let i = 0; i < 15; i++) { const nm = 'QA rl ' + Date.now(); c.push(await raw('POST', '/messages/v3/create_broadcast', fd({ broadcastName: nm, receiverList: rl, message: `${TAG} (rl create)` }))); if (c.at(-1).s === 429) break; }
    log(`  broadcast create x${c.length}: ${tally(c)} ${c.find((x) => x.s === 429) ? JSON.stringify(c.find((x) => x.s === 429)) : ''}`);
    await sleep(3000); const heads = ((await call('GET', '/messages/v5/get_message_head?offset=0&limit=60&station_ids=578&filter=broadcast_lists')).j.data || []).filter((x) => String(x.name || '').startsWith('QA rl ')); heads.forEach((h) => made.push(h.broadcast_id));
    first = made[0]; const s = []; if (first) for (let i = 0; i < 25; i++) { s.push(await raw('POST', '/messages/v3/broadcast', fd({ message: `${TAG} (rl send ${i})`, broadcast_id: first }))); if (s.at(-1).s === 429) break; }
    log(`  broadcast send x${s.length}: ${tally(s)} ${s.find((x) => x.s === 429) ? JSON.stringify(s.find((x) => x.s === 429)) : ''}`);
  } finally {
    if (made.length) log('  cleanup delete ' + made.length + ': ' + (await raw('PATCH', '/messages/v3/delete_broadcast', { list: made }, true)).s);
    log('  41556 inactive ' + (await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'inactive', id: [41556], type: 'single' })).s);
  } })().catch((e) => log('CRASH ' + e.stack));
