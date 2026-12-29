'use client';
import {useMemo,useState} from 'react';
import Link from 'next/link';
import {Search,Building2,ChevronRight,MapPin} from 'lucide-react';
import {useCatalog} from '@/lib/use-catalog';
import {centerHref,resolveContact} from '@/lib/directory-details';
import {normalizeSearch} from '@/lib/geo';
import DirectoryContact from '@/components/DirectoryContact';
import LabMartLoader from '@/components/LabMartLoader';
import index from '@/data/home-index.json';
export default function CentersPage(){
 const {data,error,retry}=useCatalog(),[q,setQ]=useState('');
 const rows=useMemo(()=>{const query=normalizeSearch(q);return (data?.centers||index.centers).map(center=>{const branches=data?.branches.filter(b=>b.center_id===center.id)||[];const providerMatch=normalizeSearch(center.name).includes(query);return {center,branches,matching:providerMatch?branches:branches.filter(b=>normalizeSearch([b.name,b.locality,b.address,b.pincode].join(' ')).includes(query)) ,providerMatch}}).filter(r=>r.providerMatch||r.matching.length)},[data,q]);
 return <main className="lm-page lm-directory-page"><div className="lm-page-head lm-original-detail-hero"><div><h1>Diagnostic centers</h1><p>Find a provider or branch in Hyderabad.</p></div><span className="lm-icon-tile"><Building2 size={23}/></span></div><label className="lm-input-wrap"><Search size={21}/><input value={q} aria-label="Search center, branch or PIN" placeholder="Center, branch, area or PIN code" onChange={e=>setQ(e.target.value)}/></label>{error&&<div className="lm-alert" role="alert">{error} <button onClick={retry} className="lm-text-button">Retry</button></div>}{!data&&q&&!rows.length&&!error&&<LabMartLoader compact message="Loading branches…"/>}<div className="lm-explore-results">{rows.map(({center,branches,matching})=><article key={center.id} className="lm-card lm-provider-card"><div className="lm-explore-test-head"><span className="lm-small-tile"><Building2 size={22}/></span><div><h3>{center.name}</h3><p className="lm-muted">{data?branches.length+' listed branches':'Hyderabad provider'}</p></div></div>{data&&<div className="lm-branch-preview">{matching.slice(0,3).map(b=><Link className="lm-branch-preview-link" key={b.id} href={centerHref(center.slug,b.id)} prefetch={false}><MapPin size={16}/><span>{b.locality}{b.pincode?' · '+b.pincode:''}</span><ChevronRight size={16}/></Link>)}{matching.length>3&&<p className="lm-muted">+ {matching.length-3} more branches</p>}</div>}<DirectoryContact compact contact={resolveContact(center)}/><Link className="lm-secondary lm-wide" href={centerHref(center.slug,matching.length===1?matching[0].id:null)} prefetch={false}>Explore center <ChevronRight size={17}/></Link></article>)}</div>{data&&!rows.length&&<div className="lm-card">No matching diagnostic center. Try another area or provider.</div>}</main>
}
