"use client";

import {Suspense,useEffect,useMemo,useState} from 'react';
import {useParams,useRouter,useSearchParams} from 'next/navigation';
import Link from 'next/link';
import {ArrowLeft,Building2,MapPin,Clock,Globe,Search,FlaskConical,ChevronRight,Star} from 'lucide-react';
import {useCatalog} from '@/lib/use-catalog';
import {getQuote} from '@/lib/comparison';
import {displayPrice,resolveContact,branchHours,branchFacts,centerHref,selectCenterBranch,safeWebsite} from '@/lib/directory-details';
import {distanceTo,normalizeSearch} from '@/lib/geo';
import {useUserLocation} from '@/hooks/useUserLocation';
import LabMartLoader from '@/components/LabMartLoader';
import BookingButton from '@/components/BookingButton';
import DirectoryPrice from '@/components/DirectoryPrice';
import DirectoryContact from '@/components/DirectoryContact';
import type {Branch,Center,Test} from '@/types';

const PAGE_SIZE=12;
const BRANCH_SIZE=6;
function address(b:Branch){return b.address||b.locality+' · Full address not verified'}
function pin(b:Branch){return b.pincode?'PIN '+b.pincode:'PIN not verified'}

export default function CenterDetailPage(){
 return <Suspense fallback={<LabMartLoader message="Loading diagnostic centre…" />}><CenterDetail/></Suspense>
}

function CenterDetail(){
 const params=useParams(),search=useSearchParams(),router=useRouter();
 const slug=params.id as string,requestedBranch=search.get('branch'),requestedTest=search.get('test');
 const location=useUserLocation();
 const {data:dataset,error,retry}=useCatalog();
 const [testSearch,setTestSearch]=useState(''),[category,setCategory]=useState(''),[visible,setVisible]=useState(PAGE_SIZE),[branchSearch,setBranchSearch]=useState(''),[branchVisible,setBranchVisible]=useState(BRANCH_SIZE);
 const center=dataset?.centers.find(c=>c.slug===slug) as Center|undefined;
 const branches=useMemo(()=>((dataset?.branches||[]) as Branch[]).filter(b=>b.center_id===center?.id).sort((a,b)=>a.name.localeCompare(b.name)),[dataset,center?.id]);
 const selectedBranch=useMemo(()=>center?selectCenterBranch(branches,center.id,requestedBranch,location.resolvedLocation,dataset?.localities as any||[]):null,[branches,center,requestedBranch,location.resolvedLocation,dataset]);
 const selectedTest=dataset?.tests.find(t=>t.id===requestedTest||t.slug===requestedTest) as Test|undefined;
 const facts=selectedBranch?branchFacts(selectedBranch.id):null;
 const branchDistance=selectedBranch&&location.resolvedLocation?distanceTo(location.resolvedLocation.coords,selectedBranch):null;
 const contact=center?resolveContact(center,selectedBranch):null;
 const centerWebsite=safeWebsite(center?.website);
 useEffect(()=>{setTestSearch('');setCategory('');setVisible(PAGE_SIZE);setBranchSearch('');setBranchVisible(BRANCH_SIZE)},[center?.id,selectedBranch?.id]);
 const entries=useMemo(()=>{
  if(!dataset||!center)return [];
  const allPrices=dataset.prices,offers=dataset.branch_offers||[];
  const priceIndex=new Map<string,any[]>(),offerIndex=new Map<string,any[]>();
  for(const p of allPrices){const group=priceIndex.get(p.test_id)||[];group.push(p);priceIndex.set(p.test_id,group)}
  for(const o of offers){const group=offerIndex.get(o.test_id)||[];group.push(o);offerIndex.set(o.test_id,group)}
  const known=selectedBranch?new Set(facts?.listed_tests||[]):new Set<string>();
  const modalities=new Set(branches.flatMap(b=>(b.service_groups||'').split(',')));
  const branchIds=new Set(branches.map(b=>b.id));
  const listedOffers=new Set(offers.filter(o=>branchIds.has(o.branch_id)&&o.available).map(o=>o.test_id));
  return (dataset.tests as Test[]).flatMap(test=>{
   const testPrices=priceIndex.get(test.id)||[];
   const quote=selectedBranch?getQuote(test,selectedBranch,testPrices.filter(p=>p.center_id===center.id),offerIndex.get(test.id)||[]):null;
   if(selectedBranch&&!quote?.available&&!known.has(test.id)&&selectedTest?.id!==test.id)return [];
   if(!selectedBranch&&!modalities.has(test.modality)&&!listedOffers.has(test.id)&&selectedTest?.id!==test.id)return [];
   const price=displayPrice(test.id,center.id,selectedBranch?.id||null,quote,testPrices);
   return [{test,quote,price,providerListed:known.has(test.id)}];
  }).sort((a,b)=>Number(b.providerListed)-Number(a.providerListed)||Number(b.price.kind!=='unknown'&&b.price.kind!=='other-provider-reference'&&b.price.kind!=='unavailable')-Number(a.price.kind!=='unknown'&&a.price.kind!=='other-provider-reference'&&a.price.kind!=='unavailable')||a.test.name.localeCompare(b.test.name));
 },[dataset,center,branches,selectedBranch,selectedTest?.id,facts]);
 const focused=entries.find(e=>e.test.id===selectedTest?.id);
 const others=entries.filter(e=>e.test.id!==selectedTest?.id);
 const categories=useMemo(()=>Array.from(new Map(others.map(e=>[e.test.category_id,e.test.category?.name||e.test.modality])).entries()).sort((a,b)=>a[1].localeCompare(b[1])),[others]);
 const filtered=others.filter(e=>(!category||e.test.category_id===category)&&normalizeSearch(e.test.name).includes(normalizeSearch(testSearch)));
 const otherBranches=branches.filter(b=>b.id!==selectedBranch?.id&&normalizeSearch(b.name+' '+(b.address||'')+' '+(b.pincode||'')).includes(normalizeSearch(branchSearch)));
 const backHref=selectedTest?'/tests/'+encodeURIComponent(selectedTest.slug):'/centers';
 if(error)return <main className="lm-page lm-compact"><div className="lm-alert" role="alert">{error}</div><button className="lm-primary" onClick={retry}>Retry</button></main>;
 if(!dataset)return <LabMartLoader message="Loading diagnostic centre…"/>;
 if(!center||!contact)return <main className="lm-page lm-compact"><div className="lm-card"><h1>Center not found</h1><Link href="/centers" className="lm-primary">Explore centers</Link></div></main>;
 const availability=(entry:typeof entries[number])=>!selectedBranch?'Provider service type listed · choose a branch':entry.quote&&!entry.quote.available?'Not listed at this branch':entry.quote?.confirmed?'Branch-listed availability':entry.providerListed?'Test listed by provider for this branch':'Service type listed · confirm exact test';
 return <main className="lm-page lm-center-page">
  <Link className="lm-back" href={backHref}><ArrowLeft size={17}/> {selectedTest?'Back to '+selectedTest.name:'All diagnostic centers'}</Link>
  <section className="lm-center-hero">
   <div className="lm-center-title lm-original-provider-heading">
    <div className="lm-center-logo"><Building2 size={30}/></div>
    <div><p className="lm-eyebrow">{selectedBranch?'Diagnostic center · '+selectedBranch.locality:'Diagnostic provider'}</p><h1>{center.name}</h1>{selectedBranch&&<p>{selectedBranch.name}</p>}</div>
   </div>
   <div className="lm-center-summary">
    {selectedBranch?<div className="lm-center-info"><div><MapPin size={18}/><div><strong>Branch address</strong><p>{address(selectedBranch)}</p><small>{pin(selectedBranch)}{branchDistance!==null?' · Approx. '+branchDistance.toFixed(1)+' km from your search location':''}</small></div></div>
      <div><Clock size={18}/><div><strong>Opening hours</strong><p>{branchHours(selectedBranch)||'Hours not published — confirm with contact below'}</p>{!selectedBranch.opening_hours&&facts&&<a href={facts.source} target="_blank" rel="noopener noreferrer" className="lm-price-source">Provider-listed hours · {facts.checked_on}</a>}</div></div>
      {selectedBranch.rating!=null&&selectedBranch.rating>0&&<div><Star size={18}/><div><strong>Branch rating</strong><p>{selectedBranch.rating}{selectedBranch.review_count? ' · '+selectedBranch.review_count+' reviews':''}</p></div></div>}
    </div>:<div className="lm-center-info"><p>{center.description||'Explore locations and test listings for this diagnostic provider.'}</p><p>{branches.length} listed Hyderabad branches. Select the location you want to visit to see its information and prices.</p></div>}
    <div className="lm-center-contact-panel"><h2>Contact & enquiries</h2><DirectoryContact contact={contact}/>{centerWebsite&&<a href={centerWebsite} target="_blank" rel="noopener noreferrer" className="lm-contact-link"><Globe size={16}/> Official website</a>}{selectedBranch&&safeWebsite(selectedBranch.address_source)&&<a href={safeWebsite(selectedBranch.address_source)!} target="_blank" rel="noopener noreferrer" className="lm-price-source">Branch information source</a>}</div>
   </div>
   <label className="lm-center-select"><span>Choose a branch</span><select className="lm-input" value={selectedBranch?.id||''} onChange={e=>router.push(centerHref(center.slug,e.target.value||null,selectedTest?.id),{scroll:false})}><option value="" disabled>Select an area / branch</option>{branches.map(b=><option value={b.id} key={b.id}>{b.locality} · {b.name}{b.pincode?' ('+b.pincode+')':''}</option>)}</select></label>
  </section>

  {focused&&<section className="lm-card lm-focused-test">
   <div className="lm-section-heading"><div><p className="lm-eyebrow">Your selected test</p><h2>{focused.test.name}</h2><p className="lm-muted">{focused.test.description}</p></div><span className="lm-icon-tile"><FlaskConical size={23}/></span></div>
   <div className="lm-focused-grid"><div><DirectoryPrice price={focused.price}/><p className="lm-muted">{availability(focused)}. Prices may change; confirm before visiting.</p></div><div className="lm-focused-action"><DirectoryContact contact={contact} compact/>{selectedBranch&&focused.quote?.available&&<BookingButton branch={selectedBranch.id} ids={[focused.test.id]} className="lm-primary lm-wide"/>}</div></div>
  </section>}

  <section className="lm-card lm-center-tests">
   <div className="lm-section-heading"><div><h2>{focused?'Other tests':'Tests & prices'} {selectedBranch?'at '+selectedBranch.locality:''}</h2><p className="lm-muted">{selectedBranch?'Test listings and previous published price references for this location.':'Provider listings — select a branch for location-specific information.'}</p></div></div>
   <div className="lm-center-filters"><label className="lm-input-wrap"><Search size={17}/><input aria-label="Search tests at center" placeholder="Search tests (e.g. CBC, thyroid)" value={testSearch} onChange={e=>{setTestSearch(e.target.value);setVisible(PAGE_SIZE)}}/></label><select aria-label="Filter by test category" className="lm-input" value={category} onChange={e=>{setCategory(e.target.value);setVisible(PAGE_SIZE)}}><option value="">All categories</option>{categories.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></div>
   <div className="lm-center-list-caption"><span>{filtered.length} matching tests</span><DirectoryContact contact={contact} compact/></div>
   <div className="lm-center-test-table">
    <div className="lm-center-table-head"><span>Test / availability</span><span>Price / reference</span><span>Appointment</span></div>
    {filtered.slice(0,visible).map(entry=><article className="lm-center-test-row" key={entry.test.id}>
     <div><Link className="lm-test-name" prefetch={false} href={'/tests/'+encodeURIComponent(entry.test.slug)}>{entry.test.name}</Link><p className="lm-muted">{availability(entry)}</p></div>
     <DirectoryPrice price={entry.price} compact/>
     <div>{selectedBranch&&entry.quote?.available?<BookingButton branch={selectedBranch.id} ids={[entry.test.id]} className="lm-secondary" label="Book test"/>:<span className="lm-muted">{selectedBranch?'Ask provider':'Select branch'}</span>}</div>
    </article>)}
    {!filtered.length&&<p className="lm-muted lm-empty-list">No matching test listings. Try another test or category.</p>}
   </div>
   {filtered.length>visible&&<button className="lm-secondary lm-wide" onClick={()=>setVisible(v=>v+PAGE_SIZE)}>Show more tests ({Math.min(visible,filtered.length)} of {filtered.length})</button>}
   <p className="lm-note">Reference prices are for guidance only. A price marked as another branch or provider is not the selected branch's price. The final amount and exact service must be confirmed.</p>
  </section>

  <section className="lm-card lm-center-branches">
   <div className="lm-section-heading"><div><h2>{selectedBranch?'Other branches':'Branches'} in Hyderabad</h2><p className="lm-muted">Choose another location to view its contact information and tests.</p></div></div>
   <label className="lm-input-wrap"><Search size={17}/><input aria-label="Search other branches" placeholder="Find an area, branch or PIN code" value={branchSearch} onChange={e=>{setBranchSearch(e.target.value);setBranchVisible(BRANCH_SIZE)}}/></label>
   <div className="lm-other-branches">{otherBranches.slice(0,branchVisible).map(branch=>{
    const bc=resolveContact(center,branch),hours=branchHours(branch);
    return <article key={branch.id} className="lm-other-branch"><div><h3>{branch.name}</h3><p className="lm-location-line"><MapPin size={15}/>{address(branch)}{!branch.address?.includes(branch.pincode||'__')?' · '+pin(branch):''}</p>{hours&&<p className="lm-muted"><Clock size={13} className="inline mr-1"/>{hours}</p>}</div><DirectoryContact contact={bc} compact/><Link prefetch={false} href={centerHref(center.slug,branch.id,selectedTest?.id)} className="lm-secondary">View branch <ChevronRight size={16}/></Link></article>
   })}</div>
   {!otherBranches.length&&<p className="lm-muted">No other matching branches.</p>}
   {otherBranches.length>branchVisible&&<button className="lm-secondary lm-wide" onClick={()=>setBranchVisible(n=>n+BRANCH_SIZE)}>Show more branches ({branchVisible} of {otherBranches.length})</button>}
  </section>
 </main>
}
