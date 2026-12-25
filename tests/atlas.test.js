const test=require('node:test');
const assert=require('node:assert/strict');
const {build,distance,norm}=require('../portal/assets/atlas-core.js');
const row=(id,owner,aid,population=10,name='Köy')=>({village_id:id,village_name:name,player_id:owner,player_name:'O'+owner,alliance_id:aid,alliance_tag:'A'+aid,population,tribe:1});
const snap=(d,...villages)=>({date:'2026-12-'+d,villages});
test('atlas groups current members and historical totals by ID even when tags match',()=>{
  const db=build([snap(20,row(1,1,2,22),row(2,1,2),{...row(3,2,3),alliance_tag:'A2'}),snap(19,row(1,1,3),row(3,2,3,16))]);
  const p=db.now.p.get(1);
  assert.equal(p.pop,32);assert.equal(p.delta,22);assert.equal(p.rise,1);
  assert.equal(db.now.a.size,2);assert.equal(db.now.a.get(2).members.size,1);
  assert.deepEqual(db.now.a.get(3).history,[26,10]);
  assert.equal(db.now.a.get(2).delta,null);
  assert.deepEqual(db.events.map(x=>x.kind),['Birlik geçişi','Yeni köy']);
});
test('atlas counts transfers once for each player and excludes internal alliance transfers',()=>{
  const db=build([snap(19,row(1,1,1),row(2,1,1),row(3,1,1)),snap(20,row(1,2,1),row(2,3,2),row(3,1,1))]);
  assert.equal(db.now.p.get(1).losses,2);
  assert.equal(db.now.a.get(1).losses,1);
  assert.equal(db.now.a.get(2).gains,1);
  assert.equal(db.now.a.get(1).gains,0);
  assert.equal(db.events.length,2);
});
test('atlas skips gaps, separates renames and missing villages, preserves null baselines',()=>{
  const db=build([snap(18,row(1,1,1)),snap(20,row(1,2,2),row(2,2,2)),snap(21,row(1,2,2,15,'Yeni ad'))]);
  assert.equal(db.gaps,1);assert.equal(db.now.p.get(2).delta,null);
  assert.deepEqual(db.events.map(e=>e.kind).sort(),['Haritadan çıktı','Köy adı']);
  assert.equal(build([snap(21,row(1,2,0))]).now.p.get(2).delta,null);
});
test('atlas uses wrapped distance and Turkish search',()=>{
  assert.equal(distance({x:200,y:-200},-200,200,200),Math.SQRT2);
  assert.equal(norm('IĞDIR İÇİ'),norm('ığdır içi'));
});

test('activity counts each current player once and compares alliance totals only on the last day',()=>{
  const days=[[20,15,10],[25,15,10],[26,15,10],[14,15,11]].map(([a,b,c],i)=>
    snap(18+i,row(1,1,1,a),row(2,2,1,b),row(3,3,2,c)));
  assert.deepEqual(build(days).active,{players:2,alliances:1});
  assert.deepEqual(build(days.slice(2)).active,{players:null,alliances:1});
  assert.deepEqual(build([days[0],days[1],days[3]]).active,{players:null,alliances:null});
});
test('activity ignores missing baselines, earlier gains and changes offset by other villages',()=>{
  const days=[1,20,20,20,20].map((pop,i)=>snap(18+i,row(1,1,1,pop+i),row(2,1,1,10-i)));
  days.at(-1).villages.push(row(3,2,2,100));
  assert.deepEqual(build(days).active,{players:0,alliances:0});
});
