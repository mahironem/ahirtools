(function(root){
  'use strict';
  const valid=(v,min,max)=>v!==''&&v!=null&&Number.isInteger(+v)&&+v>=min&&+v<=max;
  function estimate(world,g,row){
    const radius=world.map_radius;
    const amount=row.amount;
    if(!valid(amount,1,999999))return {issue:'Asker sayısı okunamadı'};
    if(!valid(g.minutes,1,1440)||!valid(g.speed,1,999))return {issue:'Hız veya aralık geçersiz'};
    const opts={server:world.speed,unitSpeed:+g.speed,mode:'manual',arena:+g.arena,artefact:+g.artefact,hero:false,left:0,boots:0,relation:'other'};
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
    return {...(approx?{approx}:{}),distance:trip.d,out:trip.out,seconds,waves,amount:+amount,total:waves*amount};
  }
  function groupRoutes(villages,folders=villages[0]?.raidFolders||[]){
    const groups=new Map(),lists=new Map();
    function register(f){
      const x=f.x??'',y=f.y??'',name=f.sourceName||'';
      const key=JSON.stringify([name,x,y]);
      if(!groups.has(key))groups.set(key,{name,x,y,rows:[],lists:[],speed:10,minutes:60,arena:0,artefact:1});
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
  function mount(el,world,villages,map,esc){
    const num=n=>n.toLocaleString('tr-TR'),time=root.AHIR_DISTANCE.duration;
    const units=root.AHIR_TROOPS.tribes.filter(t=>!['nature','natars'].includes(t.id));
    const opt=(v,label)=>`<option value="${esc(v)}">${esc(label)}</option>`;
    const unitOptions=units.map(t=>`<optgroup label="${esc(t.name)}">${t.units.map(u=>opt(u.v,u.name+' · '+u.v)).join('')}</optgroup>`).join('');
    const arenaOptions=Array.from({length:21},(_,i)=>opt(i,i?'Seviye '+i:'Yok')).join('');
    const artifacts=[[1,'Yok'],[1.5,'Büyük · 1,5×'],[2,'Küçük / Eşsiz · 2×'],[3,'Özel · 3×'],[2/3,'1 / 1,5'],[.5,'1 / 2'],[1/3,'1 / 3']].map(a=>opt(...a)).join('');
    const field=(key,label,value,min,max)=>`<label>${label}<input data-field="${key}" type="number" min="${min}" max="${max}" value="${esc(value)}" required></label>`;
    const total=s=>s.done?`${s.approx?'≈ ':''}${num(s.total)} asker`:'—';
    const coverage=s=>`${s.done}/${s.expected} hedef${s.done<s.expected?' · Eksik':''}`;
    const $=s=>el.querySelector(s);
    el.innerHTML=`<section class="raid-card">
      <div class="raid-toolbar"><div><span id="needs-label" class="raid-muted"></span><strong id="needs-total" aria-live="polite"></strong></div>
      <a class="button subtle" href="/portal/yagma/yagma-listesi/">Yağma listem ↗</a></div>
      <div id="needs-overview"></div>
      <p class="raid-muted">Asker sayıları hedef satırlarından alınır. Kapalı listeleri de hesaplamak için oyunda açıp tekrar kopyala. ≈ işareti, koordinat yerine oyundaki yuvarlanmış mesafenin kullanıldığını gösterir.</p>
      <details id="needs-paste"><summary>Travian’dan yapıştırıp hesapla</summary>
      <p class="raid-muted">Bu önizleme kayıtlı listeni değiştirmez. Kalıcı güncelleme için Yağma Listem’i kullan.</p>
      <textarea aria-label="Travian yağma listeleri" rows="4" placeholder="Açık listeleri içeren oyun sayfasını buraya yapıştır"></textarea>
      <div class="raid-actions"><button class="button primary" id="needs-preview">Raporu oluştur</button><button class="button subtle" id="needs-reset">Kayıtlı listeye dön</button><span role="status" id="needs-note"></span></div></details>
      </section><div id="needs-report"></div>
      <p class="raid-muted">Sunucu ${world.speed}× · Her hedefin gidiş dönüş süresi yağma aralığına bölünür ve yukarı yuvarlanır. Tur sayısı o hedefe gönderilen askerle çarpılır. Turnuva Yeri ilk 20 alandan sonra etkilidir. Kayıp ve bekleme hesaba katılmaz. Ayarlar sayfa yenilenene kadar geçerlidir.</p>`;
    function render(groups,preview=false){
      const legacy=groups.some(g=>g.rows.some(row=>!row.amount));
      $('#needs-paste').open=!groups.length||legacy;
      if(preview)$('#needs-note').textContent='';
      $('#needs-report').innerHTML=`${legacy?'<p class="needs-warning">Asker sayısı eksik hedefler toplama katılmadı. Eski kayıtlar için Travian’daki listeleri açık hâlde yeniden yapıştır.</p>':''}`+
        groups.map((g,i)=>`<section class="raid-card needs-village" id="origin-${i}">
          <div class="raid-toolbar"><h2>${esc(g.name||map.find(v=>v.x===g.x&&v.y===g.y)?.village_name||'Çıkış köyü bilinmiyor')} <small class="raid-muted" data-place></small></h2>
          <strong data-subtotal></strong></div>
          <div class="raid-grid">
            <label>Turnuva Yeri<select data-field="arena">${arenaOptions}</select></label>
            <label>Hız tılsımı<select data-field="artefact">${artifacts}</select></label>
          </div>
          <details class="needs-options" ${g.x===''&&g.rows.some(row=>row.amount)?'open':''}><summary></summary>
            <p class="raid-muted">Metin birlik simgesini ve gönderim aralığını içermiyorsa hız 10 alan/sa, aralık 60 dk varsayılır. Farklıysa buradan değiştir.</p>
            <div class="raid-grid">
            ${field('x','Çıkış X',g.x,-world.map_radius,world.map_radius)}${field('y','Çıkış Y',g.y,-world.map_radius,world.map_radius)}
            <label>Birlik türü<select data-field="unit"><option value="">Özel hız</option>${unitOptions}</select></label>
            ${field('speed','Hız (alan/sa)',g.speed,1,999)}${field('minutes','Yağma aralığı (dk)',g.minutes,1,1440)}
            </div>
          </details>
          <div class="needs-folders">${g.lists.map(list=>`<details><summary><b>${esc(list.name)}</b><span></span><strong></strong></summary><div class="raid-scroll"></div></details>`).join('')}</div>
        </section>`).join('');
      const results=[];
      function overview(){
        const sum={expected:0,done:0,total:0,approx:0};
        for(const result of results)for(const k of Object.keys(sum))sum[k]+=result[k];
        $('#needs-label').textContent=(preview?'Önizleme':'Kayıtlı liste')+' · '+(sum.expected===sum.done?'Toplam ihtiyaç':'Kısmi ihtiyaç')+' · '+coverage(sum);
        $('#needs-total').textContent=total(sum);
        $('#needs-overview').innerHTML=groups.length?groups.map((g,i)=>`<a href="#origin-${i}"><b>${esc(g.name||'Çıkış '+(i+1))}</b><span>${g.lists.length} liste · ${coverage(results[i])}</span><strong>${total(results[i])}</strong></a>`).join(''):'Henüz kayıtlı bir yağma listen yok.';
      }
      groups.forEach((g,i)=>{
        const card=$('#origin-'+i),get=s=>card.querySelector(s);
        const folders=[...card.querySelectorAll('.needs-folders details')];
        function details(d,list){
          if(!d.open)return;
          const missing=list.expected-list.rows.length;
          d.querySelector('.raid-scroll').innerHTML=(missing?`<p class="raid-muted">${missing} hedefin satırı eksik. Listeyi oyunda açıp eşleşmeleri kontrol et.</p>`:'')+(list.rows.length?`<table class="raid-table"><thead><tr><th>Hedef köy</th><th>Nüfus</th><th>Mesafe</th><th>Asker / sefer</th><th>Gidiş</th><th>Gidiş dönüş</th><th>Tur</th><th>Gerekli</th></tr></thead>
            <tbody>${list.rows.map(row=>{
              const v=row.result;
              return `<tr><td>${esc(row.name)} ${row.x==null?'':`<small>(${esc(row.x)}|${esc(row.y)})</small>`}</td>
              <td>${esc(row.population??'—')}</td><td>${v.distance!=null?v.distance.toFixed(2).replace('.',','):esc(row.distance??'—')}</td><td>${esc(row.amount??'—')}</td>
              ${v.issue?`<td colspan="4">${v.issue}</td>`:`<td>${time(v.out)}</td><td>${time(v.seconds)}</td><td>${v.waves}</td><td><strong>${total({...v,done:1})}</strong></td>`}</tr>`;
            }).join('')}</tbody></table>`:'');
        }
        function update(){
          const s=results[i]=summarize(world,g);
          get('[data-place]').textContent=g.x===''||g.y===''?'Koordinat bulunamadı':`(${g.x}|${g.y})`;
          get('[data-subtotal]').textContent=coverage(s)+' · '+total(s);
          get('.needs-options summary').textContent=`${g.custom?'Gönderim':'Varsayım'} · ${g.speed||'—'} alan/sa · ${g.minutes||'—'} dk arayla · Hızı, aralığı veya koordinatı düzenle`;
          folders.forEach((d,j)=>{
            const list=g.lists[j];
            d.querySelector('summary span').textContent=list.expected?coverage(list):'Boş liste';
            d.querySelector('summary strong').textContent=total(list);
            details(d,list);
          });
        }
        folders.forEach((d,j)=>d.ontoggle=()=>details(d,g.lists[j]));
        card.oninput=e=>{
          const k=e.target.dataset.field;
          if(!k)return;
          if(['unit','speed','minutes'].includes(k))g.custom=true;
          if(k==='unit'){
            if(e.target.value)get('[data-field=speed]').value=g.speed=e.target.value;
          }else{
            g[k]=e.target.value;
            if(k==='speed')get('[data-field=unit]').value='';
            if(k==='x'||k==='y')g.edited=true;
          }
          update();overview();
        };
        update();
      });
      overview();
    }
    $('#needs-preview').onclick=()=>{
      const parsed=root.AhirNativeRaid.matchText($('#needs-paste textarea').value,map);
      if(!parsed.fullPage||!parsed.folders.length){
        $('#needs-note').textContent='Liste başlıkları bulunamadı. Oyun sayfasını tümüyle kopyala.';
        return;
      }
      render(groupRoutes(parsed.reportRows,parsed.folders),true);
      $('#needs-note').textContent=parsed.targetRows+' hedef satırı okundu.';
    };
    $('#needs-reset').onclick=()=>{$('#needs-note').textContent='';render(groupRoutes(villages));};
    render(groupRoutes(villages));
  }
  const api={mount,estimate,groupRoutes,summarize};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.AhirRaidNeeds=api;
})(typeof window==='undefined'?globalThis:window);
