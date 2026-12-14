const path=require('path');process.loadEnvFile(path.join(process.argv[2],'.env.staging'));const API=process.env.API_BASE_URL;if(!/staging/.test(API))throw 0;
const H={'content-type':'application/json',Origin:process.env.UI_BASE_URL,'app-type':'2'};
(async()=>{const lg=await(await fetch(API+'/lmd/usrsrv/users/v1/user/perf_login',{method:'POST',headers:H,body:JSON.stringify({email:process.env.CHAT_OWNER_EMAIL,password:process.env.CHAT_OWNER_PASSWORD})})).json();
const sw=(await(await fetch(API+'/lmd/usrsrv/users/v1/switch_company/578',{headers:{...H,'x-access-token':lg.data.token,'x-access-user':lg.data.account_id}})).json()).data;const A={...H,'x-access-token':sw.token,'x-access-user':sw.account_id};
const list=async()=>((await(await fetch(API+'/lmd/prfsrv/call_out/v2/call_out?date=2026-12-08',{headers:A})).json()).data||[]).filter(c=>String(c.driver_id)==='38395'&&/QA P3\/D4/.test(c.metrics?.reason||c.reason||''));
const l=await list();console.log('found',l.length,l.map(c=>c._id));
for(const c of l){const r=await fetch(API+`/lmd/prfsrv/call_out/v2/call_out?_id=${c._id}&driver_id=38395&date=${encodeURIComponent(c.date)}`,{method:'DELETE',headers:A});console.log('DELETE',r.status,(await r.text()).slice(0,200));}
console.log('remaining',(await list()).length);})();
