'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readHistory}=require('../api/map-history');
const world={id:'6e00bf4f-3c9a-47da-bda8-dd17646a942f',name:'Europe 11',hostname:'ts11.x1.europe.travian.com',map_radius:200,server_timezone:'UTC',speed:1};
const id='6e00bf4f-3c9a-47da-bda8-dd17646a942e';
test('history returns only verified records for the selected active world',async()=>{
 const db=async path=>{
  if(path.startsWith('game_worlds?'))return [world];
  if(path.startsWith('map_snapshots?')&&path.includes('world_id=eq.')&&!path.includes('&id=eq.'))return [{id,snapshot_date:'2026-12-19',village_count:1}];
  if(path.startsWith('map_villages?select=village_id&'))return [];
  if(path.startsWith('map_villages?'))return [{village_id:1,x:1,y:2,player_id:9,population:10}];
  if(path.startsWith('map_snapshots?'))return [{id,village_count:1}];
  throw Error('unexpected request');
 };
 const result=await readHistory(db,world.id);
 assert.equal(result.snapshots[0].villages.length,1);
 await assert.rejects(()=>readHistory(db,'bad'),/invalid_world_id/);
 await assert.rejects(()=>readHistory(db,'6e00bf4f-3c9a-47da-bda8-dd17646a9430'),/world_unavailable/);
});
test('history refuses an incomplete snapshot and returns only an explicitly requested date',async()=>{
 const other='6e00bf4f-3c9a-47da-bda8-dd17646a942d';
 const db=async path=>{
  if(path.startsWith('game_worlds?'))return [world];
  if(path.startsWith('map_snapshots?')&&!path.includes('&id=eq.'))return [{id,snapshot_date:'2026-12-19',village_count:1},{id:other,snapshot_date:'2026-12-18',village_count:1}];
  if(path.startsWith('map_villages?select=village_id&'))return [];
  if(path.startsWith('map_villages?'))return path.includes(id)?[{village_id:1,x:0,y:0,player_id:2,population:10}]:[];
  if(path.startsWith('map_snapshots?'))return [{id,village_count:1}];
  throw Error('unexpected');
 };
 const dates=await readHistory(db,world.id,undefined,true);assert.deepEqual(dates.dates,['2026-12-19','2026-12-18']);
 const single=await readHistory(db,world.id,'2026-12-19');assert.equal(single.snapshots.length,1);
 await assert.rejects(()=>readHistory(db,world.id,'2026-12-18'),/incomplete_snapshot/);
 await assert.rejects(()=>readHistory(db,world.id,'2026-12-01'),/snapshot_unavailable/);
});
test('history reads multiple pages concurrently, preserves order, and detects missing rows',async()=>{
 const rows=Array.from({length:2500},(_,i)=>({village_id:i+1,x:0,y:0,player_id:1,population:1}));
 let inFlight=0,maxInFlight=0;
 const db=async path=>{
  if(path.startsWith('game_worlds?'))return [world];
  if(path.startsWith('map_snapshots?')&&!path.includes('&id=eq.'))return [{id,snapshot_date:'2026-12-19',village_count:2500}];
  if(path.startsWith('map_snapshots?'))return [{id,village_count:2500}];
  if(path.startsWith('map_villages?select=village_id&'))return [];
  const offset=Number(new URLSearchParams(path.split('?')[1]).get('offset'));inFlight++;maxInFlight=Math.max(maxInFlight,inFlight);
  await new Promise(resolve=>setTimeout(resolve,4));inFlight--;return rows.slice(offset,offset+1000);
 };
 const result=await readHistory(db,world.id,'2026-12-19');assert.equal(result.snapshots[0].villages.length,2500);assert.ok(maxInFlight>1);
});
test('compact history transports only identity and population while preserving comparison data',async()=>{
 const db=async path=>{
  if(path.startsWith('game_worlds?'))return [world];
  if(path.startsWith('map_snapshots?')&&!path.includes('&id=eq.'))return [{id,snapshot_date:'2026-12-19',village_count:1}];
  if(path.startsWith('map_snapshots?'))return [{id,village_count:1}];
  if(path.startsWith('map_villages?select=village_id&'))return [];
  assert.match(path,/select=village_id,player_id,population/);return [{village_id:1,player_id:9,population:20}];
 };
 const out=await readHistory(db,world.id,'2026-12-19',false,true);
 assert.deepEqual(out.snapshots[0],{date:'2026-12-19',villages:[[1,9,20]],compact:true});
});
test('versioned history rejects stale snapshot identity before reading villages',async()=>{
 const db=async path=>{
  if(path.startsWith('game_worlds?'))return [world];
  if(path.startsWith('map_snapshots?'))return [{id,snapshot_date:'2026-12-19',village_count:1}];
  throw Error('village data must not be read');
 };
 await assert.rejects(()=>readHistory(db,world.id,'2026-12-19',false,true,'6e00bf4f-3c9a-47da-bda8-dd17646a942d'),/snapshot_changed/);
});
test('one RPC per packed day, compatible with both client formats',async()=>{
 const {readPackedDay}=require('../api/map-history');
 const {unpackDay}=require('../portal/assets/native-raid');
 const date='2026-12-20', row=[1,9,20,0,-2,3,'Village','Player',2,'TAG',true];
 for(const compact of [true,false]){
   let calls=0;
   const db=async path=>{
     calls++;
     assert.equal(path,'rpc/raid_map_day?p_world='+world.id+'&p_version='+id+'&p_day='+date+'&p_compact='+compact);
     return {id,date,count:1,villages:[compact?row.slice(0,3):row]};
   };
   const result=await readPackedDay(db,world.id,date,id,compact);
   const day=unpackDay(result.snapshots[0],compact);
   assert.equal(calls,1);
   assert.deepEqual(Object.values(day.villages[0]),compact?row.slice(0,3):row);
   assert.throws(()=>unpackDay(result.snapshots[0],!compact));
 }
});
test('packed day rejects stale, incomplete, duplicate and out of bounds data',async()=>{
 const {readPackedDay}=require('../api/map-history');
 const date='2026-12-20';
 const read=(data,compact=true)=>readPackedDay(async()=>({date,id,count:1,...data}),world.id,date,id,compact);
 await assert.rejects(read({id:world.id}),/snapshot_changed/);
 await assert.rejects(read({villages:[]}),/incomplete_snapshot/);
 await assert.rejects(read({count:2,villages:[[1,9,20],[1,9,20]]}),/invalid_snapshot/);
 await assert.rejects(read({villages:[[1,9,20,201,0,1,'V','P',0,'',false]]},false),/invalid_snapshot/);
});
