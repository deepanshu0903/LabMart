'use client';
import {MapPin,LocateFixed,Loader2} from 'lucide-react';
import type {UseUserLocationResult} from '@/hooks/useUserLocation';
export default function LocationGate({location,contextText}:{location:UseUserLocationResult;contextText:string}){
 return <section className="lm-card lm-location-gate-v33">
 <span className="lm-icon-tile"><MapPin size={25}/></span><h2>Choose your location</h2><p className="lm-muted">Enter a Hyderabad locality or PIN code to {contextText}.</p>
 <form onSubmit={location.handlePincodeSubmit}><label className="lm-label">Area or PIN code<input className="lm-input" maxLength={80} value={location.pincodeQuery} onChange={e=>location.setPincodeQuery(e.target.value)} placeholder="e.g. Medchal or 501401"/></label><button className="lm-primary lm-wide" disabled={location.locating||!location.pincodeQuery.trim()}>{location.locating?<><Loader2 className="animate-spin" size={18}/> Finding location…</>:'Find nearby centers'}</button></form>
 <button className="lm-secondary lm-wide" type="button" disabled={location.locating} onClick={location.detectUserLocation}><LocateFixed size={19}/> Use my current location</button>
 {location.locationErrorMsg&&<p className="lm-alert" role="alert">{location.locationErrorMsg}</p>}
 </section>
}
