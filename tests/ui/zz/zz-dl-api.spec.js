// Temp, read-only: does the "people without a chat" list cap at 200? GET only, nothing created or sent.
const fs = require('fs');
const { test } = require('@playwright/test');
const chatApi = require('../../../api/chat');
const endpoints = require('../../../api/endpoints');
const D = process.env.FE_OUT; const TAG = process.env.TEST_ENV || 'staging';
const out = (k, v) => fs.appendFileSync(D + '/dl-api.txt', `[${TAG}] ${k} ${JSON.stringify(v)}\n`);
test('candidate list limits', async ({ request }) => {
  test.setTimeout(180000);
  const user = await chatApi.loginAsChatOwner();
  const station = process.env.CHAT_STATION_ID || process.env.TEST_STATION_ID;
  for (const tab of ['individual', 'paya']) {
    let chat; try { chat = await chatApi.openChat(request, user, tab); } catch (e) { out(tab + ' open failed', String(e).slice(0, 120)); continue; }
    for (const limit of [100, 200, 250, 1000]) {
      const all = []; let offset = 0; let pages = 0; let status;
      for (; pages < 20; pages++) {
        const r = await request.get(chat.url(endpoints.chatCandidates), { headers: chat.headers, params: { type: 'all', offset, limit, keyword: '', station_id: station, role_ids: '' } });
        status = r.status(); if (status !== 200) { out(tab + ' limit ' + limit, { status, body: (await r.text()).slice(0, 150) }); break; }
        const d = (await r.json()).data; const rows = Array.isArray(d) ? d : (d && (d.data || d.list || d.rows)) || [];
        all.push(...rows); if (rows.length < limit) break; offset += limit;
      }
      const roles = {}; all.forEach((x) => { const k = x.role || x.role_name || x.user_type || x.type || '?'; roles[k] = (roles[k] || 0) + 1; });
      out(tab + ' limit ' + limit, { status, firstPage: Math.min(all.length, limit), total: all.length, pages: pages + 1, unique: new Set(all.map((x) => x.user_id || x.id || x._id || x.room_name)).size, roles, sampleKeys: all[0] ? Object.keys(all[0]).slice(0, 12) : [] });
    }
  }
});
