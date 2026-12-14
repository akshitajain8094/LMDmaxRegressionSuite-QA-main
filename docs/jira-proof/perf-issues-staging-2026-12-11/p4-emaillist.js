const path=require('path');process.loadEnvFile(path.join(process.argv[2],'.env.staging'));const API=process.env.API_BASE_URL;if(!/staging/.test(API))throw 0;
const H={'content-type':'application/json',Origin:process.env.UI_BASE_URL,'app-type':'2'};
(async()=>{for(const [e,p,s] of [[process.env.LOGIN_EMAIL,process.env.LOGIN_PASSWORD,541],[process.env.CHAT_OWNER_EMAIL,process.env.CHAT_OWNER_PASSWORD,578]]){
const lg=await(await fetch(API+'/lmd/usrsrv/users/v1/user/perf_login',{method:'POST',headers:H,body:JSON.stringify({email:e,password:p})})).json();
const sw=await(await fetch(API+'/lmd/usrsrv/users/v1/switch_company/'+s,{headers:{...H,'x-access-token':lg.data.token,'x-access-user':lg.data.account_id}})).json();
const t0=performance.now();const r=await fetch(API+'/lmd/prfsrv/email_reporting/v2/email_list',{headers:{...H,'x-access-token':sw.data.token,'x-access-user':sw.data.account_id}});const t=await r.text();
let j;try{j=JSON.parse(t)}catch{};const d=j?.data;const lists=Array.isArray(d)?d:(d?Object.entries(d):[]);
console.log(s,r.status,Math.round(performance.now()-t0)+'ms',t.length+'B');console.log(t.replace(/[\w.+-]+@[\w.-]+/g,'<email>').slice(0,700));}})();
