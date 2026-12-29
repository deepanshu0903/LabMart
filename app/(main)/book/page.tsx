'use client';
import LabMartLoader from '@/components/LabMartLoader';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {CalendarDays,MapPin,CheckCircle2,ArrowLeft,ShieldCheck} from 'lucide-react';
import {useCatalog} from '@/lib/use-catalog';
import {getAccount} from '@/lib/account';
import {bookingIntent,clearBookingIntent,workspaceAction} from '@/lib/workspace';
import {getQuote} from '@/lib/comparison';
import DirectoryPrice from '@/components/DirectoryPrice';
import DirectoryContact from '@/components/DirectoryContact';
import {displayPrice,resolveContact} from '@/lib/directory-details';
function istToday(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());}
const maxDate=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(Date.now()+90*86400000));
const times=Array.from({length:25},(_,i)=>String(8+Math.floor(i/2)).padStart(2,'0')+':'+(i%2?'30':'00'));
export default function BookPage(){
 const router=useRouter();
 const {data,error:catalogError,retry}=useCatalog();
 const [user,setUser]=useState<any>(undefined),[intent,setIntent]=useState<{branch:string;ids:string[]}|null>(null),[date,setDate]=useState(''),[time,setTime]=useState(''),[phone,setPhone]=useState(''),[consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[requestId,setRequestId]=useState('');
 useEffect(()=>{setIntent(bookingIntent());setDate(istToday());getAccount().then(u=>{setUser(u);setPhone(u?.phone||'')}).catch(()=>{setUser(null);setError('Account service unavailable. Please retry sign-in.')});},[]);
 const branch=data?.branches.find((b:any)=>b.id===intent?.branch);
 const tests=data?.tests.filter((t:any)=>intent?.ids.includes(t.id))||[];
 const quotes=branch&&data?tests.map((t:any)=>getQuote(t,branch,data.prices,data.branch_offers||[])):[];
 const total=quotes.length&&quotes.every((q:any)=>q.price!=null)?quotes.reduce((sum:number,q:any)=>sum+q.price,0):null;
 const center=data?.centers.find((c:any)=>c.id===branch?.center_id);
 async function submit(e:React.FormEvent){e.preventDefault();if(!intent||!user)return;setBusy(true);setError('');try{const r=await workspaceAction('request',{branch_id:intent.branch,test_ids:intent.ids,date,time,phone,consent});setRequestId(r.id);clearBookingIntent();}catch(e:any){setError(e.message);}finally{setBusy(false)}}
 if(requestId)return <main className="lm-page lm-compact"><section className="lm-card lm-success"><CheckCircle2 size={52}/><h1>Request submitted</h1><p>Your request is pending. The approved branch partner must confirm the date, availability and final price. If the branch has no registered partner, it has not yet received the request.</p><p className="lm-muted">Request reference: {requestId.slice(0,8)}</p><Link className="lm-primary lm-wide" href="/bookings">View my appointments</Link><Link className="lm-secondary lm-wide" href="/">Back to home</Link></section></main>
 return <main className="lm-page lm-compact"><Link href="/compare" className="lm-back"><ArrowLeft size={18}/> Compare</Link><div className="lm-page-head"><div><p className="lm-eyebrow">Appointment request</p><h1>Book your tests</h1><p>Request a preferred date and time. No payment is collected.</p></div><span className="lm-icon-tile"><CalendarDays size={25}/></span></div>
 {(error||catalogError)&&<div className="lm-alert" role="alert">{error||catalogError}{catalogError&&<button className="lm-text-button" onClick={retry}>Retry</button>}</div>}
 {(!data||user===undefined)&&(error||catalogError)?null:!data||user===undefined?<LabMartLoader compact message="Preparing your appointment…" />:!branch||!intent||!tests.length?<section className="lm-card"><h2>No tests selected</h2><Link href="/compare" className="lm-primary lm-wide">Choose a branch and tests</Link></section>:<>
 <section className="lm-card"><h2>{center?.name}</h2><p className="lm-location-line"><MapPin size={18}/>{branch.name} {branch.pincode?'· '+branch.pincode:''}</p><div className="lm-book-list">{quotes.map((q:any)=><div key={q.test.id}><span>{q.test.name}</span><DirectoryPrice compact price={displayPrice(q.test.id,branch.center_id,branch.id,q,data.prices)}/></div>)}</div><div className="lm-total"><span>{quotes.some((q:any)=>q.priceScope==='online')?'Online estimate':'Estimated total'}</span><strong>{total==null?'Confirm at branch':'₹'+total.toLocaleString('en-IN')}</strong></div><p className="lm-note">Reference rates are not included in your estimate. Final price and availability must be confirmed by the branch.</p>{center&&<DirectoryContact contact={resolveContact(center,branch)} compact/>}</section>
 {!user?<section className="lm-card"><h2>Sign in to continue</h2><p className="lm-muted">Your test selection stays in this browser session.</p><Link href="/login?next=/book" className="lm-primary lm-wide">Sign in</Link><Link href="/register?next=/book" className="lm-secondary lm-wide">Create an account</Link></section>:<form className="lm-card" onSubmit={submit}><h2>When would you like to visit?</h2><label className="lm-label">Preferred date (IST)<input className="lm-input" type="date" required min={istToday()} max={maxDate()} value={date} onChange={e=>{setDate(e.target.value);setTime('')}}/></label><label className="lm-label">Preferred time (IST)<select className="lm-input" required value={time} onChange={e=>setTime(e.target.value)}><option value="">Select time</option>{times.filter(t=>Date.parse(date+'T'+t+':00+05:30')>Date.now()).map(t=><option key={t}>{t}</option>)}</select></label><p className="lm-muted">These are requested times, not verified available appointment slots.</p><label className="lm-label">Mobile number<input className="lm-input" type="tel" autoComplete="tel" required maxLength={18} value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+91…"/></label><label className="lm-consent"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)}/> I agree to share my name, mobile number, selected tests and preferred time with the authorized branch partner and LabMart administrators.</label><button disabled={busy||!consent||!date||!time||quotes.some((q:any)=>!q.available)} className="lm-primary lm-wide" type="submit">{busy?'Submitting…':'Submit appointment request'}</button><p className="lm-note"><ShieldCheck size={17}/> Pending requests are not confirmed appointments.</p></form>}
 </>}
 </main>
}
