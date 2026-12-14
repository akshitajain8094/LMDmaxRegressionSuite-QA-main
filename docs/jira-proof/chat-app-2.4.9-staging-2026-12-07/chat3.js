// Re-run of non-blocked chat-app items (app-type 6, 578). Only M-17 texts Chad (1 text). 41556 active during run, inactive after.
const fs = require('fs'); const OUT = process.argv[2]; const L = require('./lib')(OUT); const { log, call, fd, sh, sleep, TAG, U, P } = L;
const ST = '578', XS = { 'x-stations-check': ST }; const R = {};
const pk = (r) => ({ s: r.s, msg: r.j?.message, ...(r.j?.reason ? { reason: r.j.reason } : {}), ...(r.ra ? { retry_after: r.ra } : {}), ...(r.j?.data?.responses ? { per_driver: r.j.data.responses.map((x) => `${x.driver_id}:${x.success ? 'ok' : 'failed'}`) } : {}), ...(r.j?.data?.totalSent !== undefined ? { totalSent: r.j.data.totalSent } : {}) });
const rec = (k, v) => { R[k] = v; log(`  ${k}: ${sh(JSON.stringify(v)).slice(0, 330)}`); };
const raw = async (method, path, body, json) => { const r = await fetch(P + path, { method, headers: { ...L.S.h, ...XS, ...(json ? { 'Content-Type': 'application/json' } : {}) }, body: json ? JSON.stringify(body) : body }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch { j = { message: t.slice(0, 120) }; } return { s: r.status, j, ra: r.headers.get('retry-after') }; };
const CHAD = { driver_id: '33256', name: 'Chad Elnahal' }, QA = { driver_id: '41556', name: 'QA Refused 94470' }, AL = { driver_id: '40136', name: 'Allister Allman' };
const rl = (ds) => JSON.stringify(ds.map((d) => ({ driver_id: d.driver_id, name: d.name, stations: [ST] })));
const made = { v3: [], sec: [] }; const tally = (a) => Object.entries(a.reduce((o, r) => ((o[r.s] = (o[r.s] || 0) + 1), o), {})).map(([k, v]) => `${k}x${v}`).join(' ');
const head = async (sec, name) => ((await call('GET', sec ? `/messages_secondary/v2/get_message_head?offset=0&limit=60&station_ids=${ST}` : `/messages/v5/get_message_head?offset=0&limit=60&station_ids=${ST}&filter=broadcast_lists`)).j.data || []).find((x) => String(x.name || '').includes(name))?.broadcast_id;
const create = async (sec, label, ds) => { const name = `QA rr ${label} ${Date.now()}`; const r = await raw('POST', sec ? '/messages_secondary/v1/create_broadcast' : '/messages/v3/create_broadcast', fd({ broadcastName: name, receiverList: rl(ds), message: `${TAG} (${label})` })); await sleep(3000); const bid = await head(sec, name); if (bid) made[sec ? 'sec' : 'v3'].push(bid); return { r, bid }; };
const msgs = async (sec, bid) => ((await call('GET', `/${sec ? 'messages_secondary/v1' : 'messages/v3'}/get_broadcast_messages?broadcast_id=${bid}&offset=0&limit=5`)).j.data || []);
const key = (bid, m) => ({ broadcast_id: bid, broadcast_msg_id: m.broadcast_msg_id ?? m._id });
const bsend = (sec, bid, label) => raw('POST', sec ? '/messages_secondary/v1/broadcast' : '/messages/v3/broadcast', fd({ message: `${TAG} (${label})`, broadcast_id: bid }));
const resend = (sec, body) => raw('POST', sec ? '/messages_secondary/v1/resend_broadcast' : '/messages/v3/resend_broadcast', body, true);
(async () => {
  await L.login(ST); log(`\n=== chat app re-run (app-type ${process.env.APP_TYPE}) ${new Date().toISOString()}`);
  rec('41556 active', (await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'active', id: [41556], type: 'single' })).s);
  try {
    rec('M-02 single send, not reachable (41556)', pk(await raw('POST', '/messages/v3/send_message', fd({ message: `${TAG} (M-02)`, to: QA.driver_id }))));
    // M-10
    rec('M-10 create, recipient outside my stations', pk(await raw('POST', '/messages/v3/create_broadcast', fd({ broadcastName: 'QA rr M10 ' + Date.now(), receiverList: JSON.stringify([{ driver_id: '1', name: 'x', stations: ['541'] }, { driver_id: QA.driver_id, name: QA.name, stations: ['541'] }]), message: `${TAG} (M-10)` }))));
    const c = []; for (let i = 0; i < 15; i++) { c.push(await raw('POST', '/messages/v3/create_broadcast', fd({ broadcastName: `QA rr M10rl ${i} ${Date.now()}`, receiverList: rl([QA, AL]), message: `${TAG} (M-10 rl)` }))); if (c.at(-1).s === 429) break; }
    rec('M-10 15 quick creates', { result: tally(c), first429: pk(c.find((x) => x.s === 429) || { s: 'none' }) });
    // M-13 / M-14 in a nobody-reachable broadcast
    const none = await create(false, 'none', [QA, AL]); rec('setup nobody broadcast create', pk(none.r));
    rec('M-13 send, nobody reached', pk(await bsend(false, none.bid, 'M-13')));
    rec('M-14 double send', (await Promise.all([bsend(false, none.bid, 'M-14 dbl'), sleep(30).then(() => bsend(false, none.bid, 'M-14 dbl'))])).map(pk));
    rec('M-14 send to broadcast not mine', pk(await bsend(false, '6b0000000000000000000000', 'M-14 x')));
    const s = []; for (let i = 0; i < 25; i++) { s.push(await bsend(false, none.bid, 'M-14 rl ' + i)); if (s.at(-1).s === 429) break; }
    rec('M-14 25 quick sends', { result: tally(s), first429: pk(s.find((x) => x.s === 429) || { s: 'none' }) });
    // M-15 / M-19 resend (messages in the nobody broadcast; no real texts)
    const ms = await msgs(false, none.bid); log('  messages in broadcast: ' + ms.length);
    if (ms[0]) rec('M-15 resend to one driver (41556)', pk(await resend(false, { ...key(none.bid, ms[0]), driver_id: QA.driver_id, driver_ids: [QA.driver_id] })));
    if (ms[1]) rec('M-15 resend to all', pk(await resend(false, key(none.bid, ms[1]))));
    if (ms[1]) rec('M-19 resend again right away (too soon)', pk(await resend(false, key(none.bid, ms[1]))));
    if (ms[2]) rec('M-19 two resends at the same time', (await Promise.all([resend(false, key(none.bid, ms[2])), resend(false, key(none.bid, ms[2]))])).map(pk));
    // M-17 nothing to resend (Chad, 1 real text)
    const all = await create(false, 'M17', [CHAD]); rec('setup Chad broadcast create', pk(all.r)); await sleep(15000);
    const am = (await msgs(false, all.bid))[0]; if (am) rec('M-17 resend when Chad already got it', pk(await resend(false, key(all.bid, am))));
    // M-21 / M-23 secondary
    rec('M-21 HR send, invalid number (Allister)', pk(await raw('POST', '/messages_secondary/v1/send_message', fd({ message: `${TAG} (M-21)`, to: AL.driver_id }))));
    const sn = await create(true, 'sec none', [QA, AL]); rec('setup HR nobody broadcast create', pk(sn.r));
    const sm = (await msgs(true, sn.bid))[0]; if (sm) rec('M-23 HR resend failed message', pk(await resend(true, key(sn.bid, sm))));
  } catch (e) { log('ERR ' + e.stack); } finally {
    const heads = ((await call('GET', `/messages/v5/get_message_head?offset=0&limit=80&station_ids=${ST}&filter=broadcast_lists`)).j.data || []).filter((x) => String(x.name || '').startsWith('QA rr ')).map((x) => x.broadcast_id);
    const v3 = [...new Set([...made.v3, ...heads])];
    if (v3.length) rec('cleanup delete ' + v3.length, (await raw('PATCH', '/messages/v3/delete_broadcast', { list: v3 }, true)).s);
    if (made.sec.length) rec('cleanup HR delete', (await raw('PATCH', '/messages_secondary/v1/delete_broadcast', { list: made.sec }, true)).s);
    rec('41556 inactive', (await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'inactive', id: [41556], type: 'single' })).s);
    fs.writeFileSync(OUT + '/chat-rerun.json', JSON.stringify(R, null, 1));
  }
})();
