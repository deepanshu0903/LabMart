'use client';
import LabMartLoader from '@/components/LabMartLoader';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {getAccount} from '@/lib/account';
import {workspaceGet,workspaceAction} from '@/lib/workspace';
import AppointmentList from '@/components/AppointmentList';
export default function AdminPage(){
 const [user,setUser]=useState<any>(undefined),[data,setData]=useState<any>({applications:[],bookings:[]}),[error,setError]=useState(''),[busy,setBusy]=useState(false),[stats,setStats]=useState<any>(null);
 async function load(){const u=await getAccount();setUser(u);if(u?.role==='admin'){const [workspace,r]=await Promise.all([workspaceGet('admin'),fetch('/api/account?admin=1',{cache:'no-store',signal:AbortSignal.timeout(15000)})]);setData(workspace);if(r.ok)setStats((await r.json()).stats)}}
 useEffect(()=>{load().catch(e=>setError(e.message))},[]);
 async function review(id:string,status:string){if(!window.confirm(status==='approved'?'Confirm that you independently verified this person is authorized to manage the specific branch.':'Mark application '+status+'?'))return;setBusy(true);setError('');try{await workspaceAction('review',{id,status});await load()}catch(e:any){setError(e.message)}finally{setBusy(false)}}
 return <main className="lm-page"><div className="lm-page-head"><div><p className="lm-eyebrow">Restricted access</p><h1>Admin workspace</h1><p>Review partners and monitor appointment requests.</p></div></div>{error&&<p className="lm-alert" role="alert">{error}</p>}
 {user===undefined&&!error?<LabMartLoader compact message="Loading admin workspace…" />:user===undefined?null:!user?<section className="lm-card"><Link className="lm-primary lm-wide" href="/login?next=/admin">Sign in as admin</Link></section>:user.role!=='admin'?<section className="lm-card">Administrator access required.</section>:<>
 {stats&&<div className="lm-stats">{Object.entries(stats).filter(([k])=>['users','tests','centers','branches','bookings'].includes(k)).map(([k,v])=><div key={k}><strong>{String(v)}</strong><span>{k}</span></div>)}</div>}
 <h2>Partner applications</h2>{data.applications.length?data.applications.map((a:any)=><article key={a.id} className="lm-card"><div className="lm-appointment-head"><div><h3>{a.branch_name}</h3><p>{a.full_name} · {a.email}</p></div><span className={'lm-status '+a.status}>{a.status}</span></div><p><b>Business contact:</b> {a.contact}</p><p className="lm-muted">{a.evidence}</p>{a.status==='pending'&&<div className="lm-two-actions"><button className="lm-primary" disabled={busy} onClick={()=>review(a.id,'approved')}>Approve</button><button className="lm-secondary" disabled={busy} onClick={()=>review(a.id,'rejected')}>Reject</button></div>}{a.status==='approved'&&<button className="lm-secondary lm-wide" disabled={busy} onClick={()=>review(a.id,'revoked')}>Revoke access</button>}</article>):<section className="lm-card lm-muted">No partner applications.</section>}
 <h2>Appointment requests</h2><p className="lm-muted">Only an approved branch partner can confirm an appointment. Verify any unassigned requests with the provider.</p><AppointmentList rows={data.bookings} mode="admin"/>
 </>}</main>
}
