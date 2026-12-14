// B4 retest: listen on own MQTT topics (no publish) while creating, renaming and deleting a broadcast to Chad.
const fs = require('fs'); const OUT = process.argv[2]; const L = require('./lib')(OUT); const { log, call, fd, sh, sleep, TAG } = L;
const str = (s) => { const b = Buffer.from(s); return Buffer.concat([Buffer.from([b.length >> 8, b.length & 255]), b]); };
const len = (n) => { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; o.push(d); } while (n); return Buffer.from(o); };
const pkt = (h, body) => Buffer.concat([Buffer.from([h]), len(body.length), body]);
const XS = { 'x-stations-check': '477' }; const EV = [];
(async () => {
  const s = await L.login('477'); log(`\n=== B4 retest ${new Date().toISOString()}`);
  const topics = [`staging-company-ownership-${s.company_ownership_id}`, `staging-company-477`, `staging-inapp-user-${s.user_id}`];
  const ws = new WebSocket('wss://rabbitmq.fleet.lmdmax.com/ws', ['mqtt']); ws.binaryType = 'arraybuffer'; let buf = Buffer.alloc(0);
  await new Promise((res) => { ws.onopen = () => ws.send(pkt(0x10, Buffer.concat([str('MQTT'), Buffer.from([4, 0xC2, 0, 60]), str('qa-b4-' + Date.now()), str('rltm-stage:' + s.account_id), str(s.token)])));
    ws.onmessage = (m) => { buf = Buffer.concat([buf, Buffer.from(m.data)]);
      while (buf.length > 1) { let mul = 1, v = 0, i = 1, b; do { b = buf[i++]; v += (b & 127) * mul; mul *= 128; } while (b & 128 && i < buf.length); if (buf.length < i + v) break;
        const p = buf.subarray(0, i + v); buf = buf.subarray(i + v); const ty = p[0] >> 4;
        if (ty === 2) { ws.send(pkt(0x82, Buffer.concat([Buffer.from([0, 1]), ...topics.map((t) => Buffer.concat([str(t), Buffer.from([0])]))]))); }
        else if (ty === 9) { log('  subscribed ' + [...p.subarray(i + 2)].join(',')); res(); }
        else if (ty === 3) { const tl = p.readUInt16BE(i); const topic = p.subarray(i + 2, i + 2 + tl).toString(); const body = p.subarray(i + 2 + tl).toString(); let type = '?'; try { const j = JSON.parse(body); type = j.type ?? j.event ?? j.action ?? Object.keys(j).join('/'); } catch {} EV.push({ at: new Date().toISOString(), topic, type, body: sh(body).slice(0, 200) }); } } }; });
  const ping = setInterval(() => ws.send(Buffer.from([0xC0, 0])), 20000);
  const name = 'QA B4 ' + Date.now();
  const c = await call('POST', '/messages/v3/create_broadcast', fd({ broadcastName: name, receiverList: JSON.stringify([{ driver_id: '33256', name: 'Chad Elnahal', stations: ['477'] }]), message: `${TAG} (B4 retest)` }), XS);
  log('  create ' + c.s + ' ' + c.j.message); await sleep(4000);
  const h = ((await call('GET', `/messages/v5/get_message_head?offset=0&limit=40&station_ids=477&filter=broadcast_lists`)).j.data || []).find((x) => String(x.name || '').includes(name)); const bid = h?.broadcast_id; log('  broadcast_id ' + bid);
  const mark = EV.length;
  const e = await call('PATCH', '/messages/v3/edit_broadcast', { broadcast_id: bid, broadcastName: name + ' renamed' }, XS); log('  rename ' + e.s + ' ' + e.j.message); await sleep(5000);
  const d = await call('PATCH', '/messages/v3/delete_broadcast', { list: [bid] }, XS); log('  delete ' + d.s + ' ' + (d.j.message ?? '')); await sleep(5000);
  clearInterval(ping); ws.close();
  const after = EV.slice(mark); log('  events after rename/delete: ' + (after.map((x) => `${x.type}@${x.topic}`).join(' | ') || 'none'));
  log('  all event types: ' + [...new Set(EV.map((x) => x.type))].join(', '));
  fs.writeFileSync(OUT + '/b4-events.json', JSON.stringify(EV, null, 1));
})().catch((e) => log('CRASH ' + e.stack));
