const test=require('node:test');
const assert=require('node:assert/strict');
require('../portal/assets/distance-core.js');
require('../portal/assets/relics-core.js');
const {parse,armies,routes,assign}=global.AhirRelicCore;
const profile='Natars\n(WoW)(Capital)\t854\t(0|0)\nNatars 1|2\n493\t(1|2)\nWW Village\n(WoW) 238 (50|0)\n';
const entry=(name,coord)=>name+'\n('+name+')\t\t163\t('+coord+')\n';
test('profile parser ignores WW, Natar villages and sidebar, including unicode and unknown languages',()=>{
  const text=profile+entry('Eşsiz titan çizmesi','\u202d−5\u202c|7')+entry('Die Stiefel V','-1|3')+'My town\n(−102|−11)';
  const {items,duplicates}=parse(text+text);
  assert.equal(duplicates,2);
  assert.deepEqual(items.map(t=>t.key),['-5|7','-1|3']);
  assert.equal(items[0].size,'Eşsiz');
  assert.equal(items[1].name,'Die Stiefel V');
});
test('invalid and conflicting coordinates are excluded',()=>{
  const r=parse(entry('one','3|4')+entry('two','3|4')+entry('three','201|0'));
  assert.equal(r.invalid,2);assert.equal(r.items.length,0);
});
test('ambiguous Turkish names use numeral and match English size',()=>{
  const r=parse(entry('Büyük sığınak VI','3|4')+entry('Rivals slight confusion VI','4|4')+entry('Daha iyi casus IV','-4|4'));
  assert.deepEqual(r.items.map(t=>t.size),['Küçük','Küçük','Büyük']);
});
test('team sharing, manager override, personal isolation and speed',()=>{
  const troops={tribes:[{id:'romans',units:[{name:'Emperyan',a:70,di:40,dc:25,type:'infantry',v:7}]}]};
  const army={id:1,kullanici_adi:'Ali',x_koordinat:200,y_koordinat:0,irk:'Roma',asker_verileri:{Emperyan:100,_hero_boots:75},turnuva_yeri:20};
  const team={...army,group_id:'a',ekip_paylasimi:true,ekip_auto_saldiri:true};
  assert.equal(armies([team],true,troops).length,0);
  assert.equal(armies([{...team,ekip_paylasimi:false}],false,troops).length,0);
  assert.equal(armies([{...team,ekip_yonetici_saldiri:false}],false,troops).length,0);
  assert.deepEqual(armies([army],true,troops),armies([team],false,troops));
  const a=armies([army],true,troops);
  assert.equal(a[0].power,7000);
  const owned={...team,owner_id:'user'};
  const newer={...owned,id:2,son_guncelleme:'2026-12-01'};
  const other={...owned,id:3,x_koordinat:10,kullanici_adi:'Alias'};
  const available=armies([owned,newer,other],false,troops);
  assert.deepEqual(available.map(a=>a.id),['2','3']);
  assert.equal(available[0].player,available[1].player);
  const times=routes(a,[{x:-200,y:0},{x:157,y:0}],{hostname:'ts.x3.example'},global.AHIR_DISTANCE);
  assert.equal(times[0].d,1);assert.equal(times[1].seconds,Math.round(3600*(20+23/5.75)/14));
});
test('global assignment avoids greedy conflicts, also when one player has multiple armies',()=>{
  const pair=(player,key,seconds)=>({army:{player},item:{key},seconds});
  const sample=[pair('Ali','X',180),pair('Ali','Y',190),pair('Mehmet','X',120),pair('Mehmet','Y',320),pair('Mehmet','X',200)];
  for(const pairs of [sample,[...sample,pair('Veli','X',240),pair('Veli','Y',300)],[...sample,pair('Ali','Z',400),pair('Mehmet','Z',360)]]){
    assert.deepEqual(assign(pairs).map(p=>p.army.player+p.item.key+p.seconds).sort(),['AliY190','MehmetX120']);
  }
});

test('active relic tasks reserve both the member and target until arrival',()=>{
  const task={saldiri_turu:'Tılsım',varis_saati:'2026-12-31T12:00Z',atanan_uye_id:'ali',hedef_koordinat:'( -3 | 4 )'};
  const now=Date.parse(task.varis_saati);
  const pair=(owner,key)=>({army:{owner},item:{key}});
  const reserved=global.AhirRelicCore.reservations([task],now-1);
  assert.ok(reserved(pair('ali','1|2')));
  assert.ok(reserved(pair('veli','-3|4')));
  assert.ok(!reserved(pair('veli','1|2')));
  assert.ok(!global.AhirRelicCore.reservations([task],now)(pair('ali','-3|4')));
  assert.ok(!global.AhirRelicCore.reservations([{...task,saldiri_turu:'Savunma'}],now-1)(pair('ali','-3|4')));
});
