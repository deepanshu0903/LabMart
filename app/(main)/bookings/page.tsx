'use client';
import LabMartLoader from '@/components/LabMartLoader';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {getAccount} from '@/lib/account';
import {workspaceGet,workspaceAction} from '@/lib/workspace';
import AppointmentList from '@/components/AppointmentList';
export default function BookingsPage(){
 const [rows,setRows]=useState<any[]>([]),[filter,setFilter]=useState<'all'|'upcoming'|'past'>('all'),[user,setUser]=useState<any>(undefined),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function load(){const u=await getAccount();if(u)setRows((await workspaceGet()).bookings);setUser(u)}
 useEffect(()=>{load().catch(e=>setError(e.message))},[]);
 async function cancel(id:string){if(!window.confirm('Cancel this appointment request?'))return;setBusy(true);setError('');try{await workspaceAction('cancel',{id});await load()}catch(e:any){setError(e.message)}finally{setBusy(false)}}
 return <main className="lm-page lm-compact"><div className="lm-page-head"><div><p className="lm-eyebrow">Your account</p><h1>My appointments</h1><p>Track and manage your LabMart requests.</p></div><Link href="/compare" className="lm-secondary">New request</Link></div>{error&&<p className="lm-alert" role="alert">{error} <button className="lm-text-button" onClick={()=>{setError('');load().catch(e=>setError(e.message))}}>Retry</button></p>}{user===undefined&&!error?<LabMartLoader compact message="Loading appointments…" />:user===undefined?null:user?<><div className="lm-segmented" aria-label="Appointment status">{(["all","upcoming","past"] as const).map(t=><button key={t} aria-pressed={filter===t} onClick={()=>setFilter(t)}>{t==="all"?"All":t==="upcoming"?"Upcoming":"Past"}</button>)}</div><AppointmentList rows={rows.filter(r=>filter==="all"||(filter==="upcoming"?["pending","confirmed"].includes(r.status):!["pending","confirmed"].includes(r.status)))} mode="patient" onAction={cancel} busy={busy}/></>:<section className="lm-card"><h2>Sign in to view appointments</h2><Link href="/login?next=/bookings" className="lm-primary lm-wide">Sign in</Link></section>}</main>
}
