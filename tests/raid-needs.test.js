const test=require('node:test');
const assert=require('node:assert/strict');
require('../portal/assets/distance-core');
const {estimate,groupRoutes,summarize}=require('../portal/assets/raid-needs');
const {matchText,listChanges}=require('../portal/assets/native-raid');
const world={map_radius:200,speed:1};
const g={x:0,y:0,speed:10,minutes:60,arena:0,artefact:1};
const calc=(x,opts={},w=world)=>estimate(w,{...g,...opts},{x,y:0,amount:5});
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
  assert.equal(estimate(world,{...g,amount:99},groups[0].rows[0]).total,4);
  assert.ok(estimate(world,g,{x:1,y:2}).issue);
  assert.equal(summarize(world,groups[0]).total,10);
  assert.deepEqual(groups[0].lists.map(l=>[l.name,l.total]),[['Liste 1',4],['Liste 2',6]]);
  assert.equal(groupRoutes([village])[0].x,'');
  assert.equal(matchText(text.replace('(30|0)','(42|0)'),[village]).matches[0].routes[2].x,null);
});

test('closed folders, per-row amounts and missing values survive a JSON round trip',()=>{
  const text='Yağma listesi\nKuzey\nKapalı\n1/2 yağmalanıyor\nBaşlangıç (1)\nSon yağma\nHedef ekle 2/100\nHiçbir hedef seçilmedi\nBaşlangıç (1)\nAçık\n2/2 yağmalanıyor\nSon yağma\n\t\tBir\t308\t10\t\n2\n21:23:25\n7\n5.760\n\t\tİki\t729\t20\t4\nGüney\nÜçüncü\n1/1 yağmalanıyor\nSon yağma\n\t\tBir\t308\t20\t\n21:19:58\nKöylerin: 2/2\nKuzey\n(0|0)\nGüney\n(30|0)';
  const map=['Bir','İki'].map((village_name,i)=>({village_name,village_id:i+1,x:10*(i+1),y:0}));
  const p=matchText(text,map);
  const saved=listChanges([],p.matches,p.folders).payload;
  const groups=groupRoutes(JSON.parse(JSON.stringify(saved)));
  assert.deepEqual(groups.map(g=>g.name),['Kuzey','Güney']);
  assert.deepEqual(summarize(world,groups[0]),{total:20,done:2,expected:4,approx:0});
  assert.deepEqual(groups[0].lists.map(l=>l.name),['Kapalı','Açık']);
  assert.equal(groups[0].rows[0].population,308);
  assert.equal(summarize(world,groups[1]).done,0);
  assert.equal(groups[1].rows[0].amount,null);
  const direct=matchText(text,[]);
  assert.equal(summarize(world,groupRoutes(direct.reportRows,direct.folders)[0]).approx,2);
});
test('source is resolved by unique map name when sidebar is missing',()=>{
  const p=matchText('Kuzey\nAkşam\n1/1 yağmalanıyor\nSon yağma\n\t\tBir\t308\t10\t\n2\n21:23:25',[{village_name:'Kuzey',x:10,y:1},{village_name:'Bir',x:20,y:1,village_id:7}]);
  assert.equal(p.folders[0].x,10);
  assert.equal(p.matches[0].routes[0].amount,2);
});
