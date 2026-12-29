import { NextResponse } from 'next/server';
import { query,databaseMode } from '@/lib/db';
export const dynamic='force-dynamic';
export async function GET() {
 try {const [r]=await query("SELECT (SELECT count(*) FROM centers) AS centers,(SELECT count(*) FROM branches) AS branches,(SELECT count(*) FROM tests) AS tests,(SELECT count(*) FROM branches WHERE latitude IS NOT NULL AND longitude IS NOT NULL) AS located_branches");
 return NextResponse.json({ok:true,database:databaseMode(),...r});} catch {return NextResponse.json({ok:false,error:'Database unavailable'},{status:503})}
}
