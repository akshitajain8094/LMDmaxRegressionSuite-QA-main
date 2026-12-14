// P6 T4/T5 on STAGING, read-only GETs. Credentials come from .env.staging at run time and are never written.
// T5: company_id sent by the client; missing -> the user's selected station. Checks own station, another station the
// user can access, and a station the user cannot access. The sent-message report is used too (station 295 has rows).
// Usage: node p6-t4t5.js <repo>
const fs = require('fs'); const path = require('path');
const repo = process.argv[2];
const v = Object.fromEntries(fs.readFileSync(path.join(repo, '.env.staging'), 'utf8').split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const API = v.API_BASE_URL; if (!/staging/.test(API)) throw new Error('staging only');
const MSG = '/lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report';
const SENT = '/lmd/prfsrv/auto_coaching/v2/get_netradyne_sent_message_report';
const H0 = { 'app-type': '2', Origin: v.UI_BASE_URL, 'Content-Type': 'application/json' };
const out = []; const log = (s) => { console.log(s); out.push(s); };
async function get(url, h) {
  const t0 = Date.now(); const r = await fetch(API + url, { headers: { ...H0, ...h } }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {}
  const d = j && j.data; const rows = Array.isArray(d) ? d : (d && Array.isArray(d.data) ? d.data : null);
  const cos = rows ? [...new Set(rows.map((x) => String(x.company_id ?? x.station_id ?? '?')))] : [];
  return { s: r.status, ms: Date.now() - t0, msg: j ? j.message : t.slice(0, 80), n: rows ? rows.length : '-', cos, rid: r.headers.get('x-request-id') };
}
const fmt = (tag, r) => `  ${tag.padEnd(34)} ${r.s} ${String(r.ms).padStart(4)}ms rows=${r.n}${r.cos.length ? ' row_company=' + r.cos.join(',') : ''} msg="${r.msg}" ${r.rid || ''}`;
(async () => {
  const users = [['arth (owner 578/477/744)', v.CHAT_OWNER_EMAIL, v.CHAT_OWNER_PASSWORD], ['allchat575 (owner 295/541)', v.LOGIN_EMAIL, v.LOGIN_PASSWORD]];
  const probe = ['295', '541', '578', '477', '588', '700'];
  for (const [name, email, pw] of users) {
    const lr = await fetch(API + '/lmd/usrsrv/users/v1/user/perf_login', { method: 'POST', headers: H0, body: JSON.stringify({ email, password: pw }) }).then((r) => r.json()).catch(() => null);
    if (!lr || !lr.data) { log(`\n[${name}] login failed: ${lr && lr.message}`); continue; }
    const access = (lr.data.accessible_company_ids || []).map(String);
    log(`\n[${name}] role=${lr.data.role} accessible=${JSON.stringify(access)}`);
    for (const st of access) {
      const sw = await fetch(API + '/lmd/usrsrv/users/v1/switch_company/' + st, { headers: { ...H0, 'x-access-token': lr.data.token, 'x-access-user': lr.data.account_id } }).then((r) => r.json()).catch(() => null);
      if (!sw || !sw.data) { log(` selected ${st}: switch failed`); continue; }
      const h = { 'x-access-token': sw.data.token, 'x-access-user': sw.data.account_id };
      log(` selected station ${st}`);
      log(fmt('T4/T5 MSG no company_id', await get(MSG, h)));
      log(fmt('     SENT no company_id', await get(SENT, h)));
      for (const co of probe.filter((x) => x !== st)) {
        const tag = access.includes(co) ? 'has access' : 'NO access';
        log(fmt(`T5 MSG company_id=${co} (${tag})`, await get(`${MSG}?company_id=${co}`, h)));
        log(fmt(`   SENT company_id=${co} (${tag})`, await get(`${SENT}?company_id=${co}`, h)));
      }
    }
  }
  fs.writeFileSync(path.join(__dirname, 'p6-t4t5.txt'), out.join('\n') + '\n');
})();
