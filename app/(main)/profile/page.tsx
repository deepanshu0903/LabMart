'use client';
import LabMartLoader from '@/components/LabMartLoader';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {CalendarDays,Building2,Settings,LogOut,ChevronRight,ShieldCheck,UserRound} from 'lucide-react';
import {getAccount,accountAction} from '@/lib/account';
export default function ProfilePage(){
 const router=useRouter(),[user,setUser]=useState<any>(undefined),[name,setName]=useState(''),[phone,setPhone]=useState(''),[pin,setPin]=useState(''),[error,setError]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{getAccount().then(u=>{setUser(u);setName(u?.full_name||'');setPhone(u?.phone||'');setPin(u?.postal_code||'')}).catch(e=>{setError(e.message);setUser(null)})},[]);
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setError('');try{await accountAction('profile',{full_name:name,phone,postal_code:pin});setMessage('Changes saved.');setUser((x:any)=>({...x,full_name:name,phone,postal_code:pin}))}catch(e:any){setError(e.message)}finally{setBusy(false)}}
 return <main className="lm-page lm-compact"><div className="lm-page-head"><div><p className="lm-eyebrow">Your account</p><h1>Profile</h1></div><span className="lm-icon-tile"><UserRound size={25}/></span></div>{error&&<p className="lm-alert" role="alert">{error}</p>}{message&&<p className="lm-confirm">{message}</p>}{user===undefined?<LabMartLoader compact message="Loading your account…" />:!user?<section className="lm-card"><h2>Welcome to LabMart</h2><p>Sign in to manage appointments or apply as a diagnostic partner.</p><Link className="lm-primary lm-wide" href="/login">Sign in</Link><Link className="lm-secondary lm-wide" href="/register">Create account</Link><Link className="lm-text-button" href="/partner"><Building2 size={18}/> Partner with LabMart <ChevronRight size={16}/></Link></section>:<>
 <section className="lm-card lm-account"><span className="lm-brand-mark">{name[0]?.toUpperCase()||'U'}</span><div><h2>{user.full_name||'LabMart user'}</h2><p className="lm-muted">{user.email}</p><p className="lm-muted">{user.role==='center_admin'?'Approved branch partner':user.role==='admin'?'Administrator':'Patient account'}</p></div></section>
 <section className="lm-card lm-account-links"><Link href="/bookings"><CalendarDays/>My appointments<ChevronRight/></Link><Link href="/partner"><Building2/>Partner workspace<ChevronRight/></Link>{user.role==='admin'&&<Link href="/admin"><ShieldCheck/>Admin workspace<ChevronRight/></Link>}</section>
 <form className="lm-card" onSubmit={save}><h2>Account details</h2><label className="lm-label">Full name<input className="lm-input" required maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><label className="lm-label">Phone<input className="lm-input" value={phone} type="tel" onChange={e=>setPhone(e.target.value)}/></label><label className="lm-label">PIN code<input className="lm-input" inputMode="numeric" value={pin} maxLength={6} onChange={e=>setPin(e.target.value)}/></label><button disabled={busy} className="lm-primary lm-wide">Save changes</button></form>
 <button className="lm-secondary lm-wide" onClick={async()=>{try{await accountAction('logout');router.push('/');router.refresh()}catch(e:any){setError(e.message)}}}><LogOut size={18}/> Sign out</button>
 </>}</main>
}
