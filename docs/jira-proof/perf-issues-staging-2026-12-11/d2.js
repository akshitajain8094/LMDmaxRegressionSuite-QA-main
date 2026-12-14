const path=require('path');process.loadEnvFile(path.join(process.argv[2],'.env.staging'));const API=process.env.API_BASE_URL;if(!/staging/.test(API))throw 0;
const H={'content-type':'application/json',Origin:process.env.UI_BASE_URL,'app-type':'2'};
(async()=>{const lg=await(await fetch(API+'/lmd/usrsrv/users/v1/user/perf_login',{method:'POST',headers:H,body:JSON.stringify({email:process.env.LOGIN_EMAIL,password:process.env.LOGIN_PASSWORD})})).json();
const sw=await(await fetch(API+'/lmd/usrsrv/users/v1/switch_company/541',{headers:{...H,'x-access-token':lg.data.token,'x-access-user':lg.data.account_id}})).json();
const a={...H,'x-access-token':sw.data.token,'x-access-user':sw.data.account_id};
for(const u of ['/lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report','/lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report?start=2026-11-11&end=2026-12-11','/lmd/prfsrv/autoCoaching/v2/get_netradyne_message_report']){
const t0=performance.now();const r=await fetch(API+u,{headers:a});const t=await r.text();console.log(r.status,Math.round(performance.now()-t0)+'ms',r.headers.get('x-amzn-trace-id')||'',u,'::',t.slice(0,300));}})();
