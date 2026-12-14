const path=require('path');const fs=require('fs');process.loadEnvFile(path.join(process.argv[2],'.env.staging'));const API=process.env.API_BASE_URL;if(!/staging/.test(API))throw 0;
const H={'content-type':'application/json',Origin:'https://staging.scheduler.lmdmax.com','app-type':'8'};
(async()=>{const lg=await(await fetch(API+'/lmd/usrsrv/users/v1/user/perf_login',{method:'POST',headers:{...H,'app-type':'2'},body:JSON.stringify({email:process.env.CHAT_OWNER_EMAIL,password:process.env.CHAT_OWNER_PASSWORD})})).json();
const sw=(await(await fetch(API+'/lmd/usrsrv/users/v1/switch_company/578',{headers:{...H,'x-access-token':lg.data.token,'x-access-user':lg.data.account_id}})).json()).data;const A={...H,'x-access-token':sw.token,'x-access-user':sw.account_id};
const j=await(await fetch(API+'/lmd/schsrv/schedule/v1/get_all_schedule/578?start_date=2026-12-06&end_date=2026-12-12&pg=true',{headers:A})).json();
let now;for(const arr of Object.values(j.data))if(Array.isArray(arr)){const x=arr.find(s=>String(s.id)==='264785');if(x)now=x}
const b=JSON.parse(fs.readFileSync('p3/shift-before.json'));const a=JSON.parse(fs.readFileSync('p3/shift-after.json'));
const diff=(x,y)=>Object.keys({...x,...y}).filter(k=>JSON.stringify(x[k])!==JSON.stringify(y[k])).map(k=>`${k}: ${JSON.stringify(x[k])?.slice(0,80)} -> ${JSON.stringify(y[k])?.slice(0,80)}`);
console.log('BEFORE -> DURING CALLOUT\n '+diff(b,a).join('\n '));console.log('BEFORE -> NOW (after delete)\n '+(diff(b,now).join('\n ')||'identical'));})();
