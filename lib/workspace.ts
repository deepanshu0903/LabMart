'use client';
export async function workspaceGet(mode='patient') {
 const r=await fetch('/api/workspace?mode='+encodeURIComponent(mode),{cache:'no-store',signal:AbortSignal.timeout(15000)});
 const data=await r.json();if(!r.ok)throw new Error(data.error||'Could not load workspace.');return data;
}
export async function workspaceAction(action:string,fields:Record<string,unknown>){
 const r=await fetch('/api/workspace',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields})});
 const data=await r.json();if(!r.ok)throw new Error(data.error||'Request failed.');return data;
}
export function setSelectedTests(ids:string[]){try{sessionStorage.setItem('labmart-test-selection',JSON.stringify([...new Set(ids)].slice(0,12)))}catch{}}
export function selectedTests():string[]{try{const ids=JSON.parse(sessionStorage.getItem('labmart-test-selection')||'[]');return Array.isArray(ids)?ids.filter((x:any)=>typeof x==='string').slice(0,12):[]}catch{return []}}
export function setBookingIntent(branch:string,ids:string[]){try{sessionStorage.setItem('labmart-booking',JSON.stringify({branch,ids:[...new Set(ids)].slice(0,12)}))}catch{}}
export function bookingIntent():{branch:string;ids:string[]}|null{try{return JSON.parse(sessionStorage.getItem('labmart-booking')||'null')}catch{return null}}
export function clearBookingIntent(){try{sessionStorage.removeItem('labmart-booking')}catch{}}
