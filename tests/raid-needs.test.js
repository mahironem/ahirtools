const test=require('node:test');
const assert=require('node:assert/strict');
require('../portal/assets/distance-core');
const {estimate,unitNeeds,groupRoutes,summarize,attachUnits,catalog,iconUnit}=require('../portal/assets/raid-needs');
const {matchText,listChanges}=require('../portal/assets/native-raid');
const world={map_radius:200,speed:1};
const g={x:0,y:0,minutes:60,arena:0,artefact:1};
const calc=(x,opts={},w=world)=>estimate(w,{...g,...opts},{x,y:0,amount:5,speed:10});
test('exact returns, partial waves and invalid coordinates',()=>{
  assert.deepEqual(calc(10),{distance:10,out:3600,back:3600,seconds:7200,waves:2,amount:5,total:10});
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
  for(const group of groups)for(const row of group.rows)row.speed=10;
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
  for(const group of groups)for(const row of group.rows)row.speed=10;
  assert.deepEqual(groups.map(g=>g.name),['Kuzey','Güney']);
  assert.deepEqual(summarize(world,groups[0]),{total:20,done:2,expected:4,approx:0});
  assert.deepEqual(groups[0].lists.map(l=>l.name),['Kapalı','Açık']);
  assert.equal(groups[0].rows[0].population,308);
  assert.equal(summarize(world,groups[1]).done,0);
  assert.equal(groups[1].rows[0].amount,null);
  const direct=matchText(text,[]);
  for(const v of direct.reportRows)v.routes[0].speed=10;
  assert.equal(summarize(world,groupRoutes(direct.reportRows,direct.folders)[0]).approx,2);
});
test('source is resolved by unique map name when sidebar is missing',()=>{
  const p=matchText('Kuzey\nAkşam\n1/1 yağmalanıyor\nSon yağma\n\t\tBir\t308\t10\t\n2\n21:23:25',[{village_name:'Kuzey',x:10,y:1},{village_name:'Bir',x:20,y:1,village_id:7}]);
  assert.equal(p.folders[0].x,10);
  assert.equal(p.matches[0].routes[0].amount,2);
});

global.window={};
require('../portal/assets/troops-data');
const db=catalog(window.AHIR_TROOPS.tribes);
delete global.window;
test('unit icons and names use tribe-specific game speeds',()=>{
  for(const [code,speed] of [[22,6],[24,19],[25,16],[26,13],[11,7],[12,7]]){
    assert.equal(iconUnit({getAttribute:name=>name==='class'?'unit u'+code:null},db).v,speed);
  }
  assert.equal(iconUnit({getAttribute:name=>name==='alt'?'Kılıçlı':null},db).v,6);
});
test('mixed targets use their own speed and skip unknown units without a group fallback',()=>{
  const text='Kuzey\nKarma\n3/3 yağmalanıyor\nSon yağma\n\t\tBir\t308\t10\tKılıçlı 2\n\t\tİki\t729\t10\tToytatın Şimşeği 3\n\t\tÜç\t300\t10\t5';
  const p=matchText(text,[]);
  attachUnits(p.reportRows,[],db);
  const [group]=groupRoutes(p.reportRows,p.folders);
  assert.equal(summarize(world,group).total,14);
  assert.deepEqual(group.rows.map(r=>r.speed),[6,19,undefined]);
  assert.equal(group.rows[2].result.issue,'Birlik türü okunamadı');
  group.minutes=30;
  assert.equal(summarize(world,group).total,23);
});
test('same destination across lists is aligned in order only if all rows matched',()=>{
  const row=()=>({village_name:'A',routes:[{population:15,distance:10}]});
  const targets=[row(),row()];
  const record=speed=>({name:'A',population:15,distance:10,troops:[{amount:2,speed}]});
  attachUnits(targets,[record(19)],db);
  assert.ok(targets.every(v=>!v.routes[0].speed));
  attachUnits(targets,[record(19),{...record(16),troops:[{amount:2,speed:16},{amount:5,speed:6}]}],db);
  assert.deepEqual(targets.map(v=>[v.routes[0].speed,v.routes[0].amount]),[[19,2],[6,7]]);
});

test('Travian farm list tribe and troop slot classes resolve to their local tribe units',()=>{
  const read=classes=>iconUnit({getAttribute:k=>k==='class'?classes:null},db);
  for(const [classes,name,v] of [
    ['unit_small tribe3 t4','Toytatın Şimşeği',19],['t2 unit_small tribe3','Kılıçlı',6],
    ['unit_small tribe3 t5','Druyid',16],['unit_small tribe3 t6','Heduan',13],
    ['unit_small tribe2 t1','Tokmak Sallayan',7],['unit_small tribe2 t2','Mızrakçı',7],
    ['unit_small tribe1 t10','Göçmen',5]]){
    const unit=read(classes);
    assert.equal(unit.name,name);
    assert.equal(unit.v,v);
  }
  assert.equal(read('unit_small tribe3 t11'),undefined);
  assert.equal(read('unit_small t4'),undefined);
  const result=estimate(world,g,{x:19,y:0,speed:read('unit_small tribe3 t4').v,amount:2});
  assert.deepEqual([result.out,result.back,result.seconds,result.waves,result.total],[3600,3600,7200,2,4]);
});

test('mixed farm lists keep per-type counts isolated by origin, arena and artefact',()=>{
  function target(x,folderId,units){
    const troops=units.map(([code,amount])=>{
      const u=db.ids.get(code);
      return {name:u.name,speed:u.v,amount};
    });
    return {x,y:0,routes:[{folderId,troops,speed:Math.min(...troops.map(u=>u.speed)),amount:troops.reduce((n,u)=>n+u.amount,0)}]};
  }
  const groups=groupRoutes([
    target(38,0,[[24,2]]),target(18,0,[[22,3]]),
    target(60,1,[[24,1],[22,2]]),target(58,2,[[25,4]])
  ],[0,1,2].map(id=>({id,x:id===2?10:0,y:0,name:String(id)})));
  const [a,b]=groups;
  const counts=rows=>Object.fromEntries(unitNeeds(rows).map(u=>[u.name,u.count]));
  const verify=(arena,artefact,fast,short,slow)=>{
    Object.assign(a,{arena,artefact});
    const summary=summarize(world,a);
    assert.deepEqual(counts(a.lists[0].rows),{'Toytatın Şimşeği':fast*2,'Kılıçlı':short*3});
    assert.deepEqual(counts(a.lists[1].rows),{'Toytatın Şimşeği':slow,'Kılıçlı':slow*2});
    const village={'Toytatın Şimşeği':fast*2+slow,'Kılıçlı':short*3+slow*2};
    assert.deepEqual(counts(a.rows),village);
    assert.equal(summary.total,Object.values(village).reduce((n,v)=>n+v));
    assert.deepEqual(counts(groups.flatMap(g=>g.rows)),{...village,Druyid:24});
  };
  summarize(world,b);
  // Expected simultaneous departures for 38, 18 and 60 fields at 60 min intervals.
  verify(0,1,4,6,20);
  verify(20,1,3,6,10);
  verify(0,1.5,3,4,14);
  verify(20,1.5,2,4,7);
  b.artefact=2;
  summarize(world,b);
  assert.deepEqual(counts(b.rows),{Druyid:12});
  assert.deepEqual(counts(a.rows),{'Toytatın Şimşeği':11,'Kılıçlı':26});
});
