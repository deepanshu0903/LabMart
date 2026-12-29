import {NextRequest} from 'next/server';
import {randomUUID} from 'node:crypto';
import {query} from '@/lib/db';
import {invalidateCatalog} from '@/lib/catalog-server';
import {currentAccount, reply, sameOrigin} from '@/lib/session';
import {getQuote} from '@/lib/comparison';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const selectBooking="SELECT a.*,b.name AS branch_name,b.pincode,c.name AS center_name,u.full_name AS patient_name FROM appointment_requests a JOIN branches b ON b.id=a.branch_id JOIN centers c ON c.id=b.center_id JOIN users u ON u.id=a.user_id";
const patientScope=" WHERE a.user_id=?";
const partnerScope=" WHERE EXISTS (SELECT 1 FROM partner_applications p WHERE p.branch_id=a.branch_id AND p.user_id=? AND p.status='approved')";
const parseRows=(rows:any[])=>rows.map(r=>({...r,test_ids:JSON.parse(r.test_ids),test_names:JSON.parse(r.test_names)}));
const applicationSelect="SELECT p.*, b.name AS branch_name,c.name AS center_name,u.email AS email,u.full_name AS full_name FROM partner_applications p JOIN branches b ON b.id=p.branch_id JOIN centers c ON c.id=b.center_id JOIN users u ON u.id=p.user_id";
function dateInIST(d:Date){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);}
function validAppointment(date:unknown,time:unknown){
 if(typeof date!=='string'||typeof time!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):(00|30)$/.test(time))return false;
 const stamp=Date.parse(date+'T'+time+':00+05:30');
 return Number.isFinite(stamp)&&dateInIST(new Date(stamp))===date&&stamp>Date.now()&&stamp<Date.now()+91*86400000;
}
const clean=(v:unknown,max:number)=>typeof v==='string'&&v.trim().length<=max?v.trim():'';
export async function GET(req:NextRequest){
 try{
  const user=await currentAccount(req);if(!user)return reply({error:'Sign in required.'},401);
  const mode=req.nextUrl.searchParams.get('mode')||'patient';
  if(mode==='admin'){
   if(user.role!=='admin')return reply({error:'Administrator access required.'},403);
   const [applications,bookings]=await Promise.all([query(applicationSelect+' ORDER BY p.created_at DESC LIMIT 200'),query(selectBooking+' ORDER BY a.created_at DESC LIMIT 200')]);
   return reply({applications,bookings:parseRows(bookings)});
  }
  if(mode==='partner'){
   const [applications,bookings,offers]=await Promise.all([
    query(applicationSelect+' WHERE p.user_id=? ORDER BY p.created_at DESC',[user.id]),
    query(selectBooking+partnerScope+' ORDER BY a.created_at DESC LIMIT 200',[user.id]),
    query("SELECT o.*,t.name AS test_name FROM branch_offers o JOIN tests t ON t.id=o.test_id WHERE EXISTS (SELECT 1 FROM partner_applications p WHERE p.branch_id=o.branch_id AND p.user_id=? AND p.status='approved') ORDER BY t.name",[user.id])
   ]);
   return reply({applications,bookings:parseRows(bookings),offers});
  }
  if(mode!=='patient')return reply({error:'Invalid mode.'},400);
  return reply({bookings:parseRows(await query(selectBooking+patientScope+' ORDER BY a.created_at DESC LIMIT 200',[user.id]))});
 }catch(e){console.error('Workspace read failed',e);return reply({error:'Service unavailable. Check database migration.'},503);}
}
export async function POST(req:NextRequest){
 if(!sameOrigin(req))return reply({error:'Invalid origin.'},403);
 if(Number(req.headers.get('content-length')||0)>16000)return reply({error:'Request too large.'},413);
 try{
  const user=await currentAccount(req);if(!user)return reply({error:'Sign in required.'},401);
  const raw=await req.text();if(raw.length>16000)return reply({error:'Request too large.'},413);
  let b:any;try{b=JSON.parse(raw);}catch{return reply({error:'Invalid JSON.'},400);}
  if(!b||typeof b!=='object')return reply({error:'Invalid request.'},400);
  switch(b.action){
   case 'request': {
    const branchId=clean(b.branch_id,160),phone=clean(b.phone,20);
    if(!branchId||!/^\+?[0-9 ()-]{10,18}$/.test(phone)||phone.replace(/[^0-9]/g,'').length<10||!validAppointment(b.date,b.time)||b.consent!==true)return reply({error:'Enter a valid future date, time, phone and consent.'},400);
    if(!Array.isArray(b.test_ids)||!b.test_ids.length||b.test_ids.length>12||b.test_ids.some((id:any)=>typeof id!=='string'||id.length>160))return reply({error:'Select between 1 and 12 tests.'},400);
    const testIds=[...new Set<string>(b.test_ids)];
    const [branch]=await query('SELECT * FROM branches WHERE id=?',[branchId]);if(!branch)return reply({error:'Branch not found.'},404);
    const tests=await query('SELECT * FROM tests WHERE id IN ('+testIds.map(()=>'?').join(',')+')',testIds);
    if(tests.length!==testIds.length)return reply({error:'One or more tests are not in the catalog.'},400);
    const [prices,offers]=await Promise.all([query('SELECT * FROM prices WHERE center_id=?',[branch.center_id]),query('SELECT * FROM branch_offers WHERE branch_id=?',[branchId])]);
    const quotes=testIds.map(id=>getQuote(tests.find(t=>t.id===id),branch,prices,offers));
    if(quotes.some(q=>!q.available))return reply({error:'This branch does not list all selected service types. Choose another branch.'},409);
    const estimate=quotes.every(q=>q.price!=null)?quotes.reduce((v,q)=>v+q.price!,0):null;
    const scope=estimate==null?'unknown':quotes.some(q=>q.priceScope==='online')?'online':'branch';
    const [count]=await query("SELECT count(*) AS n FROM appointment_requests WHERE user_id=? AND created_at>=datetime('now','-1 day')",[user.id]);
    if(count.n>=10)return reply({error:'Daily request limit reached.'},429);
    const [dupe]=await query("SELECT id FROM appointment_requests WHERE user_id=? AND branch_id=? AND test_ids=? AND requested_date=? AND requested_time=? AND status IN ('pending','confirmed')",[user.id,branchId,JSON.stringify([...testIds].sort()),b.date,b.time]);
    if(dupe)return reply({error:'You already have an active matching request.'},409);
    const id=randomUUID();
    await query('INSERT INTO appointment_requests(id,user_id,branch_id,test_ids,test_names,requested_date,requested_time,contact_phone,estimate,estimate_scope) VALUES (?,?,?,?,?,?,?,?,?,?)',[id,user.id,branchId,JSON.stringify([...testIds].sort()),JSON.stringify(quotes.map(q=>q.test.name)),b.date,b.time,phone,estimate,scope]);
    return reply({ok:true,id,status:'pending'},201);
   }
   case 'cancel': {
    const [updated]=await query("UPDATE appointment_requests SET status='cancelled',updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=? AND status IN ('pending','confirmed') RETURNING id",[clean(b.id,100),user.id]);
    return updated?reply({ok:true}):reply({error:'Request not found or cannot be cancelled.'},409);
   }
   case 'apply': {
    const branchId=clean(b.branch_id,160),contact=clean(b.contact,150),evidence=clean(b.evidence,1000);
    if(!branchId||!contact||evidence.length<10)return reply({error:'Select a branch and provide a business contact and authorization details.'},400);
    const [branch]=await query('SELECT id FROM branches WHERE id=?',[branchId]);if(!branch)return reply({error:'Branch not found.'},404);
    const [n]=await query("SELECT count(*) AS n FROM partner_applications WHERE user_id=? AND status IN ('pending','approved')",[user.id]);
    if(n.n>=10)return reply({error:'Maximum active applications reached.'},429);
    const [applied]=await query("INSERT INTO partner_applications(id,user_id,branch_id,contact,evidence) VALUES (?,?,?,?,?) ON CONFLICT(user_id,branch_id) DO UPDATE SET contact=excluded.contact,evidence=excluded.evidence,status='pending',created_at=CURRENT_TIMESTAMP,reviewed_at=NULL WHERE partner_applications.status='rejected' RETURNING id",[randomUUID(),user.id,branchId,contact,evidence]);
    return applied?reply({ok:true},201):reply({error:'An application already exists for this branch.'},409);
   }
   case 'review': {
    if(user.role!=='admin')return reply({error:'Administrator access required.'},403);
    const status=b.status;
    if(!['approved','rejected','revoked'].includes(status))return reply({error:'Invalid decision.'},400);
    const [updated]=await query("UPDATE partner_applications SET status=?,reviewed_at=CURRENT_TIMESTAMP WHERE id=? AND ((status='pending' AND ? IN ('approved','rejected')) OR (status='approved' AND ?='revoked')) RETURNING id",[status,clean(b.id,100),status,status]);
    return updated?reply({ok:true}):reply({error:'Application not found or invalid transition.'},409);
   }
   case 'offer': {
    const branchId=clean(b.branch_id,160),testId=clean(b.test_id,160);
    if(typeof b.available!=='boolean'||!branchId||!testId)return reply({error:'Invalid test or branch.'},400);
    const price=b.price==null?null:b.price,hours=b.report_hours==null?null:b.report_hours;
    if(price!=null&&(typeof price!=='number'||!Number.isFinite(price)||price<0||price>1000000)||hours!=null&&(!Number.isInteger(hours)||hours<1||hours>720))return reply({error:'Invalid price or report time.'},400);
    const [test]=await query('SELECT id FROM tests WHERE id=?',[testId]);if(!test)return reply({error:'Test not found.'},404);
    const [updated]=await query("INSERT INTO branch_offers(branch_id,test_id,available,price,report_hours) SELECT ?,?,?,?,? WHERE EXISTS (SELECT 1 FROM partner_applications WHERE user_id=? AND branch_id=? AND status='approved') ON CONFLICT(branch_id,test_id) DO UPDATE SET available=excluded.available,price=excluded.price,report_hours=excluded.report_hours,updated_at=CURRENT_TIMESTAMP RETURNING branch_id",[branchId,testId,Number(b.available),b.available?price:null,b.available?hours:null,user.id,branchId]);
    if(updated)invalidateCatalog();
    return updated?reply({ok:true}):reply({error:'Approved branch access required.'},403);
   }
   case 'branch_details': {
    const branchId=clean(b.branch_id,160),hours=clean(b.opening_hours,200),phone=clean(b.phone,30);
    if(!branchId||!hours||!phone||!/^[+\d ()-]{10,30}$/.test(phone))return reply({error:'Valid opening hours and phone required.'},400);
    const [updated]=await query("UPDATE branches SET phone=?,opening_hours=? WHERE id=? AND EXISTS (SELECT 1 FROM partner_applications WHERE user_id=? AND branch_id=? AND status='approved') RETURNING id",[phone,hours,branchId,user.id,branchId]);
    if(updated)invalidateCatalog();
    return updated?reply({ok:true}):reply({error:'Approved branch access required.'},403);
   }
   case 'booking_status': {
    if(!['confirmed','declined','completed'].includes(b.status))return reply({error:'Invalid booking action.'},400);
    const [updated]=await query("UPDATE appointment_requests SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND ((status='pending' AND ? IN ('confirmed','declined')) OR (status='confirmed' AND ?='completed')) AND EXISTS (SELECT 1 FROM partner_applications p WHERE p.branch_id=appointment_requests.branch_id AND p.user_id=? AND p.status='approved') RETURNING id",[b.status,clean(b.id,100),b.status,b.status,user.id]);
    return updated?reply({ok:true}):reply({error:'Approved branch access and a valid transition required.'},403);
   }
   default:return reply({error:'Unknown action.'},400);
  }
 }catch(e){console.error('Workspace write failed',e);return reply({error:'Request failed. Check the database and try again.'},503);}
}
