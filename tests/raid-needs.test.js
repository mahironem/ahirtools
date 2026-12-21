const test=require('node:test');
const assert=require('node:assert/strict');
require('../portal/assets/distance-core');
const {estimate,groupRoutes}=require('../portal/assets/raid-needs');
const {matchText,listChanges}=require('../portal/assets/native-raid');
const world={map_radius:200,speed:1};
const g={x:0,y:0,speed:10,minutes:60,amount:5,arena:0,artefact:1,useList:true};
const calc=(x,opts={},w=world)=>estimate(w,{...g,...opts},{x,y:0});
test('exact returns, partial waves and invalid coordinates',()=>{
  assert.deepEqual(calc(10),{distance:10,out:3600,seconds:7200,waves:2,amount:5,total:10});
  assert.equal(calc(10,{minutes:30}).total,20);
  assert.equal(calc(11).total,15);
  assert.ok(calc(0).issue&&calc(1,{x:''}).issue&&calc(2,{minutes:0}).issue);
});
test('world multiplier, edge wrap, tournament square and artefact',()=>{
  assert.equal(calc(-200,{x:200}).distance,1);
  assert.equal(calc(20,{arena:20}).out,7200);
  assert.equal(calc(40,{arena:5}).out,10800);
  assert.equal(calc(40,{arena:5,artefact:2}).out,5400);
  assert.equal(calc(40,{arena:5,artefact:2},{...world,speed:3}).out,2700);
});
test('two sources, one target, folder changes and clipboard quantities',()=>{
  const village={x:10,y:0,village_id:7,village_name:'Köy'};
  const text='A\nListe 1\n1/1 yağmalanıyor\nSon yağma\n\t\tKöy\t300\t10\t\n2\n21:59:03\nBaşlangıç (1)\nListe 2\n1/1 yağmalanıyor\nSon yağma\n\t\tKöy\t300\t10\t\n3\n21:09:03\nB\nListe 3\n1/1 yağmalanıyor\nSon yağma\n\t\tKöy\t300\t20\t\n5\n21:59:00\nKöylerin: 2/2\nA\n(0|0)\nB\n(30|0)';
  const {payload}=listChanges([],matchText(text,[village]).matches);
  assert.equal(payload.length,1);
  assert.equal(village.routes,undefined);
  const groups=groupRoutes(payload);
  assert.equal(groups.length,2);
  assert.deepEqual(groups.map(source=>source.rows.map(row=>estimate(world,{...g,...source},row).total)),[[4,6],[20]]);
  assert.equal(estimate(world,{...g,useList:false},groups[0].rows[0]).total,10);
  assert.equal(groupRoutes([village])[0].x,'');
  assert.equal(matchText(text.replace('(30|0)','(42|0)'),[village]).matches[0].routes[2].x,null);
});
