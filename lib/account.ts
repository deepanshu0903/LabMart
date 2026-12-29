"use client";
export async function getAccount(){
 const r=await fetch('/api/account',{cache:'no-store',signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw new Error('Account service unavailable');
 return (await r.json()).user;
}
export async function accountAction(action:string,fields:Record<string,unknown>={}){
 const r=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields})});
 const d=await r.json();if(!r.ok)throw new Error(d.error||'Account request failed');return d;
}
