(function(root){
'use strict';
const kinds=[
  [/mimar|architect/i,'Mimar'],[/titan/i,'Hız'],[/tahıl|diet/i,'Tahıl'],
  [/eğitmen|trainer/i,'Eğitim'],[/depo|storage/i,'Depo'],[/sığınak|confusion/i,'Sığınak'],
  [/casus|eagle/i,'Casus'],[/çılgın|fool/i,'Çılgın']
];
function identify(name){
  const kind=kinds.find(([re])=>re.test(name))?.[1]||'Diğer';
  const number=name.match(/\s(I|II|III|IV|V|VI|VII|VIII|IX|X)$/)?.[1];
  let size='';
  if(/unique|eşsiz/iu.test(name))size='Eşsiz';
  else if(/slight|küçük|hafif|daha büyük depo/iu.test(name))size='Küçük';
  else if(/great/iu.test(name))size='Büyük';
  else if(kind!=='Diğer'&&number)size=['I','II','III','IV'].includes(number)?'Büyük':'Küçük';
  return {kind,size};
}
function parse(text,radius=200){
  const clean=text.normalize('NFC').replace(/[\u061c\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'')
    .replace(/[−–－]/g,'-').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
  const lines=clean.split(/\r\n?|\n/).map(l=>l.trim().replace(/\s+/g,' ')).filter(Boolean);
  const found=new Map(), conflicts=new Set();
  let invalid=0,duplicates=0;
  for(let i=0;i<lines.length;i++){
    // The village name and the artefact in parentheses agree, independently of the interface language.
    const m=lines[i].match(/^(.*?)\((.+)\)\s*[\d., ]+\s*\(\s*(-?\d+)\s*\|\s*(-?\d+)\s*\)$/);
    if(!m)continue;
    const name=m[2].trim(), previous=m[1].trim()||lines[i-1];
    if(!name||name!==previous||/^(ww village|wow|natars?)$/i.test(name))continue;
    const x=Number(m[3]),y=Number(m[4]),key=x+'|'+y;
    if(Math.max(Math.abs(x),Math.abs(y))>radius||name.length>200){invalid++;continue;}
    if(conflicts.has(key))continue;
    if(found.has(key)){
      if(found.get(key).name===name)duplicates++;
      else {conflicts.add(key);found.delete(key);}
      continue;
    }
    found.set(key,{key,x,y,name,...identify(name)});
  }
  return {items:[...found.values()],invalid:invalid+conflicts.size,duplicates};
}
const tribes={Roma:'romans',Cermen:'teutons',Galya:'gauls',Hun:'huns','Mısır':'egyptians',Spartalı:'spartans',Viking:'vikings'};
const aliases={'Koçbaşı':['Koç'],'Toytatın Şimşeği':['Toytat'],'Tokmak Sallayan':['Tokmak'],'Balta Sallayan':['Balta'],
  'Equites Imperatoris':['İmparator'],'Equites Caesaris':['Sezar'],'Kopeş Savaşçısı':['Khopesh'],'Savaş Arabalı Reşef':['Resheph'],'Bozkır Atlısı':['Bozkır']};
function armies(rows,personal,troops){
  const latest=new Map();
  for(const a of rows){
    if(personal?a.group_id!=null:!a.ekip_paylasimi)continue;
    const key=a.x_koordinat+'|'+a.y_koordinat;
    if(!latest.has(key)||(Date.parse(a.son_guncelleme)||0)>(Date.parse(latest.get(key).son_guncelleme)||0))latest.set(key,a);
  }
  const results=[];
  for(const [coord,a] of latest){
    if(a.durum==='Pasif')continue;
    const data=a.asker_verileri||{},tribe=tribes[a.irk];
    const units=troops.tribes.find(t=>t.id===tribe)?.units||[];
    let power=0,defense=0,catapults=0;
    const speeds=[];
    for(const u of units){
      if(['scout','settler','hero'].includes(u.type))continue;
      const keys=u.type==='catapult'?['Manco','Mancınık','Trebüşe','Trebüșe','Ateş Mancınığı','Taş Mancınığı']:u.type==='chief'?['Reis']:aliases[u.name]||[];
      const count=Number(data[[u.name,u.id,...keys].find(k=>data[k]!=null)]);
      if(!(count>0))continue;
      power+=count*u.a;defense+=count*(u.di+u.dc)/2;
      if(u.type==='catapult')catapults=count;
      if(u.type!=='chief')speeds.push(u.v);
    }
    const attack=personal?(a.bireysel_ordu_turu?['attack','hybrid'].includes(a.bireysel_ordu_turu):power>=Math.round(defense)):
      (a.ekip_yonetici_saldiri??a.ekip_uye_saldiri??a.ekip_auto_saldiri);
    if(!attack||!speeds.length||!power)continue;
    const name=String(a.kullanici_adi||'').trim();
    results.push({id:String(a.id),owner:a.owner_id??null,player:(!personal&&a.owner_id)||name.normalize('NFC').toLowerCase()||coord,name,village:a.koy_adi,
      coord,from:[+a.x_koordinat,+a.y_koordinat],power,catapults,speed:Math.min(...speeds),arena:Number(a.turnuva_yeri)||0,
      boots:({25:1,50:2,75:3})[data._hero_boots]||0,tribe});
  }
  return results;
}
function routes(list,items,world,distance){
  const server=Number(world.speed||world.hostname?.match(/\.x(\d+)\./)?.[1]||1);
  const pairs=[];
  for(const army of list)for(const item of items){
    const trip=distance.calculate({from:army.from,to:[item.x,item.y],radius:world.map_radius||200,server,hero:true,mount:3,
      tribe:army.tribe,unitSpeed:army.speed,arena:army.arena,boots:army.boots,left:0,artefact:1});
    pairs.push({army,item,seconds:trip.out,d:trip.d});
  }
  return pairs.sort((a,b)=>a.seconds-b.seconds||b.army.power-a.army.power||a.d-b.d);
}
// Rectangular Hungarian assignment. Match the smaller side in full, then minimize total travel time.
function assign(pairs){
  const players=[...new Set(pairs.map(p=>p.army.player))],targets=[...new Set(pairs.map(p=>p.item.key))];
  const transposed=players.length>targets.length;
  const [rows,cols]=transposed?[targets,players]:[players,targets];
  const n=rows.length,m=cols.length;
  const matrix=new Map(rows.map(key=>[key,new Map()]));
  for(const pair of pairs){
    const [r,c]=transposed?[pair.item.key,pair.army.player]:[pair.army.player,pair.item.key];
    const row=matrix.get(r),old=row.get(c);
    if(!old||pair.seconds<old.seconds||(pair.seconds===old.seconds&&pair.army.power>old.army.power))row.set(c,pair);
  }
  const u=Array(n+1).fill(0),v=Array(m+1).fill(0),match=Array(m+1).fill(0),prev=Array(m+1).fill(0);
  for(let i=1;i<=n;i++){
    match[0]=i;
    let j=0;
    const min=Array(m+1).fill(Infinity),seen=new Set();
    do{
      seen.add(j);
      const k=match[j],row=matrix.get(rows[k-1]);
      let delta=Infinity,next=0;
      for(let c=1;c<=m;c++)if(!seen.has(c)){
        const cost=(row.get(cols[c-1])?.seconds??Infinity)-u[k]-v[c];
        if(cost<min[c]){min[c]=cost;prev[c]=j;}
        if(min[c]<delta){delta=min[c];next=c;}
      }
      if(!Number.isFinite(delta))throw Error('Eksik yol matrisi');
      for(let c=0;c<=m;c++)if(seen.has(c)){u[match[c]]+=delta;v[c]-=delta;}else min[c]-=delta;
      j=next;
    }while(match[j]);
    do{const c=prev[j];match[j]=match[c];j=c;}while(j);
  }
  return match.flatMap((i,c)=>c&&i?[matrix.get(rows[i-1]).get(cols[c-1])]:[]);
}
// Published orders reserve both ends of a route until their planned arrival.
function reservations(sent,now=Date.now()){
  const owners=new Set(),targets=new Set();
  for(const task of sent){
    if(task.saldiri_turu!=='Tılsım'||!(Date.parse(task.varis_saati)>now))continue;
    if(task.atanan_uye_id)owners.add(task.atanan_uye_id);
    targets.add(String(task.hedef_koordinat).replace(/[()\s]/g,''));
  }
  const reserved=p=>owners.has(p.army.owner)||targets.has(p.item.key);
  reserved.hasOwner=id=>owners.has(id);
  reserved.hasTarget=key=>targets.has(key);
  return reserved;
}
root.AhirRelicCore={parse,armies,routes,assign,reservations};
})(typeof window==='undefined'?globalThis:window);
