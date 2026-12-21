(function(root){
  'use strict';
  const valid=(v,min,max)=>v!==''&&v!=null&&Number.isInteger(+v)&&+v>=min&&+v<=max;
  function estimate(world,g,row){
    const radius=world.map_radius;
    if(![g.x,g.y,row.x,row.y].every(v=>valid(v,-radius,radius)))return {issue:'Koordinat eksik veya geçersiz'};
    if(+g.x===+row.x&&+g.y===+row.y)return {issue:'Çıkış köyüyle aynı'};
    const amount=(g.useList&&row.amount)||g.amount;
    if(!valid(amount,1,999999)||!valid(g.minutes,1,1440)||!valid(g.speed,1,999))return {issue:'Gönderim ayarını kontrol et'};
    const trip=root.AHIR_DISTANCE.calculate({from:[+g.x,+g.y],to:[+row.x,+row.y],radius,wrap:true,
      server:world.speed,unitSpeed:+g.speed,mode:'manual',arena:+g.arena,artefact:+g.artefact,hero:false,left:0,boots:0,relation:'other'});
    const seconds=trip.out+trip.back;
    const waves=Math.ceil(seconds/(60*g.minutes));
    return {distance:trip.d,out:trip.out,seconds,waves,amount:+amount,total:waves*amount};
  }
  function groupRoutes(villages){
    const groups=new Map();
    for(const v of villages){
      for(const route of (Array.isArray(v.routes)&&v.routes.length?v.routes:[{}])){
        const x=route?.x??'',y=route?.y??'',key=x+'|'+y;
        if(!groups.has(key))groups.set(key,{x,y,rows:[]});
        groups.get(key).rows.push({name:v.village_name,x:v.x,y:v.y,amount:route?.amount});
      }
    }
    return [...groups.values()];
  }
  function mount(el,world,villages,map,esc){
    const num=n=>n.toLocaleString('tr-TR'),time=root.AHIR_DISTANCE.duration;
    const coords=new Map(map.map(v=>[v.x+'|'+v.y,v.village_name]));
    const units=root.AHIR_TROOPS.tribes.filter(t=>!['nature','natars'].includes(t.id));
    const defaults=()=>({x:'',y:'',rows:[],unit:'',speed:10,minutes:60,arena:0,artefact:1,amount:5,useList:true});
    const groups=groupRoutes(villages).map(g=>({...defaults(),...g}));
    if(!groups.length)groups.push(defaults());
    let current=0,page=0,selected=new Set(),visible=[];
    const $=s=>el.querySelector(s),size=50,r=world.map_radius;
    const title=(g,i)=>g.x===''||g.y===''?'Çıkış '+(i+1):`${coords.get(g.x+'|'+g.y)||'Çıkış '+(i+1)} (${g.x}|${g.y})`;
    const opt=(value,label,sel)=>`<option value="${esc(value)}" ${String(value)===String(sel)?'selected':''}>${esc(label)}</option>`;
    const input=(key,label,v,min,max)=>`<label>${label}<input type="number" required data-key="${key}" min="${min}" max="${max}" value="${esc(v)}"></label>`;
    function render(){
      const g=groups[current];
      selected.clear();page=0;
      el.innerHTML=`<section class="raid-card needs-head">
        <div class="raid-toolbar"><div><span class="raid-muted" id="needs-label"></span><strong id="needs-total" aria-live="polite"></strong></div>
        <a class="button subtle" href="/portal/yagma/yagma-listesi/">Yağma listem ↗</a></div>
        <div class="needs-tabs" id="needs-tabs"></div>
        <div class="raid-toolbar"><h2>Çıkış köyü</h2><button class="button subtle" id="needs-add">+ Çıkış köyü ekle</button></div>
        <p id="needs-help" class="raid-muted">${villages.length?'':'Kayıtlı listen yok. Aşağıdan deneme hedefi ekleyebilir veya Yağma Listem’den liste yükleyebilirsin.'}</p>
        <div class="needs-grid raid-grid">
          ${input('x','Çıkış X',g.x,-r,r)}${input('y','Çıkış Y',g.y,-r,r)}
          <label class="needs-unit">Birlik türü<select data-key="unit">${opt('','Özel hız',g.unit)}${units.map(t=>`<optgroup label="${esc(t.name)}">${t.units.map((u,i)=>opt(t.id+'-'+i,u.name+' · '+u.v,g.unit)).join('')}</optgroup>`).join('')}</select></label>
          ${input('speed','Hız (alan/sa)',g.speed,1,999)}
          <label>Turnuva Yeri<select data-key="arena">${Array.from({length:21},(_,i)=>opt(i,i?'Seviye '+i:'Yok',g.arena)).join('')}</select></label>
          <label>Hız tılsımı<select data-key="artefact">${[[1,'Yok'],[1.5,'Büyük · 1,5×'],[2,'Küçük / Eşsiz · 2×'],[3,'Özel · 3×'],[2/3,'1 / 1,5'],[.5,'1 / 2'],[1/3,'1 / 3']].map(([v,n])=>opt(v,n,g.artefact)).join('')}</select></label>
          ${input('minutes','Yağma aralığı (dk)',g.minutes,1,1440)}${input('amount','Sefer başına asker',g.amount,1,999999)}
        </div>
        ${g.rows.some(row=>row.amount)?`<label class="needs-use"><input type="checkbox" data-key="useList" ${g.useList?'checked':''}> Listeden okunan asker sayılarını kullan. Eksik satırlarda yukarıdaki sayı geçerli.</label>`:''}
        <p class="raid-muted">Sunucu ${world.speed}× · En yavaş birimin temel hızını kullan. Turnuva Yeri ilk 20 alandan sonra etkili. Ayarlar ve deneme hedefleri yalnız bu sayfada geçerli.</p>
        <div id="needs-summary" class="needs-summary"></div>
      </section>
      <section class="raid-card"><div class="raid-toolbar"><h2>Yağma rotaları</h2><input id="needs-filter" type="search" placeholder="Köy veya koordinat ara" aria-label="Rota ara"></div>
        <form id="needs-manual" class="raid-actions"><input required type="number" name="tx" min="-${r}" max="${r}" aria-label="Hedef X" placeholder="Hedef X"><input required type="number" name="ty" min="-${r}" max="${r}" aria-label="Hedef Y" placeholder="Hedef Y"><button class="button subtle">+ Deneme hedefi</button></form>
        <div class="raid-actions" id="needs-bulk" hidden><span></span><select aria-label="Yeni çıkış"></select><button class="button subtle">Seçilenleri taşı</button></div>
        <div class="raid-scroll" id="needs-rows"></div>
        <div class="raid-actions"><button class="button subtle" id="needs-prev">← Önceki</button><span id="needs-page"></span><button class="button subtle" id="needs-next">Sonraki →</button></div>
        <small class="raid-muted">Her hedefte gidiş dönüş süresi yağma aralığına bölünür ve yukarı yuvarlanır. Bu sayı seferdeki askerle çarpılır. Kayıp ve bekleme olmadığı, dönen askerin hemen çıkabildiği varsayılır.</small>
      </section>`;
      if(!g.rows.length&&groups.length>1){
        const remove=document.createElement('button');
        remove.className='button subtle';remove.textContent='Boş çıkışı kaldır';
        remove.onclick=()=>{groups.splice(current,1);current=Math.max(0,current-1);render();};
        $('#needs-add').before(remove);
      }
      $('#needs-add').onclick=()=>{current=groups.push(defaults())-1;render();};
      $('#needs-tabs').onclick=e=>{
        const b=e.target.closest('button');
        if(!b)return;
        current=+b.dataset.index;render();
      };
      el.querySelectorAll('[data-key]').forEach(field=>field.oninput=()=>{
        const k=field.dataset.key;
        g[k]=field.type==='checkbox'?field.checked:field.value;
        if(k==='unit'&&g.unit){
          const [id,i]=g.unit.split('-');
          $('[data-key=speed]').value=g.speed=units.find(t=>t.id===id).units[i].v;
        }
        if(k==='speed')$('[data-key=unit]').value=g.unit='';
        update();
      });
      $('#needs-manual').onsubmit=e=>{
        e.preventDefault();
        const {tx,ty}=e.target.elements;
        g.rows.unshift({x:+tx.value,y:+ty.value,name:coords.get(tx.value+'|'+ty.value)||'Deneme hedefi',manual:true});
        e.target.reset();render();
      };
      $('#needs-filter').oninput=()=>{selected.clear();page=0;update();};
      $('#needs-prev').onclick=()=>{page--;update();};
      $('#needs-next').onclick=()=>{page++;update();};
      $('#needs-bulk select').innerHTML=opt(-1,'Yeni çıkış köyü',-1)+groups.map((v,i)=>v===g?'':opt(i,title(v,i),-1)).join('');
      $('#needs-bulk button').onclick=()=>{
        let dest=+$('#needs-bulk select').value;
        if(dest===-1)dest=groups.push(defaults())-1;
        groups[dest].rows.push(...selected);
        g.rows=g.rows.filter(row=>!selected.has(row));
        current=dest;render();
      };
      $('#needs-rows').onchange=e=>{
        const f=e.target;
        if(f.type==='checkbox'){
          const rows=f.dataset.all?visible:[g.rows[f.dataset.row]];
          for(const row of rows)if(f.checked)selected.add(row);else selected.delete(row);
          update();
        }
      };
      $('#needs-rows').onclick=e=>{
        if(e.target.dataset.remove!==undefined){
          const [row]=g.rows.splice(+e.target.dataset.remove,1);
          selected.delete(row);if(!g.rows.length)render();else update();
        }
      };
      update();
      const active=$('#needs-tabs [aria-pressed=true]');
      $('#needs-tabs').scrollLeft=active.offsetLeft-$('#needs-tabs').offsetLeft;
    }
    function update(){
      let count=0,done=0,total=0;
      const g=groups[current];
      $('#needs-tabs').innerHTML=groups.map((group,i)=>{
        let sum=0,n=0;
        for(const row of group.rows){
          row.result=estimate(world,group,row);
          if(!row.result.issue){sum+=row.result.total;n++;}
        }
        count+=group.rows.length;done+=n;total+=sum;
        if(group===g)$('#needs-summary').textContent=`${n} / ${group.rows.length} rota hesaplandı · ${n?num(sum)+' asker':'—'}${n<group.rows.length?' · Eksik satırları aşağıda kontrol et.':''}`;
        return `<button type="button" data-index="${i}" aria-pressed="${group===g}">${esc(title(group,i))}<strong>${n?num(sum)+' asker':'—'}</strong>${n} / ${group.rows.length} rota</button>`;
      }).join('');
      if(villages.length)$('#needs-help').textContent=g.x===''||g.y===''?'Bu gruptaki hedefler için çıkış koordinatını gir. Farklı köylerden gönderiyorsan tabloda hedefleri seçip yeni bir çıkışa taşı.':'Her çıkış köyü için birlik türünü veya özel hızı ve gönderim ayarlarını kontrol et.';
      $('#needs-label').textContent=(count===done?'Toplam ihtiyaç':'Kısmi ihtiyaç')+' · '+done+' / '+count+' rota';
      $('#needs-total').textContent=done?num(total)+' asker':'—';
      const term=$('#needs-filter').value.toLocaleLowerCase('tr').trim();
      visible=g.rows.filter(row=>(row.name+' '+row.x+'|'+row.y).toLocaleLowerCase('tr').includes(term));
      const pages=Math.max(1,Math.ceil(visible.length/size));
      page=Math.min(page,pages-1);
      $('#needs-prev').disabled=!page;$('#needs-next').disabled=page>=pages-1;
      $('#needs-page').textContent=`${page+1} / ${pages} · ${visible.length} rota`;
      $('#needs-bulk').hidden=!selected.size;
      $('#needs-bulk span').textContent=selected.size+' rota seçildi';
      const ids=new Map(g.rows.map((v,i)=>[v,i]));
      $('#needs-rows').innerHTML=visible.length?`<table class="raid-table"><thead><tr><th><input data-all="1" type="checkbox" aria-label="Filtrelenen tüm rotaları seç" title="Filtrelenen tüm rotaları seç" ${selected.size===visible.length?'checked':''}></th><th>Hedef köy</th><th>Mesafe</th><th>Gidiş</th><th>Gidiş dönüş</th><th>Tur</th><th>Asker / sefer</th><th>Gerekli</th></tr></thead><tbody>${visible.slice(page*size,page*size+size).map(row=>{
        const v=row.result,id=ids.get(row);
        return `<tr><td><input type="checkbox" aria-label="${esc(row.name)} seç" data-row="${id}" ${selected.has(row)?'checked':''}></td><td>${esc(row.name)} <small>(${esc(row.x)}|${esc(row.y)}) ${row.manual?`<button class="raid-link" data-remove="${id}">Denemeyi kaldır</button>`:''}</small></td>${v.issue?`<td colspan="6">${v.issue}</td>`:`<td>${v.distance.toFixed(2).replace('.',',')}</td><td>${time(v.out)}</td><td>${time(v.seconds)}</td><td>${v.waves}</td><td>${num(v.amount)}</td><td><strong>${num(v.total)}</strong></td>`}</tr>`;
      }).join('')}</tbody></table>`:'Bu seçimde rota yok.';
    }
    render();
  }
  const api={mount,estimate,groupRoutes};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.AhirRaidNeeds=api;
})(typeof window==='undefined'?globalThis:window);
