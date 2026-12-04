const {createHash, timingSafeEqual} = require('node:crypto');

function parseMap(source) {
  const fields = ['tile_id','x','y','tribe','village_id','village_name','player_id','player_name','alliance_id','alliance_tag','population','region','is_capital','is_city','is_harbor','victory_points'];
  const rows = [], ids = new Set(), coords = new Set();
  let pos = 0;
  const space = () => { while (pos < source.length && /\s/.test(source[pos])) pos++; };
  function expect(c) { space(); if (source[pos++] !== c) throw new Error('invalid_map_syntax'); }
  function value() {
    space();
    const q = source[pos];
    if (q === "'" || q === '"') {
      pos++; let s = '';
      while (pos < source.length) {
        const c = source[pos++];
        if (c === '\\') {
          if (pos >= source.length) throw new Error('invalid_map_escape');
          const n = source[pos++];
          const escapes = {'0':'\0',b:'\b',n:'\n',r:'\r',t:'\t',Z:'\x1a'};
          s += Object.prototype.hasOwnProperty.call(escapes,n) ? escapes[n] : n;
        } else if (c === q) {
          if (source[pos] === q) { s += q; pos++; } else return s;
        } else s += c;
      }
      throw new Error('unclosed_map_string');
    }
    const token = /(?:NULL|TRUE|FALSE|-?\d+)(?![a-z0-9_])/iy;
    token.lastIndex = pos;
    const m = token.exec(source);
    if (!m) throw new Error('invalid_map_value');
    pos = token.lastIndex;
    const v = m[0].toUpperCase();
    if (v === 'NULL') return null;
    if (v === 'TRUE') return true;
    if (v === 'FALSE') return false;
    const n = Number(v);
    if (!Number.isSafeInteger(n) || n < -2147483648 || n > 2147483647) throw new Error('map_integer_range');
    return n;
  }
  while (true) {
    space();
    if (pos === source.length) break;
    if (source.startsWith('-- ',pos) || source[pos] === '#') {
      const end = source.indexOf('\n',pos);
      pos = end < 0 ? source.length : end+1; continue;
    }
    const start = /INSERT\s+INTO\s+`?x_world`?\s+VALUES\s*/iy;
    start.lastIndex = pos;
    if (!start.exec(source)) throw new Error('unexpected_map_statement');
    pos = start.lastIndex;
    while (true) {
      expect('(');
      const a = [];
      while (true) {
        a.push(value()); space();
        if (source[pos] === ')') { pos++; break; }
        expect(',');
      }
      if (a.length !== 11 && a.length !== 16) throw new Error('unsupported_map_columns');
      while(a.length < 16) a.push(null);
      for (const i of [0,1,2,3,4,6,8,10]) if (!Number.isInteger(a[i])) throw new Error('invalid_map_integer');
      for (const i of [5,7,9]) if (typeof a[i] !== 'string' || a[i].includes('\0')) throw new Error('invalid_map_name');
      if(a[3]<=0 || a[3]>32767 || a[4]<=0 || a[6]<0 || a[8]<0 || a[10]<0) throw new Error('invalid_map_row');
      if(a[11]!==null && (typeof a[11]!=='string' || a[11].includes('\0'))) throw new Error('invalid_map_region');
      for(const i of [12,13,14]) { if(a[i]===0 || a[i]===1) a[i]=Boolean(a[i]); if(a[i]!==null && typeof a[i]!=='boolean') throw new Error('invalid_map_boolean'); }
      if(a[15]!==null && !Number.isInteger(a[15])) throw new Error('invalid_map_victory_points');
      const coord = `${a[1]}|${a[2]}`;
      if(ids.has(a[4]) || coords.has(coord)) throw new Error('duplicate_map_village');
      ids.add(a[4]); coords.add(coord);
      rows.push(Object.fromEntries(fields.map((f,i)=>[f,a[i]])));
      space();
      if(source[pos]===','){pos++;continue;}
      expect(';');break;
    }
  }
  if(!rows.length) throw new Error('empty_map');
  return rows;
}

function snapshotDate(timezone, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:timezone || 'UTC',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const part = t => parts.find(p=>p.type===t).value;
  return `${part('year')}-${part('month')}-${part('day')}`;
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
  const date = snapshotDate(world.server_timezone);
  const existing = await db('map_snapshots?select=id,village_count&world_id=eq.' + encodeURIComponent(world.id) + '&snapshot_date=eq.' + date + '&status=eq.ready');
  if (existing.length) return {world: world.name, date, status: 'already_ready', count: existing[0].village_count};
  const response = await fetch('https://' + world.hostname + '/map.sql', {
    signal: AbortSignal.timeout(20000), redirect: 'error', cache: 'no-store'
  });
  if (!response.ok) throw new Error('travian_http_' + response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length || bytes.length > 20 * 1024 * 1024) throw new Error('invalid_map_size');
  const rows = parseMap(new TextDecoder('utf-8', {fatal: true}).decode(bytes));
  if (snapshotDate(world.server_timezone) !== date) throw new Error('world_date_changed');
  const result = await db('rpc/ahirtools_save_map_snapshot', {
    method: 'POST',
    body: JSON.stringify({
      p_world_id: world.id, p_snapshot_date: date,
      p_source_sha256: createHash('sha256').update(bytes).digest('hex'),
      p_villages: rows
    })
  });
  return {world: world.name, date, ...result};
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.authorization;
  const expected = secret ? Buffer.from('Bearer ' + secret) : null;
  const received = typeof auth === 'string' ? Buffer.from(auth) : null;
  if (!expected || !received || received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return res.status(401).json({error: 'unauthorized'});
  }
  if (req.method !== 'GET') return res.status(405).json({error: 'method_not_allowed'});
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) return res.status(500).json({error: 'missing_database_config'});
  try {
    const worlds = await db('game_worlds?select=id,name,hostname,server_timezone&status=eq.active&sync_enabled=eq.true&order=id&limit=4');
    if (worlds.length > 3) return res.status(409).json({error: 'development_world_limit_3'});
    const results = [];
    for (const world of worlds) {
      try { results.push(await importWorld(world)); }
      catch (e) {
        const message = typeof e.message === 'string' && /^(database_http_\d+(?:_[A-Z0-9]+)?|travian_http_\d+|[a-z]+_map_[a-z_]+|invalid_world_hostname|world_date_changed|map_integer_range|duplicate_map_village|empty_map|unsupported_map_columns)$/.test(e.message) ? e.message : 'import_failed';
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
