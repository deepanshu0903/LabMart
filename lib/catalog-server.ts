import 'server-only';
import {query} from './db';
const tables=['centers','branches','localities','categories','tests','packages','package_tests','prices','package_prices','branch_offers'] as const;
let cached: {full:string;compact:string} | null = null;
let expiry=0;
let pending: Promise<{full:string;compact:string}> | null=null;
let generation=0;
async function load() {
  const values=await Promise.all(tables.map(t=>query('SELECT * FROM '+t)));
  const data=Object.fromEntries(tables.map((t,i)=>[t,values[i]]));
  data.reviews=[];
  const compact=JSON.stringify({...data,_compact:true});
  const by = (rows:any[])=>new Map(rows.map(r=>[r.id,r]));
  const centers=by(data.centers),cats=by(data.categories),tests=by(data.tests),branches=by(data.branches);
  data.tests=data.tests.map(t=>({...t,category:cats.get(t.category_id)}));
  data.prices=data.prices.map(p=>({...p,center:centers.get(p.center_id),test:tests.get(p.test_id),branch:branches.get(p.branch_id)}));
  data.package_tests=data.package_tests.map(p=>({...p,test:tests.get(p.test_id)}));
  data.package_prices=data.package_prices.map(p=>({...p,center:centers.get(p.center_id)}));
  data.reviews=[]; // no fabricated public reviews
  return {full:JSON.stringify(data),compact};
}

// Cache serialized public data once per refresh, never account or appointment data.
export function invalidateCatalog(){generation++;cached=null;expiry=0;pending=null;}
export async function catalogJson(compact=false):Promise<string>{
  if(cached && Date.now()<expiry)return compact?cached.compact:cached.full;
  if(pending){const result=await pending;return compact?result.compact:result.full;}
  const requestGeneration=generation;
  const request=load().then(json=>{
    if(requestGeneration===generation){cached=json;expiry=Date.now()+30_000;}
    return json;
  }).finally(()=>{if(pending===request)pending=null;});
  pending=request;
  const result=await request;return compact?result.compact:result.full;
}
