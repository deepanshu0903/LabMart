import { NextRequest, NextResponse } from 'next/server';
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { query } from '@/lib/db';
import {currentAccount} from '@/lib/session';
export const dynamic='force-dynamic';
export const runtime='nodejs';
const derive=promisify(scrypt);
const COOKIE='labmart_session';
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
async function passwordHash(password:string,salt=randomBytes(16).toString('hex')){
 const key=await derive(password,salt,64) as Buffer;return salt+':'+key.toString('hex');
}
async function passwordOK(password:string,stored:string){
 const [salt,key]=stored.split(':');if(!salt||!key)return false;
 const actual=Buffer.from((await passwordHash(password,salt)).split(':')[1],'hex');
 const expected=Buffer.from(key,'hex');return actual.length===expected.length&&timingSafeEqual(actual,expected);
}
async function throttle(key:string,limit:number){
 const bucket=Math.floor(Date.now()/900000);
 const [r]=await query('INSERT INTO auth_attempts(key,bucket,count) VALUES (?,?,1) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN auth_attempts.bucket=excluded.bucket THEN auth_attempts.count+1 ELSE 1 END,bucket=excluded.bucket RETURNING count',[hash(key),bucket]);
 return Number(r?.count)<=limit;
}
async function newSession(req:NextRequest,userId:string){
 const token=randomBytes(32).toString('hex'),expires=Date.now()+7*86400000;
 const previous=req.cookies.get(COOKIE)?.value;if(previous)await query('DELETE FROM sessions WHERE token_hash=?',[hash(previous)]);
 await query('DELETE FROM sessions WHERE expires_at<=?',[Date.now()]);
 await query('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES (?,?,?)',[hash(token),userId,expires]);
 const res=reply({ok:true});res.cookies.set(COOKIE,token,{httpOnly:true,sameSite:'lax',secure:req.nextUrl.protocol==='https:'||req.headers.get('x-forwarded-proto')==='https',path:'/',maxAge:7*86400});return res;
}
function sameOrigin(req:NextRequest) {
 const origin=req.headers.get('origin');if(!origin)return false;
 try{return new URL(origin).host===req.headers.get('host')||new URL(origin).origin===req.nextUrl.origin;}catch{return false;}
}
export async function GET(req:NextRequest){
 try{
  const user=await currentAccount(req);
  if(req.nextUrl.searchParams.get('admin')==='1'){
   if(user?.role!=='admin')return reply({error:'Forbidden'},403);
   const [stats]=await query('SELECT (SELECT count(*) FROM users) AS users,(SELECT count(*) FROM tests) AS tests,(SELECT count(*) FROM centers) AS centers,(SELECT count(*) FROM branches) AS branches,(SELECT count(*) FROM appointment_requests) AS bookings');
   return reply({stats});
  }
  return reply({user});
 }catch(e){console.error('Account database error',e);return reply({error:'Account service unavailable'},503);}
}
export async function POST(req:NextRequest){
 if(!sameOrigin(req))return reply({error:'Invalid origin'},403);
 if(Number(req.headers.get('content-length')||0)>8192)return reply({error:'Request too large'},413);
 try{
  const raw=await req.text();if(raw.length>8192)return reply({error:'Request too large'},413);
  let b:any;try{b=JSON.parse(raw)}catch{return reply({error:'Invalid request'},400)}
  if(!b||typeof b!=='object')return reply({error:'Invalid request'},400);
  const action=b.action;
  if(action==='logout'){
   const token=req.cookies.get(COOKIE)?.value;if(token)await query('DELETE FROM sessions WHERE token_hash=?',[hash(token)]);
   const res=reply({ok:true});res.cookies.delete(COOKIE);return res;
  }
  if(action==='profile'){
   const user=await currentAccount(req);if(!user)return reply({error:'Sign in required'},401);
   const name=String(b.full_name||'').trim(),phone=String(b.phone||'').trim(),postal=String(b.postal_code||'').trim();
   if(!name||name.length>100||!/^(?:[+\d ()-]{0,20})$/.test(phone)||! /^(?:\d{6})?$/.test(postal))return reply({error:'Invalid profile information'},400);
   await query('UPDATE users SET full_name=?,phone=?,postal_code=? WHERE id=?',[name,phone,postal,user.id]);return reply({ok:true});
  }
  if(action!=='login'&&action!=='register')return reply({error:'Unknown action'},400);
  const email=typeof b.email==='string'?b.email.trim().toLowerCase():'',password=typeof b.password==='string'?b.password:'';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||password.length<8||password.length>128)return reply({error:'Enter a valid email and password (8–128 characters).'},400);
  if(!await throttle('global:'+action,200)||!await throttle(action+':'+email,8))return reply({error:'Too many attempts. Try again in 15 minutes.'},429);
  if(action==='register'){
   const name=typeof b.full_name==='string'?b.full_name.trim():'',phone=String(b.phone||'').trim(),postal=String(b.postal_code||'').trim();
   if(!name||name.length>100||! /^[+\d ()-]{0,20}$/.test(phone)||! /^(?:\d{6})?$/.test(postal))return reply({error:'Invalid name, phone or PIN.'},400);
   const [existing]=await query('SELECT id FROM users WHERE email=?',[email]);if(existing)return reply({error:'Account could not be created. Try signing in instead.'},409);
   const id=randomUUID(),ph=await passwordHash(password);
   try{await query('INSERT INTO users(id,email,password_hash,full_name,phone,postal_code) VALUES (?,?,?,?,?,?)',[id,email,ph,name,phone,postal]);}catch{return reply({error:'Account could not be created. Try signing in instead.'},409);}
   return reply({ok:true});
  }
  const [user]=await query('SELECT id,password_hash FROM users WHERE email=?',[email]);
  const ok=await passwordOK(password,user?.password_hash||'00000000000000000000000000000000:'+'00'.repeat(64));
  if(!user||!ok)return reply({error:'Invalid email or password'},401);
  return await newSession(req,user.id);
 }catch(e){console.error('Account operation failed',e);return reply({error:'Account service unavailable'},503);}
}
