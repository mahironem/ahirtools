const test=require('node:test');
const assert=require('node:assert/strict');
const {indexHistory,matchText}=require('../portal/assets/native-raid');
const village=(id,player,pop)=>({village_id:id,player_id:player,population:pop,player_name:'Oyuncu',alliance_id:1,alliance_tag:'B',village_name:'Köy '+id,x:id,y:0});
test('actual Europe 11 sample has seven unchanged days for both villages',()=>{
  const days=Array.from({length:8},(_,i)=>({date:`2026-12-${12+i}`,villages:[village(17303,31,208),village(37424,31,89)]}));
  const index=indexHistory(days);assert.equal(index.inactive(days[7].villages[0],7,0,'player'),true);assert.equal(index.changes[7].get(37424),0);
});
test('player mode rejects growth in any village, village mode independently keeps unchanged village',()=>{
  const days=[{date:'2026-12-17',villages:[village(1,3,100),village(2,3,100)]},{date:'2026-12-18',villages:[village(1,3,90),village(2,3,110)]}];
  const index=indexHistory(days);assert.equal(index.inactive(days[1].villages[0],1,0,'player'),false);assert.equal(index.inactive(days[1].villages[0],1,0,'village'),true);
});
test('missing days and changed village ownership do not establish inactivity',()=>{
  const days=[{date:'2026-12-16',villages:[village(1,4,100)]},{date:'2026-12-18',villages:[village(1,3,100)]}];const idx=indexHistory(days);assert.equal(idx.inactive(days[1].villages[0],1,0,'player'),false);assert.equal(idx.inactive(days[1].villages[0],1,0,'village'),false);
});
test('clipboard matching recognizes tabular cells and flags ambiguous and unmatched lines',()=>{
 const vs=[{...village(1,1,10),village_name:'Ad'}, {...village(2,1,10),village_name:'Ad'}, {...village(3,1,10),village_name:'Yeni Köy',x:-2,y:5}];
 const r=matchText('Yeni Köy\t42\t12\nAd\n(-2|5)\nOyun menüsü',vs);assert.equal(r.matches.length,1);assert.equal(r.ambiguous.length,1);assert.equal(r.unknown.length,1);
});
test('whole Travian page only imports expanded target rows, never sidebar coordinates or news',()=>{
 const v=[{...village(1,1,10),village_name:'Hedef Köy',x:15,y:7},{...village(2,1,10),village_name:'Kendi Köyüm',x:40,y:40}];
 const copied='Birlik haberi (40|40)\n88/88 yağmalanıyor\nSon yağma\n\t\tHedef Köy\t288\t216.2\t\n2\n23:05:20\nKöylerin\nKendi Köyüm\n(40|40)';
 const r=matchText(copied,v);assert.equal(r.fullPage,true);assert.equal(r.targetRows,1);assert.equal(r.listCount,1);assert.deepEqual(r.matches.map(x=>x.village_id),[1]);
});
test('tribe helmets use the provided Roman, Teuton and Gaul assets with accessible labels',()=>{
  const {helmet}=require('../portal/assets/native-raid');
  const fs=require('node:fs');
  for(const [id,file,label] of [[1,'roma','Romalılar'],[2,'cermen','Cermenler'],[3,'galya','Galyalılar']]){
    const src='/portal/assets/tribes/'+file+'.png';
    assert.ok(helmet(id).includes('src="'+src+'"'));
    assert.ok(helmet(id).includes('alt="'+label+'"'));
    assert.ok(fs.existsSync(__dirname+'/..'+src));
  }
  assert.match(helmet(5),/Natar/);
});
test('single farm list compares village IDs, deduplicates and drops transient map fields',()=>{
 const {listChanges}=require('../portal/assets/native-raid');
 const a=village(1,10,100),b=village(2,20,200),c=village(3,30,300);
 const first=listChanges([], [a,a,b]);
 assert.equal(first.payload.length,2);
 assert.equal(first.removed.length,0);
 const diff=listChanges(first.payload,[b,c,c]);
 assert.deepEqual(diff.added,[c]);
 assert.deepEqual(diff.removed,[first.payload[0]]);
 assert.deepEqual(diff.payload.map(v=>v.village_id),[2,3]);
 assert.equal('player_name' in diff.payload[0],false);
 assert.equal(listChanges(first.payload,[]).payload.length,0);
});
