"use strict";
const {createHash,timingSafeEqual}=require("node:crypto");
const {parseMapSql}=require("../lib/map-sql");
const MAX_BYTES=16*1024*1024;
function authorized(req,secret){
  if(typeof secret!=="string"||secret.length<32)return false;
  const a=Buffer.from(req.headers.authorization||"");
  const expected=Buffer.from("Bearer "+secret);
  return a.length===expected.length&&timingSafeEqual(a,expected);
}
async function bounded(response){
  if(!response.ok)throw Error("upstream_http_"+response.status);
  const n=Number(response.headers.get("content-length")||0);
  if(n>MAX_BYTES)throw Error("map_too_large");
  if(!response.body)throw Error("empty_response");
  const reader=response.body.getReader(),chunks=[];let size=0;
  try{
    while(true){
      const {done,value}=await reader.read();if(done)break;
      size+=value.byteLength;
      if(size>MAX_BYTES){await reader.cancel();throw Error("map_too_large");}
      chunks.push(Buffer.from(value));
    }
  }finally{reader.releaseLock();}
  return Buffer.concat(chunks);
}
async function inspectWorld(world,fetcher=fetch){
  if(!/^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.travian\.com$/.test(world.hostname))throw Error("invalid_world_hostname");
  const response=await fetcher("https://"+world.hostname+"/map.sql",{redirect:"error",cache:"no-store",signal:AbortSignal.timeout(18000)});
  const raw=await bounded(response);
  const rows=parseMapSql(new TextDecoder("utf-8",{fatal:true}).decode(raw));
  let maxAbs=0;
  for(const row of rows){maxAbs=Math.max(maxAbs,Math.abs(row.x),Math.abs(row.y));if(world.map_radius!=null&&(Math.abs(row.x)>world.map_radius||Math.abs(row.y)>world.map_radius))throw Error("coordinate_out_of_bounds");}
  return {world_id:world.id,name:world.name,hostname:world.hostname,world_status:world.status,sync_enabled:world.sync_enabled,server_timezone:world.server_timezone,map_radius:world.map_radius,observed_max_coordinate:maxAbs,village_count:rows.length,source_bytes:raw.length,source_sha256:createHash("sha256").update(raw).digest("hex"),source_last_modified:response.headers.get("last-modified"),source_date_header:response.headers.get("date"),source_etag:response.headers.get("etag"),checked_at:new Date().toISOString(),imported:false};
}
async function handler(req,res){
  res.setHeader("Cache-Control","no-store");
  if(req.method!=="GET")return res.status(405).json({error:"method_not_allowed"});
  if(!authorized(req,process.env.CRON_SECRET))return res.status(401).json({error:"unauthorized"});
  const url=process.env.AHIR_SUPABASE_URL,key=process.env.AHIR_SUPABASE_SECRET_KEY;
  if(url!=="https://uugkawqalmdjovzgyrkn.supabase.co"||!key||!key.startsWith("sb_secret_"))return res.status(503).json({error:"test_database_configuration_required"});
  try{
    const r=await fetch(url+"/rest/v1/game_worlds?select=id,name,hostname,status,sync_enabled,server_timezone,map_radius&status=in.(pending,active)&limit=100",{headers:{apikey:key},redirect:"error",signal:AbortSignal.timeout(8000)});
    if(!r.ok)return res.status(502).json({error:"world_registry_unavailable",upstream_status:r.status});
    const worlds=await r.json();
    const requested=req.query?.world_id;
    if(requested!=null&&(typeof requested!=="string"||!/^[0-9a-f-]{36}$/i.test(requested)))return res.status(400).json({error:"invalid_world_id"});
    const world=requested?worlds.find(w=>w.id===requested):worlds.length===1?worlds[0]:null;
    if(!world)return res.status(400).json({error:"select_world",worlds:worlds.map(w=>({id:w.id,name:w.name}))});
    return res.status(200).json(await inspectWorld(world));
  }catch(e){
    // Never expose request headers, key or upstream body.
    const message=String(e?.message||"");
    const safe=/^(?:upstream_http_\d+|map_too_large|empty_response|invalid_world_hostname|coordinate_out_of_bounds)$/.test(message)?message:"map_inspection_failed";
    return res.status(502).json({error:safe});
  }
}
module.exports=handler;
module.exports.inspectWorld=inspectWorld;
module.exports.authorized=authorized;
