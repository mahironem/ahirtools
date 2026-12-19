'use strict';

// Compare consecutive daily maps by village and player identity. Missing snapshots,
// new villages and ownership changes cannot establish a population change.
function buildPopulationHistory(snapshots) {
  const ordered = [...snapshots].sort((a, b) => a.date.localeCompare(b.date));
  const maps = ordered.map(snapshot => new Map(snapshot.villages.map(village => [village.village_id, village])));
  return ordered.map((snapshot, index) => {
    const previous = ordered[index - 1];
    const consecutive = previous && (Date.parse(snapshot.date) - Date.parse(previous.date) === 86400000);
    const changes = new Map();
    for (const village of snapshot.villages) {
      const old = consecutive ? maps[index - 1].get(village.village_id) : null;
      changes.set(village.village_id, old && old.player_id === village.player_id
        ? village.population - old.population : null);
    }
    return {date: snapshot.date, changes};
  });
}

function isInactivePlayer(playerId, snapshots, days, maxIncrease = 0) {
  if (!Number.isInteger(days) || days < 1 || days > 7 || !Number.isFinite(maxIncrease) || maxIncrease < 0) {
    throw new Error('Geçersiz pasiflik süresi veya artış sınırı');
  }
  const ordered = [...snapshots].sort((a, b) => a.date.localeCompare(b.date));
  if (ordered.length < days + 1) return false;
  const relevant = ordered.slice(-days - 1);
  const history = buildPopulationHistory(relevant);
  const latest = relevant.at(-1).villages.filter(village => village.player_id === playerId);
  if (!latest.length) return false;
  // Evaluate all villages that belonged to the player during the interval.
  for (let i = 1; i < relevant.length; i++) {
    if (Date.parse(relevant[i].date) - Date.parse(relevant[i - 1].date) !== 86400000) return false;
    const current = relevant[i].villages.filter(village => village.player_id === playerId);
    const prior = relevant[i - 1].villages.filter(village => village.player_id === playerId);
    const currentIds = new Set(current.map(village => village.village_id));
    if (current.length !== prior.length || prior.some(village => !currentIds.has(village.village_id))) return false;
    for (const village of current) {
      const change = history[i].changes.get(village.village_id);
      if (change === null || change > maxIncrease) return false;
    }
  }
  return true;
}

module.exports = {buildPopulationHistory, isInactivePlayer};
