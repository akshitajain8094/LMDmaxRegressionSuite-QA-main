// T3 driver blocked: Chad via driver-app style logins. STAGING ONLY, read-only. Creds from env.
const path=require('path');process.loadEnvFile(path.join(process.argv[2],'.env.staging'));const API=process.env.API_BASE_URL;if(!/staging/.test(API))throw 0;
const base={'content-type':'application/json'};const E=process.env.DE,P=process.env.DP;
const MSG='/lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report',SENT='/lmd/prfsrv/auto_coaching/v2/get_netradyne_sent_message_report';
const out=[];const log=l=>{console.log(l);out.push(l)};
async function req(m,u,h,b){const r=await fetch(API+u,{method:m,headers:{...base,...h},body:b?JSON.stringify(b):undefined});const t=await r.text();let j;try{j=JSON.parse(t)}catch{};return{s:r.status,j,t}}
(async()=>{
 const logins=[['/lmd/usrsrv/users/v1/user/login','3'],['/lmd/usrsrv/users/v2/user/login','3'],['/lmd/usrsrv/users/v1/user/login','5'],['/lmd/usrsrv/users/v2/user/login','5'],['/lmd/usrsrv/users/v1/user/driver_login','3'],['/lmd/usrsrv/drivers/v1/driver/login','3'],['/lmd/usrsrv/users/v1/user/perf_login','3'],['/lmd/usrsrv/users/v1/user/perf_login','2']];
 for(const [u,at] of logins){
  const r=await req('POST',u,{'app-type':at},{email:E,password:P});
  const d=r.j?.data;log(`${u} app-type ${at}: ${r.s} "${r.j?.message??r.t.slice(0,80)}" role=${d?.role} key=${d?.api_role_key} stations=${JSON.stringify(d?.accessible_company_ids)}`);
  if(r.s!==200||!d?.token)continue;
  const h={'app-type':at,'x-access-token':d.token,'x-access-user':d.account_id};
  for(const [n,url] of [['T3 message report',MSG],['T3 sent report',SENT]]){const x=await req('GET',url,h);log(`   ${n}: ${x.s} "${x.j?.message??''}" rows=${Array.isArray(x.j?.data)?x.j.data.length:(Array.isArray(x.j?.data?.data)?x.j.data.data.length:'-')}`)}
  const sw=await req('GET','/lmd/usrsrv/users/v1/switch_company/477',h);log(`   switch_company 477: ${sw.s} role=${sw.j?.data?.role} key=${sw.j?.data?.api_role_key}`);
  if(sw.s===200){const h2={...h,'x-access-token':sw.j.data.token,'x-access-user':sw.j.data.account_id};const x=await req('GET',MSG,h2);log(`   T3 after switch: ${x.s} "${x.j?.message??''}"`)}
 }
 require('fs').writeFileSync(path.join(__dirname,'p6-t3.txt'),out.join('\n'));})();
