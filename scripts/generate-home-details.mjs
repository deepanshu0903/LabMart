/** Generate the public homepage display metadata from the same seed catalog.
 * This is presentation-only; no prices, branch contacts or patient data.
 */
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,writeFileSync} from 'node:fs';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../database/schema.sql',import.meta.url),'utf8'));
db.exec(readFileSync(new URL('../database/seed.sql',import.meta.url),'utf8'));
const categoryIcons=Object.fromEntries(db.prepare('SELECT slug,icon FROM categories ORDER BY rowid').all().map(r=>[r.slug,r.icon]));
const packageTests={};
for(const row of db.prepare('SELECT package_id,test_id FROM package_tests ORDER BY rowid').all()) (packageTests[row.package_id]??=[]).push(row.test_id);
writeFileSync(new URL('../data/home-details.json',import.meta.url),JSON.stringify({categoryIcons,packageTests})+'\n');
db.close();
