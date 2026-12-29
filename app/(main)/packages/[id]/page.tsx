'use client';
import {useParams,useRouter} from 'next/navigation';
import Link from 'next/link';
import {useMemo,useState} from 'react';
import {ArrowLeft,HeartPulse,Check,ChevronRight} from 'lucide-react';
import {useCatalog} from '@/lib/use-catalog';
import {setSelectedTests} from '@/lib/workspace';
import LabMartLoader from '@/components/LabMartLoader';
import {formatPrice,resolveContact,centerHref} from '@/lib/directory-details';
import DirectoryContact from '@/components/DirectoryContact';
export default function PackageDetailPage(){
 const {id}=useParams(),router=useRouter(),{data,error,retry}=useCatalog(),[visible,setVisible]=useState(12);
 const pkg=data?.packages.find(p=>p.slug===id||p.id===id);
 const included=useMemo(()=>data?.package_tests.filter(p=>p.package_id===pkg?.id).map(p=>p.test).filter(Boolean)||[],[data,pkg]);
 const prices=useMemo(()=>data?.package_prices.filter(p=>p.package_id===pkg?.id&&p.available&&Number.isFinite(p.discounted_price??p.price))||[],[data,pkg]);
 return <main className="lm-page lm-center-page"><Link href="/#packages" className="lm-back"><ArrowLeft size={18}/> Health packages</Link>{error&&<div className="lm-alert" role="alert">{error} <button className="lm-text-button" onClick={retry}>Retry</button></div>}{!data&&!error?<LabMartLoader compact/>:pkg?<><div className="lm-page-head lm-original-detail-hero"><div><h1>{pkg.name}</h1><p>{pkg.description}</p></div><span className="lm-icon-tile"><HeartPulse size={24}/></span></div><section className="lm-card"><h2>Included tests ({included.length})</h2><div className="lm-package-inclusions">{included.slice(0,visible).map(t=><Link key={t.id} href={'/tests/'+t.slug} prefetch={false}><Check size={17}/><span>{t.name}</span><ChevronRight size={16}/></Link>)}</div>{included.length>visible&&<button className="lm-secondary lm-wide" onClick={()=>setVisible(v=>v+12)}>Show more included tests</button>}{included.length>0&&<button className="lm-primary lm-wide" onClick={()=>{setSelectedTests(included.map(t=>t.id).slice(0,12));router.push('/compare')}}>Compare included tests{included.length>12?' (first 12)':''}</button>}{included.length>12&&<p className="lm-muted">You may compare up to 12 tests at a time. Edit the selected tests before comparing.</p>}</section><section className="lm-card"><h2>Package rates</h2>{prices.length?prices.map(p=><div key={p.id} className="lm-package-rate"><div><h3>{p.center?.name}</h3><strong>{formatPrice(p.discounted_price??p.price)}</strong><p className="lm-muted">Stored package rate; confirm at branch.</p></div>{p.center&&<><DirectoryContact compact contact={resolveContact(p.center)}/><Link href={centerHref(p.center.slug)} className="lm-secondary">View center</Link></>}</div>):<p className="lm-muted">No package price listed. Compare the included tests or contact a center for its package price.</p>}</section></>:data?<section className="lm-card"><h2>Package not found</h2><Link className="lm-primary" href="/#packages">Explore packages</Link></section>:null}</main>
}
