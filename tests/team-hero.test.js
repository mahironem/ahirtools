const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

test('team hero saves percentages for this member and group and restores the selection', async () => {
  const window = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('../portal/assets/native-team.js'), 'utf8'), {window});
  const records = new Map();
  const groups = ['a','b'].map(group_id => ({group_id, world_id:1, group_name:group_id}));
  const db = {
    rpc: async name => ({data:name==='ekiplerim' ? groups : []}),
    from(table) {
      assert.equal(table, 'grup_kahramanlari');
      return {
        select: () => ({match: scope => ({maybeSingle: async () => ({data:records.get(scope.group_id)})})}),
        async upsert(row, options) {
          assert.equal(options.onConflict, 'group_id,user_id');
          records.set(row.group_id, {...row});
          return {};
        }
      };
    }
  };
  const group = {}, content = {}, status = {};
  const form = {
    elements:{boots:{value:'75'},standard:{value:'20'}},
    querySelector: key => key==='[role=status]' ? status : {}
  };
  content.querySelector = () => form;
  const root = {querySelector: key => ({'[data-group]':group,'[data-content]':content})[key]};
  const tick = () => new Promise(resolve => setImmediate(resolve));
  window.AhirNativeTeam.mount(root, db, {id:1}, 'p-ekip-ruhu-kahramanim', {id:'member'});
  await tick();
  await form.onsubmit({preventDefault(){}});
  assert.deepEqual(records.get('a'), {group_id:'a',user_id:'member',boots:75,standard:20});
  assert.match(status.textContent,/kaydedildi/);
  group.onchange({target:{value:'b'}});
  await tick();
  assert.doesNotMatch(content.innerHTML,/value="75" selected/);
  group.onchange({target:{value:'a'}});
  await tick();
  assert.match(content.innerHTML,/value="75" selected/);
  assert.match(content.innerHTML,/value="20" selected/);
});
