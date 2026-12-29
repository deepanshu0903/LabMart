import { NextResponse } from 'next/server';
import { catalogJson } from '@/lib/catalog-server';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(req:Request) {
  try {
    // The server and client own bounded in-memory caches. Avoid an extra HTTP
    // cache layer retaining outdated prices after a successful partner update.
    return new NextResponse(await catalogJson(new URL(req.url).searchParams.get('compact')==='1'),{headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
  }catch(e){console.error('Catalog load failed',e);return NextResponse.json({error:'Diagnostic directory could not be loaded. Check database setup.'},{status:503});}
}
