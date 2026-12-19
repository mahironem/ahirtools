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
