const test=require('node:test');
const assert=require('node:assert/strict');
const {decode,storeKey}=require('../portal/assets/atlas-marks.js');
const {camera,detailLevel}=require('../portal/assets/atlas-map.js');
test('coordinate and player can have different marks in the same place',()=>{
  const m={x:-10,y:1,id:'-10|1',title:'Arazi',type:'scout',text:'Gözlem'};
  const records=decode(JSON.stringify([m,{...m,id:'p4',type:'target'}]),200);
  assert.equal(records.size,2);
  assert.equal(records.get('p4').type,'target');
  assert.equal(records.get('-10|1').type,'scout');
  for(const bad of [{type:'bad'},{x:210},{id:'"><'}])assert.throws(()=>decode(JSON.stringify([{...m,...bad}]),200));
  assert.notEqual(storeKey('a','1'),storeKey('a','2'));
  assert.notEqual(storeKey('a','1'),storeKey('b','1'));
});
test('zoom switches off territories and reveals village names in both world sizes',()=>{
  for(const size of [200,400]){
    const c=camera(size);
    assert.equal(detailLevel(960/c.width).opacity,1);
    c.zoom(128);
    assert.equal(c.state.z,64);
    assert.deepEqual(detailLevel(960*c.state.z/c.width),{opacity:0,houses:true,titles:true});
  }
});
