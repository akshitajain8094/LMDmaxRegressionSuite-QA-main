// U4: MQTT topic access (read-only: connect + subscribe, nothing published).
const fs = require('fs'); const OUT = process.argv[2]; const L = require('./lib')(OUT); const { log, U } = L;
const str = (s) => { const b = Buffer.from(s); return Buffer.concat([Buffer.from([b.length >> 8, b.length & 255]), b]); };
const len = (n) => { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; o.push(d); } while (n); return Buffer.from(o); };
const pkt = (h, body) => Buffer.concat([Buffer.from([h]), len(body.length), body]);
const RC = { 0: 'accepted', 4: 'bad user/password', 5: 'not authorized' };
function tryTopic(user, pass, topic) {
  return new Promise((res) => {
    const out = { topic, connect: null, sub: null, closed: null }; let done = false;
    const fin = () => { if (!done) { done = true; try { ws.close(); } catch {} res(out); } };
    const ws = new WebSocket('wss://rabbitmq.fleet.lmdmax.com/ws', ['mqtt']); ws.binaryType = 'arraybuffer';
    const t = setTimeout(() => { out.sub ??= 'no answer in 6s'; fin(); }, 6000);
    ws.onopen = () => { const flags = 0xC2; ws.send(pkt(0x10, Buffer.concat([str('MQTT'), Buffer.from([4, flags, 0, 60]), str('qa-u4-' + Math.random().toString(36).slice(2, 8)), str(user), str(pass)]))); };
    ws.onmessage = (m) => { const b = Buffer.from(m.data); const type = b[0] >> 4;
      if (type === 2) { out.connect = RC[b[3]] || 'rc ' + b[3]; if (b[3] !== 0 || !topic) { clearTimeout(t); fin(); return; } ws.send(pkt(0x82, Buffer.concat([Buffer.from([0, 1]), str(topic), Buffer.from([0])]))); }
      else if (type === 9) { const rc = b[b.length - 1]; out.sub = rc === 0x80 ? 'REFUSED (suback 0x80)' : 'GRANTED qos ' + rc; setTimeout(() => { clearTimeout(t); fin(); }, 800); } };
    ws.onclose = (e) => { out.closed = 'closed ' + e.code; clearTimeout(t); if (out.connect === 'accepted' && !out.sub) out.sub = 'REFUSED (connection closed)'; fin(); };
    ws.onerror = () => {};
  });
}
(async () => {
  log('\n=== u4 ' + new Date().toISOString());
  const s = await L.login('578'); log('session keys: ' + Object.keys(s).join(','));
  const uid = s.user_id ?? s.id, own = s.company_ownership_id, cid = s.company?.id ?? s.company?.company_id ?? s.primary_company_id; log(`ids user ${uid} ownership ${own} company ${cid}`);
  const user = 'rltm-stage:' + s.account_id, pass = s.token, E = 'staging';
  const T = [
    ['own ownership topic', `${E}-company-ownership-${own}`], ['own company topic', `${E}-company-${cid}`], ['own user topic', `${E}-inapp-user-${uid}`],
    ['own calling subscription', `${E}-inapp-user-${uid}-calling-subscription`],
    ["other user's profile topic", `${E}-inapp-user-${Number(uid) + 1}`], ["other user's calling subscription", `${E}-inapp-user-${Number(uid) + 1}-calling-subscription`],
    ['call room not a member (1)', `${E}-inapp-room-1`], ['call room not a member (99999)', `${E}-inapp-room-99999`],
    ['other company ownership', `${E}-company-ownership-${Number(own) + 1}`], ['wildcard #', '#'], ['wildcard all users', `${E}-inapp-user-+`],
  ];
  const R = [];
  for (const [k, topic] of T) { const r = await tryTopic(user, pass, topic); R.push({ case: k, ...r }); log(`  ${k}: ${topic} -> connect ${r.connect}, sub ${r.sub}, ${r.closed}`); }
  const bad = await tryTopic(user, 'not-a-token', `${E}-inapp-user-${uid}`); R.push({ case: 'wrong token', ...bad }); log(`  wrong token -> connect ${bad.connect}, sub ${bad.sub}, ${bad.closed}`);
  const lo = await fetch(U + '/users/v1/user/logout', { method: 'POST', headers: { ...L.S.h, 'Content-Type': 'application/json' }, body: '{}' }); log('  logout ' + lo.status + ' ' + (await lo.text()).slice(0, 120));
  await L.sleep(1500);
  const after = await tryTopic(user, pass, `${E}-inapp-user-${uid}`); R.push({ case: 'logged-out session token', ...after }); log(`  logged-out token -> connect ${after.connect}, sub ${after.sub}, ${after.closed}`);
  fs.writeFileSync(OUT + '/u4.json', JSON.stringify(R, null, 1));
})().catch((e) => log('CRASH ' + e.stack));
