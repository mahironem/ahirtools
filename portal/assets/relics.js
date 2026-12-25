(()=>{
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=n=>n.toLocaleString('tr-TR');
const opt=(value,label,selected)=>`<option value="${esc(value)}" ${value===selected?'selected':''}>${esc(label)}</option>`;
const core=window.AhirRelicCore;
const families={Mimar:'architect',Hız:'titan',Tahıl:'diet',Eğitim:'trainer',Depo:'storage',Sığınak:'cranny',Casus:'spy',Çılgın:'fool'};
const helmets={romans:'roma',gauls:'galya',teutons:'cermen'};
const art=name=>`<img class="rl-art" src="/portal/assets/metric-icons/${name}-v1.webp" width="36" height="36" alt="">`;
const relicArt=kind=>art(Object.hasOwn(families,kind)?families[kind]+'-artifact':'treasury-effects');
const paths={
  users:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0 M16 4q6 3 0 7 M18 15q4 1 4 6',
  gem:'M2 9l5-6h10l5 6-10 12z M2 9h20 M12 3L8 9l4 12 4-12z',
  swords:'M3 3l5 1 12 13-3 3L4 8z M14 19l5-5 M19 19l3 3 M15 7l2-3 4-1-1 5-3 3 M8 14l-5 5 2 2 5-5 M5 14l5 5',
  plan:'M9 5H5v17h14V5h-4 M9 3h6v4H9z M8 14l3 3 5-6',
  route:'M8 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M8 6h9a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h9 M16 18a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
  time:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 6v6l4 2',
  down:'M6 9l6 6 6-6',check:'M4 12l5 5L20 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  copy:'M8 8h13v13H8z M4 16H3V3h13v1',image:'M3 3h18v18H3z M3 18l6-6 4 4 3-3 5 5 M16 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  send:'M2 10l20-8-8 20-3-9z M11 13L22 2',
  settings:'M3 6h4m4 0h10M3 18h11m4 0h3M7 3h4v6H7zM14 15h4v6h-4z',
  reset:'M3 4v6h6 M3 10a9 9 0 1 1 2 8',
  warn:'M12 3L2 21h20z M12 10v4 M12 17v.2',
  import:'M12 3v12m-5-5 5 5 5-5M3 14v7h18v-7'
};
const icon=name=>`<svg class="rl-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
function mount(root,rows,{world,personal=false,userId,group,call}){
  const all=core.armies(rows,personal,window.AHIR_TROOPS);
  const storage='ahir:relics:1:'+userId+':'+world.id+':'+(group||'personal');
  const duration=window.AHIR_DISTANCE.duration;
  let activeKind='',items=[],pairs=[],plan=[],mode='players',suggestions=[],error='';
  const ignored=new Set(),defaultSpeed=all.map(a=>a.speed);
  const server=Number(world.speed||world.hostname?.match(/\.x(\d+)\./)?.[1]||1);
  root.innerHTML=`<div class="relic">
    <div class="rl-stats"></div>
    <details class="rl-card rl-import" open>
      <summary>${icon('import')} Natar profilini içe aktar <span class="rl-world">${esc(world.name)} · ×${server}</span>${icon('down')}</summary>
      <p>Natar profilinde <kbd>Ctrl+A</kbd> <kbd>Ctrl+C</kbd> ile tüm sayfayı kopyala.</p>
      <textarea aria-label="Natar profili" rows="3" placeholder="Ctrl+V ile Natar profilini yapıştır…" spellcheck="false"></textarea>
      <div class="rl-line"><button class="button primary" data-do="import">${icon('route')}Tılsımları eşleştir</button>
      <button class="button subtle" data-do="clear">${icon('reset')}Taslağı temizle</button></div>
    </details>
    <div role="status" class="rl-message"></div>
    <details class="rl-card rl-armies"><summary>${icon('settings')} Saldırı orduları ve yol ayarları <span class="rl-world">${all.length} ordu</span>${icon('down')}</summary>
      <p>Hız, en yavaş savaş veya kuşatma biriminden alınır. Farklı bir dalga için hızı değiştir. Pabuç ve Turnuva Yeri süreye dahildir.</p>
      <div class="rl-scroll"><table><thead><tr><th>Kullan</th><th>Oyuncu / Köy</th><th>Saldırı gücü</th><th>Mancınık</th><th>TY</th><th>Pabuç</th><th>Alan / sa</th></tr></thead>
      <tbody>${all.map((a,i)=>`<tr><td><input aria-label="${esc(a.name)} ${a.coord} kullan" type="checkbox" checked data-use="${i}"></td><td>${armyLabel(a)}</td><td>${number(a.power)}</td><td>${number(a.catapults)}</td><td>${a.arena}</td><td>%${a.boots*25}</td><td><input aria-label="${esc(a.name)} ${a.coord} hızı" data-speed="${i}" type="number" min="1" max="20" value="${a.speed}"></td></tr>`).join('')}</tbody></table></div>
    </details>
    ${all.length?'':'<p>Bu dünyada kullanılabilir saldırı ordusu yok. Tılsım listesini yine de inceleyebilirsin.</p>'}
    <div class="rl-work" hidden>
      <div class="rl-tabs" role="group" aria-label="Görünüm">
        <button data-view="players">${icon('users')}Oyuncuya göre</button><button data-view="armies">${icon('swords')}Orduya göre</button><button data-view="targets">${icon('gem')}Tılsıma göre</button>
        <button data-view="suggest">${icon('route')}Dağıtım önerisi</button><button data-view="plan">${icon('plan')}Planım <span class="rl-badge" aria-hidden="true"></span></button>
      </div>
      <div class="rl-kinds" role="group" aria-label="Tılsım türü"></div>
      <div class="rl-line rl-filters">

        <label>Boyut<select data-size><option value="">Tümü</option><option>Küçük</option><option>Büyük</option><option>Eşsiz</option></select></label>
        <label>Sıralama<select data-sort><option value="time">En kısa süre</option><option value="strong">En güçlü önce</option><option value="weak">En zayıf önce</option></select></label>
        <label>Alternatif<select data-limit><option value="5">İlk 5</option><option value="10">İlk 10</option><option value="99999">Tümü</option></select></label>
        <label>Hızlı ara<input type="search" placeholder="Oyuncu, köy, tılsım, x|y" data-search></label>
      </div>
      <label class="rl-free"><input type="checkbox" data-free> Yalnızca boşta olanlar</label>
      <div class="rl-output"></div>
      <p>${icon('warn')} Süreler tahminidir. Kahramanı, hazine seviyesini ve mancınık desteğini kontrol et. ${personal?'Taslak bu sekmede kalır.':'Taslak yalnızca görev gönderdiğinde üyelere görünür.'}</p>
    </div>
    ${personal?'':'<section class="rl-sent"></section>'}</div>`;
  const box=root.querySelector('.relic'),q=s=>box.querySelector(s);
  const notice=text=>q('.rl-message').textContent=text;
  const input=q('textarea'),kind=q('.rl-kinds'),size=q('[data-size]'),sort=q('[data-sort]'),limit=q('[data-limit]'),search=q('[data-search]');
  let reserved=core.reservations([]),sent=[],sending=false,request=0,planName='',departure='';
  const local=iso=>new Date(iso).toLocaleString('tr-TR');
  const share=window.AhirRelicShare;
  function actions(p){
    const attr=p?`data-index="${p.index}"`:'';
    return `<div class="rl-copy"><button class="button subtle" data-do="copy" ${attr}>${icon('copy')} ${p?'Metin':'Tüm metni kopyala'}</button>
      <button class="button subtle" data-do="image" ${attr}>${icon('image')} ${p?'Görsel':'Tüm görseli kopyala'}</button></div>`;
  }
  function publishPanel(){
    const missing=plan.filter(p=>!p.army.owner),busy=plan.some(reserved);
    return `<div class="rl-card rl-send">
      <div class="rl-line"><label>Plan adı<input data-name value="${esc(planName)}" maxlength="80" placeholder="Tılsım planı"></label>
      <label>Ortak çıkış (yerel saat)<input type="datetime-local" data-depart value="${esc(departure)}" step="1"></label>
      <button class="button primary" data-do="publish" ${missing.length||busy?'disabled':''}>${icon('send')} Üyelere görev gönder</button></div>
      <p>Çıkışı boş bırakırsan görevler hemen başlar. Her üye yalnızca kendi atamasını Görevlerim’de görür.</p>
      ${busy?'<p class="rl-warning">Bu planda aktif görevle çakışan oyuncu veya tılsım var. Gönderilen planları kontrol et.</p>':''}
      ${missing.length?`<p class="rl-warning">Üye hesabına bağlı olmayan orduları plandan çıkar veya önce hesap eşleştirmesini tamamla. ${missing.map(p=>esc(p.army.name)).join(', ')}</p>`:''}
      </div>`;
  }
  async function refresh(){
    const id=++request,host=q('.rl-sent');
    const data=await call('grup_gorevleri_yetkili',{p_grup:group});
    if(id!==request||!box.isConnected)return;
    sent=data.filter(t=>t.saldiri_turu==='Tılsım'&&t.plan_id);
    reserved=core.reservations(sent);
    if(items.length&&!q('.rl-send :focus'))draw();
    const batches=new Map();
    for(const t of sent){
      if(!batches.has(t.plan_id))batches.set(t.plan_id,[]);
      batches.get(t.plan_id).push(t);
    }
    host.innerHTML=`<div class="rl-line"><h3>Gönderilen tılsım planları · ${batches.size}</h3>
      <button class="button subtle" data-do="refresh">${icon('reset')}Yenile</button></div>`+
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
        const clash=plan.find(reserved);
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
      const old=[...b.childNodes];b.disabled=true;b.textContent='Kopyalandı';
      setTimeout(()=>{b.replaceChildren(...old);b.disabled=false;},1400);
    }catch{
      if(content)preview(content,image?'Pano kullanılamadı. Görseli indirebilirsin.':'Metni Ctrl+C ile kopyala.');
      else notice('Paylaşım hazırlanamadı. Metin seçeneğini dene.');
    }
  }
  function armyLabel(a){
    const helmet=helmets[a.tribe];
    const img=helmet?`<img class="rl-art" width="36" height="36" src="/portal/assets/tribes/${helmet}.png" alt="${helmet}">`:art('infantry-helmet');
    return `<span class="rl-label">${img}<span><strong>${esc(a.name)}</strong><small>${esc(a.village)} · (${esc(a.coord)})</small></span></span>`;
  }
  function itemLabel(t){
    return `<span class="rl-label">${relicArt(t.kind)}<span><strong>${esc(t.name)}</strong><small>(${esc(t.key)}) · ${esc(t.kind)} ${t.size?`<span class="rl-size">${esc(t.size)}</span>`:''}</small></span></span>`;
  }
  function save(){
    try{sessionStorage.setItem(storage,JSON.stringify({items,planName,departure,plan:plan.map(p=>[p.army.id,p.item.key]),settings:all.map((a,i)=>[a.id,a.speed===defaultSpeed[i]?null:a.speed,!ignored.has(a.id)])}));}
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
      if(p&&!conflicts(p))plan.push(p);
    }
    draw();
  }
  function types(){
    activeKind='';
    const counts=new Map([['',items.length]]);
    for(const item of items)counts.set(item.kind,(counts.get(item.kind)||0)+1);
    kind.innerHTML=[...counts].map(([k,n])=>`<button data-kind="${esc(k)}" type="button">${relicArt(k)}<span>${esc(k||'Tümü')}</span><b>${n}</b></button>`).join('');
    size.value=search.value='';q('[data-free]').checked=false;
  }
  function blocked(p){return reserved(p)||conflicts(p);}
  function conflicts(p){return plan.some(r=>r.army.player===p.army.player||r.item.key===p.item.key);}
  const byTime=(a,b)=>a.seconds-b.seconds||b.army.power-a.army.power;
  const compare=(a,b)=>sort.value==='time'?byTime(a,b):(sort.value==='strong'?-1:1)*(a.army.power-b.army.power)||byTime(a,b);
  function action(p){
    const chosen=plan.includes(p);
    if(!chosen&&reserved(p)){
      const reason=[reserved.hasOwner(p.army.owner)&&'Oyuncu',reserved.hasTarget(p.item.key)&&'Tılsım'].filter(Boolean).join(' ve ');
      return `<button disabled title="${reason} için aktif görev var">Görevde</button>`;
    }
    return `<button data-pair="${p.index}" ${!chosen&&blocked(p)?'disabled':''}>${chosen?icon('minus')+' Çıkar':blocked(p)?'Ayrıldı':icon('plus')+' Seç'}</button>`;
  }
  function trip(p){return `<strong class="rl-time">${icon('time')} ${duration(p.seconds)}</strong><small>${number(+p.d.toFixed(2))} alan</small>`;}
  function powerLabel(a){
    return `<span title="Saldırı gücü">${icon('swords')} ${number(a.power)}</span>${a.catapults?'':'<small class="rl-warning">Mancınık yok</small>'}`;
  }
  function row(p){
    return `<tr><td>${armyLabel(p.army)}</td><td>${powerLabel(p.army)}</td><td>${itemLabel(p.item)}</td><td>${trip(p)}</td>${mode==='plan'?`<td>${actions(p)}</td>`:''}<td>${action(p)}</td></tr>`;
  }
  function table(list){
    return `<div class="rl-card rl-scroll"><table class="rl-matches"><thead><tr><th>Oyuncu / Köy</th><th>Saldırı gücü</th><th>Tılsım</th><th>Yol süresi</th>${mode==='plan'?'<th>Oyuncuya kopyala</th>':''}<th>Plan</th></tr></thead><tbody>${list.map(row).join('')}</tbody></table></div>`;
  }
  function draw(){
    const available=all.filter(a=>!ignored.has(a.id));
    const players=new Set(available.map(a=>a.player));
    reserved=core.reservations(sent);
    const busyPlayers=new Set(available.filter(a=>reserved.hasOwner(a.owner)).map(a=>a.player)).size;
    const busyTargets=items.filter(t=>reserved.hasTarget(t.key)).length;
    q('.rl-badge').textContent=plan.length;
    q('.rl-stats').innerHTML=[['treasury-effects','Tılsım',items.length],['population',busyPlayers?`Oyuncu · ${busyPlayers} görevde`:'Oyuncu',players.size],['attack','Saldırı ordusu',all.length-ignored.size],['hero-weapon','Atama',plan.length]].map(([img,k,v])=>`<div>${art(img)}<span><small>${k}</small><b>${v}</b></span></div>`).join('');
    q('.rl-work').hidden=!items.length;
    if(!items.length)return;
    box.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===mode));
    const byArmy=mode==='armies',byPlayer=mode==='players'||byArmy,review=mode==='plan',auto=mode==='suggest';
    kind.hidden=review;
    for(const b of kind.children)b.setAttribute('aria-pressed',b.dataset.kind===activeKind);
    for(const field of [size,sort,limit,search])field.parentElement.hidden=review||(auto&&[sort,limit,search].includes(field));
    q('.rl-filters').hidden=review;
    q('.rl-free').hidden=review||auto;
    const free=!auto&&!review&&q('[data-free]').checked;
    const match=t=>(!activeKind||t.kind===activeKind)&&(!size.value||t.size===size.value);
    const text=search.value.trim().toLocaleLowerCase('tr');
    const filtered=pairs.filter(p=>(!free||!blocked(p))&&match(p.item)&&(auto||!text||[p.army.name,p.army.village,p.army.coord,p.item.name,p.item.key].join(' ').toLocaleLowerCase('tr').includes(text)));
    let html='';
    if(review){
      html=`<div class="rl-line"><h3>${plan.length} atama · ${items.filter(t=>!reserved.hasTarget(t.key)&&!plan.some(p=>p.item.key===t.key)).length} boşta</h3>${plan.length?actions()+'<button class="button subtle" data-do="reset">Atamaları kaldır</button>':''}</div>`;
      if(plan.length&&!personal)html+=publishPanel();
      html+=plan.length?table(plan):'<p>Bir eşleşme seç veya dağıtım önerisini plana ekle.</p>';
    }else if(!filtered.length){
      html=`<p>${esc(error||(!all.length?(personal?'Ordular sayfasında aktif saldırı veya karma ordusu bulunamadı.':'Bu grupta paylaşılan aktif saldırı veya karma ordusu bulunamadı.'):!players.size?'Yol ayarlarından en az bir ordu seç.':'Bu filtrelere uygun eşleşme yok.'))}</p>`;
      if(!players.size)html+=`<div class="rl-catalog">${items.filter(t=>(!free||!plan.some(p=>p.item.key===t.key))&&match(t)&&[t.name,t.key].join(' ').toLocaleLowerCase('tr').includes(text)).map(t=>`<div>${itemLabel(t)}</div>`).join('')}</div>`;
    }else if(auto){
      suggestions=core.assign(filtered.filter(p=>!blocked(p)&&(personal||p.army.owner))).sort(byTime);
      html=`<div class="rl-line"><p>Oyuncu başına bir tılsım. En çok eşleşme ve en kısa toplam süre. Mevcut atamalar korunur.</p>
        ${suggestions.length?`<button class="button primary" data-do="accept">${icon('plus')}${suggestions.length} öneriyi plana ekle</button>`:'<strong>Boşta oyuncu veya tılsım kalmadı.</strong>'}</div>`;
      if(busyPlayers||busyTargets)html+=`<p>${icon('time')} Aktif görevlerdeki ${[busyPlayers&&busyPlayers+' oyuncu',busyTargets&&busyTargets+' tılsım'].filter(Boolean).join(' ve ')}, varış saatine kadar önerilere dahil edilmez.</p>`;
      if(!personal&&available.some(a=>!a.owner))html+='<p class="rl-warning">Üye hesabına bağlı olmayan ordular önerilere dahil edilmez.</p>';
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
        const taken=byPlayer?reserved.hasOwner(p.army.owner):reserved.hasTarget(p.item.key);
        const selected=plan.some(r=>byArmy?r.army.id===p.army.id:byPlayer?r.army.player===p.army.player:r.item.key===p.item.key);
        return `<details class="rl-card rl-result"><summary>
          <span>${byPlayer?armyLabel(p.army):itemLabel(p.item)}</span>
          <span>${byPlayer?itemLabel(p.item):armyLabel(p.army)}</span>
          <span>${powerLabel(p.army)}</span>
          <span>${trip(p)}</span><span class="rl-count">${taken?'<span title="Görevde">'+icon('time')+'</span>':selected?'<span title="Planda">'+icon('check')+'</span>':list.length} ${icon('down')}</span></summary>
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
    if(e.target.hasAttribute('data-name')){planName=e.target.value;save();}
    if(e.target.hasAttribute('data-depart')){departure=e.target.value;save();}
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
    }else {if([size,sort,limit,q('[data-free]')].includes(el))draw();return;}
    rebuild();save();
  };
  box.onclick=async e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    const cmd=b.dataset.do;
    if(b.hasAttribute('data-kind')){activeKind=b.dataset.kind;draw();return;}
    if(b.dataset.view){mode=b.dataset.view;draw();return;}
    if(cmd==='import'){
      const result=core.parse(input.value,world.map_radius||200);
      if(!result.items.length){notice('Geçerli tılsım bulunamadı. Natar profilinin tamamını kopyala ve oyun dünyasını kontrol et.');return;}
      if(plan.length&&!confirm('Yeni profil yüklenecek. Yalnızca aynı ad ve koordinattaki atamalar korunacak. Devam edilsin mi?'))return;
      items=result.items;
      plan=plan.filter(p=>items.some(t=>t.key===p.item.key&&t.name===p.item.name));
      if(!plan.length)planName=departure='';
      input.value='';q('.rl-import').open=false;mode='players';types();rebuild();save();
      notice([`${items.length} tılsım alındı`,result.duplicates&&`${result.duplicates} tekrar`,result.invalid&&`${result.invalid} geçersiz veya çelişkili koordinat`].filter(Boolean).join(' · '));
      return;
    }
    if(cmd==='clear'){
      if(items.length&&!confirm('Bu sekmedeki tılsımlar, atamalar ve yol ayarları temizlensin mi?'))return;
      try{sessionStorage.removeItem(storage);}catch{}
      mount(root,rows,{world,personal,userId,group,call});return;
    }
    if(cmd==='copy'||cmd==='image')return copy(b);
    if(!personal&&['publish','cancel','refresh'].includes(cmd))return manage(b);
    if(cmd==='accept'){plan.push(...suggestions.filter(p=>!blocked(p)));mode='plan';}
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
      planName=String(saved.planName||'');
      departure=String(saved.departure||'');
      for(const [id,speed,on] of saved.settings){
        const i=all.findIndex(a=>a.id===id);
        if(i<0)continue;
        if(!on){ignored.add(id);q('[data-use="'+i+'"]').checked=false;}
        if(Number.isInteger(speed)&&speed>0&&speed<=20){all[i].speed=speed;q('[data-speed="'+i+'"]').value=speed;}
      }
      q('.rl-import').open=!items.length;types();rebuild(saved.plan);
      if(items.length)notice('Taslak açıldı.'+(saved.plan.length>plan.length?' Bazı atamalar artık geçerli olmadığı için çıkarıldı.':''));
    }else draw();
  }catch{items=[];plan=[];draw();}
  if(!personal)refresh().catch(()=>notice('Gönderilen tılsım planları yüklenemedi. Sayfayı yenile.'));
  return ()=>root.replaceChildren();
}
window.AhirRelics={mount};
})();
