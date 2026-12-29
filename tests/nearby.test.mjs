import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {calculateHaversineDistance,resolveManual,resolveGps} from '../lib/geo.ts';
import {nearbyForTest,rankBranches} from '../lib/nearby.ts';
const data=JSON.parse(readFileSync(new URL('../data/catalog-locations.json',import.meta.url),'utf8'));
const prices=JSON.parse(readFileSync(new URL('../data/verified-prices.json',import.meta.url),'utf8'));
const search=(test,location)=>nearbyForTest(test,data.branches,data.centers,prices,location,data.localities);
test('exactly the approved master list; unique IDs and 9 brands',()=>{
 const approved=JSON.parse(readFileSync(new URL('../data/master-branches.json',import.meta.url),'utf8'));
 assert.equal(data.branches.length,298);assert.equal(data.centers.length,9);
 assert.deepEqual(data.branches.map(b=>b.name),approved.map(b=>b.branch_name));
 assert.equal(new Set(data.branches.map(b=>b.id)).size,298);
});
test('haversine 1 degree at equator is ~111.195 km',()=>{
 assert.ok(Math.abs(calculateHaversineDistance(0,1,0,2)-111.195)<.01);
 assert.equal(calculateHaversineDistance(17.46,78.54,17.46,78.54),0);
 assert.equal(calculateHaversineDistance(NaN,78,17,78),Infinity);
 assert.ok(Math.abs(calculateHaversineDistance(17.45,78.5,17.46,78.54)-calculateHaversineDistance(17.46,78.54,17.45,78.5))<1e-10);
});
test('PIN 500047 contains same-PIN Safilguda candidate without misleading Thyrocare ECG',()=>{
 const l=resolveManual('500047',data.localities);assert.ok(l);
 const results=search({id:'ecg',modality:'ecg'},l);
 assert.ok(results.length>0);assert.ok(results.some(x=>x.closestBranch.name==='Lucid Medical Diagnostics Safilguda'));
 assert.ok(results.every(x=>x.isSameLocality));assert.ok(results.every(x=>x.center.id!=='thyrocare'));
});
test('area name matches only same locality, then one genuine fallback',()=>{
 const l=resolveManual('Safilguda',data.localities);assert.ok(l);
 const results=search({id:'ecg',modality:'ecg'},l);
 assert.ok(results.some(r=>r.closestBranch.name==='Lucid Medical Diagnostics Safilguda'));
 // A pathology-only brand cannot become an MRI result, even if closest.
 const m=search({id:'mri-brain',modality:'mri'},l);
 assert.ok(m.length>0);assert.ok(m.every(r=>r.center.id!=='thyrocare'&&r.center.id!=='apollo-diagnostics'));
 const fake={coords:l.coords,name:'No such locality',method:'area',localityId:'unmatched',pincode:null};
 const r=rankBranches(data.branches,fake,data.localities);assert.equal(r.length,1);
 const distances=data.branches.filter(b=>b.latitude!==null&&b.longitude!==null).map(b=>calculateHaversineDistance(l.coords.lat,l.coords.lng,b.latitude,b.longitude));
 assert.ok(Math.abs(r[0].distance-Math.min(...distances))<1e-8);
});
test('GPS works offline, rejects unsupported city and invalid PIN',()=>{
 assert.ok(resolveGps({lat:17.46,lng:78.54},data.localities));
 assert.equal(resolveGps({lat:28.61,lng:77.2},data.localities),null);
 assert.equal(resolveManual('110001',data.localities),null);
 assert.equal(resolveManual('50004',data.localities),null);
});
test('no synthetic prices; unavailable coordinates remain null',()=>{
 const l=resolveManual('500047',data.localities);const result=search({id:'ecg',modality:'ecg'},l);
 for(const r of result){if(r.price!=null)assert.ok(r.price_source);else assert.equal(r.price_confirmed,false);}
 for(const b of data.branches)if(b.location_quality==='unknown'){assert.equal(b.latitude,null);assert.equal(b.longitude,null);}
});
