(function(root){
'use strict';
const {distance,offset}=typeof module==='undefined'?root.AtlasCore:require('./atlas-core.js');
const colors=['#22c8b1','#ffac54','#9691ff','#5aaefa','#f37996','#a9d453','#e879f9','#facc15'];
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
function analyze({all,events,days,x,y,range,radius,groups,hidePassive=false,activity}){
  const measure=v=>distance(v,x,y,radius);
  const inside=v=>measure(v)<=range;
  const index=new Map(),byAlliance=new Map(),byGroup=new Map();
  groups.forEach((g,i)=>{
    for(const [key] of g.members)index.set(key,i);
    byGroup.set(i,{...g,id:i,count:0,pop:0});
  });
  const group=v=>index.get('p'+v.player_id)??index.get('a'+v.alliance_id)??-1;
  const states=hidePassive?(activity||accountActivity(days)):null;
  const visible=v=>inside(v)&&states?.get(v.player_id)!=='passive';
  const rows=all.filter(visible);
  const players=new Set();
  let pop=0,capitals=0;
  function count(map,id,name,v){
    if(!map.has(id))map.set(id,{id,name,count:0,pop:0,color:'#8497ae'});
    const item=map.get(id);
    item.count++;item.pop+=v.population;
  }
  for(const v of rows){
    players.add(v.player_id);
    pop+=v.population;
    if(v.is_capital)capitals++;
    count(byAlliance,v.alliance_id,v.alliance_id?v.alliance_tag:'Birliksiz',v);
    count(byGroup,group(v),'Grupsuz',v);
  }
  const changes=events.filter(e=>e.village&&['Yeni köy','El değiştirdi','Haritadan çıktı'].includes(e.kind)&&visible(e.village));
  const hasHistory=days.some((d,i)=>i&&Date.parse(d.date)-Date.parse(days[i-1].date)===86400000);
  const ids=kind=>new Set(changes.filter(e=>e.kind===kind).map(e=>e.village.village_id));
  const sorted=m=>[...m.values()].sort((a,b)=>b.count-a.count||b.pop-a.pop);
  sorted(byAlliance).forEach((a,i)=>{if(a.id)a.color=colors[i%colors.length];});
  return {rows,measure,players:players.size,pop,capitals,group,byAlliance,byGroup,changes,hasHistory,
    alliances:sorted(byAlliance),groups:sorted(byGroup),fresh:ids('Yeni köy'),taken:ids('El değiştirdi'),lost:ids('Haritadan çıktı')};
}
function mount({el,world,user,all,days,events,radius,esc,metric,ico,n,feed,period,gaps,icons,refresh}){
  const q=s=>el.querySelector(s),head=q('.rg-center'),body=q('.rg-results');
  const mapUrl='/portal/harita/dunya-haritasi/';
  const axis=k=>`<label class="at-short">${k.toUpperCase()}<input name="${k}" type="number" required min="-${radius}" max="${radius}" value="0"></label>`;
  head.innerHTML=`<div class="at-bar"><b>${ico('radar')} Tarama merkezi</b><a href="${mapUrl}" data-region-map>${ico('map')} Haritada aç</a></div>
    <div class="rg-tools">${axis('x')}${axis('y')}<label class="at-short">Yarıçap<input name="range" type="number" min="0" step="any" max="${Math.ceil(radius*Math.SQRT2)}" value="20" required></label>
    <div class="rg-picks">${[5,10,20,30,50].filter(r=>r<=radius).map(r=>`<button data-km="${r}">${r}</button>`).join('')}</div>
    <button type="button" data-hide-passive aria-pressed="false">Pasif hesapları gizle</button>
    <button data-pin>${ico('pin')} Başlangıç olarak kaydet</button></div>
    <small>Son iki günde hiçbir köyünde nüfus artışı olmayan hesaplar gizlenir. Bölge dışındaki köyler de hesaba katılır. Geçmişi yetersiz hesaplar görünür kalır.</small>
    <small role="status"></small>`;
  const inputs=[...head.querySelectorAll('input')],values=()=>inputs.map(i=>i.valueAsNumber);
  const toggle=q('[data-hide-passive]'),activity=accountActivity(days);
  let groups=[],settings,key,report,filter='',previous,error='';
  function save(){
    try{localStorage.setItem(key,JSON.stringify(settings));return true;}
    catch{head.querySelector('[role=status]').textContent='Tarayıcı ayarları kaydetmeye izin vermedi.';return false;}
  }
  function account(id){
    key='ahir:region:1:'+world.id+':'+(id||'guest');
    groups=[];settings={};previous=null;filter='';error='';
    try{
      groups=root.AtlasGroups.decode(localStorage.getItem(root.AtlasGroups.storeKey(world.id,id)));
      settings=JSON.parse(localStorage.getItem(key)||'{}')||{};
      if(typeof settings!=='object'||Array.isArray(settings))settings={};
    }catch{error='Kayıtlar okunamadı. Tarayıcı depolamasını kontrol et.';}
    toggle.setAttribute('aria-pressed',settings.hidePassive===true);
    let center=Array.isArray(settings.center)&&settings.center.length===3?settings.center.slice():[0,0,20];
    const params=new URLSearchParams(location.search);
    if(params.get('mapWorld')===world.id&&['x','y'].every(k=>/^-?\d+$/.test(params.get(k))&&Math.abs(+params.get(k))<=radius)){
      center[0]=+params.get('x');center[1]=+params.get('y');
    }
    inputs.forEach((input,i)=>{input.value=center[i];if(!input.validity.valid)input.value=input.defaultValue;});
    head.querySelector('[role=status]').textContent=error;
  }
  account(user);
  head.oninput=()=>{head.querySelector('[role=status]').textContent=error;filter='';refresh();};
  function valid(){
    const ok=inputs.every(i=>i.validity.valid);
    for(const node of [body,q('.at-controls'),q('.at-list')])node.hidden=!ok;
    if(!ok)head.querySelector('[role=status]').textContent='Geçerli koordinat ve yarıçap gir.';
    return ok;
  }
  const dot=g=>`<i class="rg-dot" style="--tone:${g.color}"></i>${esc(g.name)}`;
  const percent=count=>report.rows.length?'%'+n(100*count/report.rows.length):'—';
  function matches(v){
    if(!filter)return true;
    if(filter==='fresh'||filter==='taken')return report[filter].has(v.village_id);
    return filter==='alliances'+v.alliance_id;
  }
  function chart(x,y,range){
    const canvas=q('.rg-plot'),ctx=canvas.getContext('2d'),unit=145/Math.max(1,range);
    ctx.scale(2,2);ctx.translate(170,170);
    ctx.strokeStyle='#435e76';ctx.lineWidth=.7;
    for(const r of [48,97,145]){
      ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.stroke();
    }
    ctx.beginPath();ctx.moveTo(-145,0);ctx.lineTo(145,0);ctx.moveTo(0,-145);ctx.lineTo(0,145);ctx.stroke();
    ctx.fillStyle='#c6deef';ctx.font='bold 12px system-ui';ctx.textAlign='center';
    for(const [label,u,v] of [['K',0,-152],['G',0,161],['B',-158,4],['D',158,4]])ctx.fillText(label,u,v);
    const points=[],size=Math.max(1.4,Math.min(5,unit*.41));
    for(const v of report.rows){
      const u=offset(v.x,x,radius)*unit,w=-offset(v.y,y,radius)*unit;
      const item=report.byAlliance.get(v.alliance_id);
      ctx.fillStyle=matches(v)?item.color:'#354b61';ctx.beginPath();ctx.arc(u,w,size,0,2*Math.PI);ctx.fill();
      if(v.is_capital&&matches(v)){ctx.strokeStyle='white';ctx.lineWidth=1;ctx.stroke();}
      points.push({u,w,v});
    }
    ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.strokeRect(-7,-7,14,14);
    const hint=q('.rg-hint'),initial=hint.textContent;
    function nearest(e){
      const rect=canvas.getBoundingClientRect(),u=(e.clientX-rect.left)*340/rect.width-170,w=(e.clientY-rect.top)*340/rect.height-170;
      let best=8,hit;
      for(const pt of points){const d=Math.hypot(pt.u-u,pt.w-w);if(d<best){best=d;hit=pt.v;}}
      return hit;
    }
    canvas.onpointermove=e=>{
      const v=nearest(e);
      hint.textContent=v?`${v.village_name} (${v.x}|${v.y}) · ${v.player_name} · ${n(v.population)} nüfus`:initial;
      canvas.style.cursor=v?'pointer':'default';
    };
    canvas.onpointerleave=()=>hint.textContent=initial;
    canvas.onclick=e=>{const v=nearest(e);if(v){inputs[0].value=v.x;inputs[1].value=v.y;head.oninput();}};
  }
  function panel(){
    const [x,y,range]=values();
    const {rows,pop,players,capitals,fresh,taken,lost,changes,hasHistory}=report;

    const button=(k,label)=>`<button data-slice="${k}" aria-pressed="${filter===k}">${label}</button>`;
    const eventButton=(key,title,ids)=>hasHistory?button(key,title+' · '+n(ids.size)):title+' —';
    q('[data-region-map]').href=mapUrl+'?mapWorld='+world.id+'&pos='+x+'%7C'+y;
    for(const b of head.querySelectorAll('[data-km]'))b.setAttribute('aria-pressed',+b.dataset.km===range);
    body.innerHTML=`<div class="at-stats">${metric('training-building','Köy · '+n(range)+' kare',n(rows.length))}${metric('population','Nüfus',n(pop))}${metric('hero-weapon','Oyuncu',n(players))}${metric('infantry-defense','Merkez köy',n(capitals))}</div>
      <div class="rg-grid">
      <section class="at-card rg-radar"><div class="at-bar"><b>${ico('locate-fixed')} Bölge (${x}|${y})</b><small>${n(range)} kare</small></div>
      <canvas class="rg-plot" width="680" height="680" aria-label="Bölgedeki köyler"></canvas>
      <small class="rg-hint">Beyaz halka merkez köyü gösterir. Bir köye tıklayarak çevresini tara.</small></section>
      <section class="at-card rg-share"><div class="at-bar"><b>${ico('chart-no-axes-combined')} Köy payı</b>
      <small>Birlikler · ${report.alliances.filter(a=>a.id).length}</small></div>
      <div class="rg-ranks">${report.alliances.map(item=>{
        const k='alliances'+item.id;
        return `<div class="rg-row"><button data-slice="${k}" aria-pressed="${filter===k}" title="Köy listesinde filtrele">
          <span>${dot(item)}</span><small>${n(item.count)} köy · ${n(item.pop)} nüfus</small><strong>${percent(item.count)}</strong>
          <i><i style="width:${100*item.count/(rows.length||1)}%;background:${item.color}"></i></i></button></div>`;
      }).join('')||'<p class="at-empty">Bu alanda köy yok.</p>'}</div>
      <small>Pay, taramada görünen köyler üzerinden hesaplanır. Listeyi süzmek için bir satır seç.</small>
      </section></div>
      <section class="at-card rg-log"><div class="at-bar"><b>${ico('activity')} Bölge hareketleri</b><small>${period}${gaps?' · Eksik günler hariç':''}</small>
      ${eventButton('fresh','Yeni köy',fresh)}${eventButton('taken','El değiştiren',taken)}
      ${hasHistory?`<span>Haritadan çıkan · ${lost.size}</span>`:'<span>Ardışık günlük kayıt yok.</span>'}</div>
      ${changes.length?`<details><summary>Hareket geçmişi · ${n(changes.length)} kayıt</summary><div class="rg-history">${feed(changes.slice(0,100))}</div><small>Son 100 hareket gösterilir. Tarih, değişimin ilk görüldüğü gündür.</small></details>`:''}</section>
      <div class="at-bar rg-filter"><b>${ico('list-filter')} Köy listesi</b>${button('','Tümü · '+n(rows.length))}
      ${filter?`<button data-slice="">${esc(currentLabel())} ×</button>`:''}</div>`;
    chart(x,y,range);icons();
  }
  function currentLabel(){
    return ({fresh:'Yeni köy',taken:'El değiştiren'})[filter]||
      report.alliances.find(i=>'alliances'+i.id===filter)?.name||'Seçimi temizle';
  }
  function status(v){
    const value=activity.get(v.player_id);
    if(value==='active')return '<span class="at-up">Aktif</span>';
    if(value==='passive')return '<span class="at-muted">Pasif</span>';
    return '<span class="at-muted">Veri yetersiz</span>';
  }
  function render(){
    const [x,y,range]=values(),hidePassive=toggle.getAttribute('aria-pressed')==='true';
    const signature=[x,y,range,hidePassive].join('|');
    if(previous!==signature){
      report=analyze({all,days,events,x,y,range,radius,groups,activity,hidePassive});
      previous=signature;panel();
    }
    return report.rows.filter(matches);
  }
  function act(d){
    if('hidePassive'in d){
      toggle.setAttribute('aria-pressed',toggle.getAttribute('aria-pressed')!=='true');
      head.oninput();
    }
    if(d.km){inputs[2].value=d.km;head.oninput();}
    if('pin'in d&&valid()){
      settings.center=values();settings.hidePassive=toggle.getAttribute('aria-pressed')==='true';
      if(save())head.querySelector('[role=status]').textContent='Konum, yarıçap ve pasif hesap tercihi bu tarayıcıya kaydedildi.';
    }
    if('slice'in d){
      const scroll=q('.rg-ranks').scrollTop;
      filter=d.slice===filter?'':d.slice;

      panel();refresh();q('.rg-ranks').scrollTop=scroll;

    }
  }
  return {valid,render,status,act,account,clear:()=>{filter='';previous=null;},measure:v=>report.measure(v),
    badge:v=>dot(report.byGroup.get(report.group(v))),
    change:v=>[report.fresh.has(v.village_id)&&'Yeni köy',report.taken.has(v.village_id)&&'El değiştirdi'].filter(Boolean).join(' · ')||'—'};
}
const api={mount,analyze,accountActivity};
if(typeof module!=='undefined')module.exports=api;else root.AtlasRegion=api;
})(globalThis);
