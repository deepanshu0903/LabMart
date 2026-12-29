'use client';
import Link from 'next/link';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {getCatalog} from '@/lib/catalog';
import {Home,Search,ScanLine,GitCompareArrows,CalendarDays,UserRound,Building2} from 'lucide-react';
const tabs=[{href:'/',label:'Home',icon:Home},{href:'/search',label:'Explore',icon:Search},{href:'/scan',label:'Scan',icon:ScanLine},{href:'/compare',label:'Compare',icon:GitCompareArrows},{href:'/profile',label:'Account',icon:UserRound}];
function activePath(path:string,href:string){return href==='/'?path==='/':path===href||(href==='/search'&&/^\/(tests|categories|centers|packages)(\/|$)/.test(path))||(href==='/profile'&&['/partner','/admin','/bookings','/book','/dashboard'].includes(path))}
export default function AppNavigation(){
 const path=usePathname(),auth=['/login','/register','/callback'].includes(path);
 useEffect(()=>{if(process.env.NODE_ENV==='production'&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});},[]);
 useEffect(()=>{if(auth)return;const win=window as Window & {requestIdleCallback?:(cb:()=>void,opts:{timeout:number})=>number;cancelIdleCallback?:(id:number)=>void};
  // Warm the directory only after the initial shell is interactive; route pages share this request.
  if(win.requestIdleCallback){const id=win.requestIdleCallback(()=>void getCatalog().catch(()=>{}),{timeout:1400});return()=>win.cancelIdleCallback?.(id)}
  const timer=setTimeout(()=>void getCatalog().catch(()=>{}),500);return()=>clearTimeout(timer)
 },[auth]);
 if(auth)return null;
 return <>
 <a href="#main-content" className="lm-skip">Skip to content</a>
 <header className="lm-appbar"><Link href="/" className="lm-logo" aria-label="LabMart home"><span className="lm-brand-lab">Lab</span><span className="lm-brand-mart">Mart</span></Link>
 <nav aria-label="Desktop navigation" className="lm-desktop-nav">{tabs.slice(1).map(({href,label})=><Link key={href} href={href} prefetch={href==='/search'||href==='/compare'} aria-current={activePath(path,href)?'page':undefined} className={activePath(path,href)?'lm-active':''}>{label}</Link>)}<Link href="/centers" prefetch={false}>Centers</Link><Link href="/partner" prefetch={false}>Partner</Link></nav>
 <div className="lm-header-actions"><Link href="/centers" className="lm-header-centers" aria-label="Diagnostic centers"><Building2 size={21}/></Link><Link className="lm-appbar-action" href="/bookings" prefetch={false} aria-label="My appointments"><CalendarDays size={21}/><span>Appointments</span></Link></div></header>
 <nav className="lm-bottom-nav" aria-label="App navigation">{tabs.map(({href,label,icon:Icon})=>{const active=activePath(path,href);return <Link href={href} prefetch={href==='/'||href==='/search'||href==='/compare'} key={href} aria-current={active?'page':undefined} className={'lm-tab '+(active?'lm-active':'')}><span className="lm-tab-icon"><Icon size={22} strokeWidth={active?2.4:1.8}/></span><span>{label}</span></Link>})}</nav>
 </>
}
