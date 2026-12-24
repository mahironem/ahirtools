(function(root){
  'use strict';
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tribes={1:'Roma',2:'Cermen',3:'Galya',4:'Doğa',5:'Natar',6:'Mısır',7:'Hun',8:'Sparta',9:'Viking'};
  const norm=v=>String(v||'').normalize('NFC').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').replace(/\s+/g,' ').trim().toLocaleLowerCase('tr-TR');
  const helmets={1:['roma','Romalılar'],2:['cermen','Cermenler'],3:['galya','Galyalılar']};
  function helmet(tribe){
    const item=helmets[tribe];
    return item?`<img class="raid-helmet" width="36" height="36" src="/portal/assets/tribes/${item[0]}.png" alt="${item[1]}" title="${item[1]}">`:`<span class="raid-fallback">${esc(tribes[tribe]||'Bilinmiyor')}</span>`;
  }
  const paths={
    people:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2M16 4a4 4 0 0 1 0 7m2 3q4 1 4 6"/>',
    house:'<path d="M2 11 12 3l10 8m-17-2v12h5v-7h4v7h5V9"/>',
    capital:'<path d="M2 9h20L12 3 2 9Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20"/>',
    search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    map:'<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3V6Zm7-3v15m6-12v15"/>',
    list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1"/>'
  };
  const icon=k=>`<svg class="raid-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[k]}</svg>`;
  const number=new Intl.NumberFormat('tr-TR');
  const metric=(n,label='Nüfus',key='people')=>`<span class="raid-stat" title="${label}"><span class="raid-sr">${label} </span>${icon(key)}${number.format(n)}</span>`;
  const houses=n=>metric(n,'Köy sayısı','house');
  function villageCell(v,host){
    return `<a class="raid-village" href="https://${host}/position_details.php?x=${v.x}&y=${v.y}" target="_blank" rel="noopener">${v.is_capital?`<span title="Başkent" role="img" aria-label="Başkent">${icon('capital')}</span>`:''}${esc(v.village_name)} <span>(${v.x}|${v.y})</span></a><small>${metric(v.population)}</small>`;
  }
  function unpackDay(snapshot,compact){
    if(!snapshot?.packed&&!snapshot?.compact)return snapshot;
    if(Boolean(snapshot.compact)!==compact||!Array.isArray(snapshot.villages))throw Error('Harita biçimi doğrulanamadı.');
    const villages=snapshot.villages.map(([village_id,player_id,population,x,y,tribe,village_name,player_name,alliance_id,alliance_tag,is_capital])=>
      compact?{village_id,player_id,population}:{village_id,player_id,population,x,y,tribe,village_name,player_name,alliance_id,alliance_tag,is_capital});
    return {date:snapshot.date,villages};
  }
  function indexHistory(input){
    const snapshots=[...input].sort((a,b)=>a.date.localeCompare(b.date));
    const maps=snapshots.map(s=>new Map(s.villages.map(v=>[v.village_id,v])));
    const changes=snapshots.map((s,i)=>{
      const out=new Map(),prior=maps[i-1];
      const consecutive=i>0&&Date.parse(s.date)-Date.parse(snapshots[i-1].date)===86400000;
      for(const v of s.villages){const p=consecutive&&prior.get(v.village_id);out.set(v.village_id,p&&p.player_id===v.player_id?v.population-p.population:null);}
      return out;
    });
    const players=new Map();
    for(const v of snapshots.at(-1)?.villages||[]){let p=players.get(v.player_id);if(!p){p={id:v.player_id,name:v.player_name,alliance:v.alliance_tag,allianceId:v.alliance_id,villages:[],population:0};players.set(v.player_id,p);}p.villages.push(v);p.population+=v.population;}
    const memberships=snapshots.map(s=>{const m=new Map();for(const v of s.villages){if(!m.has(v.player_id))m.set(v.player_id,new Set());m.get(v.player_id).add(v.village_id);}return m;});
    const totals=snapshots.map(s=>{const m=new Map();for(const v of s.villages)m.set(v.player_id,(m.get(v.player_id)||0)+v.population);return m;});
    function inactive(v,days,max,mode){
      const start=snapshots.length-days-1;if(start<0)return false;
      const p=players.get(v.player_id);if(!p)return false;
      for(let i=start+1;i<snapshots.length;i++){
        if(Date.parse(snapshots[i].date)-Date.parse(snapshots[i-1].date)!==86400000)return false;
        if(mode==='player'){
          const old=memberships[i-1].get(p.id),now=memberships[i].get(p.id);
          if(!old||!now||old.size!==now.size||[...old].some(id=>!now.has(id)))return false;
          for(const id of now){const d=changes[i].get(id);if(d==null||d>max)return false;}
        }else{const d=changes[i].get(v.village_id);if(d==null||d>max)return false;}
      }
      return true;
    }
    return {snapshots,maps,changes,players,totals,inactive};
  }
  function listChanges(previous,candidates,folders=[]){
    const old=new Map(previous.map(v=>[Number(v.village_id),v]));
    const next=new Map();
    for(const v of candidates){
      const id=Number(v.village_id),prior=next.get(id);
      if(!prior)next.set(id,v.routes?{...v,routes:[...v.routes]}:{...v});
      else if(v.routes)(prior.routes??=[]).push(...v.routes);
    }
    const added=[...next].filter(([id])=>!old.has(id)).map(([,v])=>v);
    const removed=[...old].filter(([id])=>!next.has(id)).map(([,v])=>v);
    const payload=[...next.values()].map(({village_id,x,y,village_name,routes=[]})=>({village_id,x,y,village_name,...(routes.length?{routes}:{})}));
    // Keep closed list headings without adding fake village IDs to the search filter.
    if(payload.length&&folders.length)payload[0].raidFolders=folders;
    return {added,removed,payload};
  }
  function matchText(text,villages){
    const coords=new Map(villages.map(v=>[v.x+'|'+v.y,v])), names=new Map();
    for(const v of villages){const k=norm(v.village_name);if(!names.has(k))names.set(k,[]);names.get(k).push(v);}
    const matched=new Map(),ambiguous=[],unknown=[];
    const clean=text.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'');
    const fullPage=/\d+\s*\/\s*\d+\s*yağmalanıyor/i.test(clean);
    // A copied whole Travian page contains the player's own village coordinates,
    // news and interface text. Only actual tabular target rows are candidates.
    const lines=clean.split(/\r?\n/).filter(line=>line.trim());
    const sources=new Map();
    const sidebar=lines.findIndex(line=>/^Köylerin\s*:/i.test(line.trim()));
    if(fullPage&&sidebar>=0)for(let i=sidebar+2;i<lines.length;i++){
      const c=lines[i].trim().match(/^\(\s*(-?\d+)\s*\|\s*(-?\d+)\s*\)$/);
      if(!c)continue;
      const key=norm(lines[i-1]);
      sources.set(key,sources.has(key)?null:{x:+c[1],y:+c[2]});
    }
    const folders=[],reportRows=[];
    let source=null,sourceName='',folder=null,targetRows=0;
    for(const [i,line] of lines.entries()){
      const raw=line.trim();
      if(fullPage){
        if(i===sidebar||/^Yağma listeleri\s*:/i.test(raw))break;
        const header=raw.match(/^(\d+)\s*\/\s*(\d+)\s*yağmalanıyor/i);
        if(header){
          const heading=lines[i-2]?.trim()||'',key=norm(heading);
          const control=/^(Başlangıç\s*\(|Hedef ekle|Hiçbir hedef|Son yağma|Yağma listesi$|\d+\s*\/\s*\d+\s*yağmalanıyor)/i.test(heading);
          if(heading&&!control&&!heading.includes('\t')){
            sourceName=heading;
            const matches=names.get(key);
            const unique=matches?.length===1?matches[0]:null;
            source=sources.has(key)?sources.get(key):unique?{x:unique.x,y:unique.y}:null;
          }
          folder={id:folders.length,name:lines[i-1]?.trim()||'Yağma listesi',sourceName,
            x:source?.x??null,y:source?.y??null,expected:+header[2],read:0};
          folders.push(folder);
          continue;
        }
        if(!folder||!/^\s*\t{2,}[^\t\r\n]+\t\s*\d[\d.,]*\t\s*\d/.test(line))continue;
      }
      targetRows++;
      const coordinate=!fullPage&&raw.match(/(?:\(|\[)?\s*(-?\d{1,3})\s*\|\s*(-?\d{1,3})\s*(?:\)|\])?/);
      if(coordinate){const v=coords.get(Number(coordinate[1])+'|'+Number(coordinate[2]));if(v)matched.set(v.village_id,v);else unknown.push(raw);continue;}
      const cells=raw.split(/\t+/);
      let candidates=names.get(norm(fullPage?cells[0]:raw));
      if(!fullPage&&!candidates)for(const cell of cells){candidates=names.get(norm(cell));if(candidates)break;}
      if(fullPage){
        const qty=cells[3]?.trim()||lines[i+1]?.trim()||'';
        const amount=/^\d{1,6}$/.test(qty)&&+qty>0?+qty:null;
        const distance=Number(cells[2].replace(',','.')),population=Number(cells[1].replace(/[.,]/g,''));
        const axis=d=>Math.min(Math.abs(d),401-Math.abs(d));
        const near=v=>source&&Math.abs(Math.hypot(axis(source.x-v.x),axis(source.y-v.y))-distance)<.101;
        const route={folderId:folder.id,position:folder.read++,sourceName,listName:folder.name,
          x:folder.x,y:folder.y,amount,population,distance};
        if(source&&candidates?.length>1){
          const close=candidates.filter(near);
          if(close.length===1)candidates=close;
        }
        reportRows.push({village_name:cells[0],x:candidates?.length===1?candidates[0].x:null,
          y:candidates?.length===1?candidates[0].y:null,unitText:cells.slice(3).join(' ')||[qty,lines[i+2]?.trim()].join(' '),routes:[route]});
        candidates=candidates?.map(v=>({...v,routes:[near(v)?route:{...route,x:null,y:null}]}));
      }
      if(candidates?.length===1){
        const v=candidates[0],prior=matched.get(v.village_id);
        if(fullPage&&prior)(prior.routes??=[]).push(...v.routes);
        else matched.set(v.village_id,v);
      }else if(candidates?.length>1)ambiguous.push({line:raw,candidates});else unknown.push(raw);
    }
    return {matches:[...matched.values()],ambiguous,unknown,fullPage,listCount:folders.length,targetRows,folders,reportRows};
  }
  // Cache only public, immutable snapshot data. Snapshot IDs change when a day is reimported.
  function openCache(){return new Promise(resolve=>{try{const request=indexedDB.open('ahir-map-history-v1',1);request.onupgradeneeded=()=>request.result.createObjectStore('snapshots');request.onsuccess=()=>resolve(request.result);request.onerror=()=>resolve(null);}catch(_){resolve(null);}});}
  function cacheRead(db,key){return new Promise(resolve=>{if(!db)return resolve(null);try{const req=db.transaction('snapshots','readonly').objectStore('snapshots').get(key);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>resolve(null);}catch(_){resolve(null);}});}
  function cacheWrite(db,key,value){if(!db)return;try{db.transaction('snapshots','readwrite').objectStore('snapshots').put(value,key);}catch(_){}}
  function cachePrune(db,worldId,versions){if(!db)return;try{const tx=db.transaction('snapshots','readwrite'),store=tx.objectStore('snapshots'),keep=new Set(versions.map(v=>worldId+'|'+v.id));const req=store.openKeyCursor();req.onsuccess=()=>{const c=req.result;if(c){if(String(c.key).startsWith(worldId+'|')&&!keep.has(c.key))store.delete(c.key);c.continue();}};}catch(_){}}
  // Only public snapshots can start before login. Never reuse a different world's data.
  let pending,lastMap;
  function prepare(id,page){
    if(page==='p-yagma-kac-asker-gerekli')return;
    if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id||''))return;
    if(pending?.id===id&&pending.page===page)return;
    const data=loadMap({id},page==='p-yagma-pasif-oyuncu-ara');
    data.catch(()=>{}); // A speculative world can be discarded before mount.
    pending={id,page,data};
  }
  async function loadMap(world,isSearch,coordinatesOnly=false){
    const origin=location.origin==='http://127.0.0.1:8765'?'https://ahirtools-test.vercel.app':'';
    const base=origin+'/api/map-history?world_id='+encodeURIComponent(world.id);
    const get=async (url,cache='no-store')=>{const r=await fetch(url,{cache});if(!r.ok)throw Error('Harita geçmişi servisine ulaşılamadı.');return r.json();};
    const meta=await get(base+'&list=1');
    if(!Array.isArray(meta.dates)||!meta.dates.length)throw Error('Bu dünyada kullanılabilir harita geçmişi yok.');
    const versions=Array.isArray(meta.versions)?meta.versions:[];

    const dates=isSearch?meta.dates:meta.dates.slice(0,1);
    const signature=versions.length===meta.dates.length?JSON.stringify([world.id,versions.slice(0,dates.length)]):null;
    if(signature&&lastMap?.signature===signature)return lastMap.index;
    if(!isSearch&&signature&&lastMap?.latest===signature){
      return coordinatesOnly?lastMap.index:indexHistory([lastMap.index.snapshots.at(-1)]);
    }
    const cache=await openCache();
    if(versions.length===meta.dates.length)cachePrune(cache,world.id,versions);
    try{
      const days=await Promise.all(dates.map(async date=>{
        const version=versions.find(v=>v.date===date),key=version&&world.id+'|'+version.id;
        const compact=isSearch&&date!==meta.dates[0];
        const saved=key&&await cacheRead(cache,key);
        if(saved?.date===date&&Array.isArray(saved.villages)&&saved.villages.length===version.count&&(compact||saved.villages.every(v=>Number.isInteger(v.x)&&typeof v.village_name==='string')))return {snapshots:[saved]};
        const result=await get(base+'&date='+encodeURIComponent(date)+(compact?'&compact=1':'')+(version?'&packed=1&version='+encodeURIComponent(version.id):''),version?'default':'no-store');
        const snapshot=unpackDay(result.snapshots?.[0],compact);
        if(!snapshot||snapshot.date!==date||!Array.isArray(snapshot.villages)||version&&snapshot.villages.length!==version.count)throw Error('Harita kaydı doğrulanamadı.');
        if(key)cacheWrite(cache,key,snapshot);
        return {snapshots:[snapshot]};
      }));
      if(coordinatesOnly)return days[0];
      const index=indexHistory(days.flatMap(d=>d.snapshots));
      if(signature)lastMap={signature,index,latest:JSON.stringify([world.id,versions.slice(0,1)])};
      return index;
    }finally{cache?.close();}
  }
  function mount(el,page){
    let db,world,account,queued=false,failed=false;
    function requestAction(form){
      if(stopped||failed)return;
      if(!idx){
        queued=true;
        $('#raid-message').textContent='Veriler güncellenince işlem otomatik başlayacak.';
        return;
      }
      if(isSearch)runSearch(form);
      else if(account){
        preview=matchText(form.elements.text.value,idx.snapshots.at(-1).villages);
        renderPreview();
      }
    }
    let stopped=false,idx=null,list=null,listsReady=false,rows=[],pageNo=1,selected=new Set(),preview=null;
    const isNeeds=page==='p-yagma-kac-asker-gerekli';
    const isSearch=page==='p-yagma-pasif-oyuncu-ara';
    const $=s=>el.querySelector(s);
    const opts=(xs,sel)=>xs.map(([v,t])=>`<option value="${esc(v)}"${String(v)===String(sel)?' selected':''}>${esc(t)}</option>`).join('');
    function frame(){el.innerHTML=`<div id="raid-message" class="raid-muted" role="status">Harita geçmişi yükleniyor…</div><div id="raid-body"></div><div class="raid-modal" id="raid-modal" hidden><div class="raid-dialog" role="dialog" aria-modal="true"><div id="raid-dialog-body"></div><button type="button" class="button subtle" id="raid-close">Kapat</button></div></div>`;$('#raid-close').onclick=()=>$('#raid-modal').hidden=true;$('#raid-modal').onclick=e=>{if(e.target.id==='raid-modal')e.target.hidden=true;};}
    function unavailable(message='Oyun dünyası alınamadı. Sayfayı yenile.'){
      failed=true;
      $('#raid-message').innerHTML=`<span class="raid-error">${esc(message)}</span>`;
      const submit=$('#raid-search button[type=submit],#raid-import button,#needs-preview');
      if(submit)submit.disabled=true;
    }
    async function connect(client,activeWorld,user){
      db=client;world=activeWorld;account=user;
      if(!isSearch&&!account){
        $('#raid-message').textContent=world.name;
        listForm();return;
      }
      if(isNeeds){
        const label=world.name+' · '+world.speed+'×';
        $('#raid-message').textContent=label;
        calculator.connect(world,async ()=>{
          $('#raid-message').textContent=label+' · Koordinatlar kontrol ediliyor…';
          let map;
          try{map=await loadMap(world,false,true);}
          catch{
            if(!stopped)$('#raid-message').textContent=label+' · Harita alınamadı. Listedeki mesafeler kullanılıyor.';
            return;
          }
          if(stopped)return;
          $('#raid-message').textContent=label;
          calculator.setMap(map.snapshots.at(-1).villages);
        });
        return;
      }
      try{
        prepare(world.id,page);
        const mapPromise=pending.data;
        pending=null;
        const listPromise=account&&db ? Promise.resolve(db.from('yagma_listeleri').select('id,villages,updated_at').eq('world_id',world.id).maybeSingle()) : Promise.resolve(null);
        const formReady=listPromise.then(result=>{
          if(stopped)return;
          if(result?.error&&!isSearch)throw Error("Yağma listesi yüklenemedi.");
          if(result&&!result.error){list=result.data;listsReady=true;}
          if(isSearch){
            const farm=$('#raid-search').elements.farm;
            const count=new Set((list?.villages||[]).map(v=>v.village_id)).size;
            farm.disabled=false;
            farm.options[count?1:0].defaultSelected=true;
            farm.value=count?'without':'all';
            $('#raid-list-count').innerHTML=listsReady?`· ${houses(count)}`:'';
            $('#raid-list-note').textContent=listsReady?'':account?'Liste yüklenemedi. Liste filtresi kullanılamıyor.':'Liste filtresi için giriş yap.';
          }else renderLists();
        });
        const [map]=await Promise.all([mapPromise,formReady]);
        if(stopped)return;
        idx=map;
        $('.raid-find')?.oninput();
        $('#raid-message').textContent=`${world.name} · Son harita: ${idx.snapshots.at(-1).date.split('-').reverse().join('.')} · ${isSearch?idx.snapshots.length+' günlük kayıt. Sabit nüfus kesin pasiflik göstermez. Natar köyleri ayrı değerlendirilir.':'Her dünyada tek bir yağma listen var.'}`;
        const form=$('#raid-search,#raid-import');
        if(queued&&form?.reportValidity())requestAction(form);
      }catch(e){if(!stopped)unavailable(e.message||'Veriler yüklenemedi.');}
    }
    function advancedPanel(){
      const range=(key,label)=>`<fieldset><legend>${label}</legend><div class="raid-range">
        <input name="min${key}" aria-label="${label} alt sınırı" type="number" min="0" step="${key==='Distance'?'any':1}" placeholder="En az">
        <span aria-hidden="true">–</span>
        <input name="max${key}" aria-label="${label} üst sınırı" type="number" min="0" step="${key==='Distance'?'any':1}" placeholder="En çok">
      </div></fieldset>`;
      const names=(key,label,kind)=>`<div class="raid-names">
        <label for="find-${key}">${label}</label>
        <div class="raid-tokens"><input id="find-${key}" data-names="${key}" data-kind="${kind}" list="choices-${key}" autocomplete="off" placeholder="${kind==='name'?'Oyuncu adı':'Birlik etiketi'}"></div>
        <datalist id="choices-${key}"></datalist></div>`;
      return `<details id="raid-advanced">
        <summary><svg class="raid-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 7h4m6 0h10M2 17h10m6 0h4"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/></svg>
          Gelişmiş filtreler <span id="raid-active" aria-live="polite"></span></summary>
        <div class="raid-options">
          <div class="raid-ranges">${range('Distance','Mesafe')}${range('Player','Oyuncu nüfusu')}${range('Village','Köy nüfusu')}</div>
          <div><div class="raid-people">
            ${names('players','Yalnız bu oyuncular','name')}${names('alliances','Yalnız bu birlikler','alliance')}
            ${names('excludePlayers','Hariç tutulacak oyuncular','name')}${names('excludeAlliances','Hariç tutulacak birlikler','alliance')}
          </div><small>Yazıp önerilerden seç veya birden fazla adı virgülle ayır.</small></div>
          <fieldset><legend>Hariç tutulacak kabileler</legend><div class="raid-tribes">
            ${Object.entries(tribes).filter(([id])=>id!=='5').map(([id,title])=>`<label><input type="checkbox" name="excludeTribes" value="${id}">${helmets[id]?`<span aria-hidden="true">${helmet(id)}</span>`: ''}${esc(title)}</label>`).join('')}
          </div></fieldset>
          <div class="raid-rules">
            <label>Pasiflik kapsamı<select name="mode"><option value="player">Oyuncunun tüm köyleri</option><option value="village">Yalnız bu köy</option></select></label>
            <label>En fazla günlük nüfus artışı<input name="growth" type="number" min="0" value="0"></label>
            <label>Başkent<select name="capital"><option value="all">Tümü</option><option value="yes">Yalnız başkent</option><option value="no">Başkent olmayan</option></select></label>
            <label class="raid-switch"><input type="checkbox" role="switch" name="natar">Natar köylerini dahil et</label>
          </div>
        </div>
      </details>`;
    }
    function bindAdvanced(form){
      const panel=$('#raid-advanced'),badge=$('#raid-active');
      function count(){
        const active=new Set();
        for(const field of panel.querySelectorAll('[name]')){
          const changed=field.type==='checkbox'?field.checked:field.tagName==='SELECT'?field.selectedIndex>0:field.name==='growth'?Number(field.value)>0:field.value!=='';
          if(changed)active.add(field.name.replace(/^(min|max)/,''));
        }
        badge.textContent=active.size?active.size+' etkin':'';
      }
      const choices=new Map();
      for(const field of panel.querySelectorAll('[data-names]')){
        const {names,kind}=field.dataset,box=field.parentElement;
        function commit(){
          const values=field.value.split(',').map(v=>v.trim()).filter(Boolean);
          const seen=new Set([...box.querySelectorAll('input[type=hidden]')].map(i=>norm(i.value)));
          for(const value of values){
            if(seen.has(norm(value)))continue;
            seen.add(norm(value));
            const chip=document.createElement('span');
            chip.innerHTML=`<input type="hidden" name="${names}" value="${esc(value)}"><button type="button" aria-label="${esc(value)} seçimini kaldır">${esc(value)} ×</button>`;
            chip.querySelector('button').onclick=()=>{chip.remove();count();field.focus();};
            field.before(chip);
          }
          field.value='';field.list.replaceChildren();count();
        }
        field.oninput=e=>{
          if(e.isComposing)return;
          if(field.value.includes(',')||e.inputType==='insertReplacementText')return commit();
          const q=norm(field.value);
          field.list.replaceChildren();
          if(!idx||q.length<(kind==='name'?2:1))return;
          if(!choices.has(kind))choices.set(kind,[...new Set([...idx.players.values()].map(p=>p[kind]).filter(Boolean))].map(v=>[v,norm(v)]));
          for(const [value,key] of choices.get(kind)){
            if(key.includes(q))field.list.append(new Option(value,value));
            if(field.list.options.length>=12)break;
          }
        };
        field.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&field.value){e.preventDefault();commit();}};
        field.onchange=commit;
        field.onblur=()=>{if(field.value)commit();};
      }
      panel.addEventListener('input',count);
      panel.addEventListener('invalid',()=>{panel.open=true;},true);
      form.addEventListener('reset',()=>{panel.querySelectorAll('.raid-tokens span').forEach(c=>c.remove());panel.querySelectorAll('datalist').forEach(d=>d.replaceChildren());badge.textContent='';});
      form.addEventListener('submit',()=>panel.querySelectorAll('[data-names]').forEach(f=>{if(f.value)f.onchange();}));
    }
    function searchForm(){
      const body=$('#raid-body');body.innerHTML=`<section class="raid-card"><form id="raid-search"><div class="raid-grid raid-main"><label>X koordinatın<input name="x" type="number" min="-200" max="200" required></label><label>Y koordinatın<input name="y" type="number" min="-200" max="200" required></label><label>Pasiflik süresi<select name="days">${opts(Array.from({length:7},(_,i)=>[i+1,(i+1)+' gün']),2)}</select></label><label>Sıralama<select name="sort">${opts([['distance','Mesafe'],['village','Köy nüfusu'],['player','Oyuncu nüfusu'],['tribe','Kabile']],'distance')}</select></label><label>Yağma listem <select name="farm" disabled><option value="all">Tüm köyler</option><option value="without">Listemde olmayanlar</option><option value="with">Listemde olanlar</option></select></label></div>${advancedPanel()}<div class="raid-tools">
        <a href="/portal/yagma/yagma-listesi/">${icon('list')} Yağma listem <span id="raid-list-count"></span></a>
        <span id="raid-list-note"></span>
        <button type="reset" class="button subtle">Filtreleri temizle</button>
        <button type="submit" class="button primary">${icon('search')} Ara</button>
      </div></form></section><section class="raid-card"><div id="raid-results"><div class="raid-empty"><strong>Yakındaki köyleri bul</strong><p>Koordinatlarını girip Ara’ya bas. Günlük nüfus değişimleri burada görünecek.</p></div></div></section>`;
      bindAdvanced($('#raid-search'));
      $('#raid-search').onreset=()=>{queued=false;selected.clear();rows=[];$('#raid-results').innerHTML='<div class="raid-empty">Yeni arama için koordinatlarını gir.</div>';};
      $('#raid-search').onsubmit=e=>{e.preventDefault();requestAction(e.currentTarget);};
    }
    function runSearch(form){
      const f=new FormData(form),x=Number(f.get('x')),y=Number(f.get('y')),days=Number(f.get('days')),max=Number(f.get('growth')||0),mode=f.get('mode');
      const included=k=>new Set(f.getAll(k).map(norm).filter(Boolean));
      const excludedTribes=new Set(f.getAll('excludeTribes'));
      const ip=included('players'),ep=included('excludePlayers'),ia=included('alliances'),ea=included('excludeAlliances');
      if(f.get('farm')!=='all'&&!listsReady){alert('Yağma listesi filtresi için giriş yapıp listenin yüklenmesini bekle.');return;}
      const farm=new Set((list?.villages||[]).map(v=>Number(v.village_id)));
      const num=k=>f.get(k)===''?null:Number(f.get(k));
      const minD=num('minDistance'),maxD=num('maxDistance'),minP=num('minPlayer'),maxP=num('maxPlayer'),minV=num('minVillage'),maxV=num('maxVillage');
      if((minD!=null&&maxD!=null&&minD>maxD)||(minP!=null&&maxP!=null&&minP>maxP)||(minV!=null&&maxV!=null&&minV>maxV)){alert('En düşük değer en yüksek değerden büyük olamaz.');return;}
      const size=world.map_radius*2+1;
      rows=[];for(const v of idx.snapshots.at(-1).villages){
        const p=idx.players.get(v.player_id);if(!p)continue;
        const dx=Math.abs(v.x-x),dy=Math.abs(v.y-y),dist=Math.hypot(Math.min(dx,size-dx),Math.min(dy,size-dy));
        if((Number(v.tribe)===5&&!f.has('natar'))||excludedTribes.has(String(v.tribe))||(ip.size&&!ip.has(norm(v.player_name)))||ep.has(norm(v.player_name))||(ia.size&&!ia.has(norm(v.alliance_tag)))||ea.has(norm(v.alliance_tag))||(minD!=null&&dist<minD)||(maxD!=null&&dist>maxD)||(minP!=null&&p.population<minP)||(maxP!=null&&p.population>maxP)||(minV!=null&&v.population<minV)||(maxV!=null&&v.population>maxV)||(f.get('farm')==='with'&&!farm.has(v.village_id))||(f.get('farm')==='without'&&farm.has(v.village_id))||(f.get('capital')==='yes'&&!v.is_capital)||(f.get('capital')==='no'&&v.is_capital))continue;
        if(idx.inactive(v,days,max,Number(v.tribe)===5?'village':mode))rows.push({v,p,dist});
      }
      const sort=f.get('sort');rows.sort((a,b)=>sort==='village'?b.v.population-a.v.population:sort==='player'?b.p.population-a.p.population:sort==='tribe'?a.v.tribe-b.v.tribe:a.dist-b.dist);
      selected.clear();pageNo=1;renderResults();
    }
    function delta(value){return `<span class="raid-delta ${value==null?'':value>0?'raid-up':value<0?'raid-down':''}" title="${value==null?'Veri eksik veya sahip değişmiş':'Günlük nüfus değişimi'}">${value==null?'—':value>0?'+'+value:value}</span>`;}
    function dateHeads(){return idx.snapshots.slice(1).reverse().map(s=>`<th>${esc(s.date.slice(8,10)+'.'+s.date.slice(5,7))}</th>`).join('');}
    function renderResults(){
      const box=$('#raid-results'),size=Number(box.dataset.size||50);box.dataset.size=size;
      const maxPage=Math.max(1,Math.ceil(rows.length/size));pageNo=Math.min(pageNo,maxPage);const shown=rows.slice((pageNo-1)*size,pageNo*size);

      box.innerHTML=`<div class="raid-toolbar"><h2>Arama sonuçları <span class="raid-count">${number.format(rows.length)}</span></h2>
        <label>Sayfada <select id="raid-size">${opts([[10,10],[25,25],[50,50],[100,100]],size)}</select></label></div>
        <div class="raid-scroll"><table class="raid-table raid-data"><thead><tr>
        <th><input type="checkbox" id="raid-all" aria-label="Bu sayfayı seç" title="Bu sayfayı seç"></th><th>Mesafe</th><th>Oyuncu / birlik</th><th>Köy</th>${dateHeads()}</tr></thead>
        <tbody>${shown.map(({v,p,dist})=>`<tr>
        <td><input type="checkbox" aria-label="${esc(v.village_name)} köyünü seç" data-pick="${v.village_id}" ${selected.has(v.village_id)?'checked':''}></td>
        <td><b>${dist.toFixed(2)}</b></td>
        <td><div class="raid-person">${helmet(v.tribe)}<div><button class="raid-link" data-player="${p.id}">${esc(p.name)}</button>
          ${p.alliance?`<button class="raid-link" data-alliance="${p.allianceId}">[${esc(p.alliance)}]</button>`:''}
          <small>${metric(p.population,'Oyuncu nüfusu')}${houses(p.villages.length)}</small></div></div></td>
        <td>${villageCell(v,world.hostname)}</td>${idx.changes.slice(1).reverse().map(c=>`<td>${delta(c.get(v.village_id))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        ${rows.length?'':'<div class="raid-empty">Bu filtrelerle köy bulunamadı.</div>'}
        <div class="raid-actions raid-pages"><button type="button" class="button subtle" id="raid-prev" ${pageNo===1?'disabled':''}>Önceki</button> Sayfa ${pageNo} / ${maxPage} <button type="button" class="button subtle" id="raid-next" ${pageNo===maxPage?'disabled':''}>Sonraki</button></div>
        <div class="raid-actions raid-selection" hidden><strong aria-live="polite"></strong><button type="button" class="button subtle" id="raid-clear">Seçimi temizle</button><button type="button" class="button primary" id="raid-open">${icon('map')} Seçilenleri haritada aç</button></div>`;
      const picks=[...box.querySelectorAll('[data-pick]')],all=$('#raid-all'),bar=$('.raid-selection');
      function updateSelection(){
        let count=0;
        for(const c of picks){
          c.checked=selected.has(Number(c.dataset.pick));
          if(c.checked)count++;
        }
        all.disabled=!picks.length;
        all.checked=count>0&&count===picks.length;
        all.indeterminate=count>0&&count<picks.length;
        bar.hidden=!selected.size;
        bar.querySelector('strong').textContent=selected.size+' köy seçili';
      }
      picks.forEach(c=>c.onchange=()=>{c.checked?selected.add(Number(c.dataset.pick)):selected.delete(Number(c.dataset.pick));updateSelection();});
      all.onchange=()=>{for(const {v} of shown)all.checked?selected.add(v.village_id):selected.delete(v.village_id);updateSelection();};
      $('#raid-clear').onclick=()=>{selected.clear();updateSelection();};
      updateSelection();
      $('#raid-size').onchange=e=>{box.dataset.size=e.target.value;pageNo=1;renderResults();};$('#raid-prev').onclick=()=>{pageNo--;renderResults();};$('#raid-next').onclick=()=>{pageNo++;renderResults();};
      $('#raid-open').onclick=()=>{let blocked=0;for(const {v} of rows.filter(r=>selected.has(r.v.village_id))){const w=window.open(`https://${world.hostname}/position_details.php?x=${v.x}&y=${v.y}`,'_blank');if(!w)blocked++;else w.opener=null;}if(blocked)alert(`${blocked} sekme tarayıcı tarafından engellendi. Açılır pencerelere izin verip yeniden deneyin.`);};
      box.querySelectorAll('[data-player]').forEach(b=>b.onclick=()=>playerDetail(Number(b.dataset.player)));box.querySelectorAll('[data-alliance]').forEach(b=>b.onclick=()=>allianceDetail(Number(b.dataset.alliance)));
    }
    function dialog(title,content){$('#raid-dialog-body').innerHTML=`<h2>${esc(title)}</h2><div class="raid-scroll">${content}</div>`;$('#raid-modal').hidden=false;}
    function playerDetail(id){const p=idx.players.get(id);if(!p)return;dialog(p.name,`<table class="raid-table"><thead><tr><th>Köy</th>${dateHeads()}</tr></thead><tbody>${p.villages.map(v=>`<tr><td>${villageCell(v,world.hostname)}</td>${idx.changes.slice(1).reverse().map(c=>`<td>${delta(c.get(v.village_id))}</td>`).join('')}</tr>`).join('')}</tbody></table>`);}
    function allianceDetail(id){const members=[...idx.players.values()].filter(p=>p.allianceId===id);if(!members.length)return;dialog(`${members[0].alliance} · Güncel birlik üyeleri`,`<table class="raid-table"><thead><tr><th>Oyuncu</th><th>Nüfus</th>${dateHeads()}</tr></thead><tbody>${members.sort((a,b)=>b.population-a.population).map(p=>`<tr><td><div class="raid-person">${helmet(p.villages[0].tribe)}${esc(p.name)}</div></td><td>${metric(p.population)}</td>${idx.snapshots.slice(1).map((s,i)=>{const a=idx.totals[i+1].get(p.id),b=idx.totals[i].get(p.id);return a!=null&&b!=null&&Date.parse(s.date)-Date.parse(idx.snapshots[i].date)===86400000?delta(a-b):delta(null);}).reverse().map(d=>`<td>${d}</td>`).join('')}</tr>`).join('')}</tbody></table>`);}
    function listForm(initial=false){
      const body=$('#raid-body');if(!initial&&!account){body.innerHTML='<section class="raid-card"><h2>Yağma listem</h2><p>Listeni kaydetmek için giriş yap.</p></section>';return;}
      body.innerHTML=`<div class="raid-split">
        <section class="raid-card"><div class="raid-toolbar"><h2>${icon('list')} Yağma listem</h2><a class="button subtle" href="/portal/yagma/kac-asker-gerekli/">Kaç asker gerekli?</a><a class="button subtle" href="/portal/yagma/pasif-oyuncu-ara/">${icon('search')} Pasif oyuncu ara</a></div><div id="raid-lists"></div></section>
        <section class="raid-card"><h2 id="raid-import-title">Listeyi içe aktar</h2>
        <p class="raid-muted">Travian’da saklamak istediğin tüm listeleri aç. <kbd>Ctrl+A</kbd> ve <kbd>Ctrl+C</kbd> ile sayfayı kopyala.</p>
        <form id="raid-import"><div class="raid-form">
        <label>Travian’dan kopyalanan metin<textarea name="text" rows="5" placeholder="Kopyaladığın sayfayı Ctrl+V ile buraya yapıştır" required></textarea></label></div>
        <div class="raid-actions"><button class="button primary">${icon('search')} Eşleşmeleri önizle</button></div></form><div id="raid-preview"></div></section></div>`;
      $('#raid-import').elements.text.oninput=()=>{preview=null;$('#raid-preview').replaceChildren();};
      $('#raid-import').onsubmit=e=>{e.preventDefault();requestAction(e.currentTarget);};
      if(initial)$('#raid-lists').textContent='Liste kontrol ediliyor…';
      else renderLists();
    }
    function renderPreview(){
      const box=$('#raid-preview');if(!preview)return;
      const missing=preview.folders.reduce((n,f)=>n+Math.max(0,f.expected-f.read),0);
      box.innerHTML=`<h3>Önizleme</h3>${preview.fullPage?`<p>${preview.listCount} liste başlığı ve ${preview.targetRows} hedef satırı okundu.</p>${missing?`<p class="raid-error">${missing} hedefin ayrıntıları eksik. Kapalı listelerin başlıkları saklanır. Tüm hedefleri dahil etmek için listeleri oyunda açıp yeniden kopyala.</p>`:''}`:''}<p>${preview.matches.length} köy eşleşti · ${preview.ambiguous.length} belirsiz satır · ${preview.unknown.length} eşleşmeyen satır</p>${preview.ambiguous.map((a,i)=>`<label>${esc(a.line)} <select data-amb="${i}"><option value="">Seç veya atla</option>${a.candidates.map(v=>`<option value="${v.village_id}">${esc(v.village_name)} (${v.x}|${v.y}) · ${esc(v.player_name)}</option>`).join('')}</select></label>`).join('')}<details><summary>Eşleşen köyler</summary><ul>${preview.matches.map(v=>`<li>${esc(v.village_name)} (${v.x}|${v.y}) · ${esc(v.player_name)}</li>`).join('')}</ul></details><details><summary>Eşleşmeyen satırlar</summary><p class="raid-muted">Oyun arayüzüne ait diğer metinler de burada görünebilir. Köy adlarını ve koordinatlarını kontrol et.</p><pre style="white-space:pre-wrap">${esc(preview.unknown.join('\n'))}</pre></details><div id="raid-changes" aria-live="polite"></div>
        <div class="raid-actions"><button type="button" class="button primary" id="raid-save">${list?'Listeyi güncelle':'Listeyi kaydet'}</button></div>`;
      const button=$('#raid-save');
      function compare(){
        const chosen=[...preview.matches];
        box.querySelectorAll('[data-amb]').forEach(s=>{
          const v=preview.ambiguous[Number(s.dataset.amb)].candidates.find(x=>String(x.village_id)===s.value);
          if(v)chosen.push(v);
        });
        const diff=listChanges(list?.villages||[],chosen,preview.folders);
        const summary=(label,items)=>items.length?`<details><summary>${label} (${items.length})</summary><ul>${items.map(v=>`<li>${esc(v.village_name)} (${esc(v.x)}|${esc(v.y)})</li>`).join('')}</ul></details>`:'';
        $('#raid-changes').innerHTML=`<p><strong>${diff.payload.length} köy</strong> · ${diff.added.length} eklenecek · ${diff.removed.length} çıkarılacak</p>
          ${preview.fullPage?`<p>${diff.payload.flatMap(v=>v.routes||[]).filter(r=>r.x!=null).length} rotanın çıkış koordinatı doğrulandı.</p>
            <details><summary>Çıkış köyleri ve listeler</summary>${preview.folders.map(f=>`<p>${esc(f.sourceName||'Çıkış bilinmiyor')} ${f.x==null?'':`(${f.x}|${f.y})`} · ${esc(f.name)} · ${f.read}/${f.expected} hedef okundu</p>`).join('')}</details>`:''}
          ${list?summary('Eklenecek köyler',diff.added)+summary('Çıkarılacak köyler',diff.removed):''}`;
        button.disabled=!diff.payload.length;
        return diff;
      }
      box.querySelectorAll('[data-amb]').forEach(s=>s.onchange=compare);
      compare();
      button.onclick=async()=>{
        const {payload,removed}=compare();
        if(!payload.length||stopped)return;
        if(removed.length&&!confirm(`Mevcut ${list.villages.length} köyden ${removed.length} tanesi yeni metinde eşleşmedi ve listeden çıkarılacak. Güncelleme sonrasında ${payload.length} köy kalacak. Devam edilsin mi?`))return;
        const form=$('#raid-import');
        const controls=[...el.querySelectorAll('#raid-import button,#raid-preview select,#raid-save,[data-delete]')];
        controls.forEach(c=>c.disabled=true);
        form.elements.text.readOnly=true;
        try{
          const table=db.from('yagma_listeleri');
          const query=list
            ? table.update({villages:payload}).eq('id',list.id).eq('world_id',world.id).eq('updated_at',list.updated_at)
            : table.insert({world_id:world.id,name:'Yağma listem',villages:payload});
          const {data,error}=await query.select('id,villages,updated_at').maybeSingle();
          if(stopped)return;
          if(error||!data){
            alert(error&&error.code!=='23505'?'Liste kaydedilemedi. Tekrar dene.':'Liste başka bir sekmede değişti. Sayfayı yenileyip tekrar önizle.');
            return;
          }
          const action=list?'güncellendi':'kaydedildi';
          list=data;preview=null;listForm();
          $('#raid-message').textContent=`${world.name} · Liste ${action}. ${list.villages.length} köy.`;
        }finally{
          form.elements.text.readOnly=false;
          controls.forEach(c=>c.disabled=false);
        }
      };
    }
    function renderLists(){
      const box=$('#raid-lists');
      $('#raid-import-title').textContent=list?'Listeyi güncelle':'Listeyi içe aktar';
      box.innerHTML=list?`<div class="raid-list-row"><strong>${esc(world.name)} ${houses(list.villages.length)}</strong>
        <button type="button" class="button subtle" data-view>Göster</button><button type="button" class="button subtle" data-delete>Sil</button></div>
        <p class="raid-muted">Son güncelleme · ${new Date(list.updated_at).toLocaleString('tr-TR')}</p>
        <p>Güncellemede yalnızca önizlemedeki köyler kalır. Kaydetmeden önce değişiklikleri kontrol et.</p>`:
        '<div class="raid-empty">Henüz kayıtlı köy yok. İlk listen için Travian’dan kopyaladığın metni yapıştır.</div>';
      if(!list)return;
      box.querySelector('[data-view]').onclick=()=>{
        dialog('Yağma listem',`<input class="raid-find" type="search" aria-label="Listede ara" placeholder="Köy, koordinat veya oyuncu ara"><div id="raid-matches"></div>`);
        const field=$('.raid-find'),out=$('#raid-matches');
        function show(limit=50){
          const term=norm(field.value);
          const entries=(list.villages||[]).map(v=>({v,now:idx?.maps.at(-1).get(Number(v.village_id))}))
            .filter(({v,now})=>norm([v.village_name,v.x+'|'+v.y,now?.village_name,now?.player_name].join(' ')).includes(term));
          out.innerHTML=`<table class="raid-table"><thead><tr><th>Köy (${entries.length})</th><th>Güncel oyuncu</th></tr></thead><tbody>${entries.slice(0,limit).map(({v,now})=>
            `<tr><td>${now?villageCell(now,world.hostname):esc(v.village_name)+' ('+esc(v.x)+'|'+esc(v.y)+')'}</td><td>${now?`<div class="raid-person">${helmet(now.tribe)}${esc(now.player_name)}</div>`:idx?'—':'Yükleniyor…'}</td></tr>`).join('')}</tbody></table>${entries.length>limit?'<button class="button subtle" type="button">Daha fazla göster</button>':''}`;
          const more=out.querySelector('button');
          if(more)more.onclick=()=>show(limit+50);
        }
        field.oninput=()=>{field.parentElement.scrollTop=0;show();};show();field.focus();
      };
      box.querySelector('[data-delete]').onclick=async e=>{
        if(!confirm(`${world.name} yağma listendeki ${list.villages.length} köyün tamamı silinsin mi?`))return;
        const button=e.currentTarget;
        button.disabled=true;
        const {data,error}=await db.from('yagma_listeleri').delete().eq('id',list.id).eq('world_id',world.id).eq('updated_at',list.updated_at).select('id').maybeSingle();
        if(stopped)return;
        if(error||!data){button.disabled=false;alert('Liste silinemedi. Sayfayı yenileyip tekrar dene.');return;}
        list=null;renderLists();
        if(preview)renderPreview();
        $('#raid-message').textContent=world.name+' · Liste silindi.';
      };
    }
    let calculator;
    frame();
    if(isSearch)searchForm();
    else if(isNeeds){
      $('#raid-message').textContent='';
      calculator=root.AhirRaidNeeds.mount($('#raid-body'),esc);
    }else listForm(true);
    return {connect,unavailable,stop(){stopped=true;}};

  }
  const api={listChanges,helmet,prepare,unpackDay,indexHistory,matchText,mount};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else {
    root.AhirNativeRaid=api;
    try{
      const id=new URL(location.href).searchParams.get('world')??localStorage.getItem('ahirtools-active-world-v1');
      prepare(id,document.body.dataset.page);
    }catch(_){ /* Storage may be unavailable. Mount uses the validated world. */ }
  }
})(typeof window==='undefined'?globalThis:window);
