'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {matchFarmList} = require('../lib/farm-list-match');
test('coordinates take precedence, duplicates collapse and ambiguous names remain unresolved', () => {
  const villages = [{village_id:1,x:-5,y:7,village_name:'Köy'}, {village_id:2,x:4,y:2,village_name:'Köy'}];
  const result = matchFarmList('(−5|7)\n(-5|7)\nKöy\n(30|30)', villages);
  assert.deepEqual(result.matches.map(v=>v.village_id), [1]);
  assert.equal(result.ambiguous.length, 1);
  assert.equal(result.unresolved.length, 2);
});
