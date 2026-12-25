const test=require('node:test');
const assert=require('node:assert/strict');
const {storeKey,decode,layers}=require('../portal/assets/atlas-groups.js');
const {layer}=require('../portal/assets/atlas-map.js');
const items=new Map([['p9',{type:'p',name:'Yeni ad'}],['a3',{type:'a'}]]);
const group={name:'Dost',members:[['a3','A'],['p9','Eski ad'],['a6','B']],color:'#11aaff',visible:true};
test('map groups keep stable IDs across renames and missing members',()=>{
  const saved=decode(JSON.stringify([group]));
  const active=layers(saved,items);
  assert.equal(active.size,2);
  assert.equal(active.get('p9').item.name,'Yeni ad');
  assert.deepEqual(saved,[group]);
  assert.equal(layers([{...group,visible:false}],items).size,0);
});
test('a personal mark overrides a coalition, overlapping layers count a village only once',()=>{
  const v={alliance_id:3,player_id:9};
  const second={...group,members:[['a3','A']],color:'#000011'};
  const active=layers([group,second],items);
  assert.equal(layer(v,new Map(),active).color,group.color);
  assert.equal(layer({...v,player_id:2},new Map(),active).color,second.color);
  const manual={visible:true,color:'#ffff11'};
  assert.equal(layer(v,new Map([['p9',manual]]),active),manual);
});
test('world and account isolation and invalid saved colors',()=>{
  assert.equal(new Set([storeKey('a','1'),storeKey('a','2'),storeKey('b','1'),storeKey('a')]).size,4);
  assert.throws(()=>decode(JSON.stringify([{...group,color:'bad'}])));
});
