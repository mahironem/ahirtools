'use strict';
const {listWorlds} = require('./map-read');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function readHistory(db, worldId, requestedDate, listOnly = false, compact = false, version) {
  if (!UUID.test(worldId || '')) throw Error('invalid_world_id');
  const [worlds,snapshots] = await Promise.all([
    listWorlds(db),
    db(`map_snapshots?select=id,snapshot_date,village_count&world_id=eq.${encodeURIComponent(worldId)}&status=eq.ready&order=snapshot_date.desc&limit=8`)
  ]);
  const world = worlds.find(item => item.id.toLowerCase() === worldId.toLowerCase());
  if (!world) throw Error('world_unavailable');
  if (!Array.isArray(snapshots) || !snapshots.length) throw Error('snapshot_unavailable');
  if (requestedDate && (!/^\d{4}-\d{2}-\d{2}$/.test(requestedDate) || !snapshots.some(s => s.snapshot_date === requestedDate))) throw Error("snapshot_unavailable");
  if (listOnly) return {world, dates: snapshots.map(s => s.snapshot_date), versions: snapshots.map(s => ({date:s.snapshot_date,id:s.id,count:s.village_count}))};
  const selected = requestedDate ? snapshots.filter(s => s.snapshot_date === requestedDate) : snapshots;
  if (version !== undefined && (!UUID.test(version) || selected.length !== 1 || selected[0].id !== version)) throw Error('snapshot_changed');
  const history = [];
  for (const snapshot of selected) {
    if (!UUID.test(snapshot.id) || !/^\d{4}-\d{2}-\d{2}$/.test(snapshot.snapshot_date) || !Number.isInteger(snapshot.village_count) || snapshot.village_count < 1 || snapshot.village_count > 100000) throw Error('invalid_snapshot');
    const villages = [];
    const chunkSize = 1000;
    const fields=compact?'village_id,player_id,population':'village_id,x,y,tribe,village_name,player_id,player_name,alliance_id,alliance_tag,population,is_capital';
    const base = `map_villages?select=${fields}&snapshot_id=eq.${snapshot.id}&order=village_id.asc&limit=${chunkSize}`;
    const pages = Math.ceil(snapshot.village_count / chunkSize);
    for (let first = 0; first < pages; first += 4) {
      const indexes = Array.from({length: Math.min(4,pages-first)},(_,i)=>first+i);
      const batches = await Promise.all(indexes.map(i=>db(base+`&offset=${i*chunkSize}`)));
      for (let j=0; j<batches.length; j++) {
        const rows=batches[j], expected=Math.min(chunkSize,snapshot.village_count-indexes[j]*chunkSize);
        if (!Array.isArray(rows) || rows.length !== expected) throw Error('incomplete_snapshot');
        for (const row of rows) {
          if (!Number.isInteger(row.village_id) || row.village_id <= (villages.at(-1)?.village_id || 0) || !Number.isInteger(row.player_id) || !Number.isInteger(row.population) || (!compact && (!Number.isInteger(row.x) || !Number.isInteger(row.y) || Math.abs(row.x)>world.map_radius || Math.abs(row.y)>world.map_radius))) throw Error('invalid_snapshot');
          villages.push(row);
        }
      }
    }
    const excess = await db(`map_villages?select=village_id&snapshot_id=eq.${snapshot.id}&village_id=gt.${villages.at(-1).village_id}&order=village_id.asc&limit=1`);
    if (!Array.isArray(excess) || excess.length) throw Error('incomplete_snapshot');
    const verified = await db(`map_snapshots?select=id,village_count&id=eq.${snapshot.id}&world_id=eq.${world.id}&status=eq.ready`);
    if (!Array.isArray(verified) || verified.length !== 1 || verified[0].village_count !== villages.length) throw Error('snapshot_changed');
    history.push({date:snapshot.snapshot_date,villages:compact?villages.map(v=>[v.village_id,v.player_id,v.population]):villages, ...(compact?{compact:true}:{})});
  }
  return {world, snapshots:history};
}
// Packed days are served only for a specific immutable version. The database
// checks active world, ready status, retention and identity in the same query.
async function readPackedDay(db, world, date, version, compact) {
  if (typeof world !== 'string' || !UUID.test(world)) throw Error('invalid_world_id');
  if (!UUID.test(version || '') || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw Error('snapshot_unavailable');
  const day = await db(`rpc/raid_map_day?p_world=${world}&p_version=${version}&p_day=${date}&p_compact=${compact}`);
  if (day?.id !== version || day.date !== date) throw Error('snapshot_changed');
  if (!Array.isArray(day.villages) || !day.villages.length || day.villages.length !== day.count) throw Error('incomplete_snapshot');
  let last = 0;
  for (const row of day.villages) {
    if (!Array.isArray(row) || row.length !== (compact ? 3 : 11) ||
        !Number.isInteger(row[0]) || row[0] <= last || !Number.isInteger(row[1]) || !Number.isInteger(row[2]) ||
        (!compact && (!Number.isInteger(row[3]) || !Number.isInteger(row[4]) || Math.abs(row[3]) > 200 || Math.abs(row[4]) > 200))) throw Error('invalid_snapshot');
    last = row[0];
  }
  return {snapshots:[{date,villages:day.villages,packed:true,compact}]};
}
async function db(path) {
  const response = await fetch(process.env.SUPABASE_URL + '/rest/v1/' + path, {headers:{apikey:process.env.SUPABASE_SECRET_KEY},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)});
  if (!response.ok) throw Error('database_read_failed');
  return response.json();
}
async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Vary','Origin');
  // Local portal uses the same read-only public map data without exposing DB keys.
  if (req.headers?.origin === 'http://127.0.0.1:8765') {
    res.setHeader('Access-Control-Allow-Origin','http://127.0.0.1:8765');
  }
  if (req.method !== 'GET') return res.status(405).json({error:'method_not_allowed'});
  if (process.env.SUPABASE_URL !== 'https://uugkawqalmdjovzgyrkn.supabase.co' || !process.env.SUPABASE_SECRET_KEY?.startsWith('sb_secret_')) return res.status(503).json({error:'test_database_configuration_required'});
  try {
    if (req.query?.list !== '1' && !req.query?.date) return res.status(400).json({error:'date_required'});
    if (req.query?.version !== undefined && (typeof req.query.version !== 'string' || !req.query.date || req.query.list === '1')) return res.status(400).json({error:'invalid_version'});
    if (req.query?.compact !== undefined && req.query.compact !== '1') return res.status(400).json({error:'invalid_compact'});
    const result = req.query.packed === '1' && req.query.version
      ? await readPackedDay(db,req.query.world_id,req.query.date,req.query.version,req.query.compact === '1')
      : await readHistory(db,req.query?.world_id,req.query?.date,req.query?.list === '1',req.query?.compact === '1',req.query?.version);
    const payload = JSON.stringify(result);
    if (Buffer.byteLength(payload) > 4*1024*1024) throw Error('response_too_large');
    res.setHeader('Content-Type','application/json; charset=utf-8');
    if (req.query?.version) res.setHeader('Cache-Control','public, max-age=0, s-maxage=3600');
    return res.status(200).send(payload);
  } catch (error) {
    const message=/^(invalid_world_id|world_unavailable|snapshot_unavailable|invalid_snapshot|incomplete_snapshot|snapshot_changed|response_too_large|database_read_failed)$/.test(error.message)?error.message:'map_history_failed';
    console.error('map_history',message);
    return res.status(message==='invalid_world_id'?400:message==='world_unavailable'||message==='snapshot_unavailable'?404:502).json({error:message});
  }
}
module.exports=handler;
module.exports.readHistory=readHistory;
module.exports.readPackedDay=readPackedDay;
