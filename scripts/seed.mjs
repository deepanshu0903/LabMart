import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { CATEGORIES, TESTS, PACKAGES } from '../lib/seedData.ts';
import { slugifyTestName } from '../lib/slug.ts';
const read = f => JSON.parse(fs.readFileSync(new URL('../data/'+f, import.meta.url),'utf8'));
const {centers, branches, localities} = read('catalog-locations.json');
const quote = v => v == null ? 'NULL' : typeof v === 'boolean' ? Number(v) : typeof v === 'number' ? (Number.isFinite(v) ? v : 'NULL') : "'"+String(v).replaceAll("'","''")+"'";
const statements=[];
function insert(table, row) { const keys=Object.keys(row);statements.push('INSERT OR IGNORE INTO '+table+' ('+keys.join(',')+') VALUES ('+keys.map(k=>quote(row[k])).join(',')+');'); }
for(const c of centers) insert('centers',c);
for(const l of localities) insert('localities',l);
for(const b of branches) insert('branches',b);
for(const c of CATEGORIES) insert('categories',{...c,id:c.slug,test_count:TESTS.filter(t=>t.categorySlug===c.slug).length});
function modality(t) {const s=t.subcategory.toLowerCase(), n=t.name.toLowerCase();if(/\becg\b|electrocardiogram/.test(n))return 'ecg';if(/2d echo|echocardi/.test(n))return 'echo';if(/tmt|treadmill|stress test/.test(n))return 'tmt';if(t.categorySlug!=='imaging-and-radiology')return 'pathology';if(s.includes('mri')||n.includes('mri'))return 'mri';if(s.includes('ct')||n.includes('ct scan'))return 'ct';if(n.includes('mammograph'))return 'mammogram';if(s.includes('ultrasound')||n.includes('ultrasound')||n.includes('usg')||n.includes('doppler'))return 'ultrasound';if(s.includes('x-ray')||n.includes('x-ray'))return 'xray';return 'imaging';}
const tests=[...new Map(TESTS.map(t=>[slugifyTestName(t.name),t])).values()];
for(const t of tests){const slug=slugifyTestName(t.name);insert('tests',{id:slug,slug,name:t.name,category_id:t.categorySlug,subcategory:t.subcategory,description:t.description,fasting_required:t.fastingRequired,report_time_hours:t.reportTimeHours,parameters_count:t.parametersCount,modality:modality(t)});}
for(const p of PACKAGES){insert('packages',{id:p.slug,slug:p.slug,name:p.name,description:p.description});for(const n of p.testNames){const id=slugifyTestName(n);if(tests.some(t=>slugifyTestName(t.name)===id))insert('package_tests',{id:p.slug+'-'+id,package_id:p.slug,test_id:id});}}
// Only source-backed prices. Chain-level online rates are not branch quotes.
for(const p of read('verified-prices.json')){if(tests.some(t=>slugifyTestName(t.name)===p.test_id))insert('prices',p);}
const schema=fs.readFileSync(new URL('../database/schema.sql',import.meta.url),'utf8');
const sql=statements.join('\n')+'\n';
fs.writeFileSync(new URL('../database/seed.sql',import.meta.url),sql);
if(process.argv.includes('--sql-only')){console.log('Wrote portable D1 seed SQL');process.exit(0);}
const file=process.env.LABMART_SQLITE_PATH||path.resolve('database/labmart.sqlite');
fs.mkdirSync(path.dirname(file),{recursive:true});const db=new DatabaseSync(file);
db.exec(schema);db.exec('BEGIN');try {db.exec(sql);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}
for(const t of ['centers','branches','localities','categories','tests','packages','prices'])console.log(t,db.prepare('SELECT COUNT(*) AS n FROM '+t).get().n);
db.close();
