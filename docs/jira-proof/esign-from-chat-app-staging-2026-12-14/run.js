// E-signature (write-up) sent as the LMD Chat app (app-type 6), staging, arth owner, DYY6 477, driver Chad 33256 only. User OK 2026-12-14.
const fs=require('fs');const OUT=process.argv[2];const e={};for(const l of fs.readFileSync('.env.staging','utf8').split(/\r?\n/))if(/^[A-Z_]+=/.test(l))e[l.split('=')[0]]??=l.slice(l.indexOf('=')+1);
const B=e.API_BASE_URL,P=B+'/lmd/prfsrv',R={};const log=(k,v)=>{R[k]=v;console.log(k,JSON.stringify(v).slice(0,400));};
(async()=>{
 const H={'Content-Type':'application/json','app-type':'6'};
 const d=(await (await fetch(B+'/lmd/usrsrv/users/v1/user/perf_login',{method:'POST',headers:H,body:JSON.stringify({email:e.CHAT_OWNER_EMAIL,password:e.CHAT_OWNER_PASSWORD})})).json()).data;
 const s=(await (await fetch(B+'/lmd/usrsrv/users/v1/switch_company/477',{headers:{...H,'x-access-token':d.token,'x-access-user':d.account_id}})).json()).data;
 const h={'app-type':'6','x-access-token':s.token,'x-access-user':s.account_id};log('0 login app-type 6 + station',{station:s.company.station_code,role:s.role});
 const key='QaChatApp'+Date.now();const fd=new FormData();
 fd.append('e_sign_data',JSON.stringify([{status:'sent',key,driver_id:'33256',driver_name:'Chad Elnahal',report_date:'2026-12-14',report_type:'write-up',title:'QA chat-app e-sign check',violation:['Speeding'],notes:'<p>QA check from LMD chat app - please ignore</p>',message:'QA test from LMD Chat app (write-up) Link :- ${link}',sent_from:'message'}]));
 fd.append('channels','["sms"]');
 let r=await fetch(P+'/e-signature/v2/create',{method:'POST',headers:h,body:fd});let j=await r.json().catch(()=>({}));
 const id=j.data?.[0]?._id;log('1 create',{status:r.status,message:j.message,failed:j.failed_records??j.data?.failed??[],id,record_status:j.data?.[0]?.status});
 if(!id){fs.writeFileSync(OUT+'/result.json',JSON.stringify({R,raw:j},null,1));return;}
 await new Promise(x=>setTimeout(x,4000));
 r=await fetch(P+'/e-signature/v1/'+id,{headers:h});j=await r.json().catch(()=>({}));const one=Array.isArray(j.data)?j.data[0]:j.data;
 log('2 read back',{status:r.status,driver:one?.driver_name,type:one?.report_type,record_status:one?.status,sms:one?.channels??one?.sms_status??'-',has_link:!!(one?.link||one?.url||one?.sign_link)});
 r=await fetch(P+'/e-signature/v1/get_report?offset=0&limit=20',{headers:h});j=await r.json();const rows=j.data?.rows||j.data?.data||j.data||[];
 log('3 in report',{status:r.status,found:rows.some?.(x=>String(x._id)===String(id))});
 r=await fetch(P+'/e-signature/v2/resend',{method:'POST',headers:{...h,'Content-Type':'application/json'},body:JSON.stringify({_id:id,channels:['sms']})});j=await r.json().catch(()=>({}));
 log('4 resend link',{status:r.status,message:j.message,failed:j.failed_records??j.data?.failed??[]});
 r=await fetch(P+'/e-signature/v1/'+id,{method:'DELETE',headers:h});log('5 delete',{status:r.status});
 r=await fetch(P+'/e-signature/v1/'+id,{headers:h});j=await r.json().catch(()=>({}));log('6 read after delete',{status:r.status,message:j.message});
 await fetch(B+'/lmd/usrsrv/users/v1/user/logout',{method:'POST',headers:h});
 fs.writeFileSync(OUT+'/result.json',JSON.stringify(R,null,1));
})();
