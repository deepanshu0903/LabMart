'use client';
import {useMemo,useState} from 'react';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import {ArrowLeft,FlaskConical,Search,ChevronRight} from 'lucide-react';
import {useCatalog} from '@/lib/use-catalog';
import {normalizeSearch} from '@/lib/geo';
import LabMartLoader from '@/components/LabMartLoader';
import index from '@/data/home-index.json';
export default function CategoryPage(){
 const {slug}=useParams(),{data,error,retry}=useCatalog(),[q,setQ]=useState(''),[visible,setVisible]=useState(16);
 const category=(data?.categories||index.categories).find(c=>c.slug===slug);
 const rows=useMemo(()=>(data?.tests||index.tests).filter(t=>t.category_id===category?.id&&normalizeSearch(t.name).includes(normalizeSearch(q))),[data,category?.id,q]);
 return <main className="lm-page"><Link href="/" className="lm-back"><ArrowLeft size={18}/> Home</Link>{category?<><div className="lm-page-head lm-original-detail-hero"><div><h1>{category.name}</h1><p>{category.description||'Browse the tests in this category.'}</p></div><span className="lm-icon-tile"><FlaskConical size={24}/></span></div><label className="lm-input-wrap"><Search size={19}/><input value={q} aria-label="Search category" onChange={e=>{setQ(e.target.value);setVisible(16)}} placeholder="Search tests"/></label><p className="lm-muted">{rows.length} tests</p><div className="lm-explore-results">{rows.slice(0,visible).map(t=><article className="lm-card" key={t.id}><h3>{t.name}</h3>{t.description&&<p className="lm-muted">{t.description}</p>}<Link className="lm-primary lm-wide" href={'/tests/'+t.slug} prefetch={false}>Compare nearby labs <ChevronRight size={17}/></Link></article>)}</div>{rows.length>visible&&<button className="lm-secondary lm-wide" onClick={()=>setVisible(v=>v+16)}>Show more tests</button>}{!rows.length&&<div className="lm-card">No matching tests.</div>}</>:!data&&!error?<LabMartLoader compact/>:<div className="lm-card"><h2>Category not found</h2><Link href="/search" className="lm-primary">Explore tests</Link></div>}{error&&<div className="lm-alert">{error} <button className="lm-text-button" onClick={retry}>Retry</button></div>}</main>
}
