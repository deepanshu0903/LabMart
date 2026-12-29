import assert from 'node:assert/strict';
import {test} from 'node:test';
import {displayPrice,resolveContact,branchHours,branchFacts,centerHref,selectCenterBranch,telephone} from '../lib/directory-details.ts';
import {getQuote,buildComparison} from '../lib/comparison.ts';
import directory from '../data/directory-references.json' with {type:'json'};
const center='tesla-unipath-diagnostics',id=center+'-teslaunipathdiagnosticsmedchal';
const cbc={id:'complete-blood-count-cbc',name:'CBC',modality:'pathology'};
const branch={id,center_id:center,name:'Tesla Medchal',locality:'Medchal',pincode:'501401',latitude:17.63,longitude:78.48,service_groups:'pathology,ultrasound',phone:'+91 95812 09777'};
test('Medchal CBC shows source-backed other-branch MRP, not a Medchal rate',()=>{
 const quote=getQuote(cbc,branch,[],[]);
 const price=displayPrice(cbc.id,center,id,quote);
 assert.equal(price.amount,250);assert.equal(price.kind,'other-branch-reference');assert.match(price.label,/Chandanagar/);assert.match(price.source,/bookmerilab/);
 assert.equal(quote.price,null);
 const rows=buildComparison([cbc],[branch],[{id:center}],[],[],{coords:{lat:17.63,lng:78.48},name:'Medchal',pincode:'501401',method:'area'},[]);
 assert.equal(rows[0].total,null);
});
test('same-branch published reference is preferred',()=>{
 const price=displayPrice('ultrasound-abdomen',center,id);assert.equal(price.amount,1170);assert.equal(price.kind,'local-reference');
});
test('partner quote overrides references, including zero',()=>{
 const offer={branch_id:id,test_id:cbc.id,available:true,price:0,report_hours:2};
 assert.equal(displayPrice(cbc.id,center,id,getQuote(cbc,branch,[],[offer])).amount,0);
 assert.equal(displayPrice(cbc.id,center,id,getQuote(cbc,branch,[],[{...offer,available:false}])).kind,'unavailable');
});
test('unknown price stays unknown; other provider is explicitly labelled',()=>{
 assert.equal(displayPrice('unknown',center,id).kind,'unknown');
 assert.equal(displayPrice(cbc.id,'unknown-provider',null).kind,'other-provider-reference');
});
test('all nine providers have phone fallback and Medchal has branch contact',()=>{
 assert.equal(Object.keys(directory.contacts).length,9);
 for(const id of Object.keys(directory.contacts))assert.ok(resolveContact({id,name:id}).phone?.href.startsWith('tel:'));
 assert.equal(resolveContact({id:center,name:'Tesla'},branch).phone.href,'tel:+919581209777');
 assert.equal(branchHours(branch),'6:00 AM – 10:00 PM');assert.ok(branchFacts(id).listed_tests.includes(cbc.id));
 assert.equal(telephone('not-a-phone'),null);
});
test('explicit branch survives navigation and cannot belong to another provider',()=>{
 const other={...branch,id:'other-branch',center_id:'other-provider'};
 assert.equal(selectCenterBranch([branch,other],center,id,null,[]).id,id);
 assert.equal(selectCenterBranch([branch,other],center,other.id,null,[]).id,id);
 const url=new URL(centerHref(center,id,cbc.id),'https://example.test');
 assert.equal(url.searchParams.get('branch'),id);assert.equal(url.searchParams.get('test'),cbc.id);
});
test('all reference prices are source-labelled, valid numbers and dates',()=>{
 for(const r of directory.references){assert.ok(Number.isFinite(r.amount)&&r.amount>=0);assert.ok(r.source.startsWith('https://'));assert.ok(r.publisher&&r.checked_on);}
});
