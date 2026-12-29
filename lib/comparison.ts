import {distanceTo,type SearchLocation,type Locality} from './geo.ts';
import {isSameArea,type BranchRow,type TestRow} from './nearby.ts';
export type SortMode='distance'|'price'|'rating'|'report'|'value';
export type Offer={branch_id:string;test_id:string;available:number|boolean;price:number|null;report_hours:number|null;updated_at?:string};
export type Quote={test:TestRow;available:boolean;confirmed:boolean;price:number|null;priceScope:'branch'|'online'|'unknown';reportHours:number|null;source?:string;updatedAt?:string};
export function getQuote(test:TestRow,branch:BranchRow,prices:any[],offers:Offer[]):Quote{
 const exact=offers.find(o=>o.branch_id===branch.id&&o.test_id===test.id);
 if(exact)return {test,available:!!exact.available,confirmed:!!exact.available,price:exact.available?exact.price:null,priceScope:exact.price!=null&&exact.available?'branch':'unknown',reportHours:exact.available?exact.report_hours:null,updatedAt:exact.updated_at};
 const listed=branch.service_groups?.split(',').includes(test.modality)||false;
 const direct=prices.find(p=>p.test_id===test.id&&p.branch_id===branch.id);
 if(direct&&!direct.available)return {test,available:false,confirmed:false,price:null,priceScope:'unknown',reportHours:null};
 const published=direct||prices.find(p=>p.test_id===test.id&&p.center_id===branch.center_id&&!p.branch_id&&p.available);
 const price=published?.price_confirmed&&published?.price!=null?(published.discounted_price??published.price):null;
 return {test,available:listed||!!direct?.available,confirmed:!!direct?.available,price,priceScope:price==null?'unknown':direct?'branch':'online',reportHours:null,source:published?.source,updatedAt:published?.checked_on};
}
export function buildComparison(tests:TestRow[],branches:BranchRow[],centers:any[],prices:any[],offers:Offer[],location:SearchLocation,areas:Locality[]){
 if(!tests.length)return [];
 const priceIndex=new Map<string,any[]>(),offerIndex=new Map<string,Offer[]>(),centerIndex=new Map(centers.map(c=>[c.id,c]));
 for(const p of prices){const group=priceIndex.get(p.test_id)||[];group.push(p);priceIndex.set(p.test_id,group);}
 for(const o of offers){const group=offerIndex.get(o.test_id)||[];group.push(o);offerIndex.set(o.test_id,group);}
 return branches.map(branch=>{
  const quotes=tests.map(t=>getQuote(t,branch,priceIndex.get(t.id)||[],offerIndex.get(t.id)||[]));
  const covered=quotes.filter(q=>q.available).length,known=quotes.filter(q=>q.available&&q.price!=null).length;
  const complete=covered===tests.length;
  const total=complete&&known===tests.length?quotes.reduce((sum,q)=>sum+q.price!,0):null;
  const reportHours=complete&&quotes.every(q=>q.reportHours!=null)?Math.max(...quotes.map(q=>q.reportHours!)):null;
  const distance=distanceTo(location.coords,branch);
  const sameArea=isSameArea(branch,location,areas);
  const rating=typeof branch.rating==='number'&&branch.rating>0?branch.rating:null;
  // Penalize missing evidence, not assume an unknown price or rating is favorable.
  const score=(distance==null?0:1/(1+distance/3))*35+(total==null?0:1/(1+total/(500*tests.length)))*30+(rating==null?0:rating/5)*15+quotes.filter(q=>q.confirmed).length/tests.length*20;
  return {branch,center:centerIndex.get(branch.center_id),quotes,covered,complete,known,total,reportHours,distance,sameArea,rating,score,hasOnline:quotes.some(q=>q.priceScope==='online'),allConfirmed:quotes.every(q=>q.confirmed)};
 }).filter(r=>r.covered>0);
}
export type ComparisonRow=ReturnType<typeof buildComparison>[number];
const numeric=(a:number|null,b:number|null,desc=false)=>a==null?(b==null?0:1):b==null?-1:desc?b-a:a-b;
export function sortComparison(rows:ComparisonRow[],mode:SortMode){
 return [...rows].sort((a,b)=>{
  const primary=mode==='price'?numeric(a.total,b.total):mode==='rating'?numeric(a.rating,b.rating,true):mode==='report'?numeric(a.reportHours,b.reportHours):mode==='value'?b.score-a.score:numeric(a.distance,b.distance);
  return primary||numeric(a.distance,b.distance)||a.branch.name.localeCompare(b.branch.name);
 });
}
// Preserve same-area results first; expose additional branches only by explicit choice.
export function selectComparison(rows:ComparisonRow[],mode:SortMode,expanded=false){
 const complete=rows.filter(r=>r.complete);
 const pool=complete.length?complete:rows;
 const local=pool.filter(r=>r.sameArea);
 const nearest=sortComparison(pool.filter(r=>r.distance!=null),'distance');
 const initial=local.length?sortComparison(local,mode):nearest.slice(0,1);
 if(!expanded)return initial;
 const others=sortComparison(nearest.filter(r=>!initial.some(x=>x.branch.id===r.branch.id)),mode);
 return [...initial,...others].slice(0,20);
}
