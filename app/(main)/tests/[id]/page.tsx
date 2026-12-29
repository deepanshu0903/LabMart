"use client";

import {useEffect,useMemo,useState} from 'react';
import {useParams,useRouter} from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {ArrowLeft,FlaskConical,MapPin,Clock,Star,Loader2,Info} from 'lucide-react';
import {useCatalog} from '@/lib/use-catalog';
import {nearbyForTest} from '@/lib/nearby';
import {getQuote} from '@/lib/comparison';
import {displayPrice,resolveContact,branchHours,branchFacts,centerHref} from '@/lib/directory-details';
import {useUserLocation} from '@/hooks/useUserLocation';
import {setSelectedTests} from '@/lib/workspace';
import LocationGate from '@/components/LocationGate';
import LocationBar from '@/components/LocationBar';
import BookingButton from '@/components/BookingButton';
import LabMartLoader from '@/components/LabMartLoader';
import DirectoryPrice from '@/components/DirectoryPrice';
import DirectoryContact from '@/components/DirectoryContact';
import type {Test} from '@/types';

const TestLocationMap=dynamic(()=>import('@/components/TestLocationMap'),{ssr:false,loading:()=> <div className="lm-card lm-muted h-full flex items-center justify-center"><Loader2 className="animate-spin" size={20}/> Loading map…</div>});

export default function TestDetailPage(){
 const params=useParams(),router=useRouter(),slug=params.id as string;
 const location=useUserLocation();
 const {data:dataset,error,retry}=useCatalog();
 const [showMap,setShowMap]=useState(false);
 const test=dataset?.tests.find(t=>t.slug===slug||t.id===slug) as Test|undefined;
 const rows=useMemo(()=>dataset&&test&&location.resolvedLocation?nearbyForTest(test,dataset.branches,dataset.centers,dataset.prices,location.resolvedLocation,dataset.localities as any,dataset.branch_offers||[]):[],[dataset,test,location.resolvedLocation]);
 const mapBranches=rows.map(p=>p.closestBranch).filter(b=>b.latitude!=null&&b.longitude!=null);
 const compare=()=>{if(test){setSelectedTests([test.id]);router.push('/compare')}};
 if(error)return <main className="lm-page lm-compact"><div className="lm-alert" role="alert">{error}</div><button className="lm-primary" onClick={retry}>Retry</button></main>;
 if(!dataset)return <LabMartLoader message="Loading diagnostic prices…"/>;
 if(!test)return <main className="lm-page lm-compact"><div className="lm-card"><h1>Test not found</h1><Link href="/search" className="lm-primary">Explore tests</Link></div></main>;
 return <main className="lm-page lm-center-page">
  <Link className="lm-back" href="/search"><ArrowLeft size={17}/> Explore tests</Link>
  <section className="lm-card lm-test-header lm-original-detail-hero"><div className="lm-section-heading"><div><p className="lm-eyebrow">{test.category?.name||'Diagnostic test'}</p><h1>{test.name}</h1><p className="lm-muted">{test.description}</p></div><span className="lm-icon-tile"><FlaskConical size={26}/></span></div><p className="lm-note"><Info size={15}/><span>Confirm test preparation and reporting time with your clinician or lab.</span></p></section>
  {!location.resolvedLocation?<LocationGate location={location} contextText={'compare labs offering '+test.name+' near you'}/>:<>
   <LocationBar location={location}/>
   <div className="lm-two-actions"><button className="lm-primary" onClick={compare}>Compare & sort</button><button className="lm-secondary" onClick={compare}>Add more tests</button></div>
   {rows.length===1&&!rows[0].isSameLocality&&<div className="lm-alert">No matching center in your area. Showing the closest mapped candidate from the Hyderabad directory.</div>}
   <div className="lm-section-heading"><div><h2>Diagnostic centers near you</h2><p className="lm-muted">{rows.length} {rows.length===1?'candidate':'candidates'} · {location.activeSearchLocation}</p></div></div>
   <div className={'lm-test-results-layout'+(showMap?' lm-map-open':'')}>
    <div className="lm-test-results-list">
     {rows.map(row=>{
      const branch=row.closestBranch,center=row.center;if(!center)return null;
      const quote=getQuote(test,branch,dataset.prices,dataset.branch_offers||[]);
      const price=displayPrice(test.id,center.id,branch.id,quote,dataset.prices);
      const contact=resolveContact(center,branch),hours=branchHours(branch),facts=branchFacts(branch.id);
      return <article className="lm-card lm-test-result" key={branch.id}>
       <div className="lm-test-result-top">
        <div className="lm-test-result-brand"><span className="lm-brand-mark">{center.name[0]}</span><div><h3>{center.name}</h3><p className="lm-muted">{branch.locality}{branch.pincode?' · '+branch.pincode:''}</p><div className="lm-test-meta">{branch.rating!=null&&branch.rating>0&&<span><Star size={13}/> {branch.rating}</span>}{row.isSameLocality&&<span className="lm-local-match">Locality match</span>}{row.distance!==null&&<span>{row.distance.toFixed(1)} km approx.</span>}</div></div></div>
        <div className="lm-test-card-price"><DirectoryPrice price={price}/></div>
       </div>
       <div className="lm-test-result-address"><MapPin size={18}/><div><strong>{branch.name}</strong><p>{branch.address||branch.locality+' · Full address not verified'}{branch.pincode?' · PIN '+branch.pincode:''}</p><small>{row.availability==='partner confirmed'?'Partner-confirmed availability':facts?.listed_tests.includes(test.id)?'Test listed by provider for this branch':row.availability==='branch service listed'?'Service type listed · confirm exact test':'Provider service type listed · confirm at branch'}</small></div></div>
       <div className="lm-location-line"><Clock size={15}/>{hours?'Hours: '+hours:'Hours not published'}</div>
       <div className="lm-test-card-contact"><p className="lm-muted mb-1">Confirm current price and availability before visiting.</p><DirectoryContact contact={contact} compact/></div>
       <div className="lm-two-actions"><Link className="lm-secondary" href={centerHref(center.slug,branch.id,test.id)}>View Center Details</Link><BookingButton branch={branch.id} ids={[test.id]}/></div>
      </article>
     })}
     {!rows.length&&<div className="lm-card lm-muted">No mapped branch advertises this service type. <Link className="lm-back" href="/centers">Explore diagnostic centers</Link></div>}
    </div>
    {mapBranches.length>0&&location.userCoords&&<><button className="lm-secondary lm-map-toggle" onClick={()=>setShowMap(v=>!v)}>{showMap?'Hide map':'View map'}</button>{showMap&&<aside className="lm-test-map"><TestLocationMap userCoords={location.userCoords} branches={mapBranches}/></aside>}</>}
   </div>
   <p className="lm-note">Distances are straight-line estimates, not driving distances. A reference from another branch or provider is not a confirmed price at your selected branch.</p>
  </>}
 </main>
}
