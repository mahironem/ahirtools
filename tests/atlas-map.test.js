const test=require('node:test');
const assert=require('node:assert/strict');
const {camera,bind,layer}=require('../portal/assets/atlas-map.js');
test('drag right and down holds the grabbed tile under the pointer at each scale',()=>{
  for(const z of [1,2,4,8,16]){
    const c=camera(200);
    c.zoom(z);c.move(190,190);
    const start={...c.state},tile=c.point(-.25,-.25);
    c.pan(start,.13,.21);
    assert.ok(c.state.x<190);
    const after=c.point(-.12,-.04);
    after.forEach((a,i)=>assert.ok(Math.abs(a-tile[i])<1e-8));
    c.zoom(.5,-.12,-.04);
    c.point(-.12,-.04).forEach((a,i)=>assert.ok(Math.abs(a-tile[i])<1e-8));
  }
});
test('pointer capture releases safely, a drag does not trigger a click or round to a tile',()=>{
  const canvas={setPointerCapture(){},hasPointerCapture(){return true;},releasePointerCapture(){},addEventListener(){},getBoundingClientRect(){return {left:0,top:0,width:802,height:802};}};
  const c=camera(200),calls=[];
  const old=global.requestAnimationFrame;
  try{
    global.requestAnimationFrame=()=>1;
    bind(canvas,c,()=>{},click=>calls.push(click),()=>{});
    const e={pointerId:1,button:0,isPrimary:true,clientX:40,clientY:40};
    canvas.onpointerdown(e);
    canvas.onpointermove({...e,clientX:141,clientY:93});
    assert.ok(Math.abs(c.state.x+50.5)<1e-8&&Math.abs(c.state.y-26.5)<1e-8);
    canvas.onpointerup({...e,type:'pointerup',clientX:141,clientY:93});
    canvas.onlostpointercapture(e);
    assert.deepEqual(calls,[false]);
    canvas.onpointerdown(e);canvas.onpointerup({...e,type:'pointerup'});
    assert.deepEqual(calls,[false,true]);
  }finally{global.requestAnimationFrame=old;}
});
test('visible players override alliance markers without duplicating villages',()=>{
  const v={player_id:5,alliance_id:1},a={visible:true},p={visible:true},layers=new Map([['a1',a],['p5',p]]);
  assert.equal(layer(v,layers),p);
  p.visible=false;assert.equal(layer(v,layers),a);
  a.visible=false;assert.equal(layer(v,layers),undefined);
});
