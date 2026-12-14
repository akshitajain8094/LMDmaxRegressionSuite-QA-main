// P6 rerun with supplied accounts. STAGING ONLY, read-only GETs. Credentials from env (U1..U3), never written.
const path=require('path');process.loadEnvFile(path.join(process.argv[2],'.env.staging'));const API=process.env.API_BASE_URL;if(!/staging/.test(API))throw 0;
const base={'content-type':'application/json',Origin:process.env.UI_BASE_URL};
const MSG='/lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report',SENT='/lmd/prfsrv/auto_coaching/v2/get_netradyne_sent_message_report';
const out=[];const log=l=>{console.log(l);out.push(l)};
async function req(m,u,h={},b,at='2'){const t0=performance.now();const r=await fetch(API+u,{method:m,headers:{...base,'app-type':at,...h},body:b?JSON.stringify(b):undefined});const t=await r.text();let j;try{j=JSON.parse(t)}catch{}
const d=j?.data;const rows=Array.isArray(d)?d:Array.isArray(d?.data)?d.data:Array.isArray(d?.rows)?d.rows:null;return{s:r.status,ms:Math.round(performance.now()-t0),j,t,rows}}
const show=(tag,r,u)=>`  ${tag.padEnd(16)} ${r.s} ${String(r.ms).padStart(4)}ms rows=${r.rows?r.rows.length:'-'} msg="${r.j?.message??''}" ${u}${r.s>=500||!r.j?' :: '+r.t.slice(0,200):''}${r.rows?.length?' companies='+JSON.stringify([...new Set(r.rows.map(x=>x.company_id??x.station_id))])+' states='+JSON.stringify(r.rows.reduce((c,x)=>{const k=`sent=${x.msg_sent},del=${x.is_deleted}`;c[k]=(c[k]||0)+1;return c},{})):''}`;
const withData=[];
(async()=>{for(const [who,email,pw] of [['U1',process.env.U1E,process.env.U1P],['U2',process.env.U2E,process.env.U2P],['U3',process.env.U3E,process.env.U3P]]){
 let tok=null;
 for(const [lu,at] of [['/lmd/usrsrv/users/v1/user/perf_login','2'],['/lmd/usrsrv/users/v2/user/login','3'],['/lmd/usrsrv/users/v2/user/login','1']]){
  const r=await req('POST',lu,{},{email,password:pw},at);log(`\n[${who} ${email}] ${lu} app-type ${at}: ${r.s} ${r.j?.message??''} role=${r.j?.data?.role} key=${r.j?.data?.api_role_key} stations=${JSON.stringify(r.j?.data?.accessible_company_ids)}`);
  if(r.s===200){tok={...r.j.data,at};break}}
 if(!tok)continue;
 const h0={'x-access-token':tok.token,'x-access-user':tok.account_id};
 // call with the login token directly (driver app style)
 log(show('login token',await req('GET',MSG,h0,null,tok.at),MSG));
 for(const sid of tok.accessible_company_ids||[]){
  const sw=await req('GET','/lmd/usrsrv/users/v1/switch_company/'+sid,h0,null,tok.at);
  if(sw.s!==200){log(` station ${sid}: switch ${sw.s} ${sw.j?.message??''}`);continue}
  const h={'x-access-token':sw.j.data.token,'x-access-user':sw.j.data.account_id};
  log(` station ${sid} role=${sw.j.data.role??'?'} key=${sw.j.data.api_role_key??'?'}`);
  const r1=await req('GET',MSG,h,null,tok.at);log(show('T1/T2/T3/T4',r1,MSG));if(r1.rows?.length)withData.push([who,sid,r1.rows.length]);
  for(const other of [541,578,295]) if(String(other)!==String(sid)){const r5=await req('GET',`${MSG}?company_id=${other}&station_id=${other}&req=x`,h,null,tok.at);log(show('T5 co='+other,r5,''));}
  log(show('T6 sent app2',await req('GET',SENT,h,null,'2'),SENT));
  log(show('T6 sent app3',await req('GET',SENT,h,null,'3'),SENT));
 }}
 log('\nstations with message-report rows: '+JSON.stringify(withData));
 require('fs').writeFileSync(path.join(__dirname,'p6-run2.txt'),out.join('\n'));})();
