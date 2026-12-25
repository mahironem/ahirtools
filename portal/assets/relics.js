(()=>{
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=n=>n.toLocaleString('tr-TR');
const opt=(value,label,selected)=>`<option value="${esc(value)}" ${value===selected?'selected':''}>${esc(label)}</option>`;
const core=window.AhirRelicCore;
function mount(root,rows,{world,personal=false,userId,group,call}){
  const all=core.armies(rows,personal,window.AHIR_TROOPS);
  const storage='ahir:relics:1:'+userId+':'+world.id+':'+(group||'personal');
  const duration=window.AHIR_DISTANCE.duration;
  let items=[],pairs=[],plan=[],mode='players',suggestions=[],error='';
  const ignored=new Set(),defaultSpeed=all.map(a=>a.speed);
  const server=Number(world.speed||world.hostname?.match(/\.x(\d+)\./)?.[1]||1);
  root.innerHTML=`<div class="relic">
    <div class="rl-stats"></div>
    <details class="rl-card rl-import" open>
      <summary>Natar profilini içe aktar</summary>
      <p>Doğru oyun dünyasında Natar profilini aç. Ctrl+A ve Ctrl+C ile sayfayı kopyalayıp aşağıya yapıştır.</p>
      <textarea aria-label="Natar profili" rows="4" placeholder="Natar profilini buraya yapıştır…" spellcheck="false"></textarea>
      <div class="rl-line"><button class="button primary" data-do="import">Tılsımları eşleştir</button>
      <button class="button subtle" data-do="clear">Taslağı temizle</button></div>
    </details>
    <div role="status" class="rl-message"></div>
    <details class="rl-card rl-armies"><summary>Saldırı orduları ve yol ayarları · ${all.length}</summary>
      <p>Yol süresi ${esc(world.name)} (×${server}) için hesaplanır. Varsayılan hız, kayıtlı savaş ve kuşatma birliklerinin en yavaşıdır. Kahramanla çıkış, kayıtlı pabuç ve Turnuva Yeri hesaba katılır. Farklı bir dalga için hızı değiştirebilirsin.</p>
      <div class="rl-scroll"><table><thead><tr><th>Kullan</th><th>Oyuncu / Köy</th><th>Saldırı gücü</th><th>Mancınık</th><th>TY</th><th>Pabuç</th><th>Alan / sa</th></tr></thead>
      <tbody>${all.map((a,i)=>`<tr><td><input aria-label="${esc(a.name)} ${a.coord} kullan" type="checkbox" checked data-use="${i}"></td><td>${armyLabel(a)}</td><td>${number(a.power)}</td><td>${number(a.catapults)}</td><td>${a.arena}</td><td>%${a.boots*25}</td><td><input aria-label="${esc(a.name)} ${a.coord} hızı" data-speed="${i}" type="number" min="1" max="20" value="${a.speed}"></td></tr>`).join('')}</tbody></table></div>
    </details>
    ${all.length?'':'<p>Bu dünyada kullanılabilir saldırı ordusu yok. Tılsım listesini yine de inceleyebilirsin.</p>'}
    <div class="rl-work" hidden>
      <div class="rl-tabs" role="group" aria-label="Görünüm">
        <button data-view="players">Oyuncuya göre</button><button data-view="armies">Orduya göre</button><button data-view="targets">Tılsıma göre</button>
        <button data-view="suggest">Dağıtım önerisi</button><button data-view="plan">Planım</button>
      </div>
      <div class="rl-line rl-filters">
        <label>Tür<select data-kind></select></label>
        <label>Boyut<select data-size><option value="">Tümü</option><option>Küçük</option><option>Büyük</option><option>Eşsiz</option></select></label>
        <label>Sıralama<select data-sort><option value="time">En kısa süre</option><option value="strong">En güçlü önce</option><option value="weak">En zayıf önce</option></select></label>
        <label>Alternatif<select data-limit><option value="5">İlk 5</option><option value="10">İlk 10</option><option value="99999">Tümü</option></select></label>
        <label>Hızlı ara<input type="search" placeholder="Oyuncu, köy, tılsım, x|y" data-search></label>
      </div>
      <label class="rl-free"><input type="checkbox" data-free> Yalnızca boşta olan oyuncu ve tılsımlar</label>
      <div class="rl-output"></div>
      <p>Tek yön süreleri tahminidir. Kahramanın hazır olduğunu, hazine seviyesini ve hedef hazinesini yıkacak mancınık desteğini ayrıca kontrol et. ${personal?'Taslak bu sekmede kalır.':'Taslak yalnızca görev gönderdiğinde üyelere görünür.'}</p>
    </div>
    ${personal?'':'<section class="rl-sent"></section>'}</div>`;
  const box=root.querySelector('.relic'),q=s=>box.querySelector(s);
  const notice=text=>q('.rl-message').textContent=text;
  const input=q('textarea'),kind=q('[data-kind]'),size=q('[data-size]'),sort=q('[data-sort]'),limit=q('[data-limit]'),search=q('[data-search]');
  let sent=[],sending=false,request=0,planName='',departure='';
  const local=iso=>new Date(iso).toLocaleString('tr-TR');
  const share=window.AhirRelicShare;
  function actions(p){
    const attr=p?`data-index="${p.index}"`:'';
    return `<div class="rl-copy"><button class="button subtle" data-do="copy" ${attr}>${p?'Metin':'Tüm planı metin olarak kopyala'}</button>
      <button class="button subtle" data-do="image" ${attr}>${p?'Görsel':'Tüm planı görsel olarak kopyala'}</button></div>`;
  }
  function publishPanel(){
    const missing=plan.filter(p=>!p.army.owner);
    return `<div class="rl-card rl-send">
      <div class="rl-line"><label>Plan adı<input data-name value="${esc(planName)}" maxlength="80" placeholder="Tılsım planı"></label>
      <label>Ortak çıkış (yerel saat)<input type="datetime-local" data-depart value="${esc(departure)}" step="1"></label>
      <button class="button primary" data-do="publish" ${missing.length?'disabled':''}>Üyelere görev gönder</button></div>
      <p>Çıkışı boş bırakırsan görevler hemen başlar. Her üye yalnızca kendi atamasını Görevlerim’de görür.</p>
      ${missing.length?`<p class="rl-warning">Üye hesabına bağlı olmayan orduları plandan çıkar veya önce hesap eşleştirmesini tamamla. ${missing.map(p=>esc(p.army.name)).join(', ')}</p>`:''}
      </div>`;
  }
  async function refresh(){
    const id=++request,host=q('.rl-sent');
    const data=await call('grup_gorevleri_yetkili',{p_grup:group});
    if(id!==request||!box.isConnected)return;
    sent=data.filter(t=>t.saldiri_turu==='Tılsım'&&t.plan_id);
    const batches=new Map();
    for(const t of sent){
      if(!batches.has(t.plan_id))batches.set(t.plan_id,[]);
      batches.get(t.plan_id).push(t);
    }
    host.innerHTML=`<div class="rl-line"><h3>Gönderilen tılsım planları · ${batches.size}</h3>
      <button class="button subtle" data-do="refresh">Yenile</button></div>`+
      [...batches.values()].sort((a,b)=>new Date(b[0].cikis_saati)-new Date(a[0].cikis_saati)).map(tasks=>{
        const t=tasks[0];
        return `<details class="rl-card"><summary>${esc(t.plan_adi)} · ${tasks.length} görev · ${local(t.cikis_saati)}</summary>
          <div class="rl-scroll"><table><thead><tr><th>Oyuncu</th><th>Tılsım</th><th>Süre</th><th>Varış</th></tr></thead>
          <tbody>${tasks.map(r=>`<tr><td>${esc(r.saldiran_oyuncu)} ${esc(r.saldiran_koordinat)}</td><td>${esc(r.hedef_oyuncu)} ${esc(r.hedef_koordinat)}</td><td>${esc(r.sure)}</td><td>${local(r.varis_saati)}</td></tr>`).join('')}</tbody></table></div>
          <button class="button subtle" data-do="cancel" data-id="${esc(t.plan_id)}">Planı iptal et</button></details>`;
      }).join('');
  }
  async function manage(b){
    if(sending)return;
    const cmd=b.dataset.do;
    sending=true;box.inert=true;
    let completed='';
    try{
      if(cmd==='publish'){
        const field=q('[data-depart]'),date=field.value;
        if(!field.validity.valid||date&&!(Date.parse(date)>Date.now()))throw Error('Gelecekte bir çıkış zamanı seç veya hemen çıkmak için alanı boş bırak.');
        const title=q('[data-name]').value.trim()||'Tılsım · '+local(new Date());
        await refresh();
        if(!box.isConnected)return;
        const clash=plan.find(p=>sent.some(t=>Date.parse(t.varis_saati)>Date.now()&&
          (t.atanan_uye_id===p.army.owner||t.hedef_koordinat==='('+p.item.key+')')));
        if(clash)throw Error(clash.army.name+' veya '+clash.item.name+' için aktif tılsım görevi var. Gönderilen planları kontrol et.');
        if(!confirm(`${title}\n${plan.length} görev üyelerin Görevlerim sayfasına gönderilsin mi?\nÇıkış · ${date?local(date):'Hemen'}`))return;
        const start=date?Date.parse(date):Date.now();
        if(date&&start<=Date.now())throw Error('Çıkış zamanı geçti. Yeni bir saat seç.');
        const payload=share.tasks(plan,start);
        await call('grup_plani_kaydet',{p_grup:group,p_ad:title,p_gorevler:payload});
        completed=payload.length+' tılsım görevi gönderildi.';
        plan=[];planName=departure='';save();draw();
      }else if(cmd==='cancel'){
        const tasks=sent.filter(t=>t.plan_id===b.dataset.id);
        if(!tasks.length||!confirm(`${tasks[0].plan_adi} iptal edilsin mi? ${tasks.length} görev üyelerin Görevlerim sayfasından kalkacak.`))return;
        await call('grup_plani_iptal',{p_grup:group,p_plan:b.dataset.id});
        completed='Tılsım planı iptal edildi.';
      }
      await refresh();
      notice(completed||'Gönderilen planlar güncellendi.');
    }catch(e){
      notice(completed?completed+' Liste yenilenemedi.':(e.message||'Görevler doğrulanamadı. Gönderilen planları kontrol et.'));
    }finally{box.inert=false;sending=false;}
  }
  function preview(content,title){
    const dialog=document.createElement('dialog');
    dialog.className='rl-preview';
    dialog.innerHTML=`<div class="rl-line"><strong>${esc(title)}</strong><button class="button subtle" data-close>Kapat</button></div>`;
    dialog.querySelector('button').onclick=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();
    if(typeof content==='string'){
      const field=document.createElement('textarea');field.readOnly=true;field.rows=10;field.value=content;
      dialog.append(field);
    }else{
      const link=document.createElement('a');
      link.className='button primary';link.download='tilsim-plani.png';link.textContent='PNG indir';
      link.href=content.toDataURL('image/png');
      dialog.append(content,link);
    }
    box.append(dialog);dialog.showModal();dialog.querySelector('textarea')?.select();
  }
  async function copy(b){
    const p=b.dataset.index==null?null:plan.find(r=>r.index===Number(b.dataset.index));
    if(!p&&b.dataset.index!=null)return;
    const list=p?[p]:plan.slice(),image=b.dataset.do==='image';
    let content;
    try{
      content=image?share.image(list,world):share.text(list,world);
      if(image)await share.copyImage(content);else await navigator.clipboard.writeText(content);
      notice((p?p.army.name:'Tüm plan')+(image?' · Görsel kopyalandı.':' · Metin kopyalandı.'));
      const old=b.dataset.label||b.textContent;b.dataset.label=old;b.textContent='Kopyalandı';setTimeout(()=>{b.textContent=old;},1600);
    }catch{
      if(content)preview(content,image?'Pano kullanılamadı. Görseli indirebilirsin.':'Metni Ctrl+C ile kopyala.');
      else notice('Paylaşım hazırlanamadı. Metin seçeneğini dene.');
    }
  }
  function armyLabel(a){return `<strong>${esc(a.name)}</strong><small>${esc(a.village)} · (${a.coord})</small>`;}
  function itemLabel(t){return `<strong>${esc(t.name)}</strong><small>(${t.key}) · ${esc([t.kind,t.size].filter(Boolean).join(' · '))}</small>`;}
  function save(){
    try{sessionStorage.setItem(storage,JSON.stringify({items,plan:plan.map(p=>[p.army.id,p.item.key]),settings:all.map((a,i)=>[a.id,a.speed===defaultSpeed[i]?null:a.speed,!ignored.has(a.id)])}));}
    catch{notice('Tarayıcı taslağı saklayamadı. Sekmeyi yenilemeden önce planı kopyala.');}
  }
  function rebuild(saved=plan.map(p=>[p.army.id,p.item.key])){
    error='';
    try{pairs=core.routes(all.filter(a=>!ignored.has(a.id)),items,world,window.AHIR_DISTANCE);}
    catch(e){pairs=[];error=e.message;}
    pairs.forEach((p,i)=>p.index=i);
    plan=[];
    for(const [id,key] of saved){
      const p=pairs.find(r=>r.army.id===id&&r.item.key===key);
      if(p&&!blocked(p))plan.push(p);
    }
    draw();
  }
  function types(){
    kind.innerHTML=opt('','Tümü')+[...new Set(items.map(t=>t.kind))].map(v=>opt(v,v)).join('');
    size.value=search.value='';q('[data-free]').checked=false;
  }
  function blocked(p){return plan.some(r=>r.army.player===p.army.player||r.item.key===p.item.key);}
  const byTime=(a,b)=>a.seconds-b.seconds||b.army.power-a.army.power;
  const compare=(a,b)=>sort.value==='time'?byTime(a,b):(sort.value==='strong'?-1:1)*(a.army.power-b.army.power)||byTime(a,b);
  function action(p){
    const chosen=plan.includes(p);
    return `<button data-pair="${p.index}" ${!chosen&&blocked(p)?'disabled':''}>${chosen?'Çıkar':blocked(p)?'Ayrıldı':'+ Seç'}</button>`;
  }
  function trip(p){return `<strong class="rl-time">${duration(p.seconds)}</strong><small>${number(+p.d.toFixed(2))} alan</small>`;}
  function powerLabel(a){
    return `${number(a.power)}<small>Saldırı gücü</small>${a.catapults?'':'<small class="rl-warning">Mancınık yok</small>'}`;
  }
  function row(p){
    return `<tr><td>${armyLabel(p.army)}</td><td>${powerLabel(p.army)}</td><td>${itemLabel(p.item)}</td><td>${trip(p)}</td>${mode==='plan'?`<td>${actions(p)}</td>`:''}<td>${action(p)}</td></tr>`;
  }
  function table(list){
    return `<div class="rl-card rl-scroll"><table><thead><tr><th>Oyuncu / Köy</th><th>Saldırı gücü</th><th>Tılsım</th><th>Yol süresi</th>${mode==='plan'?'<th>Oyuncuya kopyala</th>':''}<th>Plan</th></tr></thead><tbody>${list.map(row).join('')}</tbody></table></div>`;
  }
  function draw(){
    const players=new Set(all.filter(a=>!ignored.has(a.id)).map(a=>a.player));
    q('.rl-stats').innerHTML=[['Tılsım',items.length],['Oyuncu',players.size],['Saldırı ordusu',all.length-ignored.size],['Atama',plan.length]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('');
    q('.rl-work').hidden=!items.length;
    if(!items.length)return;
    box.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===mode));
    const byArmy=mode==='armies',byPlayer=mode==='players'||byArmy,review=mode==='plan',auto=mode==='suggest';
    for(const field of [kind,size,sort,limit,search])field.parentElement.hidden=review||(auto&&[sort,limit,search].includes(field));
    q('.rl-filters').hidden=review;
    q('.rl-free').hidden=review||auto;
    const free=!auto&&!review&&q('[data-free]').checked;
    const match=t=>(!kind.value||t.kind===kind.value)&&(!size.value||t.size===size.value);
    const text=search.value.trim().toLocaleLowerCase('tr');
    const filtered=pairs.filter(p=>(!free||!blocked(p))&&match(p.item)&&(auto||!text||[p.army.name,p.army.village,p.army.coord,p.item.name,p.item.key].join(' ').toLocaleLowerCase('tr').includes(text)));
    let html='';
    if(review){
      html=`<div class="rl-line"><h3>${plan.length} atama · ${items.length-plan.length} boşta</h3>${plan.length?actions()+'<button class="button subtle" data-do="reset">Atamaları kaldır</button>':''}</div>`;
      if(plan.length&&!personal)html+=publishPanel();
      html+=plan.length?table(plan):'<p>Bir eşleşme seç veya dağıtım önerisini plana ekle.</p>';
    }else if(!filtered.length){
      html=`<p>${esc(error||(!all.length?(personal?'Ordular sayfasında aktif saldırı veya karma ordusu bulunamadı.':'Bu grupta paylaşılan aktif saldırı veya karma ordusu bulunamadı.'):!players.size?'Yol ayarlarından en az bir ordu seç.':'Bu filtrelere uygun eşleşme yok.'))}</p>`;
      html+=`<div class="rl-catalog">${items.filter(t=>(!free||!plan.some(p=>p.item.key===t.key))&&match(t)&&[t.name,t.key].join(' ').toLocaleLowerCase('tr').includes(text)).map(t=>`<div>${itemLabel(t)}</div>`).join('')}</div>`;
    }else if(auto){
      suggestions=core.assign(filtered.filter(p=>!blocked(p))).sort(byTime);
      html=`<div class="rl-line"><p>Seçilen tür ve boyutta oyuncu başına tek tılsım. Önce en çok eşleşme, ardından en kısa toplam süre. Mevcut atamalar korunur.</p>
        ${suggestions.length?`<button class="button primary" data-do="accept">${suggestions.length} öneriyi plana ekle</button>`:'<strong>Boşta oyuncu veya tılsım kalmadı.</strong>'}</div>`;
      if(suggestions.length)html+=table(suggestions);
    }else{
      const groups=new Map();
      for(const p of filtered){
        const id=byArmy?p.army.id:byPlayer?p.army.player:p.item.key;
        if(!groups.has(id))groups.set(id,new Map());
        const alternatives=groups.get(id),key=byPlayer?p.item.key:p.army.player;
        if(!alternatives.has(key))alternatives.set(key,p);
      }
      const lists=[...groups.values()].map(g=>[...g.values()].sort(byPlayer?byTime:compare).slice(0,+limit.value));
      lists.sort((a,b)=>compare(a[0],b[0]));
      html=`<p>${lists.length} ${byArmy?'ordu':byPlayer?'oyuncu':'tılsım'} · ${byArmy?'Her çıkış köyü ayrı sıralanır.':'Her oyuncu için en hızlı çıkış köyü gösterilir.'} Ayrıntıları açarak alternatifleri karşılaştır.</p>`;
      html+=lists.map(list=>{
        const p=list[0];
        return `<details class="rl-card rl-result"><summary>
          <span>${byPlayer?armyLabel(p.army):itemLabel(p.item)}</span>
          <span>${byPlayer?itemLabel(p.item):armyLabel(p.army)}</span>
          <span>${powerLabel(p.army)}</span>
          <span>${trip(p)}</span><span class="rl-count">${list.length} <i>⌄</i></span></summary>
          <div class="rl-alts"></div></details>`;
      }).join('');
      q('.rl-output').innerHTML=html;
      box.querySelectorAll('.rl-result').forEach((el,i)=>el.ontoggle=()=>{if(el.open)el.lastElementChild.innerHTML=table(lists[i]);});
      return;
    }
    q('.rl-output').innerHTML=html;
  }
  function update(){
    const opened=[...box.querySelectorAll('.rl-result')].map(el=>el.open&&!q('[data-free]').checked);
    draw();
    box.querySelectorAll('.rl-result').forEach((el,i)=>{el.open=!!opened[i];});
    save();
  }
  box.oninput=e=>{
    if(e.target===search)draw();
    if(e.target.hasAttribute('data-name'))planName=e.target.value;
    if(e.target.hasAttribute('data-depart'))departure=e.target.value;
  };
  box.onchange=e=>{
    const el=e.target;
    if(el.dataset.speed!=null){
      if(!el.value||!el.checkValidity()){el.value=all[el.dataset.speed].speed;return;}
      all[el.dataset.speed].speed=Number(el.value);
    }else if(el.dataset.use!=null){
      const id=all[el.dataset.use].id;
      if(!el.checked&&plan.some(p=>p.army.id===id)&&!confirm('Bu ordunun ataması da kaldırılacak. Devam edilsin mi?')){el.checked=true;return;}
      if(el.checked)ignored.delete(id);else ignored.add(id);
    }else {if([kind,size,sort,limit,q('[data-free]')].includes(el))draw();return;}
    rebuild();save();
  };
  box.onclick=async e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    const cmd=b.dataset.do;
    if(b.dataset.view){mode=b.dataset.view;draw();return;}
    if(cmd==='import'){
      const result=core.parse(input.value,world.map_radius||200);
      if(!result.items.length){notice('Geçerli tılsım bulunamadı. Natar profilinin tamamını kopyala ve oyun dünyasını kontrol et.');return;}
      if(plan.length&&!confirm('Yeni profil yüklenecek. Yalnızca aynı ad ve koordinattaki atamalar korunacak. Devam edilsin mi?'))return;
      items=result.items;
      plan=plan.filter(p=>items.some(t=>t.key===p.item.key&&t.name===p.item.name));
      input.value='';q('.rl-import').open=false;mode='players';types();rebuild();save();
      notice(`${items.length} tılsım alındı · ${result.duplicates} tekrar · ${result.invalid} geçersiz veya çelişkili koordinat`);
      return;
    }
    if(cmd==='clear'){
      if(items.length&&!confirm('Bu sekmedeki tılsımlar, atamalar ve yol ayarları temizlensin mi?'))return;
      try{sessionStorage.removeItem(storage);}catch{}
      mount(root,rows,{world,personal,userId,group,call});return;
    }
    if(cmd==='copy'||cmd==='image')return copy(b);
    if(!personal&&['publish','cancel','refresh'].includes(cmd))return manage(b);
    if(cmd==='accept'){plan.push(...suggestions);mode='plan';}
    else if(cmd==='reset'){if(!confirm('Tüm atamalar kaldırılsın mı?'))return;plan=[];}
    else if(b.dataset.pair!=null){
      const pair=pairs[b.dataset.pair];
      if(plan.includes(pair))plan=plan.filter(p=>p!==pair);
      else if(!blocked(pair))plan.push(pair);
    }else return;
    update();
  };
  try{
    const saved=JSON.parse(sessionStorage.getItem(storage)||'null');
    if(saved){
      items=saved.items;
      for(const [id,speed,on] of saved.settings){
        const i=all.findIndex(a=>a.id===id);
        if(i<0)continue;
        if(!on){ignored.add(id);q('[data-use="'+i+'"]').checked=false;}
        if(Number.isInteger(speed)&&speed>0&&speed<=20){all[i].speed=speed;q('[data-speed="'+i+'"]').value=speed;}
      }
      q('.rl-import').open=!items.length;types();rebuild(saved.plan);
      if(items.length)notice('Bu sekmedeki taslak açıldı. Güncel Natar profilini yeniden içe aktarabilirsin.');
    }else draw();
  }catch{items=[];plan=[];draw();}
  if(!personal)refresh().catch(()=>notice('Gönderilen tılsım planları yüklenemedi. Sayfayı yenile.'));
  return ()=>root.replaceChildren();
}
window.AhirRelics={mount};
})();
