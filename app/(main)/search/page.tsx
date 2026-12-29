'use client';
import {Suspense,useDeferredValue,useMemo,useState,useEffect} from 'react';
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {Search,MapPin,FlaskConical,Building2,ChevronRight,SlidersHorizontal,X} from 'lucide-react';
import {useCatalog} from '@/lib/use-catalog';
import {normalizeSearch} from '@/lib/geo';
import {rankBranches,nearbyForTest} from '@/lib/nearby';
import {getQuote} from '@/lib/comparison';
import {displayPrice,resolveContact,centerHref} from '@/lib/directory-details';
import {useUserLocation} from '@/hooks/useUserLocation';
import LocationGate from '@/components/LocationGate';
import LocationBar from '@/components/LocationBar';
import DirectoryPrice from '@/components/DirectoryPrice';
import DirectoryContact from '@/components/DirectoryContact';
import LabMartLoader from '@/components/LabMartLoader';
import index from '@/data/home-index.json';

const PAGE_SIZE=12;
export default function SearchPage(){return <Suspense fallback={<LabMartLoader compact message="Opening search…"/>}><SearchContent/></Suspense>}
function SearchContent(){
 const params=useSearchParams(),[query,setQuery]=useState(params.get('q')||''),[tab,setTab]=useState<'tests'|'centers'>('tests'),[category,setCategory]=useState(''),[sort,setSort]=useState('distance'),[filters,setFilters]=useState(false),[showLocation,setShowLocation]=useState(false),[visible,setVisible]=useState(PAGE_SIZE);
 useEffect(()=>{setQuery(params.get('q')||'');setVisible(PAGE_SIZE)},[params]);
 const location=useUserLocation();
 const {data,error,retry}=useCatalog();
 const deferred=useDeferredValue(query),q=normalizeSearch(deferred);
 const tests=data?.tests||index.tests,categories=data?.categories||index.categories;
 const priceIndex=useMemo(()=>{const map=new Map<string,any[]>();for(const p of data?.prices||[]){const group=map.get(p.test_id)||[];group.push(p);map.set(p.test_id,group)}return map},[data]);
 const offerIndex=useMemo(()=>{const map=new Map<string,any[]>();for(const p of data?.branch_offers||[]){const group=map.get(p.test_id)||[];group.push(p);map.set(p.test_id,group)}return map},[data]);
 const testResults=useMemo(()=>{
  if(tab!=='tests')return [];
  const matching=tests.filter(t=>(!category||t.category_id===category)&&(normalizeSearch(t.name).includes(q)||normalizeSearch(t.description||'').includes(q)));
  const rows=matching.map(test=>{
   const candidates=data&&location.resolvedLocation?nearbyForTest(test,data.branches as any,data.centers,priceIndex.get(test.id)||[],location.resolvedLocation,data.localities as any,offerIndex.get(test.id)||[]):[];
   const known=candidates.filter(r=>r.price_confirmed&&r.price!=null);
   const cheapest=known.length?known.reduce((a,b)=>(a.discounted_price??a.price)<=(b.discounted_price??b.price)?a:b):null;
   const priceRow=sort==='price_low'||sort==='price_high'?cheapest||candidates[0]:candidates[0];
   return {test,candidates,priceRow,price:cheapest?(cheapest.discounted_price??cheapest.price):null,dist:candidates[0]?.distance??null,rating:Math.max(-1,...candidates.map(r=>r.closestBranch.rating??-1))};
  });
  if(sort==='price_low'||sort==='price_high')rows.sort((a,b)=>a.price==null?(b.price==null?0:1):b.price==null?-1:sort==='price_low'?a.price-b.price:b.price-a.price);
  else if(sort==='rating')rows.sort((a,b)=>b.rating-a.rating);
  else if(sort==='distance'&&location.resolvedLocation)rows.sort((a,b)=>(a.dist??Infinity)-(b.dist??Infinity));
  else rows.sort((a,b)=>a.test.name.localeCompare(b.test.name));
  return rows;
 },[tests,data,category,q,tab,sort,priceIndex,offerIndex,location.resolvedLocation]);
 const branchResults=useMemo(()=>{
  if(tab!=='centers'||!data)return [];
  const centerMap=new Map(data.centers.map(c=>[c.id,c]));
  const matches=data.branches.filter(b=>normalizeSearch([b.name,b.locality,b.pincode,b.address,centerMap.get(b.center_id)?.name].join(' ')).includes(q));
  const ranked=location.resolvedLocation?rankBranches(matches as any,location.resolvedLocation,data.localities as any):matches.map(branch=>({branch,distance:null,isSameLocality:false}));
  return ranked.map(r=>({...r,center:centerMap.get(r.branch.center_id)})).filter(r=>r.center);
 },[data,tab,q,location.resolvedLocation]);
 const resultCount=tab==='tests'?testResults.length:branchResults.length;
 function updateQuery(v:string){setQuery(v);setVisible(PAGE_SIZE)}
 return <main className="lm-original-inner-page">
  <section className="lm-original-inner-hero"><div className="lm-original-inner-wrap"><h1>Explore diagnostics</h1><p>Find a test or a diagnostic center near you.</p>
   <label className="lm-input-wrap lm-explore-search"><Search size={21}/><input aria-label="Search tests or centers" value={query} onChange={e=>updateQuery(e.target.value)} placeholder={tab==='tests'?'Search by test name':'Search center, area or PIN'} autoComplete="off"/>{query&&<button className="lm-icon-btn" aria-label="Clear search" onClick={()=>updateQuery('')}><X size={18}/></button>}</label></div></section>
   <div className="lm-page lm-directory-page"><section className="lm-search-panel">
   <div className="lm-explore-tabs"><div className="lm-segmented"><button aria-pressed={tab==='tests'} onClick={()=>{setTab('tests');setVisible(PAGE_SIZE)}}><FlaskConical size={17}/> Tests</button><button aria-pressed={tab==='centers'} onClick={()=>{setTab('centers');setVisible(PAGE_SIZE)}}><Building2 size={17}/> Centers</button></div>{tab==='tests'&&<button className="lm-secondary lm-filter-btn" aria-expanded={filters} onClick={()=>setFilters(v=>!v)}><SlidersHorizontal size={18}/> Filters</button>}</div>
   {filters&&tab==='tests'&&<div className="lm-search-filters"><label className="lm-label">Test category<select className="lm-input" value={category} onChange={e=>{setCategory(e.target.value);setVisible(PAGE_SIZE)}}><option value="">All categories</option>{categories.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></label><label className="lm-label">Sort by<select className="lm-input" value={sort} onChange={e=>{setSort(e.target.value);setVisible(PAGE_SIZE)}}><option value="distance">Nearest first</option><option value="name">Name</option><option value="price_low">Published price: low to high</option><option value="price_high">Published price: high to low</option><option value="rating">Highest rated</option></select></label></div>}
  </section>
  {location.resolvedLocation?<LocationBar location={location}/>:<section className="lm-location-prompt"><MapPin size={20}/><div><strong>Compare prices near you</strong><p className="lm-muted">Set your location to find local branches.</p></div><button className="lm-secondary" onClick={()=>setShowLocation(v=>!v)} aria-expanded={showLocation}>{showLocation?'Close':'Set location'}</button></section>}
  {!location.resolvedLocation&&showLocation&&<LocationGate location={location} contextText="compare local test prices"/>}
  {error&&<div className="lm-alert" role="alert">{error} <button className="lm-text-button" onClick={retry}>Retry</button></div>}
  <div className="lm-section-heading"><h2>{tab==='tests'?'Tests':'Diagnostic branches'} <span className="lm-count">{resultCount}</span></h2>{tab==='tests'&&category&&<button className="lm-text-button" onClick={()=>setCategory('')}>Clear filter</button>}</div>
  {tab==='tests'?<div className="lm-explore-results">{testResults.slice(0,visible).map(({test,candidates,priceRow})=>{
   const b=priceRow?.closestBranch,c=priceRow?.center;return <article key={test.id} className="lm-card lm-explore-test"><div className="lm-explore-test-head"><span className="lm-small-tile"><FlaskConical size={21}/></span><div><h3>{test.name}</h3><p className="lm-muted">{categories.find(v=>v.id===test.category_id)?.name}</p></div></div>{test.description&&<p className="lm-muted lm-line-clamp">{test.description}</p>}{b&&c&&<><div className="lm-explore-price"><DirectoryPrice compact price={displayPrice(test.id,c.id,b.id,getQuote(test,b,priceIndex.get(test.id)||[],offerIndex.get(test.id)||[]),priceIndex.get(test.id)||[])}/><div className="lm-explore-branch"><strong>{b.name}</strong><p>{priceRow.distance!=null?priceRow.distance.toFixed(1)+' km approx.':''}{candidates.length>1?' · '+candidates.length+' candidates':''}</p></div></div><DirectoryContact contact={resolveContact(c,b)} compact/></>}{data&&location.resolvedLocation&&!b&&<p className="lm-muted">No matching mapped branch.</p>}<Link className="lm-primary lm-wide" href={'/tests/'+test.slug} prefetch={false}>Compare nearby labs <ChevronRight size={18}/></Link></article>
  })}</div>:!data&&!error?<LabMartLoader compact message="Finding diagnostic centers…"/>:<div className="lm-explore-results">{branchResults.slice(0,visible).map(({branch,center,distance,isSameLocality})=><article className="lm-card lm-explore-test" key={branch.id}><div className="lm-explore-test-head"><span className="lm-small-tile"><Building2 size={21}/></span><div><h3>{branch.name}</h3><p className="lm-muted">{branch.locality}{branch.pincode?' · '+branch.pincode:''}</p></div></div><p className="lm-location-line"><MapPin size={16}/>{branch.address||'Full address not verified'}</p>{distance!=null&&<p className="lm-muted">{distance.toFixed(1)} km approx. {isSameLocality?' · Locality match':''}</p>}<DirectoryContact contact={resolveContact(center,branch)} compact/><Link href={centerHref(center.slug,branch.id)} className="lm-secondary lm-wide" prefetch={false}>View center details <ChevronRight size={17}/></Link></article>)}</div>}
  {resultCount===0&&(data||tab==='tests')&&<section className="lm-card lm-empty"><Search size={28}/><h2>No results found</h2><p className="lm-muted">Try another name or clear your filters.</p><button className="lm-secondary" onClick={()=>{setQuery('');setCategory('')}}>Clear search</button></section>}
  {resultCount>visible&&<button className="lm-secondary lm-wide" onClick={()=>setVisible(v=>v+PAGE_SIZE)}>Show more ({Math.min(visible,resultCount)} of {resultCount})</button>}
  <p className="lm-note">Published rates and straight-line distances are estimates. Confirm the final price and service availability with the branch.</p>
 </div></main>
}
