(function(root){
'use strict';
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i').trim();
function offset(a,b,r){
  const width=r*2+1;
  return ((a-b+r)%width+width)%width-r;
}
function distance(v,x,y,r){return Math.hypot(offset(v.x,x,r),offset(v.y,y,r));}
function day({date,villages}){
  const p=new Map(),a=new Map(),v=new Map();
  for(const row of villages){
    const {player_id:id,alliance_id:aid,population:pop,village_id:vid}=row;
    v.set(vid,row);
    if(!p.has(id))p.set(id,{id,name:row.player_name,aid,tag:row.alliance_tag,tribe:row.tribe,pop:0,rows:[],type:'p'});
    const player=p.get(id);
    player.pop+=pop;player.rows.push(row);
    if(!aid)continue;
    if(!a.has(aid))a.set(aid,{id:aid,name:row.alliance_tag,pop:0,rows:[],members:new Map(),type:'a'});
    const ally=a.get(aid);
    ally.members.set(id,player);ally.rows.push(row);ally.pop+=pop;
  }
  for(const group of [p,a]){
    let rank=0;
    for(const x of [...group.values()].sort((x,y)=>y.pop-x.pop||x.id-y.id)){
      x.rank=++rank;
      x.mean=Math.round(x.pop/(x.members?.size||1));
    }
  }
  return {date,p,a,v};
}
function activeCount(days,type,windowDays){
  const period=days.slice(-windowDays-1);
  if(period.length!==windowDays+1||period.some((d,i)=>i&&Date.parse(d.date)-Date.parse(period[i-1].date)!==86400000))return null;
  let count=0;
  for(const item of period.at(-1)[type].values()){
    const history=item.history.slice(-windowDays-1);
    if(history.some((pop,i)=>i&&history[i-1]!=null&&pop!=null&&pop>history[i-1]))count++;
  }
  return count;
}
function build(snapshots){
  const days=snapshots.map(day).sort((a,b)=>a.date.localeCompare(b.date));
  const events=[];
  let gaps=0;
  for(let i=1;i<days.length;i++){
    const prev=days[i-1],cur=days[i];
    if(Date.parse(cur.date)-Date.parse(prev.date)!==86400000){gaps++;continue;}
    function add(kind,from,to,village){
      events.push({date:cur.date,kind,from,to,village,
        keys:[...new Set([from,to].filter(Boolean).flatMap(p=>['p'+p.id,...(p.aid?['a'+p.aid]:[])]))]});
    }
    for(const [id,v] of cur.v){
      const old=prev.v.get(id),owner=cur.p.get(v.player_id);
      if(!old)add('Yeni köy',null,owner,v);
      else if(old.player_id!==v.player_id)add('El değiştirdi',prev.p.get(old.player_id),owner,v);
      else if(old.village_name!==v.village_name)add('Köy adı',prev.p.get(old.player_id),owner,v);
    }
    for(const [id,v] of prev.v)if(!cur.v.has(id))add('Haritadan çıktı',prev.p.get(v.player_id),null,v);
    for(const [id,player] of cur.p){
      const old=prev.p.get(id);
      if(old&&old.aid!==player.aid)add('Birlik geçişi',old,player);
      if(old&&old.name!==player.name)add('Oyuncu adı',old,player);
    }
  }
  const now=days.at(-1),first=days[0];
  for(const x of [...now.p.values(),...now.a.values()]){
    const old=days.length>1&&first[x.type].get(x.id);
    x.delta=old?x.pop-old.pop:null;
    x.rise=old?old.rank-x.rank:null;
    x.history=days.map(d=>d[x.type].get(x.id)?.pop??null);
    x.gains=x.losses=0;
  }
  for(const e of events)if(e.kind==='El değiştirdi'){
    for(const [who,key] of [[e.from,'losses'],[e.to,'gains']]){
      const p=now.p.get(who.id),a=now.a.get(who.aid);
      if(p)p[key]++;
      if(a&&e.from.aid!==e.to.aid)a[key]++;
    }
  }
  const active={players:activeCount(days,'p',3),alliances:activeCount(days,'a',1)};
  return {days,now,first,gaps,active,events:events.reverse()};
}
// Evaluate the whole account before applying the regional radius.
function accountActivity(days){
  const result=new Map();
  const [start,middle,end]=days.slice(-3);
  if(!end||Date.parse(end.date)-Date.parse(middle.date)!==86400000||
    Date.parse(middle.date)-Date.parse(start.date)!==86400000)return result;
  for(const [id,player] of end.p){
    const count=player.rows.length;
    let uncertain=start.p.get(id)?.rows.length!==count||middle.p.get(id)?.rows.length!==count;
    let growing=false;
    for(const v of player.rows){
      const a=start.v.get(v.village_id),b=middle.v.get(v.village_id);
      if(!a||!b||a.player_id!==id||b.player_id!==id||
        ![a.population,b.population,v.population].every(Number.isFinite)){
        uncertain=true;
        continue;
      }
      if(b.population>a.population||v.population>b.population){growing=true;break;}
    }
    result.set(id,growing?'active':uncertain?'unknown':'passive');
  }
  return result;
}
const api={build,norm,offset,distance,accountActivity};
if(typeof module!=='undefined')module.exports=api;else root.AtlasCore=api;
})(globalThis);
