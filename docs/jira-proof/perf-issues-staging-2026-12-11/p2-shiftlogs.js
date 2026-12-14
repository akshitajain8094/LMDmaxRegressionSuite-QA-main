const path=require('path');process.loadEnvFile(path.join(process.argv[2],'.env.staging'));const API=process.env.API_BASE_URL;if(!/staging/.test(API))throw 0;
const H={'content-type':'application/json',Origin:'https://staging.scheduler.lmdmax.com','app-type':'8'};
(async()=>{const lg=await(await fetch(API+'/lmd/usrsrv/users/v1/user/perf_login',{method:'POST',headers:{...H,'app-type':'2'},body:JSON.stringify({email:process.env.CHAT_OWNER_EMAIL,password:process.env.CHAT_OWNER_PASSWORD})})).json();
const sw=(await(await fetch(API+'/lmd/usrsrv/users/v1/switch_company/578',{headers:{...H,'x-access-token':lg.data.token,'x-access-user':lg.data.account_id}})).json()).data;const A={...H,'x-access-token':sw.token,'x-access-user':sw.account_id};
for(const id of ['264785','264797']){const r=await fetch(API+'/lmd/schsrv/schedule/v1/shift_logs/'+id,{headers:A});const t=await r.text();console.log(id,r.status,t.replace(/\+?\d{10,}/g,'<phone>').slice(0,1500));}
const n=await(await fetch(API+'/lmd/schsrv/sch_notify/v1/receive?limit=20&offset=0',{headers:A})).json();const rows=n.data?.data||n.data||[];console.log('sch_notify types:',JSON.stringify([...new Set(rows.map(x=>x.type||x.event||x.title))]));
const p=await(await fetch(API+'/lmd/schsrv/sch_comp_pref/v1/sch_comp_prefs',{headers:A})).json();console.log('prefs:',JSON.stringify(p.data.map(x=>x.name)));})();
