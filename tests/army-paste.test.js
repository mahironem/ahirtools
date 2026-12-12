const test=require('node:test');
const assert=require('node:assert/strict');
const {parse,normalizeName,attachPlayerName}=require('../portal/assets/army-paste.js');

const gaulUnits=['Phalanx','Kılıçlı','Casus','Toytatın Şimşeği','Druyid','Heduan','Koçbaşı','Mancınık','Kabile Reisi','Göçmen'];
const sample=[
  'Ayarlar\nKöy görünümü\nKöy\tPhalanx\tKılıçlı\tKâşif\tToytatın Şimşeği\tDruyid\tHeduan\tKoçbaşı\tTrebüşe\tKabile Reisi\tYerleşimci\tKahraman',
  '1.Test Merkez\t0\t‭60.960‬\t259\t36.652\t58\t154\t2.511\t4.746\t3\t0\t1',
  '2.Test İkinci\t1\t37.319\t157\t20.168\t0\t0\t2.765\t3.333\t0\t3\t0',
  'Toplam\t1\t98.279\t416\t56.820\t58\t154\t5.276\t8.079\t3\t3\t1',
  'Profil ve köy listesi'
].join('\n');

test('parses all troop columns in the pasted Travian village table',()=>{
  const result=parse(sample,gaulUnits);
  assert.deepEqual(result.rows.map(row=>row.villageName),['1.Test Merkez','2.Test İkinci']);
  assert.equal(result.rows[0].asker_verileri['Kılıçlı'],60960);
  assert.equal(result.rows[0].asker_verileri.Casus,259);
  assert.equal(result.rows[0].asker_verileri.Mancınık,4746);
  assert.equal(result.rows[0].asker_verileri.Kahraman,1);
  assert.deepEqual(result.missingUnits,[]);
});

test('normalizes invisible direction marks and Turkish village names',()=>{
  assert.equal(normalizeName('\u202e4.İkinci Köy\u202c'),normalizeName('4.İkinci Köy'));
});

test('adds the linked player name required by the army save RPC',()=>{
  assert.deepEqual(attachPlayerName([{village_name:'Test Köyü',x:1,y:2}],'Oyuncu'),[{village_name:'Test Köyü',x:1,y:2,player_name:'Oyuncu'}]);
  assert.throws(()=>attachPlayerName([{village_name:'Test Köyü'}],''),/oyuncu adı bulunamadı/);
});

test('rejects duplicate village names rather than risking a wrong coordinate',()=>{
  const duplicate=sample.replace('2.Test İkinci','1.Test Merkez');
  assert.throws(()=>parse(duplicate,gaulUnits),/yinelenen köy adı/);
});

test('rejects pasted content with no recognizable troop table',()=>{
  assert.throws(()=>parse('Privacy settings\nVillage overview',gaulUnits),/sekme/);
});
