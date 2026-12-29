import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import index from '../data/home-index.json' with {type:'json'};
import details from '../data/home-details.json' with {type:'json'};

test('restored home presentation contains exactly the seeded category icons and package inclusions',()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('../database/schema.sql',import.meta.url),'utf8'));
 db.exec(readFileSync(new URL('../database/seed.sql',import.meta.url),'utf8'));
 const icons=Object.fromEntries(db.prepare('SELECT slug,icon FROM categories').all().map(r=>[r.slug,r.icon]));
 assert.deepEqual(details.categoryIcons,icons);
 assert.deepEqual(Object.keys(details.packageTests).sort(),index.packages.map(p=>p.id).sort());
 for(const pkg of index.packages){
  const expected=db.prepare('SELECT test_id FROM package_tests WHERE package_id=?').all(pkg.id).map(t=>t.test_id).sort();
  assert.deepEqual([...details.packageTests[pkg.id]].sort(),expected);
  assert.ok(expected.every(id=>index.tests.some(t=>t.id===id)));
 }
 db.close();
});
