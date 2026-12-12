"use strict";
const assert=require("node:assert/strict");
const {listWorlds,readLatest}=require("../api/map-read");
const {TRIBES}=require("../lib/map-sql");

(async()=>{
  const id="e00e0000-0000-4000-8000-000000000011";
  const world={id,name:"Europe 11",hostname:"ts11.x1.europe.travian.com",map_radius:200,server_timezone:"Europe/London",speed:1};
  const worlds=await listWorlds(async path=>{
    assert.match(path,/select=id,name,hostname,map_radius,server_timezone,speed/);
    return [world];
  });
  assert.equal(worlds[0].speed,1);
  await assert.rejects(()=>listWorlds(async()=>[{...world,speed:4}]),/invalid_world_metadata/);
  let villagePages=0;
  const result=await readLatest(async path=>{
    if(path.startsWith("game_worlds?"))return [world];
    if(path.startsWith("map_snapshots?select=id,snapshot_date"))return [{id:"snapshot-1",snapshot_date:"2026-12-06",fetched_at:"2026-12-06T00:00:00Z",village_count:1}];
    if(path.startsWith("map_villages?")){
      villagePages++;
      return villagePages===1?[{village_id:1,x:1,y:2,tribe:1,village_name:"Test",player_name:"Test",alliance_tag:"",population:100}]:[];
    }
    if(path.startsWith("map_snapshots?select=id,village_count"))return [{id:"snapshot-1",village_count:1}];
    throw Error("unexpected query");
  },TRIBES,id);
  assert.equal(result.world.speed,1);
  console.log("map read tests passed");
})().catch(err=>{console.error(err);process.exitCode=1;});
