// T2 admin on PRODUCTION: one login, one switch per station, one GET each. Creds from env.
const API='https://production-api.fleet.lmdmax.com';const base={'content-type':'application/json',Origin:'https://performance.lmdmax.com','app-type':'2'};
const MSG='/lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report',SENT='/lmd/prfsrv/auto_coaching/v2/get_netradyne_sent_message_report';
(async()=>{const out=[];const log=l=>{console.log(l);out.push(l)};
const r=await fetch(API+'/lmd/usrsrv/users/v1/user/perf_login',{method:'POST',headers:base,body:JSON.stringify({email:process.env.AE,password:process.env.AP})});const j=await r.json().catch(()=>({}));
log(`[admin ${process.env.AE}] perf_login: ${r.status} "${j.message??''}" role=${j.data?.role} key=${j.data?.api_role_key} stations=${JSON.stringify(j.data?.accessible_company_ids)}`);
if(r.status===200)for(const sid of j.data.accessible_company_ids||[]){
 const s=await fetch(API+'/lmd/usrsrv/users/v1/switch_company/'+sid,{headers:{...base,'x-access-token':j.data.token,'x-access-user':j.data.account_id}});const sj=await s.json().catch(()=>({}));
 if(s.status!==200){log(` station ${sid}: switch ${s.status}`);continue}
 const h={...base,'x-access-token':sj.data.token,'x-access-user':sj.data.account_id};log(` station ${sid} role=${sj.data.role} key=${sj.data.api_role_key}`);
 for(const [n,u] of [['T2 message report',MSG],['T2 sent report',SENT]]){const x=await fetch(API+u,{headers:h});const t=await x.text();let d;try{d=JSON.parse(t).data}catch{};const rows=Array.isArray(d)?d.length:'-';log(`  ${n}: ${x.status} rows=${rows} ${t.slice(0,130)}`)}}
require('fs').appendFileSync(require('path').join(__dirname,'p6-prod.txt'),'\n'+out.join('\n'));})();
