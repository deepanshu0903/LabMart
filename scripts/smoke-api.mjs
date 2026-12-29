import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
const work=mkdtempSync(path.join(tmpdir(),'labmart-smoke-'));
const dbPath=path.join(work,'qa.sqlite');
const port=33000+Math.floor(Math.random()*10000),base='http://127.0.0.1:'+port;
const env={...process.env,LABMART_SQLITE_PATH:dbPath,CLOUDFLARE_ACCOUNT_ID:'',CLOUDFLARE_D1_DATABASE_ID:'',CLOUDFLARE_API_TOKEN:'',GEMINI_API_KEY:'',NEXT_TELEMETRY_DISABLED:'1'};
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',String(port)],{env,stdio:['ignore','pipe','pipe']});
child.stdout.on('data',b=>process.stdout.write(b));child.stderr.on('data',b=>process.stderr.write(b));
const wait=m=>new Promise(r=>setTimeout(r,m));
async function call(p,{cookie='',json,expected=200,origin=true}={}){
 const headers={};if(cookie)headers.Cookie=cookie;if(json){headers['Content-Type']='application/json';if(origin)headers.Origin=base}
 const r=await fetch(base+p,{headers,method:json?'POST':'GET',body:json?JSON.stringify(json):undefined});const data=await r.json();assert.equal(r.status,expected,p+' '+JSON.stringify(data));return {data,cookie:r.headers.get('set-cookie')?.split(';')[0]};
}
async function register(email,name){await call('/api/account',{json:{action:'register',email,password:'QA-password-123',full_name:name}});return (await call('/api/account',{json:{action:'login',email,password:'QA-password-123'}})).cookie;}
try{
 for(let i=0;i<25;i++){try{const r=await fetch(base+'/api/status');if(r.ok)break;}catch{}await wait(400);}
 const stat=(await call('/api/status')).data;assert.equal(stat.branches,298);
 const catalog=(await call('/api/catalog')).data;assert.equal(catalog.branch_offers.length,0);
 const compact=(await call('/api/catalog?compact=1')).data;assert.equal(compact._compact,true);
 assert.equal(compact.tests.length,catalog.tests.length);assert.equal(compact.branches.length,catalog.branches.length);
 assert.ok(JSON.stringify(compact).length<JSON.stringify(catalog).length);
 console.log('Public catalog size:',JSON.stringify(catalog).length,'→',JSON.stringify(compact).length,'characters');
 const branch=catalog.branches.find(b=>b.name==='Lucid Medical Diagnostics Safilguda');
 const other=catalog.branches.find(b=>b.id!==branch.id);
 const ecg=catalog.tests.find(t=>t.id==='ecg');assert.ok(branch&&ecg);
 const patient=await register('patient@example.test','QA Patient'),partner=await register('partner@example.test','QA Partner'),admin=await register('admin@example.test','QA Admin');
 const db=new DatabaseSync(dbPath);db.prepare("UPDATE users SET role='admin' WHERE email=?").run('admin@example.test');db.close();
 await call('/api/workspace?mode=admin',{cookie:partner,expected:403});
 await call('/api/workspace',{cookie:partner,json:{action:'offer',branch_id:branch.id,test_id:ecg.id,available:true,price:350,report_hours:2},expected:403});
 await call('/api/workspace',{cookie:partner,json:{action:'apply',branch_id:branch.id,contact:'qa-business@example.test',evidence:'QA authorized branch representative'},expected:201});
 let application=(await call('/api/workspace?mode=admin',{cookie:admin})).data.applications[0];assert.equal(application.status,'pending');
 await call('/api/workspace',{cookie:partner,json:{action:'review',id:application.id,status:'approved'},expected:403});
 await call('/api/workspace',{cookie:admin,json:{action:'review',id:application.id,status:'approved'}});
 assert.equal((await call('/api/account',{cookie:partner})).data.user.role,'center_admin');
 await call('/api/workspace',{cookie:partner,json:{action:'offer',branch_id:other.id,test_id:ecg.id,available:true,price:350,report_hours:2},expected:403});
 await call('/api/workspace',{cookie:partner,json:{action:'offer',branch_id:branch.id,test_id:ecg.id,available:true,price:350,report_hours:2}});
 const refreshed=(await call('/api/catalog')).data;assert.ok(refreshed.branch_offers.some(o=>o.branch_id===branch.id&&o.test_id===ecg.id&&o.price===350),'catalog refreshes after a partner price update');
 const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(Date.now()+86400000));
 const req={action:'request',branch_id:branch.id,test_ids:[ecg.id],date,time:'10:00',phone:'9876543210',consent:true,estimate:1};
 await call('/api/workspace',{cookie:patient,json:req,origin:false,expected:403});
 const booking=(await call('/api/workspace',{cookie:patient,json:req,expected:201})).data;
 const list=(await call('/api/workspace?mode=patient',{cookie:patient})).data.bookings;assert.equal(list[0].estimate,350);assert.equal(list[0].status,'pending');
 await call('/api/workspace',{cookie:patient,json:req,expected:409});
 assert.equal((await call('/api/workspace?mode=patient',{cookie:partner})).data.bookings.length,0);
 const partnerList=(await call('/api/workspace?mode=partner',{cookie:partner})).data.bookings;assert.equal(partnerList[0].id,booking.id);
 await call('/api/workspace',{cookie:patient,json:{action:'booking_status',id:booking.id,status:'confirmed'},expected:403});
 await call('/api/workspace',{cookie:partner,json:{action:'booking_status',id:booking.id,status:'confirmed'}});
 assert.equal((await call('/api/workspace?mode=patient',{cookie:patient})).data.bookings[0].status,'confirmed');
 await call('/api/workspace',{cookie:patient,json:{action:'cancel',id:booking.id}});
 assert.equal((await call('/api/workspace?mode=patient',{cookie:patient})).data.bookings[0].status,'cancelled');
 await call('/api/workspace',{cookie:admin,json:{action:'review',id:application.id,status:'revoked'}});
 await call('/api/workspace',{cookie:partner,json:{action:'offer',branch_id:branch.id,test_id:ecg.id,available:false},expected:403});
 for(let round=0;round<3;round++)for(const route of ['/','/search','/scan','/compare','/book','/bookings','/partner','/profile','/admin','/tests/ecg','/categories/blood-tests','/packages/basic-health-checkup','/login','/register','/centers','/centers/tesla-unipath-diagnostics?branch=tesla-unipath-diagnostics-teslaunipathdiagnosticsmedchal&test=complete-blood-count-cbc','/manifest.webmanifest']){const r=await fetch(base+route);assert.equal(r.status,200,route);}
 console.log('API smoke passed: signup/login, branch-level RBAC, approval/revoke, pricing, CSRF, request/confirm/cancel, routes.');
}finally{child.kill();await wait(300);rmSync(work,{recursive:true,force:true});}
