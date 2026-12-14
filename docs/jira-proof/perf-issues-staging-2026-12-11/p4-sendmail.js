// P4: report email to 50+ recipients. STAGING ONLY. Sends real email to yopmail test inboxes (approved by user 2026-12-11).
const path = require('path');
process.loadEnvFile(path.join(process.argv[2], '.env.staging'));
const API = process.env.API_BASE_URL;
if (!/staging/.test(API)) throw new Error('staging only');
const H = { 'content-type': 'application/json', Origin: process.env.UI_BASE_URL, 'app-type': '2', 'client-time-zone': 'Asia/Calcutta' };
const run = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
const addr = (n, i) => `lmdqa-p4-${n}-${String(i).padStart(2, '0')}@yopmail.com`;
(async () => {
  const lg = await (await fetch(API + '/lmd/usrsrv/users/v1/user/perf_login', { method: 'POST', headers: H, body: JSON.stringify({ email: process.env.CHAT_OWNER_EMAIL, password: process.env.CHAT_OWNER_PASSWORD }) })).json();
  const sw = (await (await fetch(API + '/lmd/usrsrv/users/v1/switch_company/578', { headers: { ...H, 'x-access-token': lg.data.token, 'x-access-user': lg.data.account_id } })).json()).data;
  const a = { ...H, 'x-access-token': sw.token, 'x-access-user': sw.account_id };
  const out = [];
  for (const n of [2, 50, 51]) {
    const emails = Array.from({ length: n }, (_, i) => addr(n, i + 1));
    const body = { emails, subject: `QA P4 staging ${n} recipients ${run}`, htmlContent: `<p>QA test P4 (report email to ${n} recipients), staging, run ${run}. Please ignore.</p><table><tr><th>Driver</th><th>Score</th></tr><tr><td>Test</td><td>90</td></tr></table>` };
    const t0 = performance.now();
    const r = await fetch(API + '/lmd/prfsrv/email_reporting/v2/send_mail', { method: 'POST', headers: a, body: JSON.stringify(body) });
    const t = await r.text();
    const l = `n=${n} status=${r.status} ${Math.round(performance.now() - t0)}ms trace=${r.headers.get('x-amzn-trace-id') || ''} body=${t.slice(0, 400)} first=${emails[0]} last=${emails[n - 1]}`;
    console.log(l); out.push(l);
    await new Promise(r => setTimeout(r, 3000));
  }
  require('fs').writeFileSync(path.join(__dirname, 'p4-sendmail.txt'), `run ${run}\n` + out.join('\n'));
})();
