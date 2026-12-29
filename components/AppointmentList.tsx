'use client';
import {CalendarDays,Clock,MapPin,Phone} from 'lucide-react';
export default function AppointmentList({rows,mode,onAction,busy}:{rows:any[];mode:'patient'|'partner'|'admin';onAction?:(id:string,status:string)=>void;busy?:boolean}){
 if(!rows.length)return <div className="lm-card lm-muted">No appointment requests yet.</div>;
 return <div className="lm-appointments">{rows.map(r=><article className="lm-card lm-appointment" key={r.id}><div className="lm-appointment-head"><div><h3>{r.branch_name}</h3><p>{r.center_name}</p></div><span className={'lm-status '+r.status}>{r.status}</span></div><p className="lm-note"><CalendarDays size={16}/>{r.requested_date} <Clock size={16}/>{r.requested_time} IST</p><div className="lm-chips">{r.test_names.map((t:string)=><span className="lm-chip" key={t}>{t}</span>)}</div>
 {mode!=='patient'&&<p className="lm-note"><Phone size={16}/>{r.patient_name} · {r.contact_phone}</p>}
 <p className="lm-muted">{r.estimate==null?'Price to be confirmed':'Estimate: ₹'+r.estimate.toLocaleString('en-IN')}{r.estimate_scope==='online'?' · online rates':''}</p>
 {mode==='patient'&&r.status==='pending'&&<p className="lm-note">Awaiting partner confirmation. Do not visit based on this request alone.</p>}
 {mode==='patient'&&['pending','confirmed'].includes(r.status)&&<button className="lm-secondary lm-wide" disabled={busy} onClick={()=>onAction?.(r.id,'cancelled')}>Cancel request</button>}
 {mode==='partner'&&r.status==='pending'&&<div className="lm-two-actions"><button disabled={busy} className="lm-primary" onClick={()=>onAction?.(r.id,'confirmed')}>Confirm</button><button disabled={busy} className="lm-secondary" onClick={()=>onAction?.(r.id,'declined')}>Decline</button></div>}
 {mode==='partner'&&r.status==='confirmed'&&<button disabled={busy} className="lm-secondary lm-wide" onClick={()=>onAction?.(r.id,'completed')}>Mark completed</button>}
 </article>)}</div>
}
