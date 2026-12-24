(function(root){
  'use strict';
  const valid=(v,min,max)=>v!==''&&v!=null&&Number.isInteger(+v)&&+v>=min&&+v<=max;
  const clean=v=>String(v||'').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').replace(/\s+/g,' ').trim();
  const key=v=>clean(v).toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function catalog(tribes){
    const ids=new Map(),names=new Map();
    const order=['romans','teutons','gauls','nature','natars','egyptians','huns','spartans','vikings'];
    const alias={11:['Clubswinger','Tokmakçı'],12:['Spearman'],21:['Phalanx'],22:['Swordsman'],24:['Theutates Thunder','Toytat Şimşeği'],25:['Druidrider','Druid','Druid Süvarisi'],26:['Haeduan']};
    for(const tribe of tribes){
      const index=order.indexOf(tribe.id);
      if(index<0||index===3||index===4)continue;
      tribe.units.forEach((u,i)=>{
        const id=index*10+i+1;
        ids.set(id,u);
        for(const name of [u.name,...(alias[id]||[])]){
          const k=key(name);
          names.set(k,names.has(k)?null:u);
        }
      });
    }
    return {ids,names};
  }
  function namedTroop(text,db){
    const value=key(text).replace(/\s+\d{1,2}:\d\d:\d\d.*$/,'');
    const m=value.match(/^(.+?)\s*[:×x]?\s+(\d{1,6})(?:\s|$)/)||value.match(/^(\d{1,6})\s+(.+?)$/);
    if(!m)return null;
    const reversed=/^\d+$/.test(m[1]);
    const u=db.names.get(reversed?m[2]:m[1]),amount=Number(reversed?m[1]:m[2]);
    return u&&amount?[{id:u.id,name:u.name,speed:u.v,amount}]:null;
  }
  function iconUnit(icon,db){
    const attr=k=>icon.getAttribute(k)||'';
    // Travian farm lists encode tribe and the 1-based slot as separate CSS classes.
    const classes=attr('class');
    const tribe=classes.match(/(?:^|\s)tribe([1-9])(?=\s|$)/i)?.[1];
    const slot=classes.match(/(?:^|\s)t(10|[1-9])(?=\s|$)/i)?.[1];
    if(tribe&&slot)return db.ids.get((Number(tribe)-1)*10+Number(slot));
    const code=classes.match(/(?:^|\s)(?:u|unit-?)(\d{1,2})(?:\s|$)/i)?.[1]||
      attr('data-unit-id')||attr('data-unit')||attr('src').match(/\/u(\d{1,2})\.\w+(?:\?|$)/i)?.[1];
    const named=['alt','title','aria-label','data-tooltip'].map(k=>db.names.get(key(attr(k)))).find(Boolean);
    return named||db.ids.get(Number(code));
  }
  // The clipboard fragment stays in an inert template. Do not mount it or fetch image URLs.
  function clipboardRows(html,db){
    if(!html)return [];
    const template=document.createElement('template');
    template.innerHTML=html;
    const records=[];
    for(const tr of template.content.querySelectorAll('tr')){
      const cells=[...tr.cells],texts=cells.map(td=>clean(td.textContent));
      const column=cells.findIndex(td=>td.classList.contains("population"));
      const pos=column>=1?column:texts.findIndex((t,i)=>i>0&&/^\d[\d.,]*$/.test(t)&&/^\d+(?:[.,]\d+)?$/.test(texts[i+1])&&texts[i-1]);
      if(pos<1)continue;
      const cell=cells.find(td=>td.classList.contains('troops'))||cells[pos+2];
      if(!cell)continue;
      const troops=[];
      let pending=null,unknown=false;
      const walker=document.createTreeWalker(cell,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
      while(walker.nextNode()){
        const node=walker.currentNode;
        if(node.nodeType===1){
          const u=iconUnit(node,db);
          if(u)pending=u;
          else if(node.matches('img.unit, i.unit, .unit_small, [data-unit-id]'))unknown=true;
        }else{
          const val=clean(node.nodeValue);
          if(!val)continue;
          if(db.names.get(key(val))){pending=db.names.get(key(val));continue;}
          if(!/^\d[\d.,]*$/.test(val))continue;
          const amount=Number(val.replace(/[.,]/g,''));
          if(!amount)continue;
          if(!pending){unknown=true;continue;}
          troops.push({id:pending.id,name:pending.name,speed:pending.v,amount});
          pending=null;
        }
      }
      records.push({name:texts[pos-1],population:Number(texts[pos].replace(/[.,]/g,'')),distance:Number(texts[pos+1].replace(',','.')),
        troops:unknown?null:troops.length?troops:namedTroop(texts[pos+2],db)});
    }
    return records;
  }
  function attachUnits(rows,records,db){
    const signature=(name,r)=>JSON.stringify([key(name),r.population,r.distance]);
    const buckets=new Map(),counts=new Map();
    for(const r of records){
      const id=signature(r.name,r);
      if(!buckets.has(id))buckets.set(id,[]);
      buckets.get(id).push(r.troops);
    }
    for(const v of rows){
      const id=signature(v.village_name,v.routes[0]);
      counts.set(id,(counts.get(id)||0)+1);
    }
    for(const [id,bucket] of buckets)if(bucket.length!==counts.get(id))buckets.delete(id);
    for(const v of rows){
      const row=v.routes[0],id=signature(v.village_name,row),bucket=buckets.get(id);
      const troops=bucket?.shift()||namedTroop(v.unitText,db);
      if(!troops?.length)continue;
      row.troops=troops;
      row.amount=troops.reduce((n,u)=>n+u.amount,0);
      row.speed=Math.min(...troops.map(u=>u.speed));
    }
  }
  function estimate(world,g,row){
    const radius=world.map_radius;
    const amount=row.amount;
    if(!valid(amount,1,999999))return {issue:'Asker sayısı okunamadı'};
    if(!valid(row.speed,1,999))return {issue:'Birlik türü okunamadı'};
    if(!valid(g.minutes,1,1440))return {issue:'Aralık geçersiz'};
    const opts={server:world.speed,unitSpeed:+row.speed,mode:'manual',arena:+g.arena,artefact:+g.artefact,hero:false,left:0,boots:0,relation:'other'};
    const engine=root.AHIR_DISTANCE;
    let trip,approx=false;
    if([g.x,g.y].some(v=>v!==''&&v!=null&&!valid(v,-radius,radius)))return {issue:'Çıkış koordinatı geçersiz'};
    if([g.x,g.y,row.x,row.y].every(v=>valid(v,-radius,radius))){
      if(+g.x===+row.x&&+g.y===+row.y)return {issue:'Çıkış köyüyle aynı'};
      trip=engine.calculate({...opts,from:[+g.x,+g.y],to:[+row.x,+row.y],radius,wrap:true});
      if(!g.edited&&row.distance!=null&&Math.abs(row.distance-trip.d)>.101)return {issue:'Mesafe uyuşmuyor'};
    }else if(Number.isFinite(row.distance)&&row.distance>0&&!g.edited){
      trip=engine.travel(opts,{d:row.distance});
      approx=true;
    }else return {issue:'Koordinat eksik veya geçersiz'};
    const seconds=trip.out+trip.back;
    const waves=Math.ceil(seconds/(60*g.minutes));
    return {...(approx?{approx}:{}),distance:trip.d,out:trip.out,back:trip.back,seconds,waves,amount:+amount,total:waves*amount};
  }
  function groupRoutes(villages,folders=villages[0]?.raidFolders||[]){
    const groups=new Map(),lists=new Map();
    function register(f){
      const x=f.x??'',y=f.y??'',name=f.sourceName||'';
      const key=JSON.stringify([name,x,y]);
      if(!groups.has(key))groups.set(key,{name,x,y,rows:[],lists:[],minutes:60,arena:0,artefact:1});
      const group=groups.get(key),list={name:f.name||'Liste adı kayıtlı değil',expected:f.expected||0,rows:[]};
      group.lists.push(list);
      const pair={group,list};
      lists.set(f.id,pair);
      return pair;
    }
    for(const f of folders)register(f);
    for(const v of villages){
      for(const route of (Array.isArray(v.routes)&&v.routes.length?v.routes:[{}])){
        const f=route||{};
        const id=f.folderId??JSON.stringify([f.sourceName,f.x,f.y,f.listName]);
        const {group,list}=lists.get(id)||register({...f,id,name:f.listName});
        const row={...f,name:v.village_name,x:v.x,y:v.y};
        group.rows.push(row);
        list.rows.push(row);
      }
    }
    for(const {list} of lists.values()){
      list.rows.sort((a,b)=>a.position-b.position);
      list.expected=Math.max(list.expected,list.rows.length);
    }
    return [...groups.values()];
  }
  function summarize(world,group){
    const result={total:0,done:0,expected:0,approx:0};
    for(const list of group.lists){
      list.total=list.done=list.approx=0;
      for(const row of list.rows){
        const v=row.result=estimate(world,group,row);
        if(v.issue)continue;
        list.total+=v.total;
        list.done++;
        if(v.approx)list.approx++;
      }
      for(const k of Object.keys(result))result[k]+=list[k];
    }
    return result;
  }
  function unitNeeds(rows){
    const totals=new Map();
    for(const {troops,result} of rows){
      if(!result||result.issue)continue;
      for(const unit of troops){
        const entry=totals.get(unit.name)||{name:unit.name,count:0,approx:false};
        entry.count+=unit.amount*result.waves;
        if(result.approx)entry.approx=true;
        totals.set(unit.name,entry);
      }
    }
    return [...totals.values()];
  }
  function mount(el,esc){
    let world,map=[],queued=false,refine,loadCoordinates;
    function requestMap(){
      if(!loadCoordinates)return;
      loadCoordinates();
      loadCoordinates=null;
    }
    const num=n=>n.toLocaleString('tr-TR'),time=root.AHIR_DISTANCE.duration;
    const db=catalog(root.AHIR_TROOPS.tribes);
    const opt=(v,label)=>`<option value="${esc(v)}">${esc(label)}</option>`;
    const arenaOptions=Array.from({length:21},(_,i)=>opt(i,i?'Seviye '+i:'Yok')).join('');
    const artifacts=[[1,'Yok'],[1.5,'Büyük · 1,5×'],[2,'Küçük / Eşsiz · 2×'],[3,'Özel · 3×'],[2/3,'1 / 1,5'],[.5,'1 / 2'],[1/3,'1 / 3']].map(a=>opt(...a)).join('');
    const field=(key,label,value,min,max)=>`<label>${label}<input data-field="${key}" type="number" min="${min}" max="${max}" value="${esc(value)}" required></label>`;
    const count=u=>(u.approx?'≈ ':'')+num(u.count);
    const total=units=>units.map(u=>count(u)+' '+u.name).join(' · ')||'—';
    const badges=units=>units.map(u=>`<span class="needs-chip">${esc(u.name)} <b>${count(u)}</b></span>`).join('')||'—';
    const coverage=s=>`${s.done}/${s.expected} hedef${s.done<s.expected?' · Eksik':''}`;
    const $=s=>el.querySelector(s);
    el.innerHTML=`<section class="raid-card needs-entry">
      <div class="raid-toolbar"><h2>Travian’dan yapıştırıp hesapla</h2><label>Yağma aralığı (dk)<input id="needs-minutes" type="number" min="1" max="1440" required value="60"></label></div>
      <p class="raid-muted">Oyunda listelerini aç, <kbd>Ctrl+A</kbd> ve <kbd>Ctrl+C</kbd> ile kopyala. Birlik simgelerini korumak için doğrudan buraya yapıştır.</p>
      <textarea aria-label="Travian yağma listeleri" rows="4" placeholder="Yağma listelerini buraya yapıştır (Ctrl+V)"></textarea>
      <div class="raid-actions"><button class="button primary" id="needs-preview">Raporu oluştur</button><button class="button subtle" id="needs-reset">Temizle</button><span role="status" id="needs-note" class="raid-muted"></span></div>
      </section>
      <section id="needs-summary" class="raid-card" hidden>
        <div class="raid-toolbar"><h2>Asker ihtiyacı</h2><div><span id="needs-label" class="raid-muted"></span><strong id="needs-total" aria-live="polite"></strong></div></div>
        <div id="needs-overview" class="raid-scroll"></div>
        <p class="raid-muted">Eksik hedefler toplama katılmaz. ≈ işareti oyundaki yuvarlanmış mesafeyi gösterir. Karma gönderimlerde en yavaş birimin hızı kullanılır.</p>
      </section><div id="needs-report"></div>`;
    const minutes=$('#needs-minutes'),area=$('textarea'),note=$('#needs-note');
    let records=[],hasHtml=false;
    function clear(){
      $('#needs-summary').hidden=true;
      $('#needs-report').replaceChildren();
      $('#needs-overview').replaceChildren();
      minutes.oninput=null;
      queued=false;refine=null;
      note.textContent='';
      records=[];hasHtml=false;
    }
    area.oninput=clear;
    area.onpaste=e=>{
      const data=e.clipboardData,text=data?.getData('text/plain');
      if(!text)return;
      e.preventDefault();
      clear();
      area.value=text;
      requestMap();
      const html=data.getData('text/html');
      hasHtml=!!html;
      records=clipboardRows(html,db);
      const found=records.filter(r=>r.troops?.length).length;
      note.textContent=found?`${found} satırda birlik simgesi okundu.`:'Metindeki birlik adları kontrol edilecek.';
    };
    function render(groups){
      $('#needs-summary').hidden=false;
      $('#needs-report').innerHTML=
        groups.map((g,i)=>`<section class="raid-card needs-village" id="origin-${i}">
          <div class="raid-toolbar"><h2>${esc(g.name||map.find(v=>v.x===g.x&&v.y===g.y)?.village_name||'Çıkış köyü bilinmiyor')} <small class="raid-muted" data-place></small></h2>
          <strong data-subtotal></strong></div>
          <div class="raid-grid">
            <label>Turnuva Yeri<select data-field="arena">${arenaOptions}</select></label>
            <label>Hız tılsımı<select data-field="artefact">${artifacts}</select></label>
          </div>
          <details class="needs-options" ${g.x===''?'open':''}><summary>Çıkış koordinatını düzelt</summary>
            <div class="raid-grid">${field('x','Çıkış X',g.x,-world.map_radius,world.map_radius)}${field('y','Çıkış Y',g.y,-world.map_radius,world.map_radius)}</div>
          </details>
          <div class="needs-folders">${g.lists.map(list=>`<details><summary><b>${esc(list.name)}</b><span></span><strong></strong></summary><div class="raid-scroll"></div></details>`).join('')}</div>
        </section>`).join('');
      const results=[],updates=[];
      function overview(){
        const sum={expected:0,done:0,total:0,approx:0};
        for(const result of results)for(const k of Object.keys(sum))sum[k]+=result[k];
        $('#needs-label').textContent=(sum.expected===sum.done?'Toplam':'Kısmi toplam')+' · '+coverage(sum);
        const types=unitNeeds(groups.flatMap(g=>g.rows));
        $('#needs-total').innerHTML=types.map(u=>`<span>${esc(total([u]))}</span>`).join('')||'—';
        const rows=groups.map((g,i)=>`<tr><td><a href="#origin-${i}">${esc(g.name||'Çıkış '+(i+1))}</a></td><td>${g.lists.length}</td><td>${coverage(results[i])}</td><td>${badges(g.needs)}</td></tr>`).join('');
        $('#needs-overview').innerHTML=`<table class="raid-table"><thead><tr><th>Çıkış köyü</th><th>Liste</th><th>Hesaplanan</th><th>Birlik ihtiyacı</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td colspan="3">Tüm köyler</td><td>${badges(types)}</td></tr></tfoot></table>`;
      }
      groups.forEach((g,i)=>{
        const card=$('#origin-'+i),get=s=>card.querySelector(s);
        const folders=[...card.querySelectorAll('.needs-folders details')];
        function details(d,list){
          if(!d.open)return;
          const missing=list.expected-list.rows.length;
          d.querySelector('.raid-scroll').innerHTML=(missing?`<p class="raid-muted">${missing} hedefin satırı eksik. Listeyi oyunda açıp eşleşmeleri kontrol et.</p>`:'')+(list.rows.length?`<table class="raid-table"><thead><tr><th>Hedef köy</th><th>Nüfus</th><th>Mesafe</th><th>Birlik / sefer</th><th>Hız</th><th>Gidiş</th><th>Dönüş</th><th>Gidiş dönüş</th><th>Tur</th><th>Gerekli</th></tr></thead>
            <tbody>${list.rows.map(row=>{
              const v=row.result;
              return `<tr><td>${esc(row.name)} ${row.x==null?'':`<small>(${esc(row.x)}|${esc(row.y)})</small>`}</td>
              <td>${esc(row.population??'—')}</td><td>${v.distance!=null?v.distance.toFixed(2).replace('.',','):esc(row.distance??'—')}</td><td>${row.troops?.map(u=>esc(u.name)+' × '+num(u.amount)).join(' + ')||esc(row.amount??'—')}</td><td>${row.speed||'—'}</td>
              ${v.issue?`<td colspan="5">${v.issue}</td>`:`<td>${time(v.out)}</td><td>${time(v.back)}</td><td>${time(v.seconds)}</td><td>${v.waves}</td><td><strong>${esc(total(unitNeeds([row])))}</strong></td>`}</tr>`;
            }).join('')}</tbody></table>`:'');
        }
        function update(){
          g.minutes=minutes.value;
          const s=results[i]=summarize(world,g);
          get('[data-place]').textContent=g.x===''||g.y===''?'Koordinat bulunamadı':`(${g.x}|${g.y})`;
          g.needs=unitNeeds(g.rows);
          get('[data-subtotal]').textContent=coverage(s)+' · '+total(g.needs);
          folders.forEach((d,j)=>{
            const list=g.lists[j];
            d.querySelector('summary span').textContent=list.expected?coverage(list):'Boş liste';
            d.querySelector('summary strong').textContent=total(unitNeeds(list.rows));
            details(d,list);
          });
        }
        folders.forEach((d,j)=>d.ontoggle=()=>details(d,g.lists[j]));
        card.oninput=e=>{
          const k=e.target.dataset.field;
          if(!k)return;
          g[k]=e.target.value;
          if(k==='x'||k==='y')g.edited=true;
          update();overview();
        };
        updates.push(update);
        update();
      });
      minutes.oninput=()=>{updates.forEach(fn=>fn());overview();};
      // Enrich the existing rows without replacing the user's controls or open lists.
      refine=()=>{
        const exact=root.AhirNativeRaid.matchText(area.value,map);
        const byFolder=exact.folders.map(()=>[]);
        for(const v of exact.reportRows)byFolder[v.routes[0].folderId][v.routes[0].position]=v;
        groups.forEach((g,i)=>{
          for(const row of g.rows){
            const v=byFolder[row.folderId]?.[row.position];
            if(!v)continue;
            row.x=v.x;row.y=v.y;
            if(!g.edited&&v.routes[0].x!=null){
              g.x=v.routes[0].x;g.y=v.routes[0].y;
            }
          }
          if(!g.edited){
            const card=$('#origin-'+i);
            for(const axis of ['x','y'])card.querySelector('[data-field="'+axis+'"]').value=g[axis];
          }
        });
        minutes.oninput();
      };
      overview();
    }
    $('#needs-preview').onclick=()=>{
      if(!minutes.reportValidity())return;
      if(!world){
        queued=true;
        note.textContent='Oyun dünyası doğrulanınca rapor otomatik oluşturulacak.';
        return;
      }
      const parsed=root.AhirNativeRaid.matchText(area.value,map);
      if(!parsed.fullPage||!parsed.folders.length){
        $('#needs-note').textContent='Liste başlıkları bulunamadı. Oyun sayfasını tümüyle kopyala.';
        return;
      }
      requestMap();
      attachUnits(parsed.reportRows,records,db);
      const missing=parsed.reportRows.filter(v=>!v.routes[0].troops).length;
      note.textContent=missing?`${missing} hedefin birlik türü okunamadı. ${hasHtml?'Birlik simgeleri hedeflerle eşleşmedi.':'Pano yalnızca düz metin içeriyor. Oyundan biçimlendirmeyi koruyarak Ctrl+V ile yapıştır.'} Bu hedefler hesaba katılmadı.`:`${parsed.targetRows} hedef satırı okundu.`;
      render(groupRoutes(parsed.reportRows,parsed.folders));
    };
    $('#needs-reset').onclick=()=>{clear();area.value='';area.focus();};
    return {
      connect(active,load){
        world=active;loadCoordinates=load;
        if(area.value.trim())requestMap();
        if(queued){queued=false;$('#needs-preview').click();}
      },
      setMap(villages){map=villages;refine?.();refine=null;}
    };
  }
  const api={mount,unitNeeds,estimate,groupRoutes,summarize,catalog,attachUnits,iconUnit,namedTroop};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.AhirRaidNeeds=api;
})(typeof window==='undefined'?globalThis:window);
