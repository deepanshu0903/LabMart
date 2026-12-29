import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { query } from './db';
export async function currentAccount(req: NextRequest) {
 const token=req.cookies.get('labmart_session')?.value;
 if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
 const [user]=await query("SELECT u.id,u.email,u.full_name,u.phone,u.postal_code,u.role,u.created_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?",[createHash('sha256').update(token).digest('hex'),Date.now()]);
 if(!user)return null;
 if(user.role!=='admin'){
  const [p]=await query("SELECT 1 FROM partner_applications WHERE user_id=? AND status='approved' LIMIT 1",[user.id]);
  if(p)user.role='center_admin';
 }
 return user;
}
export function sameOrigin(req:NextRequest){
 const origin=req.headers.get('origin');
 if(!origin)return false;
 try{const u=new URL(origin);return u.origin===req.nextUrl.origin||u.host===req.headers.get('host');}catch{return false;}
}
export function reply(body:object,status=200){return NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}})}
