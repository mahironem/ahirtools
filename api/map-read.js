"use strict";
const {TRIBES} = require('../lib/map-sql');

// Read only public Travian map fields and active world metadata. Never expose
// credentials, user data, historical maps or arbitrary table queries.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SERVER_SPEEDS = new Set([1,2,3,5,10]);
const WORLD_FIELDS = 'id,name,hostname,map_radius,server_timezone,speed';
const WORLD_SCOPE = '&status=eq.active&sync_enabled=eq.true&map_radius=eq.200';
function validWorld(world) {
  if (!world || !UUID.test(world.id) || typeof world.name !== 'string' || !world.name ||
      typeof world.hostname !== 'string' || !/^[a-z0-9.-]+\.travian\.com$/i.test(world.hostname) ||
      world.map_radius !== 200 || !SERVER_SPEEDS.has(world.speed) ||
      typeof world.server_timezone !== 'string' || !world.server_timezone) throw Error('invalid_world_metadata');
  try { new Intl.DateTimeFormat('en-US',{timeZone:world.server_timezone}); } catch (_) { throw Error('invalid_world_metadata'); }
  return {id:world.id,name:world.name,hostname:world.hostname,map_radius:world.map_radius,server_timezone:world.server_timezone,speed:world.speed};
}
async function listWorlds(db) {
  const worlds = await db('game_worlds?select='+WORLD_FIELDS+WORLD_SCOPE+'&order=name.asc,id.asc&limit=4');
  if (!Array.isArray(worlds) || worlds.length > 3) throw Error('world_list_unavailable');
  return worlds.map(validWorld);
}
async function readLatest(db, tribes, worldId) {
  if (worldId !== undefined && (typeof worldId !== 'string' || !UUID.test(worldId))) throw Error('invalid_world_id');
  const filter = worldId === undefined ? 'hostname=eq.ts11.x1.europe.travian.com' : 'id=eq.'+encodeURIComponent(worldId);
  const worlds = await db('game_worlds?select='+WORLD_FIELDS+'&'+filter+WORLD_SCOPE+'&limit=2');
  if (!Array.isArray(worlds) || worlds.length !== 1) throw Error('world_unavailable');
  const world = validWorld(worlds[0]);
  if (worldId !== undefined && world.id.toLowerCase() !== worldId.toLowerCase()) throw Error('world_unavailable');
  const worldFilter = 'world_id=eq.' + encodeURIComponent(world.id);
  const snapshots = await db('map_snapshots?select=id,snapshot_date,fetched_at,village_count&'+worldFilter+'&status=eq.ready&order=snapshot_date.desc&limit=1');
  if (!Array.isArray(snapshots) || snapshots.length !== 1) throw Error('snapshot_unavailable');
  const snap = snapshots[0];
  const expected = snap.village_count;
  if (!Number.isInteger(expected) || expected < 1 || expected > 100000) throw Error('invalid_snapshot_count');
  const harita = Object.create(null);
  let cursor = 0, count = 0;
  const base = 'map_villages?select=village_id,x,y,tribe,village_name,player_name,alliance_tag,population&snapshot_id=eq.'+encodeURIComponent(snap.id)+'&order=village_id.asc&limit=1000';
  while (count < expected) {
    const rows = await db(base+'&village_id=gt.'+cursor);
    if (!Array.isArray(rows) || !rows.length || rows.length > 1000 || rows.length > expected-count) throw Error('incomplete_snapshot');
    for (const row of rows) {
      if (!Number.isInteger(row.village_id) || row.village_id <= cursor ||
          !Number.isInteger(row.x) || !Number.isInteger(row.y) ||
          Math.abs(row.x) > world.map_radius || Math.abs(row.y) > world.map_radius ||
          !Object.prototype.hasOwnProperty.call(tribes,row.tribe) ||
          !Number.isInteger(row.population) || row.population < 0 ||
          [row.village_name,row.player_name,row.alliance_tag].some(x=>typeof x !== 'string')) throw Error('invalid_snapshot_row');
      const key = row.x+'|'+row.y;
      if (Object.prototype.hasOwnProperty.call(harita,key)) throw Error('duplicate_coordinate');
      harita[key] = [row.village_name,row.player_name,tribes[row.tribe],row.alliance_tag,row.population];
      cursor = row.village_id;
      count++;
    }
  }
  const excess = await db(base+'&village_id=gt.'+cursor);
  if (!Array.isArray(excess) || excess.length) throw Error('snapshot_count_mismatch');
  const verified = await db('map_snapshots?select=id,village_count&id=eq.'+encodeURIComponent(snap.id)+'&'+worldFilter+'&status=eq.ready&limit=1');
  if (!Array.isArray(verified) || verified.length !== 1 || verified[0].village_count !== count) throw Error('snapshot_changed');
  return {success:true,source:'supabase',world,snapshot_id:snap.id,snapshot_date:snap.snapshot_date,updated:snap.fetched_at,count,harita};
}

async function db(path) {
  const response = await fetch(process.env.SUPABASE_URL + '/rest/v1/' + path, {
    headers:{apikey:process.env.SUPABASE_SECRET_KEY},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)
  });
  if(!response.ok) throw Error('database_read_failed');
  return response.json();
}

async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET') return res.status(405).json({error:'method_not_allowed'});
  if(process.env.SUPABASE_URL!=='https://uugkawqalmdjovzgyrkn.supabase.co' ||
     !process.env.SUPABASE_SECRET_KEY?.startsWith('sb_secret_')) {
    return res.status(503).json({error:'test_database_configuration_required'});
  }
  try {
    if (req.query?.worlds === '1') {
      if (req.query?.world_id !== undefined) return res.status(400).json({error:'invalid_world_id'});
      return res.status(200).json({success:true,worlds:await listWorlds(db)});
    }
    const result = await readLatest(db,TRIBES,req.query?.world_id);
    const {harita,...summary}=result;
    const payload=JSON.stringify(req.query?.summary==='1'?{...summary,verified_coordinates:Object.keys(harita).length}:result);
    if(Buffer.byteLength(payload)>4*1024*1024) throw Error('map_response_too_large');
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.setHeader('Cache-Control','public, max-age=0, s-maxage=300');
    return res.status(200).send(payload);
  } catch(e) {
    const msg=String(e?.message||'');
    const safe=/^(invalid_world_id|world_list_unavailable|world_unavailable|invalid_world_metadata|snapshot_unavailable|invalid_snapshot_count|incomplete_snapshot|invalid_snapshot_row|duplicate_coordinate|snapshot_count_mismatch|snapshot_changed|map_response_too_large|database_read_failed)$/.test(msg)?msg:'map_read_failed';
    console.error('map_read',safe);
    return res.status(safe==='invalid_world_id'?400:safe==='world_unavailable'||safe==='snapshot_unavailable'?404:502).json({error:safe});
  }
}
module.exports=handler;
module.exports.readLatest=readLatest;

module.exports.listWorlds=listWorlds;
