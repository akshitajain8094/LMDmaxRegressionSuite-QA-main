// PRODUCTION evidence for P6-T1 (owner) and T2 (admin): one login + switch + one GET each. Read-only. Tokens redacted.
const API='https://production-api.fleet.lmdmax.com';const base={'content-type':'application/json',Origin:'https://performance.lmdmax.com','app-type':'2'};
const fs=require('fs'),path=require('path');const MSG='/lmd/prfsrv/auto_coaching/v2/get_netradyne_message_report';
(async()=>{const sum=[];
for(const [name,who,email,pw] of [['T1-owner','arth (owner)',process.env.OE,process.env.OP],['T2-admin','edward (admin)',process.env.AE,process.env.AP]]){
 const lr=await fetch(API+'/lmd/usrsrv/users/v1/user/perf_login',{method:'POST',headers:base,body:JSON.stringify({email,password:pw})});const lg=await lr.json();
 const sr=await fetch(API+'/lmd/usrsrv/users/v1/switch_company/2523',{headers:{...base,'x-access-token':lg.data.token,'x-access-user':lg.data.account_id}});const sw=(await sr.json()).data;
 const h={...base,'x-access-token':sw.token,'x-access-user':sw.account_id};
 const at=new Date().toISOString();const t0=performance.now();const r=await fetch(API+MSG,{headers:h});const ms=Math.round(performance.now()-t0);const body=await r.text();
 const rh={};r.headers.forEach((v,k)=>{if(/^(date|x-request-id)$/i.test(k))rh[k]=v});
 const ev={case:name+'-message-report',env:'production',station:'DYY5 2523',user:who,login:{status:lr.status,role:lg.data.role,api_role_key:lg.data.api_role_key},switch_company:{status:sr.status,role:sw.role,api_role_key:sw.api_role_key},at,
  request:{method:'GET',url:API+MSG,body:null,headers:{...h,'x-access-token':'<redacted>'}},response:{status:r.status,time_ms:ms,headers:rh,body:(()=>{try{return JSON.parse(body)}catch{return body}})()}};
 fs.writeFileSync(path.join(__dirname,'prod-evidence',`prod-DYY5-2523_${name}-message-report.json`),JSON.stringify(ev,null,2));
 sum.push(`${at} ${name} ${who} role=${sw.role}/${sw.api_role_key}: ${r.status} ${ms}ms ${body.slice(0,80)} x-request-id=${rh['x-request-id']}`);}
console.log(sum.join('\n'));fs.appendFileSync(path.join(__dirname,'prod-evidence','SUMMARY.txt'),'\n'+sum.join('\n'));})();
