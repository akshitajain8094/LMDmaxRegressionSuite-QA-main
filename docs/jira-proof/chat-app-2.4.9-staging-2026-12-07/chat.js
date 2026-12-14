// Chat app (app-type 6) messaging checklist 2.4.9 via API, station 578. Real texts only to Chad 33256.
// 41556 (fake 555, not allowlisted) activated for the run and set inactive at the end. Allister 40136 = invalid number.
const fs = require('fs'); const OUT = process.argv[2]; const L = require('./lib')(OUT); const { log, call, fd, sh, sleep, TAG, U, P } = L;
const ST = '578', XS = { 'x-stations-check': ST }; const R = {};
const pk = (r) => ({ s: r.s, msg: r.j?.message, reason: r.j?.reason ?? r.j?.data?.reason, ...(r.ra ? { retry_after: r.ra } : {}), d: sh(JSON.stringify(r.j?.data ?? null)).slice(0, 180) });
const rec = (k, v) => { R[k] = v; log(`  ${k}: ${sh(JSON.stringify(v)).slice(0, 360)}`); };
const raw = async (method, path, body, json) => { const r = await fetch(P + path, { method, headers: { ...L.S.h, ...XS, ...(json ? { 'Content-Type': 'application/json' } : {}) }, body: json ? JSON.stringify(body) : body }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch { j = { message: t.slice(0, 120) }; } return { s: r.status, j, ra: r.headers.get('retry-after') }; };
const CHAD = { driver_id: '33256', name: 'Chad Elnahal' }, QA = { driver_id: '41556', name: 'QA Refused 94470' }, AL = { driver_id: '40136', name: 'Allister Allman' };
const rl = (ds) => JSON.stringify(ds.map((d) => ({ driver_id: d.driver_id, name: d.name, stations: [ST] })));
const made = { v3: [], sec: [] };
const head = async (sec, name) => { const u = sec ? `/messages_secondary/v2/get_message_head?offset=0&limit=40&station_ids=${ST}` : `/messages/v5/get_message_head?offset=0&limit=40&station_ids=${ST}&filter=broadcast_lists`; return ((await call('GET', u)).j.data || []).find((x) => String(x.name || '').includes(name))?.broadcast_id; };
const create = async (sec, label, ds, msg = true) => { const name = `QA chat ${label} ${Date.now()}`; const r = await raw('POST', sec ? '/messages_secondary/v1/create_broadcast' : '/messages/v3/create_broadcast', fd({ broadcastName: name, receiverList: rl(ds), ...(msg ? { message: `${TAG} (chat ${label})` } : {}) })); await sleep(3000); const bid = await head(sec, name); if (bid) made[sec ? 'sec' : 'v3'].push(bid); return { r, bid, name }; };
const lastMsg = async (sec, bid) => ((await call('GET', `/${sec ? 'messages_secondary/v1' : 'messages/v3'}/get_broadcast_messages?broadcast_id=${bid}&offset=0&limit=3`)).j.data || [])[0] || {};
const bsend = (sec, bid, label) => raw('POST', sec ? '/messages_secondary/v1/broadcast' : '/messages/v3/broadcast', fd({ message: `${TAG} (chat ${label})`, broadcast_id: bid }));
const resend = (sec, body) => raw('POST', sec ? '/messages_secondary/v1/resend_broadcast' : '/messages/v3/resend_broadcast', body, true);
(async () => {
  await L.login(ST); log(`\n=== chat app 2.4.9 (app-type ${process.env.APP_TYPE}) ${new Date().toISOString()}`);
  rec('41556 active', (await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'active', id: [41556], type: 'single' })).s);
  try {
    // M-01 single send refused (invalid / unreachable)
    rec('M-01 send invalid number (Allister)', pk(await raw('POST', '/messages/v3/send_message', fd({ message: `${TAG} (M-01)`, to: AL.driver_id }))));
    rec('M-01 send unreachable (41556)', pk(await raw('POST', '/messages/v3/send_message', fd({ message: `${TAG} (M-01)`, to: QA.driver_id }))));
    // M-03 rate limit on 41556 only
    let r429 = null, n = 0; for (; n < 40 && !r429; n++) { const r = await raw('POST', '/messages/v3/send_message', fd({ message: `${TAG} (M-03 ${n})`, to: QA.driver_id })); if (r.s === 429) r429 = r; }
    rec('M-03 rate limit after N sends to 41556', { n, ...(r429 ? pk(r429) : { s: 'no 429 in 40 sends' }) });
    // M-05/06/07 broadcast create
    const all = await create(false, 'M05 all', [CHAD]); rec('M-05 create all reachable (Chad)', { ...pk(all.r), bid: all.bid });
    const mix = await create(false, 'M06 mixed', [CHAD, QA, AL]); rec('M-06 create mixed (Chad, 41556, Allister)', { ...pk(mix.r), bid: mix.bid });
    const none = await create(false, 'M07 none', [QA, AL]); rec('M-07 create nobody reachable', { ...pk(none.r), bid: none.bid });
    // M-09 double create (nobody reachable list, no texts)
    const dn = `QA chat M09 ${Date.now()}`; const dbl = await Promise.all([0, 40].map((w) => sleep(w).then(() => raw('POST', '/messages/v3/create_broadcast', fd({ broadcastName: dn, receiverList: rl([QA, AL]), message: `${TAG} (M-09)` })))));
    rec('M-09 double create', dbl.map(pk)); await sleep(3000); const dbid = await head(false, dn); if (dbid) made.v3.push(dbid);
    // M-10 refused (outside stations) and 429
    rec('M-10 create with recipient outside my stations', pk(await raw('POST', '/messages/v3/create_broadcast', fd({ broadcastName: 'QA chat M10 ' + Date.now(), receiverList: JSON.stringify([{ driver_id: '1', name: 'x', stations: ['541'] }, { driver_id: QA.driver_id, name: QA.name, stations: ['541'] }]), message: `${TAG} (M-10)` }))));
    let c429 = null, cn = 0; for (; cn < 15 && !c429; cn++) { const nm = `QA chat M10rl ${Date.now()}`; const r = await raw('POST', '/messages/v3/create_broadcast', fd({ broadcastName: nm, receiverList: rl([QA, AL]), message: `${TAG} (M-10 rl)` })); if (r.s === 429) c429 = r; else { const b = await head(false, nm); if (b) made.v3.push(b); } }
    rec('M-10 create rate limit', { tries: cn, ...(c429 ? pk(c429) : { s: 'no 429 in 15 creates' }) });
    // M-12/13/14 broadcast send
    if (mix.bid) rec('M-12 send in mixed broadcast', pk(await bsend(false, mix.bid, 'M-12')));
    if (none.bid) {
      rec('M-13 send in nobody broadcast', pk(await bsend(false, none.bid, 'M-13')));
      rec('M-14 double send', (await Promise.all([bsend(false, none.bid, 'M-14 a'), sleep(30).then(() => bsend(false, none.bid, 'M-14 a'))])).map(pk));
    }
    rec('M-14 send to broadcast not mine (random id)', pk(await bsend(false, '6b0000000000000000000000', 'M-14 x')));
    let s429 = null, sn = 0; if (none.bid) for (; sn < 25 && !s429; sn++) { const r = await bsend(false, none.bid, 'M-14 rl ' + sn); if (r.s === 429) s429 = r; }
    rec('M-14 send rate limit', { tries: sn, ...(s429 ? pk(s429) : { s: 'no 429' }) });
    // M-15..19 resend
    if (mix.bid) { const m = await lastMsg(false, mix.bid); const b = { broadcast_id: mix.bid, broadcast_msg_id: m.broadcast_msg_id ?? m._id };
      rec('get_broadcast_delivery_status (mixed)', pk(await call('GET', `/messages/v3/get_broadcast_delivery_status?broadcast_msg_id=${m._id}`)));
      rec('M-15/16 resend all (mixed: 41556+Allister still failing)', pk(await resend(false, b)));
      await sleep(1500); rec('M-15 resend one driver (41556)', pk(await resend(false, { ...b, driver_ids: [QA.driver_id], driver_id: QA.driver_id })));
      rec('M-19 resend twice at once', (await Promise.all([resend(false, b), resend(false, b)])).map(pk)); }
    if (all.bid) { const m = await lastMsg(false, all.bid); const b = { broadcast_id: all.bid, broadcast_msg_id: m.broadcast_msg_id ?? m._id };
      rec('M-17/18 resend when Chad already got it', pk(await resend(false, b))); }
    // M-21..23 secondary
    rec('M-21 sec send invalid (Allister)', pk(await raw('POST', '/messages_secondary/v1/send_message', fd({ message: `${TAG} (M-21)`, to: AL.driver_id }))));
    rec('M-21 sec send unreachable (41556)', pk(await raw('POST', '/messages_secondary/v1/send_message', fd({ message: `${TAG} (M-21)`, to: QA.driver_id }))));
    const smix = await create(true, 'M22 mixed', [CHAD, QA]); rec('M-22 sec create mixed', { ...pk(smix.r), bid: smix.bid });
    const snone = await create(true, 'M22 none', [QA, AL]); rec('M-22 sec create nobody', { ...pk(snone.r), bid: snone.bid });
    if (smix.bid) rec('M-22 sec send partly', pk(await bsend(true, smix.bid, 'M-22')));
    if (snone.bid) { rec('M-22 sec send nobody', pk(await bsend(true, snone.bid, 'M-22 none')));
      const m = await lastMsg(true, snone.bid); rec('M-23 sec resend failed', pk(await resend(true, { broadcast_id: snone.bid, broadcast_msg_id: m.broadcast_msg_id ?? m._id }))); }
    if (smix.bid) rec('sec edit broadcast name', pk(await raw('PATCH', '/messages_secondary/v1/edit_broadcast', { broadcast_id: smix.bid, broadcastName: 'QA chat renamed ' + Date.now() }, true)));
    if (all.bid) rec('v3 edit broadcast name', pk(await raw('PATCH', '/messages/v3/edit_broadcast', { broadcast_id: all.bid, broadcastName: 'QA chat renamed ' + Date.now() }, true)));
    // M-27 removed endpoints
    rec('M-27 old resend_link', pk(await raw('GET', '/messages/v2/resend_link/33256/x')));
  } catch (e) { log('ERR ' + e.stack); } finally {
    if (made.v3.length) rec('cleanup v3 delete', (await raw('PATCH', '/messages/v3/delete_broadcast', { list: made.v3 }, true)).s);
    if (made.sec.length) rec('cleanup sec delete', (await raw('PATCH', '/messages_secondary/v1/delete_broadcast', { list: made.sec }, true)).s);
    rec('41556 inactive', (await call('PATCH', U + '/drivers/v1/statusUpdate', { status: 'inactive', id: [41556], type: 'single' })).s);
    fs.writeFileSync(OUT + '/chat-app.json', JSON.stringify(R, null, 1));
  }
})();
