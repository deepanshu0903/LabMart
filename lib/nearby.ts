import {distanceTo,type SearchLocation,type Locality} from './geo.ts';
export type BranchRow={id:string;center_id:string;name:string;locality:string;locality_id:string|null;pincode:string|null;latitude:number|null;longitude:number|null;location_quality:string;service_groups:string;service_scope:string;[k:string]:any};
export type TestRow={id:string;modality:string;[k:string]:any};
export function isSameArea(branch:BranchRow,location:SearchLocation,areas:Locality[]){
 if(location.method==='gps')return (distanceTo(location.coords,branch)??Infinity)<=2;
 if(location.method==='area'&&location.localityId)return branch.locality_id===location.localityId;
 if(location.pincode){
   if(location.pincode==='500015')return branch.locality_id==='karkhana'||(branch.pincode==='500015'&&(distanceTo(location.coords,branch)??Infinity)<=3);
   if(branch.pincode)return branch.pincode===location.pincode;
   const area=areas.find(x=>x.id===branch.locality_id);
   return !!area&&area.pincode===location.pincode;
 }
 return !!location.localityId&&branch.locality_id===location.localityId;
}
export function rankBranches<T extends BranchRow>(branches:T[],location:SearchLocation,areas:Locality[]) {
 const ranked=branches.map(branch=>({branch,distance:distanceTo(location.coords,branch),isSameLocality:isSameArea(branch,location,areas)}));
 ranked.sort((a,b)=>(a.distance??Infinity)-(b.distance??Infinity)||a.branch.name.localeCompare(b.branch.name));
 const local=ranked.filter(x=>x.isSameLocality);
 if(local.length)return local;
 const known=ranked.filter(x=>x.distance!==null);
 return known.slice(0,1);
}
export function nearbyForTest(test:TestRow,branches:BranchRow[],centers:any[],prices:any[],location:SearchLocation,areas:Locality[],offers:any[]=[]){
 const offerMap=new Map<string,any>(),directMap=new Map<string,any>(),centerMap=new Map<string,any>(),centersById=new Map(centers.map(c=>[c.id,c]));
 for(const o of offers)if(o.test_id===test.id&&!offerMap.has(o.branch_id))offerMap.set(o.branch_id,o);
 for(const p of prices){if(p.test_id!==test.id)continue;if(p.branch_id&&!directMap.has(p.branch_id))directMap.set(p.branch_id,p);else if(!p.branch_id&&p.available&&!centerMap.has(p.center_id))centerMap.set(p.center_id,p)}
 const candidates=branches.filter(b=>{const o=offerMap.get(b.id),direct=directMap.get(b.id);return o?!!o.available:direct?!!direct.available:b.service_groups?.split(',').includes(test.modality);});
 return rankBranches(candidates,location,areas).map(r=>{
   const center=centersById.get(r.branch.center_id);
   const offer=offerMap.get(r.branch.id);
   const exact=directMap.get(r.branch.id);
   const quote=exact?.available?exact:centerMap.get(r.branch.center_id);
   return {...r,id:r.branch.id+'-'+test.id,closestBranch:r.branch,center,center_id:r.branch.center_id,test_id:test.id,price:offer?offer.price:quote?.price??null,discounted_price:offer?null:quote?.discounted_price??null,price_confirmed:offer?offer.price!=null:!!quote?.price_confirmed,price_scope:offer?'branch':exact?'branch':quote?'online':'unknown',price_source:offer?undefined:quote?.source,price_note:offer?'Partner-listed price; confirm before visiting':quote?.note,availability:offer?'partner confirmed':r.branch.service_scope==='branch'&&!(r.branch.center_id==='lucid-medical-diagnostics'&&test.modality==='pathology')?'branch service listed':'confirm availability',available:true};
 });
}
