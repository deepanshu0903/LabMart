// Display-only reference data. Never use these values for appointment estimates,
// sorting by actual branch price or declaring that a test is available.
import directory from '../data/directory-references.json' with {type:'json'};
import type {Quote} from './comparison.ts';
import {rankBranches,type BranchRow} from './nearby.ts';
import type {SearchLocation,Locality} from './geo.ts';
type Reference={center_id:string;test_id:string;amount:number;source:string;publisher:string;checked_on:string;branch_id?:string;location_label?:string;note?:string;variant?:string};
type ProviderContact={phone:string;source:string;label:string;checked_on:string};
type BranchFact={opening_hours:string;source:string;listed_tests:string[];checked_on:string};
type Provider={id:string;name:string;slug?:string;phone?:string|null;website?:string|null};
type BranchContact={id:string;center_id:string;name?:string;phone?:string|null;opening_hours?:string|null;address_source?:string|null};
const refs:Reference[]=directory.references;
const contacts:Record<string,ProviderContact>=directory.contacts;
const facts:Record<string,BranchFact>=directory.branch_facts;
const providerNames:Record<string,string>={
 'tesla-unipath-diagnostics':'Tesla Unipath', 'vijaya-diagnostic-centre':'Vijaya Diagnostics',
 'apollo-diagnostics':'Apollo Diagnostics','aarthi-scans':'Aarthi Scans','lucid-medical-diagnostics':'Lucid Diagnostics',
 'tapadia-diagnostic-centre':'Tapadia Diagnostics','medquest-diagnostics':'MedQuest', 'thyrocare':'Thyrocare','medplus-diagnostics':'MedPlus Diagnostics'
};
const byTest=new Map<string,Reference[]>();
for(const r of refs){const list=byTest.get(r.test_id)||[];list.push(r);byTest.set(r.test_id,list)}
export type DisplayPrice={amount:number|null;kind:'branch'|'online'|'local-reference'|'provider-reference'|'other-branch-reference'|'other-provider-reference'|'unknown'|'unavailable';label:string;source?:string;publisher?:string;checkedOn?:string;note?:string;variant?:string};
const knownAmount=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
export function displayPrice(testId:string,centerId:string,branchId:string|null,quote?:Quote|null,prices:any[]=[]):DisplayPrice{
 if(quote&&!quote.available)return {amount:null,kind:'unavailable',label:'Not listed at this branch'};
 if(quote&&knownAmount(quote.price)){
  return {amount:quote.price,kind:quote.priceScope==='branch'?'branch':'online',label:quote.priceScope==='branch'?'Branch-listed price':'Provider online price',source:quote.source,checkedOn:quote.updatedAt};
 }
 const candidates=byTest.get(testId)||[];
 // An existing published rate can still be informative if a partner has not
 // supplied a numeric quote. It remains a reference, never a booking amount.
 const stored:Reference[]=prices.filter(p=>p.test_id===testId&&p.available&&p.price_confirmed&&knownAmount(p.discounted_price??p.price)&&typeof p.source==='string'&&p.source.startsWith('https://')).map(p=>({center_id:p.center_id,test_id:testId,amount:p.discounted_price??p.price,source:p.source,publisher:providerNames[p.center_id]||'Provider',checked_on:p.checked_on||'',branch_id:p.branch_id||undefined,variant:p.note||undefined}));
 const pool=[...candidates,...stored];
 const own=pool.filter(r=>r.center_id===centerId);
 const local=branchId?own.find(r=>r.branch_id===branchId):undefined;
 const city=own.find(r=>!r.branch_id&&!r.location_label);
 const other=own.find(r=>r.branch_id!==branchId&&(r.branch_id||r.location_label));
 const alternate=pool.find(r=>r.center_id!==centerId);
 const ref=local||city||other||alternate;
 if(!ref)return {amount:null,kind:'unknown',label:'No published price found'};
 const kind=local?'local-reference':city?'provider-reference':other?'other-branch-reference':'other-provider-reference';
 const label=local?'Previously listed at this branch':city?'Provider online reference':other?'Other branch reference'+(ref.location_label?' · '+ref.location_label:''):'Other provider reference · '+(providerNames[ref.center_id]||ref.publisher)+(ref.location_label?' · '+ref.location_label:'');
 return {amount:ref.amount,kind,label,source:ref.source,publisher:ref.publisher,checkedOn:ref.checked_on,note:ref.note,variant:ref.variant};
}
export function formatPrice(amount:number){return '₹'+amount.toLocaleString('en-IN',{maximumFractionDigits:2})}
export function safeWebsite(url?:string|null){try{const u=new URL(url||'');return u.protocol==='https:'||u.protocol==='http:'?u.href:null}catch{return null}}
export function telephone(phone?:string|null){
 const value=phone?.trim();if(!value)return null;
 const cleaned=value.replace(/[\s().-]/g,'');
 if(!/^\+?\d{10,15}$/.test(cleaned))return null;
 return {display:value,href:'tel:'+cleaned};
}
export function resolveContact(center:Provider,branch?:BranchContact|null){
 const provider=contacts[center.id];
 const branchPhone=telephone(branch?.phone);
 const centerPhone=telephone(center.phone);
 const fallback=telephone(provider?.phone);
 const selected=branchPhone||centerPhone||fallback;
 const source=branchPhone?safeWebsite(branch?.address_source):provider?.source||safeWebsite(center.website);
 const website=safeWebsite(branch?.address_source)||safeWebsite(center.website)||safeWebsite(provider?.source);
 return {phone:selected,scope:branchPhone?'Branch phone':centerPhone?'Provider phone':provider?.label||'Provider enquiries',source:safeWebsite(source),website};
}
export function branchHours(branch:BranchContact){return branch.opening_hours||facts[branch.id]?.opening_hours||null}
export function branchFacts(branchId:string){return facts[branchId]||null}
export function centerHref(slug:string,branchId?:string|null,testId?:string|null){
 const params=new URLSearchParams();if(branchId)params.set('branch',branchId);if(testId)params.set('test',testId);
 return '/centers/'+encodeURIComponent(slug)+(params.size?'?'+params.toString():'');
}
export function selectCenterBranch<T extends BranchRow>(branches:T[],centerId:string,requestedId:string|null,location:SearchLocation|null,areas:Locality[]):T|null{
 const own=branches.filter(b=>b.center_id===centerId);
 if(requestedId){const selected=own.find(b=>b.id===requestedId);if(selected)return selected;}
 if(location)return rankBranches(own,location,areas)[0]?.branch||null;
 return own.length===1?own[0]:null;
}
