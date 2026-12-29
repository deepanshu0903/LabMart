"use client";
import { normalizeSearch } from "./geo.ts";
// A narrowly scoped client for the public catalog. Queries below filter only a
// read-only public snapshot, never accept SQL or access account tables.
const CLIENT_TTL_MS=60_000;
let snapshot: Record<string,any[]> | undefined;
let pending: Promise<Record<string,any[]>> | undefined;
let loadedAt=0;
let generation=0;
const listeners=new Set<()=>void>();
const notify=()=>listeners.forEach(fn=>fn());
export const peekCatalog=()=>snapshot;
export function subscribeCatalog(fn:()=>void){listeners.add(fn);return()=>{listeners.delete(fn)}}

export function clearCatalog(){generation++;snapshot=undefined;pending=undefined;loadedAt=0;notify();}
export function getCatalog():Promise<Record<string,any[]>> {
  if(snapshot && Date.now()-loadedAt<CLIENT_TTL_MS)return Promise.resolve(snapshot);
  if(pending)return pending;
  const requestGeneration=generation;
  // Only the public catalog is reused; personal account and workspace data are never cached.
  const request=fetch('/api/catalog?compact=1',{cache:'no-store',signal:AbortSignal.timeout(15_000)}).then(async r=>{
    if(!r.ok)throw new Error('Unable to load diagnostic directory. Please retry.');
    const data=inflateCatalog(await r.json());
    if(generation===requestGeneration){snapshot=data;loadedAt=Date.now();notify();}
    return data;
  }).finally(()=>{if(pending===request)pending=undefined;});
  pending=request;
  return request;
}
// Compact wire format drops repetitive nested rows, keeping compatibility for existing UI code.
export function inflateCatalog(data:Record<string,any[]> & {_compact?:boolean}):Record<string,any[]>{
 if(!data._compact)return data;
 const by=(rows:any[]=[])=>(new Map(rows.map(r=>[r.id,r])));
 const categories=by(data.categories),centers=by(data.centers),branches=by(data.branches);
 data.tests=(data.tests||[]).map(t=>({...t,category:categories.get(t.category_id)}));
 const tests=by(data.tests);
 data.prices=(data.prices||[]).map(p=>({...p,center:centers.get(p.center_id),test:tests.get(p.test_id),branch:branches.get(p.branch_id)}));
 data.package_tests=(data.package_tests||[]).map(p=>({...p,test:tests.get(p.test_id)}));
 data.package_prices=(data.package_prices||[]).map(p=>({...p,center:centers.get(p.center_id)}));
 delete data._compact;return data;
}
class CatalogQuery implements PromiseLike<any> {
 private filters: ((row:any)=>boolean)[]=[];
 private sorts: {key:string,ascending:boolean}[]=[];
 private max=Infinity; private one=false; private head=false;
 private table:string;
 constructor(table:string) {this.table=table;}
 select(_columns='*',options?:{count?:string,head?:boolean}){this.head=!!options?.head;return this;}
 eq(key:string,value:any){this.filters.push(r=>r[key]===value || typeof value==='boolean'&&Number(r[key])===Number(value));return this;}
 in(key:string,values:any[]){this.filters.push(r=>values.includes(r[key]));return this;}
 ilike(key:string,value:string){const q=normalizeSearch(value.replace(/^%|%$/g,''));this.filters.push(r=>normalizeSearch(String(r[key]??'')).includes(q));return this;}
 order(key:string,options?:{ascending?:boolean}){this.sorts.push({key,ascending:options?.ascending!==false});return this;}
 limit(n:number){this.max=n;return this;}
 single(){this.one=true;return this;}
 async then<TResult1=any,TResult2=never>(ok?:((value:any)=>TResult1|PromiseLike<TResult1>)|null,fail?:((reason:any)=>TResult2|PromiseLike<TResult2>)|null):Promise<TResult1|TResult2>{
  try {
   const data=await getCatalog();
   let rows=[...(data[this.table]||[])].filter(r=>this.filters.every(f=>f(r)));
   rows.sort((a,b)=>{for(const s of this.sorts){const d=typeof a[s.key]==='number'&&typeof b[s.key]==='number'?a[s.key]-b[s.key]:String(a[s.key]??'').localeCompare(String(b[s.key]??''));if(d)return s.ascending?d:-d;}return 0;});
   const count=rows.length;rows=rows.slice(0,this.max);
   const result={data:this.head?null:this.one?rows[0]||null:rows,count,error:null};
   return ok?ok(result):result as TResult1;
  }catch(e){if(fail)return fail(e);throw e;}
 }
}
export const catalog={from:(table:string)=>new CatalogQuery(table)};
