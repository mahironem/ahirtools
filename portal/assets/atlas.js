(()=>{
'use strict';
const {build,norm,offset,distance}=window.AtlasCore;
const {loadMap,tribes,helmet}=window.AhirNativeRaid;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=v=>v==null?'—':v.toLocaleString('tr-TR',{maximumFractionDigits:2});
const date=s=>s.split('-').reverse().join('.');
const delta=x=>`<span class="${x>0?'at-up':x<0?'at-down':'at-muted'}">${x>0?'+':''}${n(x)}</span>`;
const ico=name=>`<i data-lucide="${name}"></i>`;
const icons=()=>window.lucide?.createIcons();
const options=items=>items.map(([k,t])=>`<option value="${esc(k)}">${esc(t)}</option>`).join('');
const table=(heads,rows)=>rows.length?`<div class="at-scroll"><table><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(cols=>`<tr>${cols.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<p class="at-empty">Bu seçim için kayıt bulunamadı.</p>';
const key=x=>x.type+x.id;
const link=(x,label)=>x?`<button class="at-link" data-open="${key(x)}">${esc(label??x.name)}</button>`:'—';
const metric=(img,label,value)=>`<div class="at-card at-stat"><img width="38" height="38" alt="" src="/portal/assets/metric-icons/${img}-v1.webp"><div><small>${label}</small><b>${value}</b></div></div>`;
const modes={'dunya-haritasi':'m','oyuncu-ara':'p','birlik-ara':'a','koy-tarla-bulucu':'v','aktivite-analizi':'e','rakip-takibi':'w'};
let cache,cacheTime,cacheWorld;
function historyFor(world){
  cacheWorld=world.id;cacheTime=Date.now();
  cache=loadMap(world,true,false,true).then(index=>build(index.snapshots));
  cache.catch(()=>{});
}
try{
  const id=new URL(location.href).searchParams.get('world')??localStorage.getItem('ahirtools-active-world-v1');
  if(/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id))historyFor({id});
}catch{}
function connect(el,world,page,user){
  if(el.scope===world.id+'|'+user)return;
  el.scope=world.id+'|'+user;
  if(cacheWorld!==world.id||!cache||Date.now()-cacheTime>300000){
    historyFor(world);
  }
  const scope=el.scope;
  cache.then(db=>{
    if(!el.isConnected||el.scope!==scope)return;
    if(el.atUser){el.atUser(user);return;}
    mount(el,world,modes[page.slice(9)]||'m',db,user);
  }).catch(err=>{
    if(!el.isConnected||el.scope!==scope)return;
    cache=null;
    el.innerHTML=`<p>${esc(err.message)}</p><button class="button subtle">Tekrar dene</button>`;
    el.querySelector('button').onclick=()=>{el.scope=null;el.textContent='Yükleniyor…';connect(el,world,page,user);};
  });
}
function mount(el,world,mode,{now,days,first,events,gaps},user){
  const radius=world.map_radius;
  const q=s=>el.querySelector(s);
  const map=mode==='m',villages=mode==='v'||map,watch=mode==='w',journal=mode==='e';
  const players=[...now.p.values()],alliances=[...now.a.values()],all=[...now.v.values()];
  const resolve=k=>/^[pa]\d+$/.test(k)?now[k[0]].get(+k.slice(1)):null;
  const storage=()=>`ahir:atlas:${world.id}:${user||'guest'}`;
  let fav=new Map(),page=0,zoom=1,focus='',stack=[];
  function read(){
    try{fav=new Map(JSON.parse(localStorage.getItem(storage())||'[]'));}catch{fav=new Map();}
  }
  read();
  const star=x=>`<button class="at-star" title="${fav.has(key(x))?'Takipten çıkar':'Takip et'}" aria-label="${esc(x.name)} takip" aria-pressed="${fav.has(key(x))}" data-star="${key(x)}">${fav.has(key(x))?'★':'☆'}</button>`;
  const period=days.length===1?'Tek harita kaydı':date(first.date)+' – '+date(now.date);
  const pick=(id,title,items)=>`<label>${title}<select name="${id}">${options(items)}</select></label>`;
  const coord=(id,label)=>`<label class="at-short">${label}<input name="${id}" type="number" min="-${radius}" max="${radius}" value="0" required></label>`;
  const sorts=[['pop','En kalabalık'],['delta','En çok büyüyen'],['fall','En çok küçülen'],['gains','Köy kazanımı'],['losses','Köy kaybı'],['rows','Köy sayısı'],['rise','Sıra yükselişi'],['mean','Üye başına nüfus']];
  const kinds=[...new Set(events.map(e=>e.kind))];
  const tribeOptions=[['','Tüm kabileler'],...[...new Set(players.map(x=>x.tribe))].sort().map(t=>[t,tribes[t]||t])];
  el.innerHTML=`<div class="at-bar"><strong>${ico('globe')} ${esc(world.name)}</strong><span>${ico('calendar-days')} ${period}</span>
    ${gaps?'<span>Eksik günlerde olaylar hesaplanmadı.</span>':''}
    ${watch?'':`<a href="/portal/harita/rakip-takibi/">★ Takip Listem</a>`}</div>
    <div class="at-stats">${metric('population','Oyuncu',n(players.length))}${metric('infantry-defense','Birlik',n(alliances.length))}${metric('training-building','Köy',n(all.length))}${metric('attack','El değiştiren köyler',days.length>1?n(new Set(events.filter(e=>e.kind==='El değiştirdi').map(e=>e.village.village_id)).size):'—')}</div>
    <form class="at-card at-controls">
      <label class="at-find">${ico('search')} Hızlı ara<input type="search" name="query" placeholder="${villages?'Köy, oyuncu, birlik, x|y':mode==='a'?'Birlik etiketi veya üye adı':'Oyuncu, birlik veya köy'}" autocomplete="off"></label>
      ${villages?coord('x','X')+coord('y','Y')+'<label class="at-short">Mesafe ≤<input name="range" type="number" min="0" step="any" placeholder="Tümü"></label>':''}
      ${journal?pick('kind','Olay',[['','Tüm hareketler'],...kinds.map(k=>[k,k])])+pick('day','Tarih',[['','Tüm günler'],...days.slice(1).reverse().map(d=>[d.date,date(d.date)])]):''}
      ${mode==='p'||villages?pick('tribe','Kabile',tribeOptions):''}
      ${villages?pick('cap','Köy türü',[['','Tümü'],['1','Merkez'],['0','Diğer köyler']]):''}
      ${journal?'':pick('order','Sıralama',villages?[['distance','En yakın'],...sorts.slice(0,3)]:mode==='p'?sorts.slice(0,-1):sorts)}
      <button type="reset" title="Filtreleri temizle" aria-label="Filtreleri temizle">${ico('rotate-ccw')}</button>
    </form>
    <div class="at-note" role="status"></div>
    ${map?`<div class="at-grid"><section class="at-card at-map"><div class="at-bar"><b>${ico('map')} Dünya Haritası</b><button data-zoom="-1" aria-label="Uzaklaştır">−</button><span id="at-zoom"></span><button data-zoom="1" aria-label="Yakınlaştır">+</button></div>
    <canvas width="960" height="960" aria-label="Köy dağılımı. Merkez için X ve Y alanlarını kullan."></canvas><div id="at-hover">Haritada bir noktaya tıklayarak çevresini incele.</div><div id="at-legend"></div></section>`:''}
    <section class="at-card at-list"></section>${map?'</div>':''}
    <section class="at-card at-feed" hidden></section>
    <small>${journal?'Olay tarihi, değişimin ilk görüldüğü kayıttır. El değiştirme nedeni haritadan anlaşılamaz.':watch?'Takip listesi bu tarayıcıda hesap ve oyun dünyasına göre saklanır.':'Değişimler ilk ve son kayıt arasındadır. Sıralamaya Natarlar dahildir. — karşılaştırma verisi yok.'}</small>
    <dialog class="atlas at-dialog"></dialog>`;
  const form=q('form'),f=form.elements,dialog=q('dialog');
  const note=msg=>q('.at-note').textContent=msg;
  const ally=p=>link(now.a.get(p.aid));
  const who=p=>`<span class="at-person">${helmet(p.tribe)}${link(p)}</span>`;
  function place(v){
    return `<button class="at-link" data-pos="${v.x}|${v.y}">(${v.x}|${v.y})</button>`;
  }
  function village(v){
    return `<a target="_blank" rel="noopener" href="https://${world.hostname}/position_details.php?x=${v.x}&y=${v.y}">${v.is_capital?'<span title="Merkez">♛</span> ':''}${esc(v.village_name)} ↗</a>`;
  }
  function growth(v){
    const old=first.v.get(v.village_id);
    return days.length>1&&old?v.population-old.population:null;
  }
  function graph(x,big=false){
    const vals=x.history.filter(v=>v!=null),min=Math.min(...vals),max=Math.max(...vals);
    const pts=x.history.map((v,i)=>v==null?null:[5+i*190/Math.max(1,days.length-1),max===min?32:57-(v-min)*50/(max-min)]);
    return `<svg class="${big?'at-big':'at-spark'}" viewBox="0 0 200 64" role="img" aria-label="Nüfus ${x.history.map(n).join(', ')}">
      ${pts.map((p,i)=>p?`${i&&pts[i-1]&&Date.parse(days[i].date)-Date.parse(days[i-1].date)===86400000?`<path d="M${pts[i-1]} L${p}" stroke="currentColor" stroke-width="2.5"/>`:''}<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="currentColor"><title>${date(days[i].date)} · ${n(x.history[i])}</title></circle>`:'').join('')}</svg>`;
  }
  function rankings(rows){
    return table(['','Sıra',mode==='a'?'Birlik':'Ad',mode==='p'?'Birlik':'Üye','Köy','Nüfus','Fark','Gelişim','Kazanım','Kayıp',...(mode==='p'?[]:['Nüfus / üye'])],
      rows.map(x=>[star(x),`<b>${x.rank}</b> ${x.rise?delta(x.rise):''}`,x.type==='p'?who(x):link(x),x.members?n(x.members.size):ally(x),n(x.rows.length),`<b>${n(x.pop)}</b>`,delta(x.delta),graph(x),days.length>1?x.gains:'—',days.length>1?x.losses:'—',...(mode==='p'?[]:[x.members?n(x.mean):'—'])]));
  }
  const eventName=p=>p?(now.p.has(p.id)?link(now.p.get(p.id),p.name):esc(p.name))+' '+(p.aid?now.a.has(p.aid)?link(now.a.get(p.aid),'['+p.tag+']'):esc(p.tag):''):'—';
  function feed(rows){
    return table(['Gün','Hareket','Köy','Önce','Sonra'],rows.map(e=>[date(e.date),`<span class="at-tag">${esc(e.kind)}</span>`,e.village?place(e.village)+' '+esc(e.village.village_name):'—',eventName(e.from),eventName(e.to)]));
  }
  const contains=(text,...values)=>!text||values.some(v=>/^-?\d+\|-?\d+$/.test(text)?v===text:norm(v).includes(text));
  const eventMatch=(e,text)=>contains(text,e.from?.name,e.to?.name,e.from?.tag,e.to?.tag,e.village?.village_name,e.village&&e.village.x+'|'+e.village.y);
  function membership(x){
    if(!x.members||days.length<2)return '';
    const former=new Map(),recent=new Map();
    for(let i=1;i<days.length;i++){
      const old=days[i-1],cur=days[i];
      if(Date.parse(cur.date)-Date.parse(old.date)!==86400000)continue;
      for(const [id,p] of old.a.get(x.id)?.members||[]){
        if(cur.p.get(id)?.aid!==x.id&&!x.members.has(id))former.set(id,[p,cur.date]);
      }
      for(const [id,p] of cur.a.get(x.id)?.members||[]){
        if(old.p.get(id)?.aid!==x.id&&x.members.has(id))recent.set(id,[p,cur.date,old.p.get(id)]);
      }
    }
    const person=p=>now.p.has(p.id)?link(now.p.get(p.id)):esc(p.name);
    return `<details class="at-changes"><summary>Üye hareketleri · ${recent.size} katılan · ${former.size} ayrılan</summary>
      ${table(['Oyuncu','İlk gözlem','Durum','Önceki / güncel birlik'],[
        ...[...recent.values()].map(([p,d,prev])=>[person(p),date(d),'Katıldı',prev?esc(prev.tag)||'Birliksiz':'Önceki kayıtta yok']),
        ...[...former.values()].map(([p,d])=>[person(p),date(d),'Ayrıldı',now.p.has(p.id)?(now.p.get(p.id).aid?ally(now.p.get(p.id)):'Birliksiz'):'Son kayıtta yok'])
      ])}</details>`;
  }
  function details(k){
    const x=resolve(k);
    if(!x)return;
    const old=days.length>1&&first[x.type].get(x.id);
    const members=x.members?[...x.members.values()].sort((a,b)=>b.pop-a.pop):null;
    const groups=members&&[...new Set(members.map(m=>m.tribe))].map(t=>`<span class="at-person">${helmet(t)} ${members.filter(m=>m.tribe===t).length}</span>`).join('');
    const changes=events.filter(e=>e.keys.includes(k));
    dialog.innerHTML=`<div class="at-bar">${stack.length>1?'<button data-back>← Geri</button>':''}<h2>${members?'':helmet(x.tribe)} ${esc(x.name)}</h2>${star(x)}<button data-close aria-label="Kapat">✕</button></div>
      <div class="at-bar"><span>${members?'Birlik':'Oyuncu'} · ${period}</span>${members?groups:ally(x)} <button data-show="${k}">${ico('map-pin')} Haritada göster</button></div>
      <div class="at-stats">${metric('population','Nüfus',n(x.pop)+' '+delta(x.delta))}${metric('training-building','Köy',n(x.rows.length)+' '+delta(old?x.rows.length-old.rows.length:null))}${metric('hero-weapon','Nüfus sırası','#'+x.rank+' '+delta(x.rise))}${members?metric('infantry-defense','Üye',n(members.length)+' '+delta(old?members.length-old.members.size:null)):metric('attack','Kazanım / kayıp',days.length>1?x.gains+' / '+x.losses:'—')}</div>
      <div class="at-overview"><div><h3>Nüfus gelişimi</h3>${graph(x,true)}<div class="at-bar"><small>En düşük ${n(Math.min(...x.history.filter(v=>v!=null)))}</small><small>En yüksek ${n(Math.max(...x.history.filter(v=>v!=null)))}</small></div></div>
      <div><h3>Köy dağılımı</h3><canvas width="460" height="460" aria-label="Köy konumları"></canvas></div></div>
      ${table(days.map(d=>date(d.date).slice(0,5)),[x.history.map(n)])}
      ${membership(x)}
      <h3>${members?'Güncel üyeler · '+members.length+' kişi · Üye başına '+n(x.mean)+' nüfus':'Köyler'}</h3>
      ${members?table(['Oyuncu','Köy','Nüfus','Fark','Gelişim'],members.map(p=>[who(p),p.rows.length,n(p.pop),delta(p.delta),graph(p)])):
        table(['Koordinat','Köy','Nüfus','Fark','Önceki sahip'],[...x.rows].sort((a,b)=>b.population-a.population).map(v=>{
          const transfer=changes.find(e=>e.kind==='El değiştirdi'&&e.village.village_id===v.village_id&&e.to.id===x.id);
          return [place(v),village(v),n(v.population),delta(growth(v)),transfer?eventName(transfer.from):'—'];
        }))}
      <h3>Son hareketler · ${changes.length>100?'100 / ':''}${changes.length}</h3>${feed(changes.slice(0,100))}`;
    plot(dialog.querySelector('canvas'),x.rows,0,0,1,true);
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;icons();
  }
  const colors=['#2dd4bf','#ffc45f','#a791ff','#5bb7ff','#fa8199','#aff06e'];
  function plot(canvas,rows,x,y,z,mini=false){
    const ctx=canvas.getContext('2d'),w=canvas.width,mid=w/2,unit=w*z/(radius*2+1);
    const counts=new Map();
    for(const v of rows)if(v.alliance_id)counts.set(v.alliance_id,(counts.get(v.alliance_id)||0)+1);
    const top=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)).slice(0,6);
    ctx.fillStyle='#091424';ctx.fillRect(0,0,w,w);
    for(let i=-radius;i<=radius;i+=z>2?10:50){
      const u=mid+offset(i,x,radius)*unit,v=mid-offset(i,y,radius)*unit;
      ctx.fillStyle=i?'#192d43':'#39516d';ctx.fillRect(u,0,2,w);ctx.fillRect(0,v,w,2);
      if(!mini){ctx.font='18px sans-serif';ctx.fillStyle='#8ea3ba';ctx.fillText(i,u+4,20);ctx.fillText(i,4,v-4);}
    }
    function dots(list,bg){
      for(const v of list){
        const u=mid+offset(v.x,x,radius)*unit,t=mid-offset(v.y,y,radius)*unit;
        const size=bg?1.5:mini?6:Math.min(13,Math.max(3,unit*.76));
        ctx.fillStyle=bg?'#364963':mini?'#31fcd0':colors[top.indexOf(v.alliance_id)]||'#869bb8';
        ctx.fillRect(u-size/2,t-size/2,size,size);
      }
    }
    if(rows.length<all.length)dots(all,true);
    dots(rows,false);
    if(mini)return;
    ctx.strokeStyle='white';ctx.lineWidth=2;ctx.beginPath();ctx.arc(mid,mid,12,0,Math.PI*2);ctx.stroke();
    q('#at-zoom').textContent=z+'×';
    q('#at-legend').innerHTML=top.map((id,i)=>`<button data-ally="${id}"><span style="color:${colors[i]}">●</span> ${esc(now.a.get(id).name)} · ${counts.get(id)}</button>`).join('')+'<small>● Diğer · ○ Merkez ('+x+'|'+y+')</small>';
    function locate(ev){
      const rect=canvas.getBoundingClientRect();
      return [offset(x+Math.round(((ev.clientX-rect.left)/rect.width-.5)*w/unit),0,radius),offset(y-Math.round(((ev.clientY-rect.top)/rect.height-.5)*w/unit),0,radius)];
    }
    canvas.onpointermove=ev=>{
      const [a,b]=locate(ev),v=locations.get(a+'|'+b);
      q('#at-hover').textContent=`(${a}|${b}) · `+(v?`${v.village_name} · ${v.player_name} ${v.alliance_tag||''} · ${n(v.population)}`:'Çevreyi görmek için tıkla');
    };
    canvas.onclick=ev=>{
      const [a,b]=locate(ev);
      f.x.value=a;f.y.value=b;page=0;f.order.value='distance';draw();
    };
  }
  const locations=new Map(all.map(v=>[v.x+'|'+v.y,v]));
  function draw(){
    if(!form.checkValidity()){note('Koordinat ve mesafe değerlerini kontrol et.');q('.at-list').hidden=true;return;}
    q('.at-list').hidden=false;
    const text=norm(f.query.value).replace(/^\(\s*(-?\d+)\s*\|\s*(-?\d+)\s*\)$/,'$1|$2'),order=f.order?.value;
    const x=+f.x?.value,y=+f.y?.value;
    const target=resolve(focus);
    note('');
    if(target)q('.at-note').innerHTML=`<button data-clear>${esc(target.name)} ×</button>`;
    let rows;
    const byTribe=t=>!f.tribe?.value||+f.tribe.value===t;
    if(journal){
      rows=events.filter(e=>(!f.kind.value||e.kind===f.kind.value)&&(!f.day.value||e.date===f.day.value)&&eventMatch(e,text));
    }else if(villages){
      rows=(target?.rows||all).filter(v=>byTribe(v.tribe)&&(!f.cap.value||+f.cap.value===+v.is_capital)&&contains(text,v.player_name,v.village_name,v.alliance_tag,v.x+'|'+v.y))
        .map(v=>({v,pop:v.population,distance:distance(v,x,y,radius),delta:growth(v)})).filter(r=>!f.range.value||r.distance<=+f.range.value);
    }else{
      rows=(watch?[...fav.keys()].map(resolve).filter(Boolean):mode==='a'?alliances:players)
        .filter(p=>byTribe(p.tribe)&&(contains(text,p.name,p.tag)||p.rows.some(v=>contains(text,v.village_name,v.player_name,v.x+'|'+v.y))));
    }
    if(order){
      const val=r=>order==='rows'?r.rows.length:order==='distance'?-r.distance:order==='fall'?(r.delta==null?null:-r.delta):r[order];
      rows.sort((a,b)=>((val(b)??-Infinity)-(val(a)??-Infinity))||b.pop-a.pop);
    }
    const count=map?10:25,pages=Math.max(1,Math.ceil(rows.length/count));
    page=Math.max(0,Math.min(pages-1,page));
    const part=rows.slice(page*count,(page+1)*count);
    if(map)plot(q('.at-map canvas'),rows.map(r=>r.v),x,y,zoom);
    const list=villages?table(map?['Mesafe','Köy','Oyuncu']:['Mesafe','Koordinat','Köy','Oyuncu','Birlik','Nüfus','Fark'],
      part.map(({v,distance:d,delta:diff})=>{
        const p=now.p.get(v.player_id);
        return map?[n(d),village(v)+'<br>'+place(v),link(p)+'<br>'+ally(p)]:[n(d),place(v),village(v),who(p),ally(p),n(v.population),delta(diff)];
      })):journal?feed(part):rankings(part);
    const label=journal?'hareket':villages?'köy':watch?'takip':mode==='a'?'birlik':'oyuncu';
    q('.at-list').innerHTML=`<div class="at-bar"><b>${n(rows.length)} ${label}</b><button data-move="-1" aria-label="Önceki sayfa" ${page?'':'disabled'}>‹</button>${page+1} / ${pages}<button data-move="1" aria-label="Sonraki sayfa" ${page+1<pages?'':'disabled'}>›</button></div>`+
      (watch&&!fav.size?'<p class="at-empty">Oyuncular ve Birlikler sayfalarında adın yanındaki yıldızı seç. Takip ettiklerin ve son hareketleri burada görünür.</p>':list);
    if(watch){
      const absent=[...fav].filter(([k])=>!resolve(k));
      const reports=events.filter(e=>e.keys.some(k=>fav.has(k))&&eventMatch(e,text));
      q('.at-feed').hidden=!fav.size;
      q('.at-feed').innerHTML=absent.map(([k,name])=>`<button data-star="${esc(k)}">${esc(name)} · Son kayıtta yok · Takipten çıkar</button>`).join('')+`<h3>Son hareketler · ${reports.length>100?'100 / ':''}${reports.length}</h3>${feed(reports.slice(0,100))}`;
    }
  }
  function showMap(params){
    dialog.close();
    if(!map){location.href='/portal/harita/dunya-haritasi/?'+new URLSearchParams({...params,mapWorld:world.id});return;}
    form.reset();focus=params.focus||'';zoom=params.pos?8:1;
    if(params.pos)[f.x.value,f.y.value]=params.pos.split('|');
    page=0;draw();q('.at-map').scrollIntoView({block:'center'});
  }
  el.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if(d.open){if(!dialog.open)stack=[];stack.push(d.open);details(d.open);}
    if('back'in d){stack.pop();details(stack.at(-1));}
    if('close'in d)dialog.close();

    if(d.star){
      if(fav.has(d.star))fav.delete(d.star);else if(resolve(d.star))fav.set(d.star,resolve(d.star).name);
      try{localStorage.setItem(storage(),JSON.stringify([...fav]));}
      catch{read();alert('Takip listesi saklanamadı. Tarayıcı izinlerini kontrol et.');}
      draw();if(dialog.open)details(stack.at(-1));
    }
    if(d.pos)showMap({pos:d.pos});
    if(d.show)showMap({focus:d.show});
    if(d.ally){focus='a'+d.ally;page=0;draw();}
    if('clear'in d){focus='';draw();}
    if(d.move){page+=+d.move;draw();}
    if(d.zoom){zoom=Math.min(16,Math.max(1,zoom*(+d.zoom>0?2:.5)));draw();}
  };
  form.onsubmit=e=>e.preventDefault();
  form.oninput=()=>{page=0;draw();};
  form.onreset=()=>{focus='';page=0;zoom=1;queueMicrotask(draw);};
  el.atUser=id=>{user=id;read();draw();if(dialog.open)details(stack.at(-1));};
  if(map){
    const params=new URLSearchParams(location.search),pos=params.get('pos');
    if(params.has('mapWorld')){
      const url=new URL(location.href);
      for(const k of ['mapWorld','focus','pos'])url.searchParams.delete(k);
      history.replaceState(history.state,'',url);
    }
    if(params.get('mapWorld')===world.id){
      if(/^[pa]\d+$/.test(params.get('focus')))focus=params.get('focus');
      if(/^-?\d+\|-?\d+$/.test(pos)&&pos.split('|').every(a=>Math.abs(+a)<=radius)){
        [f.x.value,f.y.value]=pos.split('|');zoom=8;
      }
    }
  }
  draw();icons();
}
window.AhirAtlas={connect};
})();
