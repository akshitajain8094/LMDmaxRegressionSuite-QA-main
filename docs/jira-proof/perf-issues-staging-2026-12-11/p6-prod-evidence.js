// PRODUCTION evidence for P6-T4/T5: one login, one switch, one GET per case. Read-only. Tokens redacted.
const API='https://production-api.fleet.lmdmax.com';const base={'content-type':'application/json',Origin:'https://performance.lmdmax.com','app-type':'2'};
const fs=require('fs'),path=require('path');
(async()=>{const lg=await(await fetch(API+'/lmd/usrsrv/users/v1/user/perf_login',{method:'POST',headers:base,body:JSON.stringify({email:process.env.OE,password:process.env.OP})})).json();
const sw=(await(await fetch(API+'/lmd/usrsrv/users/v1/switch_company/2523',{headers:{...base,'x-access-token':lg.data.token,'x-access-user':lg.data.account_id}})).json()).data;
const h={...base,'x-access-token':sw.token,'x-access-user':sw.account_id};
const cases=[['T4-message-report-no-params','/lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report'],['T5-message-report-other-company-query','/lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report?company_id=722&station_id=722&req=x'],['T6-control-sent-report','/lmd/prfsrv/auto_coaching/v2/get_netradyne_sent_message_report']];
const sum=[];
for(const [name,u] of cases){const at=new Date().toISOString();const t0=performance.now();const r=await fetch(API+u,{headers:h});const ms=Math.round(performance.now()-t0);const body=await r.text();
const rh={};r.headers.forEach((v,k)=>{if(/date|request|trace|amz|apigw|x-/i.test(k))rh[k]=v});
const ev={case:name,env:'production',station:'DYY5 2523',user:'arth (owner)',at,request:{method:'GET',url:API+u,headers:{...h,'x-access-token':'<redacted>'}},response:{status:r.status,time_ms:ms,headers:rh,body:(()=>{try{return JSON.parse(body)}catch{return body}})()}};
fs.writeFileSync(path.join(__dirname,'prod-evidence',`prod-DYY5-2523_${name}.json`),JSON.stringify(ev,null,2));sum.push(`${at} ${name}: ${r.status} ${ms}ms ${body.slice(0,90)} headers=${JSON.stringify(rh)}`);}
console.log(sum.join('\n'));fs.writeFileSync(path.join(__dirname,'prod-evidence','SUMMARY.txt'),sum.join('\n'));})();
