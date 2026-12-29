"use client";
import {useCallback,useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {getCatalog} from '@/lib/catalog';
import {resolveGps,resolveManual,type SearchLocation} from '@/lib/geo';
export type UserCoords = {lat:number;lng:number};
export interface UseUserLocationResult{
 userCoords:UserCoords|null;activeSearchLocation:string|null;activePincode:string|null;resolvedLocation:SearchLocation|null;locating:boolean;pincodeQuery:string;setPincodeQuery:(v:string)=>void;locationErrorMsg:string;isLocationConfirmed:boolean;detectUserLocation:()=>void;handlePincodeSubmit:(e:React.FormEvent)=>Promise<void>;
}
const key='labmart-search-location-v3';
let current:SearchLocation|null=null;
const subscribers=new Set<()=>void>();
const getCurrent=()=>current;
const subscribe=(cb:()=>void)=>{subscribers.add(cb);return()=>{subscribers.delete(cb)}};
function update(l:SearchLocation){current=l;subscribers.forEach(cb=>cb());}

export function useUserLocation():UseUserLocationResult{
 const resolvedLocation=useSyncExternalStore(subscribe,getCurrent,()=>null);
 const [locating,setLocating]=useState(false),[pincodeQuery,setPincodeQuery]=useState(''),[locationErrorMsg,setError]=useState('');
 const seq=useRef(0);
 const store=(l:SearchLocation)=>{update(l);try{sessionStorage.setItem(key,JSON.stringify(l))}catch{}};
 useEffect(()=>{try{const saved=sessionStorage.getItem(key);if(saved&&!current)update(JSON.parse(saved));}catch{};return()=>{seq.current++}},[]);
 const detectUserLocation=useCallback(()=>{
  const token=++seq.current;setLocating(true);setError('');
  if(!navigator.geolocation){setError('GPS is unavailable. Enter your locality or PIN code.');setLocating(false);return;}
  navigator.geolocation.getCurrentPosition(async pos=>{
   if(seq.current!==token)return;
   try{
    const catalog=await getCatalog();
    const l=resolveGps({lat:pos.coords.latitude,lng:pos.coords.longitude},catalog.localities as any);
    if(seq.current!==token)return;
    if(!l){setError('Your GPS location is outside our mapped Hyderabad area. Enter a Hyderabad locality or PIN code.');return;}
    store(l);
   }catch{if(seq.current===token)setError('Directory could not load. Try again.');}
   finally{if(seq.current===token)setLocating(false);}
  },()=>{if(seq.current===token){setError('GPS permission denied or location unavailable. Enter your locality or PIN code.');setLocating(false);}},{timeout:6500,maximumAge:300000,enableHighAccuracy:false});
 },[]);
 async function handlePincodeSubmit(e:React.FormEvent){
  e.preventDefault();const token=++seq.current;setLocating(true);setError('');
  try{
   const data=await getCatalog();const l=resolveManual(pincodeQuery,data.localities as any);
   if(seq.current!==token)return;
   if(!l){setError('Location not in our Hyderabad directory. Try a nearby locality name or a supported PIN code (e.g. 500047).');return;}
   store(l);
  }catch{if(seq.current===token)setError('Directory could not load. Please retry.');}
  finally{if(seq.current===token)setLocating(false);}
 }
 return {resolvedLocation,userCoords:resolvedLocation?.coords??null,activeSearchLocation:resolvedLocation?.name??null,activePincode:resolvedLocation?.pincode??null,locating,pincodeQuery,setPincodeQuery,locationErrorMsg,isLocationConfirmed:!!resolvedLocation,detectUserLocation,handlePincodeSubmit};
}
