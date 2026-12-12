((root,factory)=>{
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.AhirArmyPaste=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
  'use strict';
  const bidi=/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
  const clean=value=>String(value??'').replace(bidi,'').replace(/\u00a0/g,' ').trim().normalize('NFC');
  const key=value=>clean(value).toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]/gu,'');
  const aliases=new Map([['kasif','Casus'],['kesif','Casus'],['trebuse','Mancınık'],['trebuseh','Mancınık'],['trebuchet','Mancınık'],['kocbasi','Koçbaşı'],['yerlesimci','Göçmen'],['kahraman','Kahraman']].map(([k,v])=>[key(k),v]));
  function parse(text,unitNames=[]){
    const lines=String(text??'').replace(/\r/g,'').split('\n');
    const expected=new Map([...unitNames,'Kahraman'].map(name=>[key(name),name]));
    let headerIndex=-1,header=[];
    for(let i=0;i<lines.length;i++){
      const cells=lines[i].split('\t').map(clean);
      if(key(cells[0])!=='koy'&&key(cells[0])!=='village')continue;
      const labels=cells.slice(1),mapped=labels.map(label=>expected.get(key(label))||aliases.get(key(label))||null);
      if(mapped.filter(Boolean).length>=3){headerIndex=i;header=[cells[0],...mapped];break;}
    }
    if(headerIndex<0)throw new Error('Köy ve asker sütun başlıklarını içeren sekmeli tablo bulunamadı. Travian sayfasında tümünü kopyalayıp buraya yapıştırın.');
    const unknown=[];
    for(let c=1;c<header.length;c++)if(!header[c])unknown.push(lines[headerIndex].split('\t').map(clean)[c]);
    if(unknown.length)throw new Error('Tanınmayan asker sütunu: '+unknown.join(', '));
    if(new Set(header.slice(1).map(key)).size!==header.length-1)throw new Error('Aynı asker sütunu birden fazla kez bulundu.');
    const rows=[];
    for(let i=headerIndex+1;i<lines.length;i++){
      const cells=lines[i].split('\t').map(clean),villageName=cells[0];
      if(!villageName)continue;
      if(['toplam','total'].includes(key(villageName)))break;
      if(cells.length<header.length)continue;
      const troops={};
      for(let c=1;c<header.length;c++){
        const value=clean(cells[c]).replace(/[^0-9]/g,'');
        if(!value)throw new Error('“'+villageName+'” köyünde '+header[c]+' sayısı okunamadı.');
        const count=Number(value);
        if(!Number.isSafeInteger(count)||count<0||count>10000000)throw new Error('Geçersiz asker sayısı: '+villageName+' / '+header[c]);
        troops[header[c]]=count;
      }
      rows.push({villageName,asker_verileri:troops});
    }
    if(!rows.length)throw new Error('Köy tablosunda aktarılabilir satır bulunamadı.');
    if(rows.length>100)throw new Error('Bir aktarımda en fazla 100 köy destekleniyor.');
    const duplicates=rows.map(r=>key(r.villageName)).filter((name,index,list)=>list.indexOf(name)!==index);
    if(duplicates.length)throw new Error('Kopyalanan tabloda yinelenen köy adı var; aktarım güvenli biçimde durduruldu.');
    return {rows,units:header.slice(1),missingUnits:[...expected.values()].filter(name=>!header.slice(1).some(v=>key(v)===key(name)))};
  }
  function attachPlayerName(villages,playerName){
    const name=clean(playerName);
    if(!name)throw new Error('Bağlı Travian oyuncu adı bulunamadı. Panelim bölümündeki eşleşmeyi yenile.');
    return villages.map(v=>({...v,player_name:name}));
  }
  return {parse,normalizeName:value=>key(value),attachPlayerName};
});
