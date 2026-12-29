'use client';
import {useMemo,useState} from 'react';
import {Search,Plus,X} from 'lucide-react';
import {normalizeSearch} from '@/lib/geo';
export default function TestSelection({tests,ids,onChange}:{tests:any[];ids:string[];onChange:(ids:string[])=>void}){
 const [q,setQ]=useState('');
 const results=useMemo(()=>ids.length&&!q.trim()?[]:tests.filter(t=>!ids.includes(t.id)&&normalizeSearch(t.name).includes(normalizeSearch(q))).slice(0,q.trim()?12:6),[tests,ids,q]);
 return <div>
 <label htmlFor="test-picker" className="lm-label">Add tests to compare (up to 12)</label>
 <div className="lm-input-wrap"><Search size={18}/><input id="test-picker" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search CBC, ECG, MRI..." autoComplete="off"/></div>
 {ids.length>0&&<div className="lm-chips">{ids.map(id=><button className="lm-chip" key={id} onClick={()=>onChange(ids.filter(x=>x!==id))}>{tests.find(t=>t.id===id)?.name||id}<X size={15} aria-label="Remove"/></button>)}</div>}
 <div className="lm-test-options">{results.map(t=><button type="button" key={t.id} disabled={ids.length>=12} onClick={()=>{onChange([...ids,t.id]);setQ('')}}><span>{t.name}</span><Plus size={17}/></button>)}</div>
 {q&&!results.length&&<p className="lm-muted">No matching catalog tests.</p>}
 </div>
}
