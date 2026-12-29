import 'server-only';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
type Param = string | number | null;
let local: DatabaseSync | undefined;
function sqlite() {
  if (local) return local;
  const file = process.env.LABMART_SQLITE_PATH || path.resolve('database/labmart.sqlite');
  mkdirSync(path.dirname(file), { recursive: true });
  local = new DatabaseSync(file);
  local.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');
  local.exec(readFileSync(path.resolve('database/schema.sql'), 'utf8'));
  if (!local.prepare('SELECT id FROM centers LIMIT 1').get()) {
    local.exec('BEGIN');
    try { local.exec(readFileSync(path.resolve('database/seed.sql'), 'utf8')); local.exec('COMMIT'); }
    catch(e) {local.exec('ROLLBACK'); throw e;}
  }
  return local;
}
export function databaseMode() {
  const values = [process.env.CLOUDFLARE_ACCOUNT_ID, process.env.CLOUDFLARE_D1_DATABASE_ID, process.env.CLOUDFLARE_API_TOKEN];
  if (values.some(Boolean) && !values.every(Boolean)) throw new Error('Incomplete D1 configuration. Set all three Cloudflare variables.');
  return values.every(Boolean) ? 'd1' : 'sqlite';
}
export async function query(sql: string, params: Param[] = []): Promise<any[]> {
  if (databaseMode() === 'sqlite') return sqlite().prepare(sql).all(...params);
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(process.env.CLOUDFLARE_ACCOUNT_ID!)}/d1/database/${encodeURIComponent(process.env.CLOUDFLARE_D1_DATABASE_ID!)}/query`,{
    method:'POST',headers:{Authorization:`Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,'Content-Type':'application/json'},
    body:JSON.stringify({sql,params}),cache:'no-store',signal:AbortSignal.timeout(10000)
  });
  const body=await res.json();
  if(!res.ok||!body.success||!body.result?.[0]?.success)throw new Error('Cloudflare D1 query failed. Check credentials, schema or free-tier limits.');
  return body.result[0].results || [];
}
