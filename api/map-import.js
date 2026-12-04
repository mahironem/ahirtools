const {createHash, timingSafeEqual} = require('node:crypto');

const {parseMapSql} = require('../lib/map-sql');
const MAX_BYTES = 16 * 1024 * 1024;

function snapshotDate(timezone, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:timezone || 'UTC',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const part = t => parts.find(p=>p.type===t).value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

// Travian publishes a daily map at server midnight: https://support.travian.com/en/articles/156-what-is-mapsql
// Without Last-Modified the date is inferred, not independently verified.
function checkSourceDate(headers, timezone, date, now = new Date()) {
  const modified = headers.get('last-modified');
  const observed = headers.get('date');
  const age = headers.get('age');
  const day = t => {
    const p = new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(t);
    return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-');
  };
  if (modified !== null) {
    const t = new Date(modified);
    if (!Number.isFinite(t.getTime()) || t.getTime()>now.getTime()+300000 || day(t)!==date) throw new Error('source_date_mismatch');
    return 'last_modified';
  }
  const t = observed ? new Date(observed) : null;
  const hour = Number(new Intl.DateTimeFormat('en-GB',{timeZone:timezone,hour:'2-digit',hourCycle:'h23'}).format(now));
  if (!t || !Number.isFinite(t.getTime()) || Math.abs(t.getTime()-now.getTime())>300000 || day(t)!==date ||
      hour<2 || (age!==null && (!/^\d+$/.test(age) || Number(age)>300))) throw new Error('source_date_unverified');
  return 'scheduled_daily_inference';
}

async function db(path, options = {}) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  const response = await fetch(url.replace(/\/$/, '') + '/rest/v1/' + path, {
    ...options,
    headers: {apikey: key, 'Content-Type': 'application/json', ...options.headers},
    signal: AbortSignal.timeout(30000),
    redirect: 'error'
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const code = typeof body.code === 'string' && /^[A-Z0-9]{1,12}$/.test(body.code) ? body.code : '';
    throw new Error('database_http_' + response.status + (code ? '_' + code : ''));
  }
  return response.json();
}

async function importWorld(world) {
  if (!/^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.travian\.com$/.test(world.hostname)) throw new Error('invalid_world_hostname');
  if (!world.server_timezone || !Number.isInteger(world.map_radius) || world.map_radius < 1) throw new Error('missing_world_metadata');
  const date = snapshotDate(world.server_timezone);
  const existing = await db('map_snapshots?select=id,village_count&world_id=eq.' + encodeURIComponent(world.id) + '&snapshot_date=eq.' + date + '&status=eq.ready');
  if (existing.length) return {world: world.name, date, status: 'already_ready', count: existing[0].village_count};
  const response = await fetch('https://' + world.hostname + '/map.sql', {
    signal: AbortSignal.timeout(20000), redirect: 'error', cache: 'no-store'
  });
  if (!response.ok) throw new Error('travian_http_' + response.status);
  const dateBasis = checkSourceDate(response.headers, world.server_timezone, date);
  if (!response.body || Number(response.headers.get('content-length') || 0) > MAX_BYTES) throw new Error('invalid_map_size');
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) { await reader.cancel(); throw new Error('invalid_map_size'); }
      chunks.push(Buffer.from(value));
    }
  } finally { reader.releaseLock(); }
  if (!size) throw new Error('invalid_map_size');
  const bytes = Buffer.concat(chunks);
  let rows;
  try { rows = parseMapSql(new TextDecoder('utf-8', {fatal: true}).decode(bytes)); }
  catch (_) { throw new Error('invalid_map_data'); }
  const radius = world.map_radius;
  for (const row of rows) {
    if (Math.abs(row.x) > radius || Math.abs(row.y) > radius ||
        row.tile_id !== (radius - row.y) * (2 * radius + 1) + row.x + radius + 1) {
      throw new Error('invalid_map_coordinates');
    }
  }
  if (snapshotDate(world.server_timezone) !== date) throw new Error('world_date_changed');
  const hash = createHash('sha256').update(bytes).digest('hex');
  if (dateBasis === 'scheduled_daily_inference') {
    const previous = await db('map_snapshots?select=snapshot_date,source_sha256&world_id=eq.' + encodeURIComponent(world.id) + '&status=eq.ready&snapshot_date=lt.' + date + '&order=snapshot_date.desc&limit=1');
    // Identical bytes may be valid, but cannot be distinguished from a stale file.
    if (previous.length && previous[0].source_sha256 === hash) throw new Error('source_unchanged_unverified');
  }
  const result = await db('rpc/import_map_snapshot', {
    method: 'POST',
    body: JSON.stringify({
      p_world_id: world.id, p_snapshot_date: date,
      p_source_sha256: hash,
      p_villages: rows
    })
  });
  return {world: world.name, date, date_basis: dateBasis, ...result};
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.authorization;
  const expected = typeof secret === 'string' && secret.length >= 32 ? Buffer.from('Bearer ' + secret) : null;
  const received = typeof auth === 'string' ? Buffer.from(auth) : null;
  if (!expected || !received || received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return res.status(401).json({error: 'unauthorized'});
  }
  if (req.method !== 'GET') return res.status(405).json({error: 'method_not_allowed'});
  if (process.env.SUPABASE_URL !== 'https://uugkawqalmdjovzgyrkn.supabase.co' || !process.env.SUPABASE_SECRET_KEY?.startsWith('sb_secret_')) return res.status(503).json({error: 'test_database_configuration_required'});
  try {
    const worlds = await db('game_worlds?select=id,name,hostname,server_timezone,map_radius&status=eq.active&sync_enabled=eq.true&order=id&limit=4');
    if (!worlds.length) return res.status(409).json({error: 'no_enabled_worlds'});
    if (worlds.length > 3) return res.status(409).json({error: 'development_world_limit_3'});
    const results = [];
    for (const world of worlds) {
      try { results.push(await importWorld(world)); }
      catch (e) {
        const message = typeof e.message === 'string' && /^(database_http_\d+(?:_[A-Z0-9]+)?|travian_http_\d+|[a-z]+_map_[a-z_]+|invalid_world_hostname|world_date_changed|missing_world_metadata|missing_source_timestamp|source_date_mismatch|source_date_unverified|source_unchanged_unverified|map_integer_range|duplicate_map_village|empty_map|unsupported_map_columns)$/.test(e.message) ? e.message : 'import_failed';
        console.error('map_import', world.id, message);
        results.push({world: world.name, status:'error', error:message});
      }
    }
    const ok = results.every(r => r.status !== 'error');
    return res.status(ok ? 200 : 502).json({success:ok, results});
  } catch (e) {
    console.error('map_import_world_lookup_failed');
    return res.status(502).json({error:'world_lookup_failed'});
  }
};
