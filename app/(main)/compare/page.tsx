'use client';
import LabMartLoader from '@/components/LabMartLoader';
import {useEffect,useMemo,useState,useRef} from 'react';
import Link from 'next/link';
import {Check,MapPin,Star,Clock,GitCompareArrows,ArrowRight,Info,SlidersHorizontal,ScanLine,ReceiptText} from 'lucide-react';
import {useCatalog} from '@/lib/use-catalog';
import {useUserLocation} from '@/hooks/useUserLocation';
import LocationGate from '@/components/LocationGate';
import LocationBar from '@/components/LocationBar';
import TestSelection from '@/components/TestSelection';
import BookingButton from '@/components/BookingButton';
import DirectoryPrice from '@/components/DirectoryPrice';
import DirectoryContact from '@/components/DirectoryContact';
import {displayPrice,resolveContact,centerHref,branchHours} from '@/lib/directory-details';
import {selectedTests,setSelectedTests} from '@/lib/workspace';
import {buildComparison,selectComparison,type SortMode,type ComparisonRow} from '@/lib/comparison';
const modes:{id:SortMode;name:string}[]=[{id:'distance',name:'Nearest'},{id:'price',name:'Lowest price'},{id:'rating',name:'Top rated'},{id:'report',name:'Fastest report'},{id:'value',name:'Best value'}];
const rupees=(x:number|null)=>x==null?'Confirm price':'₹'+x.toLocaleString('en-IN',{maximumFractionDigits:2});
export default function ComparePage(){
 const {data,error,retry}=useCatalog();
 const [ids,setIds]=useState<string[]>([]),[picks,setPicks]=useState<string[]>([]),[mode,setMode]=useState<SortMode>('distance'),[expanded,setExpanded]=useState(false),[table,setTable]=useState(false);
 const location=useUserLocation();
 const dialogRef=useRef<HTMLElement|null>(null);
 useEffect(()=>{if(data)setIds(selectedTests().filter(id=>data.tests.some(t=>t.id===id)));},[data]);
 const selected=useMemo(()=>data?.tests.filter((t:any)=>ids.includes(t.id))||[],[data,ids]);
 const all=useMemo(()=>data&&location.resolvedLocation?buildComparison(selected,data.branches as any,data.centers,data.prices,data.branch_offers as any||[],location.resolvedLocation,data.localities as any):[],[data,selected,location.resolvedLocation]);
 const rows=useMemo(()=>selectComparison(all,mode,expanded),[all,mode,expanded]);
 const compareRows=picks.map(id=>rows.find(r=>r.branch.id===id)).filter(Boolean) as ComparisonRow[];
 useEffect(()=>{if(!table)return;
  const old=document.body.style.overflow,previous=document.activeElement as HTMLElement|null;
  document.body.style.overflow="hidden";
  dialogRef.current?.querySelector<HTMLElement>('button')?.focus();
  const close=(e:KeyboardEvent)=>{
   if(e.key==="Escape"){setTable(false);return;}
   if(e.key!=="Tab"||!dialogRef.current)return;
   const elements=Array.from(dialogRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex="0"]')).filter(el=>el.offsetParent!==null);
   if(!elements.length)return;const first=elements[0],last=elements[elements.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  };
  window.addEventListener("keydown",close);
  return()=>{document.body.style.overflow=old;window.removeEventListener("keydown",close);previous?.focus()}
 },[table]);
 function change(ids:string[]){setIds(ids);setSelectedTests(ids);setPicks([]);setTable(false);setExpanded(false)}
 function choose(id:string){setPicks(prev=>prev.includes(id)?prev.filter(x=>x!==id):prev.length<3?[...prev,id]:prev);}
 useEffect(()=>{setPicks(prev=>prev.filter(id=>rows.some(r=>r.branch.id===id)))},[rows]);
 return <main className="lm-page">
 <div className="lm-page-head"><div><h1>Compare tests</h1><p>Compare one test or combine multiple tests at the same branch.</p></div><Link href="/scan" className="lm-secondary"><ScanLine size={18}/> Scan</Link></div>
 {error&&<div className="lm-alert" role="alert">{error} <button className="lm-text-button" onClick={retry}>Retry</button></div>}
 {!data&&!error?<LabMartLoader compact message="Loading comparisons…" />:data&&<>
 <section className="lm-card"><TestSelection tests={data.tests} ids={ids} onChange={change}/></section>
 {ids.length>0&&(!location.resolvedLocation?<LocationGate location={location} contextText="compare tests at nearby branches"/>:<>
 <LocationBar location={location}/>
 <div className="lm-sort-header"><div><h2>Matching branches</h2><p className="lm-muted">{rows.length} {rows.length===1?'result':'results'} · {ids.length} selected {ids.length===1?'test':'tests'}</p></div><SlidersHorizontal size={20}/></div>
 <div className="lm-sort" aria-label="Sort results">{modes.map(m=><button key={m.id} className={mode===m.id?'selected':''} onClick={()=>setMode(m.id)}>{m.name}</button>)}</div>
 {mode==='value'&&<p className="lm-note">Best value weights distance 35%, price 30%, rating 15%, and confirmed availability 20%. Unknown values receive no points. Local matches stay first.</p>}
 {rows.length>0&&!rows[0].sameArea&&<p className="lm-note">No complete match in your area. Showing the nearest candidate first.</p>}
 {rows.length>0&&!rows.some(r=>r.complete)&&<div className="lm-alert">No branch lists every selected service. Partial matches are shown; remove a test or compare individual tests. A partial result cannot be booked for the whole selection.</div>}
 {!rows.length&&<div className="lm-card lm-muted">No matching service in the mapped directory. Try another test or locality.</div>}
 <div className="lm-result-grid">{rows.map(row=><article key={row.branch.id} className={'lm-result '+(picks.includes(row.branch.id)?'lm-picked':'')}>
 <div className="lm-result-top"><div className="lm-brand-mark">{row.center?.name?.[0]||'L'}</div><div className="lm-result-title"><strong>{row.center?.name}</strong><p>{row.branch.name} {row.branch.pincode?'· '+row.branch.pincode:''}</p></div><button className="lm-check" title={picks.includes(row.branch.id)?'Remove from comparison':'Add to side-by-side comparison'} aria-label={picks.includes(row.branch.id)?'Remove from comparison':'Add to comparison'} aria-pressed={picks.includes(row.branch.id)} disabled={picks.length===3&&!picks.includes(row.branch.id)} onClick={()=>choose(row.branch.id)}>{picks.includes(row.branch.id)?<Check size={17}/>:<GitCompareArrows size={17}/>}</button></div>
 <div className="lm-result-metrics"><span><MapPin size={15}/>{row.distance==null?'Distance unknown':row.distance.toFixed(1)+' km'}</span><span><Star size={15}/>{row.rating??'Not rated'}</span><span><Clock size={15}/>{row.reportHours==null?'Hours unknown':row.reportHours+'h'}</span></div>
 <div className="lm-coverage"><span>{row.covered}/{ids.length} service types listed</span><span>{row.allConfirmed?'Partner confirmed':'Confirm availability'}</span></div>
 <details className="lm-breakdown"><summary>Price breakdown</summary>{row.quotes.map(q=><div key={q.test.id}><span>{q.test.name}</span><DirectoryPrice compact price={displayPrice(q.test.id,row.branch.center_id,row.branch.id,q,data.prices)}/></div>)}</details>
 <div className="lm-result-bottom"><div><small>{row.hasOnline?'Online estimate':row.total!=null?'Branch-listed total':'Total not verified'}</small>{ids.length===1&&row.quotes[0]?<DirectoryPrice compact price={displayPrice(row.quotes[0].test.id,row.branch.center_id,row.branch.id,row.quotes[0],data.prices)}/>:<strong>{row.complete?rupees(row.total):'Partial match'}</strong>}{row.total==null&&row.known>0&&<small>{row.known} of {ids.length} prices known</small>}</div>{row.complete?<BookingButton branch={row.branch.id} ids={ids}/>:<Link className="lm-secondary" href={'/tests/'+row.quotes.find(q=>q.available)?.test.id}>View test</Link>}</div>
 <div className="lm-comparison-contact">{row.center&&<><DirectoryContact contact={resolveContact(row.center,row.branch)} compact/><Link className="lm-secondary lm-wide" href={centerHref(row.center.slug,row.branch.id,ids.length===1?ids[0]:null)}>View Center Details</Link></>}</div>
 </article>)}</div>
 {all.length>rows.length&&!expanded&&<button className="lm-secondary lm-wide" onClick={()=>setExpanded(true)}>Show other nearby branches <ArrowRight size={16}/></button>}
 {expanded&&<button className="lm-secondary lm-wide" onClick={()=>setExpanded(false)}>Show local matches only</button>}
 {picks.length>0&&<div className="lm-compare-dock"><div><strong>{picks.length}/3 selected</strong><small>Choose 2 or 3 branches</small></div><button className="lm-primary" disabled={picks.length<2} onClick={()=>setTable(true)}>Compare <GitCompareArrows size={17}/></button></div>}
 {table&&compareRows.length>=2&&<div className="lm-modal" role="dialog" aria-modal="true" aria-label="Side-by-side comparison" onClick={()=>setTable(false)}><section ref={dialogRef} className="lm-sheet" onClick={e=>e.stopPropagation()}><div className="lm-sheet-head"><h2>Side-by-side comparison</h2><button className="lm-secondary" onClick={()=>setTable(false)}>Close</button></div><p className="lm-note">Compare the same test and branch information across your selected centers.</p><div className="lm-mobile-matrix">
 {selected.map((t:any)=><div className="lm-mobile-metric" key={t.id}><h3>{t.name}</h3>{compareRows.map(r=>{const q=r.quotes.find(q=>q.test.id===t.id);return <div className="lm-mobile-metric-row" key={r.branch.id}><span>{r.branch.name}</span>{q?<DirectoryPrice compact price={displayPrice(t.id,r.branch.center_id,r.branch.id,q,data.prices)}/>:<span>Not listed</span>}</div>})}</div>)}
 {([{label:'Total',get:(r:ComparisonRow)=>rupees(r.total)},{label:'Distance',get:(r:ComparisonRow)=>r.distance==null?'Unknown':r.distance.toFixed(1)+' km approx.'},{label:'Rating',get:(r:ComparisonRow)=>r.rating??'Unknown'},{label:'Report time',get:(r:ComparisonRow)=>r.reportHours==null?'Unknown':r.reportHours+'h'},{label:'Availability',get:(r:ComparisonRow)=>r.allConfirmed?'Partner confirmed':'Confirm'},{label:'Opening hours',get:(r:ComparisonRow)=>branchHours(r.branch)||'Unknown'}]).map(metric=><div className="lm-mobile-metric" key={metric.label}><h3>{metric.label}</h3>{compareRows.map(r=><div className="lm-mobile-metric-row" key={r.branch.id}><span>{r.branch.name}</span><strong>{metric.get(r)}</strong></div>)}</div>)}
 <div className="lm-mobile-metric"><h3>Request appointment</h3>{compareRows.map(r=><div className="lm-mobile-metric-row" key={r.branch.id}><span>{r.branch.name}</span>{r.complete?<BookingButton branch={r.branch.id} ids={ids}/>:<span>Not available</span>}</div>)}</div>
 </div><div className="lm-matrix-scroll"><table className="lm-matrix" data-count={compareRows.length}><thead><tr><th>Branch</th>{compareRows.map(r=><th key={r.branch.id}>{r.branch.name}</th>)}</tr></thead><tbody>
 {selected.map((t:any)=><tr key={t.id}><th>{t.name}</th>{compareRows.map(r=>{const q=r.quotes.find(q=>q.test.id===t.id);return <td key={r.branch.id}>{q?<DirectoryPrice compact price={displayPrice(t.id,r.branch.center_id,r.branch.id,q,data.prices)}/>: 'Not listed'}</td>})}</tr>)}
 {([{label:'Total',get:(r:ComparisonRow)=>rupees(r.total)},{label:'Distance',get:(r:ComparisonRow)=>r.distance==null?'Unknown':r.distance.toFixed(1)+' km'},{label:'Rating',get:(r:ComparisonRow)=>r.rating??'Unknown'},{label:'Report time',get:(r:ComparisonRow)=>r.reportHours==null?'Unknown':r.reportHours+'h'},{label:'Availability',get:(r:ComparisonRow)=>r.allConfirmed?'Partner confirmed':'Confirm'},{label:'Opening hours',get:(r:ComparisonRow)=>branchHours(r.branch)||'Unknown'}]).map(item=><tr key={item.label}><th>{item.label}</th>{compareRows.map(r=><td key={r.branch.id}>{item.get(r)}</td>)}</tr>)}
 <tr><th>Book</th>{compareRows.map(r=><td key={r.branch.id}>{r.complete?<BookingButton branch={r.branch.id} ids={ids}/>:<>Not available</>}</td>)}</tr>
 </tbody></table></div></section></div>}
 <div className="lm-note"><Info size={16}/> Distances are estimated, not travel distances. Never treat missing prices or ratings as zero. Reference prices do not enter totals or price sorting. Exact test availability and final costs require confirmation.</div>
 </>)}
 </>}
 </main>
}
