import {test} from 'node:test';
import assert from 'node:assert/strict';
import {getCatalog,clearCatalog} from '../lib/catalog.ts';

test('public directory requests coalesce, reuse successful data and invalidate',async()=>{
 const original=globalThis.fetch;
 let calls=0;
 try{
  globalThis.fetch=async()=>{calls++;return Response.json({tests:[{id:String(calls)}]});};
  clearCatalog();
  const [a,b]=await Promise.all([getCatalog(),getCatalog()]);
  assert.equal(calls,1);
  assert.equal(a,b);
  assert.equal(await getCatalog(),a);
  clearCatalog();
  assert.equal((await getCatalog()).tests[0].id,'2');
  assert.equal(calls,2);
 }finally{globalThis.fetch=original;clearCatalog();}
});

test('failed directory requests can be retried and old in-flight results cannot repopulate the cache',async()=>{
 const original=globalThis.fetch;
 try{
  clearCatalog();
  globalThis.fetch=async()=>new Response(null,{status:503});
  await assert.rejects(getCatalog());
  let release;
  globalThis.fetch=()=>new Promise(resolve=>{release=resolve;});
  const old=getCatalog();
  clearCatalog();
  globalThis.fetch=async()=>Response.json({tests:[{id:'fresh'}]});
  const fresh=await getCatalog();
  release(Response.json({tests:[{id:'old'}]}));
  await old;
  assert.equal(await getCatalog(),fresh);
 }finally{globalThis.fetch=original;clearCatalog();}
});

test('compact wire format restores nested relations without duplicating network payload',async()=>{
 const {inflateCatalog}=await import('../lib/catalog.ts');
 const data=inflateCatalog({_compact:true,categories:[{id:'c',name:'Blood'}],centers:[{id:'lab',name:'Lab'}],branches:[{id:'b'}],tests:[{id:'t',category_id:'c'}],prices:[{test_id:'t',center_id:'lab',branch_id:'b'}],package_tests:[{test_id:'t'}],package_prices:[{center_id:'lab'}]});
 assert.equal(data.tests[0].category.name,'Blood');
 assert.equal(data.prices[0].branch.id,'b');
 assert.equal(data.prices[0].test.category.name,'Blood');
 assert.equal(data.package_tests[0].test.id,'t');
 assert.equal(data.package_prices[0].center.id,'lab');
 assert.equal(data._compact,undefined);
});
test('cached snapshots notify subscribers and clear immediately after updates',async()=>{
 const original=globalThis.fetch;
 const {peekCatalog,subscribeCatalog}=await import('../lib/catalog.ts');
 let count=0;const unsub=subscribeCatalog(()=>{count++});
 try{clearCatalog();globalThis.fetch=async()=>Response.json({tests:[{id:'t'}]});assert.equal(peekCatalog(),undefined);await getCatalog();assert.equal(peekCatalog().tests[0].id,'t');clearCatalog();assert.equal(peekCatalog(),undefined);assert.ok(count>=3);}
 finally{unsub();globalThis.fetch=original;clearCatalog();}
});
