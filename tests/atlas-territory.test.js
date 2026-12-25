const test=require('node:test');
const assert=require('node:assert/strict');
const {territory}=require('../portal/assets/atlas-map.js');
const dot=(x,y,key='A',color='#ff0000')=>({v:{x,y},key,color,name:key});
const at=(x,y)=>(20-y)*41+20+x;
test('intensity fades away and wraps across both world edges',()=>{
  const {power}=territory(41,[dot(20,20)]);
  assert.ok(power[at(20,20)]>power[at(-20,20)]);
  assert.equal(power[at(-20,20)],power[at(20,-20)]);
  assert.ok(power[at(-20,-20)]>0);
  assert.equal(power[at(0,0)],0);
});
test('one shared region and one label for a coalition',()=>{
  const {labels,power}=territory(41,[dot(-1,0),dot(1,0),dot(15,10)]);
  assert.equal(labels.length,1);
  assert.equal(labels[0].count,3);
  assert.equal(labels[0].v.y,0);
  assert.ok(power[at(0,0)]>power[at(15,10)]);
});
test('dominant group wins independently of input order, empty areas remain clear',()=>{
  const dots=[dot(-3,0),dot(3,0,'B','#ffff00')];
  for(const rows of [dots,[...dots].reverse()]){
    const {colors,owner}=territory(41,rows);
    assert.equal(colors[owner[at(-2,0)]],'#ff0000');
    assert.equal(colors[owner[at(2,0)]],'#ffff00');
    assert.equal(colors[owner[at(0,0)]],'#ff0000');
    assert.equal(owner[at(0,10)],0);
  }
});
test('label favors a broad settlement over an isolated dense outpost',()=>{
  const dots=[dot(-40,0),dot(-40,1),dot(-39,0)];
  for(let x=10;x<=30;x+=5)for(let y=-10;y<=10;y+=5)dots.push(dot(x,y));
  assert.equal(territory(101,dots).labels[0].v.x,20);
});
