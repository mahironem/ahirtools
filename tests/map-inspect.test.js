"use strict";
const assert=require("node:assert/strict");
const {authorized,inspectWorld}=require("../api/map-inspect");
(async()=>{
 const key="a".repeat(40);
 assert.equal(authorized({headers:{authorization:"Bearer "+key}},key),true);
 assert.equal(authorized({headers:{}},key),false);
 assert.equal(authorized({headers:{authorization:"Bearer short"}},"short"),false);
 const world={id:"test",name:"Test",hostname:"ts11.x1.europe.travian.com",status:"pending",sync_enabled:false,map_radius:200};
 const sql="INSERT INTO x_world VALUES (199,-2,200,3,42067,'Village',3714,'Player',99,'Alliance',503,NULL,TRUE,NULL,NULL,NULL);";
 const result=await inspectWorld(world,async(url,opts)=>{
   assert.equal(url,"https://ts11.x1.europe.travian.com/map.sql");
   assert.equal(opts.redirect,"error");
   return new Response(sql,{headers:{"last-modified":"Fri, 04 Dec 2026 00:00:10 GMT"}});
 });
 assert.equal(result.village_count,1);assert.equal(result.imported,false);assert.equal(result.observed_max_coordinate,200);
 await assert.rejects(()=>inspectWorld({...world,hostname:"evil.travian.com.example.org"},async()=>{throw Error("unexpected fetch")}),/invalid_world_hostname/);
 await assert.rejects(()=>inspectWorld({...world,map_radius:100},async()=>new Response(sql)),/coordinate_out_of_bounds/);
 console.log("map inspection tests passed");
})().catch(e=>{console.error(e);process.exitCode=1;});
