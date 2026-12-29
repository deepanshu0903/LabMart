export type Point = {lat:number;lng:number};
export interface Locality {id:string;name:string;pincode:string|null;latitude:number;longitude:number;source:string}
export function validPoint(lat:unknown,lng:unknown):boolean {
  return typeof lat==='number'&&typeof lng==='number'&&Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180 && !(lat===0&&lng===0);
}
export function calculateHaversineDistance(lat1:number,lon1:number,lat2:number,lon2:number):number {
  if(!validPoint(lat1,lon1)||!validPoint(lat2,lon2))return Infinity;
  const rad=Math.PI/180,dLat=(lat2-lat1)*rad,dLon=(lon2-lon1)*rad;
  const a=Math.sin(dLat/2)**2+Math.cos(lat1*rad)*Math.cos(lat2*rad)*Math.sin(dLon/2)**2;
  return 6371.0088*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,a))));
}
export const normalizeLocation=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'');
export const normalizeSearch=(s:string)=>{const n=s.toLowerCase().replace(/[^a-z0-9]/g,'');return ({ctscan:'ct',mriscan:'mri',xrayscan:'xray',electrocardiogram:'ecg'} as Record<string,string>)[n]||n;};
export const distanceTo=(point:Point,b:{latitude:number|null;longitude:number|null})=>validPoint(b.latitude,b.longitude)?calculateHaversineDistance(point.lat,point.lng,b.latitude!,b.longitude!):null;
export type SearchLocation={coords:Point;name:string;pincode:string|null;localityId:string|null;method:'gps'|'pincode'|'area'};
export function resolveManual(input:string,areas:Locality[]):SearchLocation|null {
  const raw=input.trim(),normal=normalizeLocation(raw);
  if(!normal)return null;
  let matches:Locality[]=[];
  if(/^\d{6}$/.test(raw)){
    // Prefer the explicit user-confirmed Safilguda reference; otherwise use
    // named locality anchors instead of arbitrary branch or old city defaults.
    if(raw==='500047'||raw==='500015'){const a=areas.find(x=>x.id===(raw==='500047'?'safilguda':'karkhana'));if(a)matches=[a];}
    if(!matches.length)matches=areas.filter(a=>a.pincode===raw&&!a.id.startsWith('pin'));
    if(!matches.length)matches=areas.filter(a=>a.pincode===raw);
  }else {
    matches=areas.filter(a=>!a.id.startsWith('pin')&&(normalizeLocation(a.name)===normal||a.id===normal));
    if(!matches.length){const aliases:Record<string,string>={karkhana:'karkhana',kharkhana:'karkhana',chandanagar:'chandanagar',kphb:'kphbcolony',hitechcity:'hitechcity',naredmet:'neredmet',lbnagar:'lbnagar',safilguda:'safilguda'};matches=areas.filter(a=>a.id===aliases[normal]);}
  }
  matches=matches.filter(a=>validPoint(a.latitude,a.longitude));
  if(!matches.length)return null;
  const a=matches[0];
  // A PIN with many localities uses a robust central reference instead of
  // assuming the user is at the first branch. No inferred exact address.
  const mid=(v:number[])=>{v.sort((a,b)=>a-b);const i=Math.floor(v.length/2);return v.length%2?v[i]:(v[i-1]+v[i])/2;};
  return {coords:{lat:mid(matches.map(a=>a.latitude)),lng:mid(matches.map(a=>a.longitude))},name:/^\d{6}$/.test(raw)?matches.map(x=>x.name).slice(0,2).join(' / '):a.name,pincode:/^\d{6}$/.test(raw)?raw:a.pincode,localityId:matches.length===1?a.id:null,method:/^\d{6}$/.test(raw)?'pincode':'area'};
}
export function resolveGps(point:Point,areas:Locality[]):SearchLocation|null{
 if(!validPoint(point.lat,point.lng))return null;
 const sorted=areas.filter(a=>!a.id.startsWith('pin')&&validPoint(a.latitude,a.longitude)).map(a=>({a,d:distanceTo(point,a)!})).sort((a,b)=>a.d-b.d);
 if(!sorted.length||sorted[0].d>25)return null;
 // A GPS coordinate does NOT establish postal code or locality boundaries.
 // Use exact straight-line distance and avoid a guessed pincode.
 return {coords:point,name:'Current GPS location',pincode:null,localityId:null,method:'gps'};
}
