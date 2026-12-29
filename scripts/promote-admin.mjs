import { DatabaseSync } from 'node:sqlite';
import { existsSync } from 'node:fs';
import path from 'node:path';
const email=process.argv[2]?.trim().toLowerCase();
const file=process.env.LABMART_SQLITE_PATH||path.resolve('database/labmart.sqlite');
if(!email||!existsSync(file)){console.error('Register first, then run: node scripts/promote-admin.mjs your-email@example.com');process.exit(1);}
const db=new DatabaseSync(file);
const result=db.prepare("UPDATE users SET role='admin' WHERE email=? COLLATE NOCASE").run(email);
db.close();
if(!result.changes){console.error('No registered local account found.');process.exit(1);}
console.log('Local admin role granted. Log in again.');
