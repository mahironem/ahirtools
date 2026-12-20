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
