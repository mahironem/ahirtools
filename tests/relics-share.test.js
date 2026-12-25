const test=require('node:test');
const assert=require('node:assert/strict');
require('../portal/assets/distance-core.js');
require('../portal/assets/relics-share.js');
const {tasks,text}=global.AhirRelicShare;
const world={name:'Europe 11'};
const plan=['Ali','Veli'].map((name,i)=>({
  army:{name,owner:'member'+i,coord:i+'|0',village:'Köy '+i,speed:3,arena:16,boots:3,catapults:1,power:234567},
  item:{name:'Tılsım '+i,key:'-1|'+i,kind:'Hız',size:'Büyük'},seconds:3600+i
}));
test('one-player copies omit other rows, troop strengths and internal IDs',()=>{
  const one=text([plan[1]],world);
  assert.match(one,/Veli/);assert.match(one,/1:00:01/);assert.match(one,/\(-1\|1\)/);
  assert.doesNotMatch(one,/Ali|Tılsım 0|234567|member/);
  assert.match(text(plan,world),/Ali[\s\S]*Veli/);
});
test('relic orders resolve membership rather than display name and calculate arrival across midnight',()=>{
  const batch=tasks(plan,Date.parse('2026-12-24T23:45:00Z'));
  assert.deepEqual(batch.map(t=>t.atanan_uye_id),['member0','member1']);
  assert.equal(batch[1].gorev.varis_saati,'2026-12-25T00:45:01.000Z');
  assert.equal(batch[1].gorev.papuc,'%75');
  assert.equal(batch[1].gorev.hedef_koordinat,'(-1|1)');
  assert.equal(batch[1].gorev.saldiri_turu,'Tılsım');
  assert.throws(()=>tasks([...plan,{...plan[0],army:{...plan[0].army,owner:null}}],0),/bağlı/);
  assert.throws(()=>tasks([],0));
});
