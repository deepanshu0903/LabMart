import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import index from '../data/home-index.json' with {type:'json'};
test('instant homepage index agrees with original database IDs and has no price or private data',()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('../database/schema.sql',import.meta.url),'utf8'));
 db.exec(readFileSync(new URL('../database/seed.sql',import.meta.url),'utf8'));
 for(const table of ['tests','categories','packages','centers']){
  assert.deepEqual(index[table].map(x=>x.id).sort(),db.prepare('SELECT id FROM '+table).all().map(x=>x.id).sort());
  assert.ok(index[table].every(x=>!('price' in x)&&!('phone' in x)));
 }
 assert.equal(index.branchCount,db.prepare('SELECT COUNT(*) AS n FROM branches').get().n);
 db.close();
});
