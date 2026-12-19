'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {buildPopulationHistory, isInactivePlayer} = require('../lib/inactive-history');
const day = (date, villages) => ({date, villages});
const village = (village_id, player_id, population) => ({village_id, player_id, population});

test('rejects growth in any village even when total population stays unchanged', () => {
  const days = [day('2026-12-18', [village(1, 7, 100), village(2, 7, 100)]),
    day('2026-12-19', [village(1, 7, 110), village(2, 7, 90)])];
  assert.equal(isInactivePlayer(7, days, 1), false);
  assert.equal(buildPopulationHistory(days)[1].changes.get(2), -10);
});
test('requires consecutive snapshots and stable village ownership', () => {
  const first = day('2026-12-17', [village(1, 7, 100)]);
  assert.equal(isInactivePlayer(7, [first, day('2026-12-19', [village(1, 7, 100)])], 1), false);
  assert.equal(isInactivePlayer(7, [first, day('2026-12-18', [village(1, 8, 100)])], 1), false);
  assert.equal(isInactivePlayer(7, [first, day('2026-12-18', [village(1, 7, 100)])], 1), true);
});
