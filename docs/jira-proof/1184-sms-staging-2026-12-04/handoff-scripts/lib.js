// Shared helpers for #1184 (staging arth AQWA 578). Usage: require('./lib')(outDir)
const fs = require('fs'); const path = require('path');
module.exports = (OUT) => {
  fs.mkdirSync(OUT, { recursive: true });
  const log = (s) => { console.log(s); fs.appendFileSync(path.join(OUT, 'log.txt'), s + '\n'); };
  const B = process.env.API_BASE_URL, P = B + '/lmd/prfsrv', U = B + '/lmd/usrsrv', H0 = { 'app-type': '2', Origin: process.env.UI_BASE_URL };
  const sh = (t) => String(t ?? '').replace(/\s+/g, ' ').slice(0, 300);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const S = { h: null };
  const call = async (method, url, body, extra = {}) => {
    const isFd = body instanceof FormData; const full = url.startsWith('http') ? url : P + url;
    const r = await fetch(full, { method, headers: { ...S.h, ...extra, ...(body && !isFd ? { 'Content-Type': 'application/json' } : {}) }, body: body ? (isFd ? body : JSON.stringify(body)) : undefined });
    const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t };
  };
  const fd = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) if (v !== undefined) f.append(k, v); return f; };
  const login = async (st = '578') => {
    const lg = (await (await fetch(U + '/users/v1/user/perf_login', { method: 'POST', headers: { ...H0, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: process.env.LOGIN_EMAIL, password: process.env.LOGIN_PASSWORD }) })).json()).data;
    const s = (await (await fetch(U + '/users/v1/switch_company/' + st, { headers: { ...H0, 'x-access-token': lg.token, 'x-access-user': lg.account_id } })).json()).data;
    S.h = { ...H0, 'x-access-token': s.token, 'x-access-user': s.account_id }; return s;
  };
  return { log, call, fd, login, sh, sleep, P, U, S, TAG: 'QA check - please ignore' };
};
