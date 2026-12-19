'use strict';

// Explicit coordinates and unambiguous village names can be imported without
// guessing between different villages that happen to have the same name.
function matchFarmList(text, villages) {
  if (typeof text !== 'string' || !Array.isArray(villages)) throw new TypeError('Geçersiz yağma listesi');
  const byCoordinate = new Map(villages.map(v => [`${v.x}|${v.y}`, v]));
  const byName = new Map();
  for (const village of villages) {
    const key = village.village_name.trim().toLocaleLowerCase('tr-TR');
    const entries = byName.get(key) || [];
    entries.push(village);
    byName.set(key, entries);
  }
  const matches = new Map();
  const ambiguous = [];
  const unresolved = [];
  for (const line of text.split(/\r?\n/).map(value => value.trim()).filter(Boolean)) {
    const coordinate = line.match(/(?:\(|\[)?\s*(-?\d{1,3})\s*\|\s*(-?\d{1,3})\s*(?:\)|\])?/);
    if (coordinate) {
      const village = byCoordinate.get(`${Number(coordinate[1])}|${Number(coordinate[2])}`);
      if (village) matches.set(village.village_id, village);
      else unresolved.push(line);
      continue;
    }
    const candidates = byName.get(line.toLocaleLowerCase('tr-TR')) || [];
    if (candidates.length === 1) matches.set(candidates[0].village_id, candidates[0]);
    else if (candidates.length > 1) ambiguous.push({line, candidates});
    else unresolved.push(line);
  }
  return {matches: [...matches.values()], ambiguous, unresolved};
}
module.exports = {matchFarmList};
