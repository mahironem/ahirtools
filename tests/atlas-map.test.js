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

test('click on an off-center tile only inspects it, even at the world seam',()=>{
  const c=camera(200),calls=[];
  c.viewport(1600,800);c.zoom(16);c.move(199,12);
  const canvas={setPointerCapture(){},hasPointerCapture(){return false;},addEventListener(){},getBoundingClientRect(){return {left:0,top:0,width:1600,height:800};}};
  bind(canvas,c,()=>{},(...args)=>calls.push(args),()=>{});
  const e={type:'pointerup',pointerId:1,button:0,isPrimary:true,clientX:1200,clientY:200};
  canvas.onpointerdown(e);canvas.onpointerup(e);
  assert.deepEqual(calls,[[true,-190,18]]);
  assert.deepEqual(c.state,{x:199,y:12,z:16});
});
test('wide and tall projections preserve square tiles and cursor zoom',()=>{
  for(const [w,h] of [[1600,800],[680,950],[1920,1080]]){
    const c=camera(200);c.viewport(w,h);
    const [x,y]=c.point(120/w,120/h);
    assert.ok(Math.abs(x+y)<1e-7);
    const anchor=c.point(-.31,.17);
    c.zoom(2,-.31,.17);
    c.point(-.31,.17).forEach((a,i)=>assert.ok(Math.abs(a-anchor[i])<1e-7));
    c.pan({...c.state},100/w,50/h);
    c.point(-.31+100/w,.17+50/h).forEach((a,i)=>assert.ok(Math.abs(a-anchor[i])<1e-7));
  }
});

test('coordinate labels stay inside the ruler without overlap at a wrapped seam',()=>{
  const {axisTicks}=require('../portal/assets/atlas-map.js');
  const c=camera(200);
  const ticks=axisTicks(200,50,x=>401+2*c.wrap(x-198),802,40);
  assert.ok(ticks.length>=6);
  assert.ok(ticks.every((t,i)=>t.pos>=20&&t.pos<=782&&(!i||t.pos-ticks[i-1].pos>=40)));
});

test('map excludes passive markers, lookup and influence while preserving active and uncertain accounts',()=>{
  const {mapVillages,territory}=require('../portal/assets/atlas-map.js');
  const {build,accountActivity}=require('../portal/assets/atlas-core.js');
  const row=(village_id,player_id,x,population=100)=>({village_id,player_id,x,y:0,population,alliance_id:1});
  const snapshot=(date,pop)=>({date,villages:[row(1,1,0),row(2,2,25),row(3,2,-25,pop)]});
  const latest=snapshot('2026-12-25',103);
  latest.villages.push(row(4,3,40));
  const db=build([snapshot('2026-12-23',100),snapshot('2026-12-24',104),latest]);
  const all=latest.villages,filtered=mapVillages(all,accountActivity(db.days));
  assert.deepEqual(filtered.rows.map(v=>v.village_id),[2,3,4]);
  assert.equal(filtered.locations.has('0|0'),false);
  const field=rows=>territory(101,rows.map(v=>({v,key:v.alliance_id,color:'#f04040',name:'A'})));
  const center=50*101+50;
  assert.equal(field(filtered.rows).power[center],0);
  assert.ok(field(mapVillages(all).rows).power[center]>0);
  assert.deepEqual(mapVillages(all,new Map()).rows,all);
});
