const L = require('./lib')(process.argv[2]); const { log, call, fd, sh, TAG } = L;
(async () => { await L.login('578'); const r = await call('POST', '/messages_secondary/v1/send_message', fd({ message: `${TAG} (M-22 check)`, to: '33256' }), { 'x-stations-check': '578' });
  log('sec send Chad: ' + r.s + ' ' + r.j.message + ' reason ' + (r.j.reason ?? '') + ' ' + sh(JSON.stringify(r.j.data ?? null)).slice(0, 300)); })();
