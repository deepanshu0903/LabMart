'use client';
import {useState} from 'react';
import {MapPin,LocateFixed,ChevronDown} from 'lucide-react';
import type {UseUserLocationResult} from '@/hooks/useUserLocation';
export default function LocationBar({location}:{location:UseUserLocationResult}){
 const [open,setOpen]=useState(false);
 return <section className="lm-location-bar">
  <div className="lm-location-summary"><span className="lm-small-tile"><MapPin size={21}/></span><div className="lm-location-name"><small>Search location</small><strong>{location.activeSearchLocation}{location.activePincode?' · '+location.activePincode:''}</strong></div><button className="lm-secondary lm-change-location" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>Change <ChevronDown size={15}/></button></div>
  {open&&<><form className="lm-location-edit" onSubmit={async e=>{await location.handlePincodeSubmit(e)}}><input className="lm-input" aria-label="Area or PIN code" maxLength={80} placeholder="Area or PIN code" value={location.pincodeQuery} onChange={e=>location.setPincodeQuery(e.target.value)}/><button className="lm-primary" disabled={location.locating||!location.pincodeQuery.trim()}>Apply</button><button type="button" className="lm-secondary lm-icon-btn" aria-label="Use current location" onClick={location.detectUserLocation} disabled={location.locating}><LocateFixed size={20}/></button></form>{location.locating&&<p className="lm-muted" role="status">Finding location…</p>}{location.locationErrorMsg&&<p className="lm-alert" role="alert">{location.locationErrorMsg}</p>}</>}
 </section>
}
