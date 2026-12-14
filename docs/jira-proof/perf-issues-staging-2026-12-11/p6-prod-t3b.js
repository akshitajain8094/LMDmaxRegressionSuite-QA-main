const API='https://production-api.fleet.lmdmax.com';const base={'content-type':'application/json',Origin:'https://performance.lmdmax.com'};
(async()=>{const r=await fetch(API+'/lmd/usrsrv/drivers/v1/driver/login',{method:'POST',headers:{...base,'app-type':'3'},body:JSON.stringify({email:process.env.DE,password:process.env.DP})});const j=await r.json().catch(()=>({}));
let l=`[driver ${process.env.DE}] drivers/v1/driver/login app-type 3: ${r.status} "${j.message??''}" role=${j.data?.role} key=${j.data?.api_role_key} stations=${JSON.stringify(j.data?.accessible_company_ids)}`;console.log(l);const out=[l];
if(r.status===200){const h={...base,'app-type':'3','x-access-token':j.data.token,'x-access-user':j.data.account_id};
for(const [n,u] of [['T3 message report','/lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report'],['T3 sent report','/lmd/prfsrv/auto_coaching/v2/get_netradyne_sent_message_report']]){const x=await fetch(API+u,{headers:h});const t=await x.text();l=`  ${n}: ${x.status} ${t.slice(0,160)}`;console.log(l);out.push(l)}}
require('fs').appendFileSync(require('path').join(__dirname,'p6-prod.txt'),'\n'+out.join('\n'));})();
