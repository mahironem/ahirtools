(function(root){
  'use strict';
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tribes={1:'Roma',2:'Cermen',3:'Galya',4:'Doğa',5:'Natar',6:'Mısır',7:'Hun',8:'Sparta',9:'Viking'};
  const norm=v=>String(v||'').normalize('NFC').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').replace(/\s+/g,' ').trim().toLocaleLowerCase('tr-TR');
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
  function matchText(text,villages){
    const coords=new Map(villages.map(v=>[v.x+'|'+v.y,v])), names=new Map();
    for(const v of villages){const k=norm(v.village_name);if(!names.has(k))names.set(k,[]);names.get(k).push(v);}
    const matched=new Map(),ambiguous=[],unknown=[];
    const clean=text.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'');
    const fullPage=/yağmalanıyor/i.test(clean)&&/son yağma/i.test(clean);
    // A copied whole Travian page contains the player's own village coordinates,
    // news and interface text. Only actual tabular target rows are candidates.
    const lines=fullPage?clean.split(/\r?\n/).filter(line=>/^\s*\t{2,}[^\t\r\n]+\t\s*\d[\d.,]*\t\s*\d/.test(line)):clean.split(/\r?\n/);
    const listCount=fullPage?(clean.match(/\d+\s*\/\s*\d+\s*yağmalanıyor/gi)||[]).length:0;
    for(const raw of lines.map(x=>x.trim()).filter(Boolean)){
      const coordinate=raw.match(/(?:\(|\[)?\s*(-?\d{1,3})\s*\|\s*(-?\d{1,3})\s*(?:\)|\])?/);
      if(coordinate){const v=coords.get(Number(coordinate[1])+'|'+Number(coordinate[2]));if(v)matched.set(v.village_id,v);else unknown.push(raw);continue;}
      let candidates=names.get(norm(raw));
      if(!candidates){for(const cell of raw.split(/\t+/)){const found=names.get(norm(cell));if(found){candidates=found;break;}}}
      if(candidates?.length===1)matched.set(candidates[0].village_id,candidates[0]);else if(candidates?.length>1)ambiguous.push({line:raw,candidates});else unknown.push(raw);
    }
    return {matches:[...matched.values()],ambiguous,unknown,fullPage,listCount,targetRows:lines.length};
  }
  // Cache only public, immutable snapshot data. Snapshot IDs change when a day is reimported.
  function openCache(){return new Promise(resolve=>{try{const request=indexedDB.open('ahir-map-history-v1',1);request.onupgradeneeded=()=>request.result.createObjectStore('snapshots');request.onsuccess=()=>resolve(request.result);request.onerror=()=>resolve(null);}catch(_){resolve(null);}});}
  function cacheRead(db,key){return new Promise(resolve=>{if(!db)return resolve(null);try{const req=db.transaction('snapshots','readonly').objectStore('snapshots').get(key);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>resolve(null);}catch(_){resolve(null);}});}
  function cacheWrite(db,key,value){if(!db)return;try{db.transaction('snapshots','readwrite').objectStore('snapshots').put(value,key);}catch(_){}}
  function cachePrune(db,worldId,versions){if(!db)return;try{const tx=db.transaction('snapshots','readwrite'),store=tx.objectStore('snapshots'),keep=new Set(versions.map(v=>worldId+'|'+v.id));const req=store.openKeyCursor();req.onsuccess=()=>{const c=req.result;if(c){if(String(c.key).startsWith(worldId+'|')&&!keep.has(c.key))c.delete();c.continue();}};}catch(_){}}
  // Only public snapshots can start before login. Never reuse a different world's data.
  let pending;
  function prepare(id,page){
    if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id||''))return;
    if(pending?.id===id&&pending.page===page)return;
    const data=loadMap({id},page==='p-yagma-pasif-oyuncu-ara');
    data.catch(()=>{}); // A speculative world can be discarded before mount.
    pending={id,page,data};
  }
  async function loadMap(world,isSearch){
    const origin=location.origin==='http://127.0.0.1:8765'?'https://ahirtools-test.vercel.app':'';
    const base=origin+'/api/map-history?world_id='+encodeURIComponent(world.id);
    const get=async (url,cache='no-store')=>{const r=await fetch(url,{cache});if(!r.ok)throw Error('Harita geçmişi servisine ulaşılamadı.');return r.json();};
    const [meta,cache]=await Promise.all([get(base+'&list=1'),openCache()]);
    if(!Array.isArray(meta.dates)||!meta.dates.length)throw Error('Bu dünyada kullanılabilir harita geçmişi yok.');
    const versions=Array.isArray(meta.versions)?meta.versions:[];
    if(versions.length===meta.dates.length)cachePrune(cache,world.id,versions);
    const dates=isSearch?meta.dates:meta.dates.slice(0,1);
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
    return indexHistory(days.flatMap(d=>d.snapshots));
  }
  function mount(el,db,world,page,account){
    let stopped=false,idx=null,lists=[],listsReady=false,rows=[],pageNo=1,selected=new Set(),preview=null;
    const isSearch=page==='p-yagma-pasif-oyuncu-ara';
    const css=document.createElement('style');css.textContent=`.raid-card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:22px;margin:0 0 20px}.raid-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:14px}.raid-grid label,.raid-form label{display:grid;gap:6px;color:var(--muted)}.raid-card input,.raid-card select,.raid-card textarea{background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:10px;min-width:0;width:100%;box-sizing:border-box}.raid-card input[type=checkbox]{width:auto}.raid-actions{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin:16px 0}.raid-scroll{overflow:auto}.raid-table{border-collapse:collapse;width:100%;white-space:nowrap}.raid-table th,.raid-table td{padding:10px;border-bottom:1px solid var(--line);text-align:left}.raid-table button.raid-link{padding:0;background:none;color:var(--accent,#10cda6);border:0;cursor:pointer;font:inherit}.raid-delta{border-radius:5px;padding:3px 6px;background:#263449}.raid-up{background:#a5263d;color:white}.raid-down{background:#087c55;color:white}.raid-modal{position:fixed;inset:0;background:#000b;z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px}.raid-modal[hidden]{display:none}.raid-dialog{background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:14px;padding:20px;max-height:85vh;max-width:1100px;width:100%;overflow:auto}.raid-muted{color:var(--muted)}.raid-error{color:#f67878}.raid-card h2{margin-top:0}.raid-check{display:flex!important;grid-template-columns:auto 1fr;align-items:center;gap:8px}`;document.head.appendChild(css);
    css.textContent += `
      #portal-raid-module{--raid-accent:#18c99e;--raid-soft:rgba(24,201,158,.10)}
      #raid-message{display:flex;align-items:center;gap:8px;padding:0 2px 14px;font-size:13px;line-height:1.5}
      .raid-card{box-shadow:0 12px 30px rgba(0,0,0,.08);padding:24px}
      .raid-card h2{font-size:20px;letter-spacing:-.02em;margin-bottom:6px}
      .raid-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:22px}
      .raid-heading p{margin:5px 0 0;color:var(--muted);font-size:13px}
      .raid-eyebrow{color:var(--raid-accent);font-size:11px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;margin-bottom:6px}
      .raid-grid{gap:15px}.raid-grid label,.raid-form label{font-size:12px;font-weight:700}
      .raid-card input,.raid-card select,.raid-card textarea{min-height:42px;transition:border-color .15s,box-shadow .15s}
      .raid-card input:focus,.raid-card select:focus,.raid-card textarea:focus{outline:none;border-color:var(--raid-accent);box-shadow:0 0 0 3px var(--raid-soft)}
      .raid-card details>summary{cursor:pointer;color:var(--raid-accent);font-weight:700;font-size:13px;padding:4px 0}
      .raid-actions{gap:10px}.raid-actions .button{min-height:40px}
      .raid-toolbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:12px}
      .raid-toolbar h2{margin:0}.raid-count{display:inline-flex;background:var(--raid-soft);color:var(--raid-accent);font-size:13px;padding:4px 9px;border-radius:20px;margin-left:6px;vertical-align:middle}
      .raid-scroll{border:1px solid var(--line);border-radius:12px}.raid-table{font-size:13px}
      .raid-table th{background:var(--bg);color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.04em}
      .raid-table td{background:var(--panel);vertical-align:middle}.raid-table tbody tr:hover td{background:var(--raid-soft)}
      .raid-table td small{display:inline-block;margin-top:4px;color:var(--muted)}
      .raid-table button.raid-link{font-weight:700}.raid-table input[type=checkbox]{width:17px;height:17px;min-height:0;accent-color:var(--raid-accent)}
      .raid-delta{display:inline-block;min-width:23px;text-align:center;font-size:12px;font-weight:700}
      .raid-modal .raid-scroll{margin:15px 0}.raid-form{display:grid;gap:15px}.raid-form textarea{resize:vertical}
      .raid-list-row{display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid var(--line)}
      .raid-list-row strong{flex:1}.raid-list-row span{color:var(--muted);font-size:13px}
      .raid-empty{padding:28px 12px;text-align:center;color:var(--muted)}
      @media(max-width:650px){.raid-card{padding:16px}.raid-heading{display:block}.raid-list-row{flex-wrap:wrap}.raid-list-row strong{flex-basis:100%}}
    `;

    const $=s=>el.querySelector(s);
    const opts=(xs,sel)=>xs.map(([v,t])=>`<option value="${esc(v)}"${String(v)===String(sel)?' selected':''}>${esc(t)}</option>`).join('');
    function frame(){el.innerHTML=`<div id="raid-message" class="raid-muted" role="status">Harita geçmişi yükleniyor…</div><div id="raid-body"></div><div class="raid-modal" id="raid-modal" hidden><div class="raid-dialog" role="dialog" aria-modal="true"><div id="raid-dialog-body"></div><button type="button" class="button subtle" id="raid-close">Kapat</button></div></div>`;$('#raid-close').onclick=()=>$('#raid-modal').hidden=true;$('#raid-modal').onclick=e=>{if(e.target.id==='raid-modal')e.target.hidden=true;};}
    async function load(){
      frame();try{
        prepare(world.id,page);
        const mapPromise=pending.data;
        pending=null;
        const listPromise=account&&db ? Promise.resolve(db.from('yagma_listeleri').select('id,name,villages,updated_at').eq('world_id',world.id).order('name')) : Promise.resolve(null);
        const formReady=listPromise.then(result=>{if(stopped)return;if(result?.error&&!isSearch)throw Error("Yağma listeleri yüklenemedi.");if(result&&!result.error){lists=result.data||[];listsReady=true;}if(isSearch){searchForm();$('#raid-search button[type=submit]').disabled=true;$('#raid-message').textContent=world.name+' · Harita geçmişi yükleniyor…';}else if(!result||!result.error){listForm();$('#raid-message').textContent=world.name+' · Kayıtlı listelerin hazır. Köy verileri yükleniyor…';}});
        const [map]=await Promise.all([mapPromise.catch(async error=>{await formReady;throw error;}),formReady]);
        idx=map;
        if(stopped)return;
        $('#raid-message').textContent=`${world.name} · Son harita: ${idx.snapshots.at(-1).date} · ${isSearch?idx.snapshots.length+' günlük kayıt':'Güncel harita'}. Nüfus değişmemesi kesin pasiflik kanıtı değildir. Natar köyleri köy bazında değerlendirilir.`;
        if(isSearch){if(!$('#raid-search'))searchForm();$('#raid-search button[type=submit]').disabled=false;}else if(!$('#raid-import')&&account)listForm();
      }catch(e){if(!stopped)$('#raid-message').innerHTML=`<span class="raid-error">${esc(e.message||'Veriler yüklenemedi.')}</span>`;}
    }
    function searchForm(){
      const body=$('#raid-body');body.innerHTML=`<section class="raid-card"><div class="raid-heading"><div><div class="raid-eyebrow">YAĞMA ARAÇLARI</div><h2>Pasif köyleri ara</h2><p>Konumunu ve arama tercihlerini seç, yakınındaki köyleri karşılaştır.</p></div></div><form id="raid-search"><div class="raid-grid"><label>Kendi X koordinatın<input name="x" type="number" min="-${world.map_radius}" max="${world.map_radius}" required></label><label>Kendi Y koordinatın<input name="y" type="number" min="-${world.map_radius}" max="${world.map_radius}" required></label><label>Pasiflik süresi<select name="days">${opts(Array.from({length:7},(_,i)=>[i+1,(i+1)+' gün']),2)}</select></label><label>Sıralama<select name="sort">${opts([['distance','Mesafe'],['village','Köy nüfusu'],['player','Oyuncu nüfusu'],['tribe','Kabile']],'distance')}</select></label><label>Yağma listem <select name="farm">${opts([['all','Tüm köyler'],['without','Listemde olmayanlar'],['with','Listemde olanlar']],listsReady&&lists.some(l=>(l.villages||[]).length)?'without':'all')}</select></label></div><p class="raid-muted">${listsReady?lists.length+' kayıtlı liste · '+new Set(lists.flatMap(l=>(l.villages||[]).map(v=>v.village_id))).size+' köy':account?'Yağma listeleri yüklenemedi; liste filtresi kullanılamıyor.':'Liste filtresi için giriş yap.'}</p><details style="margin-top:18px"><summary>Gelişmiş filtreler</summary><div class="raid-grid" style="margin-top:15px"><label>Pasiflik kapsamı<select name="mode"><option value="player">Oyuncunun tüm köyleri</option><option value="village">Yalnız bu köy</option></select></label><label>En fazla günlük nüfus artışı<input name="growth" type="number" min="0" value="0"></label><label>En az mesafe<input name="minDistance" type="number" min="0" step="any"></label><label>En fazla mesafe<input name="maxDistance" type="number" min="0" step="any"></label><label>Oyuncu nüfusu en az<input name="minPlayer" type="number" min="0"></label><label>Oyuncu nüfusu en fazla<input name="maxPlayer" type="number" min="0"></label><label>Köy nüfusu en az<input name="minVillage" type="number" min="0"></label><label>Köy nüfusu en fazla<input name="maxVillage" type="number" min="0"></label><label>Yalnız oyuncular (virgülle)<input name="players"></label><label>Hariç oyuncular<input name="excludePlayers"></label><label>Yalnız birlikler<input name="alliances"></label><label>Hariç birlikler<input name="excludeAlliances"></label><label>Hariç tutulacak kabileler (Ctrl ile çoklu seçim)<select name="excludeTribes" multiple size="4">${opts(Object.entries(tribes),'')}</select></label><label>Başkent<select name="capital">${opts([['all','Tümü'],['yes','Yalnız başkent'],['no','Başkent olmayan']],'all')}</select></label><label class="raid-check"><input type="checkbox" name="natar"> Natar köylerini dahil et</label></div></details><div class="raid-actions"><button type="submit" class="button primary">Ara</button><button type="reset" class="button subtle">Filtreleri temizle</button><a href="/portal/yagma/yagma-listesi/">Yağma listelerim</a></div></form></section><section class="raid-card"><div id="raid-results"><div class="raid-empty"><strong>Aramaya hazır</strong><p>Koordinatlarını girerek çevrendeki köyleri keşfet.</p></div></div></section>`;
      $('#raid-search').onsubmit=e=>{e.preventDefault();runSearch(e.currentTarget);};
    }
    function runSearch(form){
      const f=new FormData(form),x=Number(f.get('x')),y=Number(f.get('y')),days=Number(f.get('days')),max=Number(f.get('growth')||0),mode=f.get('mode');
      const included=k=>new Set(String(f.get(k)||'').split(',').map(norm).filter(Boolean));
      const ip=included('players'),ep=included('excludePlayers'),ia=included('alliances'),ea=included('excludeAlliances');
      if(f.get('farm')!=='all'&&!listsReady){alert('Yağma listesi filtresi için giriş yapıp listelerinin yüklenmesini bekle.');return;}
      const farm=new Set(lists.flatMap(l=>(l.villages||[]).map(v=>Number(v.village_id))));
      const num=k=>f.get(k)===''?null:Number(f.get(k));
      const minD=num('minDistance'),maxD=num('maxDistance'),minP=num('minPlayer'),maxP=num('maxPlayer'),minV=num('minVillage'),maxV=num('maxVillage');
      if((minD!=null&&maxD!=null&&minD>maxD)||(minP!=null&&maxP!=null&&minP>maxP)||(minV!=null&&maxV!=null&&minV>maxV)){alert('En düşük değer en yüksek değerden büyük olamaz.');return;}
      const size=world.map_radius*2+1;
      rows=[];for(const v of idx.snapshots.at(-1).villages){
        const p=idx.players.get(v.player_id);if(!p)continue;
        const dx=Math.abs(v.x-x),dy=Math.abs(v.y-y),dist=Math.hypot(Math.min(dx,size-dx),Math.min(dy,size-dy));
        if((Number(v.tribe)===5&&!f.has('natar'))||f.getAll('excludeTribes').includes(String(v.tribe))||(ip.size&&!ip.has(norm(v.player_name)))||ep.has(norm(v.player_name))||(ia.size&&!ia.has(norm(v.alliance_tag)))||ea.has(norm(v.alliance_tag))||(minD!=null&&dist<minD)||(maxD!=null&&dist>maxD)||(minP!=null&&p.population<minP)||(maxP!=null&&p.population>maxP)||(minV!=null&&v.population<minV)||(maxV!=null&&v.population>maxV)||(f.get('farm')==='with'&&!farm.has(v.village_id))||(f.get('farm')==='without'&&farm.has(v.village_id))||(f.get('capital')==='yes'&&!v.is_capital)||(f.get('capital')==='no'&&v.is_capital))continue;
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
      box.innerHTML=`<div class="raid-toolbar"><h2>Arama sonuçları <span class="raid-count">${rows.length}</span></h2><span class="raid-muted">${world.name} · ${idx.snapshots.at(-1).date}</span></div><div class="raid-actions"><button type="button" class="button subtle" id="raid-all">Bu sayfayı seç</button><button type="button" class="button subtle" id="raid-clear">Seçimi temizle</button><span>${selected.size} köy seçili</span><button type="button" class="button primary" id="raid-open">Seçilenleri haritada aç</button><label>Sayfada <select id="raid-size">${opts([[10,10],[25,25],[50,50],[100,100]],size)}</select></label></div><div class="raid-scroll"><table class="raid-table"><thead><tr><th>Seç</th><th>Mesafe</th><th>Oyuncu / birlik</th><th>Köy</th>${dateHeads()}</tr></thead><tbody>${shown.map(({v,p,dist})=>`<tr><td><input type="checkbox" data-pick="${v.village_id}" ${selected.has(v.village_id)?'checked':''}></td><td>${dist.toFixed(2)}</td><td><button class="raid-link" data-player="${p.id}">${esc(p.name)}</button> ${p.alliance?`[<button class="raid-link" data-alliance="${p.allianceId}">${esc(p.alliance)}</button>]`:''}<br><small>${esc(tribes[v.tribe]||'Bilinmiyor')} · ${p.population} nüfus · ${p.villages.length} köy</small></td><td>${v.is_capital?'♜ ':''}${esc(v.village_name)} (${v.x}|${v.y})<br><small>${v.population} nüfus</small></td>${idx.changes.slice(1).reverse().map(c=>`<td>${delta(c.get(v.village_id))}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="raid-actions"><button type="button" class="button subtle" id="raid-prev" ${pageNo===1?'disabled':''}>Önceki</button> Sayfa ${pageNo} / ${maxPage} <button type="button" class="button subtle" id="raid-next" ${pageNo===maxPage?'disabled':''}>Sonraki</button></div>`;
      box.querySelectorAll('[data-pick]').forEach(c=>c.onchange=()=>{c.checked?selected.add(Number(c.dataset.pick)):selected.delete(Number(c.dataset.pick));renderResults();});
      $('#raid-all').onclick=()=>{shown.forEach(r=>selected.add(r.v.village_id));renderResults();};$('#raid-clear').onclick=()=>{selected.clear();renderResults();};
      $('#raid-size').onchange=e=>{box.dataset.size=e.target.value;pageNo=1;renderResults();};$('#raid-prev').onclick=()=>{pageNo--;renderResults();};$('#raid-next').onclick=()=>{pageNo++;renderResults();};
      $('#raid-open').onclick=()=>{let blocked=0;for(const {v} of rows.filter(r=>selected.has(r.v.village_id))){const w=window.open(`https://${world.hostname}/position_details.php?x=${v.x}&y=${v.y}`,'_blank');if(!w)blocked++;else w.opener=null;}if(blocked)alert(`${blocked} sekme tarayıcı tarafından engellendi. Açılır pencerelere izin verip yeniden deneyin.`);};
      box.querySelectorAll('[data-player]').forEach(b=>b.onclick=()=>playerDetail(Number(b.dataset.player)));box.querySelectorAll('[data-alliance]').forEach(b=>b.onclick=()=>allianceDetail(Number(b.dataset.alliance)));
    }
    function dialog(title,content){$('#raid-dialog-body').innerHTML=`<h2>${esc(title)}</h2><div class="raid-scroll">${content}</div>`;$('#raid-modal').hidden=false;}
    function playerDetail(id){const p=idx.players.get(id);if(!p)return;dialog(p.name,`<table class="raid-table"><thead><tr><th>Köy</th>${dateHeads()}</tr></thead><tbody>${p.villages.map(v=>`<tr><td>${esc(v.village_name)} (${v.x}|${v.y}) · ${v.population}</td>${idx.changes.slice(1).reverse().map(c=>`<td>${delta(c.get(v.village_id))}</td>`).join('')}</tr>`).join('')}</tbody></table>`);}
    function allianceDetail(id){const members=[...idx.players.values()].filter(p=>p.allianceId===id);if(!members.length)return;dialog(`${members[0].alliance} · Güncel birlik üyeleri`,`<table class="raid-table"><thead><tr><th>Oyuncu</th><th>Nüfus</th>${dateHeads()}</tr></thead><tbody>${members.sort((a,b)=>b.population-a.population).map(p=>`<tr><td>${esc(p.name)}</td><td>${p.population}</td>${idx.snapshots.slice(1).map((s,i)=>{const a=idx.totals[i+1].get(p.id),b=idx.totals[i].get(p.id);return a!=null&&b!=null&&Date.parse(s.date)-Date.parse(idx.snapshots[i].date)===86400000?delta(a-b):delta(null);}).reverse().map(d=>`<td>${d}</td>`).join('')}</tr>`).join('')}</tbody></table>`);}
    function listForm(){
      const body=$('#raid-body');if(!account){body.innerHTML='<section class="raid-card"><h2>Yağma listelerim</h2><p>Listelerini kaydetmek için giriş yap.</p></section>';return;}
      body.innerHTML=`<section class="raid-card"><div class="raid-heading"><div><div class="raid-eyebrow">LİSTELERİM</div><h2>Yağma listesi içe aktar</h2><p>Oyundaki açık listelerini kopyalayıp yapıştır. Kaydetmeden önce eşleşmeleri kontrol edebilirsin.</p></div><a class="button subtle" href="/portal/yagma/pasif-oyuncu-ara/">Pasif oyuncu ara</a></div><form id="raid-import"><div class="raid-form"><label>Liste adı<input name="name" maxlength="100" required></label><label>Oyun sayfasından kopyalanan metin<textarea name="text" rows="10" required></textarea></label></div><div class="raid-actions"><button class="button primary">Eşleşmeleri önizle</button></div></form><div id="raid-preview"></div></section><section class="raid-card"><h2>Kayıtlı listeler</h2><div id="raid-lists"></div></section>`;
      $('#raid-import').onsubmit=e=>{e.preventDefault();const f=e.currentTarget;if(!idx){alert('Köy verileri henüz yükleniyor. Birazdan tekrar dene.');return;}preview=matchText(f.elements.text.value,idx.snapshots.at(-1).villages);renderPreview();};renderLists();
    }
    function renderPreview(){
      const box=$('#raid-preview');if(!preview)return;
      box.innerHTML=`<h3>Önizleme</h3>${preview.fullPage?`<p class="raid-error">Oyun sayfasında ${preview.listCount} liste başlığı görüldü; yalnız açık listelerdeki ${preview.targetRows} köy satırı okunabildi. Diğer listeleri oyunda açıp tekrar kopyala. Kapalı listeler bu içe aktarmaya dahil değildir.</p>`:''}<p>${preview.matches.length} köy eşleşti · ${preview.ambiguous.length} belirsiz satır · ${preview.unknown.length} eşleşmeyen satır</p>${preview.ambiguous.map((a,i)=>`<label>${esc(a.line)} <select data-amb="${i}"><option value="">Seç veya atla</option>${a.candidates.map(v=>`<option value="${v.village_id}">${esc(v.village_name)} (${v.x}|${v.y}) · ${esc(v.player_name)}</option>`).join('')}</select></label>`).join('')}<details><summary>Eşleşen köyler</summary><ul>${preview.matches.map(v=>`<li>${esc(v.village_name)} (${v.x}|${v.y}) · ${esc(v.player_name)}</li>`).join('')}</ul></details><details><summary>Eşleşmeyen satırlar</summary><p class="raid-muted">Oyun arayüzüne ait diğer metinler de burada görünebilir. Köy adlarını ve koordinatlarını kontrol et.</p><pre style="white-space:pre-wrap">${esc(preview.unknown.join('\n'))}</pre></details><div class="raid-actions"><button type="button" class="button primary" id="raid-save">Yeni liste olarak kaydet</button></div>`;
      $('#raid-save').onclick=async()=>{
        const name=$('#raid-import').elements.name.value.trim();if(!name)return alert('Liste adı gir.');
        const villages=new Map(preview.matches.map(v=>[v.village_id,v]));
        box.querySelectorAll('[data-amb]').forEach(s=>{const a=preview.ambiguous[Number(s.dataset.amb)],v=a.candidates.find(x=>String(x.village_id)===s.value);if(v)villages.set(v.village_id,v);});
        if(!villages.size)return alert('Kaydedilecek köy seçilmedi.');
        const payload=[...villages.values()].map(v=>({village_id:v.village_id,x:v.x,y:v.y,village_name:v.village_name}));
        const button=$('#raid-save');button.disabled=true;
        const {error}=await db.from('yagma_listeleri').insert({world_id:world.id,name,villages:payload});
        if(stopped)return;if(error){button.disabled=false;alert('Liste kaydedilemedi. Aynı isimde liste olup olmadığını kontrol et.');return;}
        const result=await db.from('yagma_listeleri').select('id,name,villages,updated_at').eq('world_id',world.id).order('name');if(result.error){button.disabled=false;alert('Liste kaydedildi ancak liste yenilenemedi.');return;}lists=result.data||[];preview=null;listForm();
      };
    }
    function renderLists(){
      const box=$('#raid-lists');box.innerHTML=lists.length?lists.map(l=>`<div class="raid-list-row"><strong>${esc(l.name)}</strong><span>${(l.villages||[]).length} köy</span><button type="button" class="button subtle" data-view="${esc(l.id)}">Göster</button><button type="button" class="button subtle" data-delete="${esc(l.id)}">Sil</button></div>`).join(''):'<div class="raid-empty">Henüz kayıtlı liste yok. İlk listeni yukarıdan ekleyebilirsin.</div>';
      box.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{const list=lists.find(l=>l.id===b.dataset.view);dialog(list.name,`<ul>${(list.villages||[]).map(v=>`<li>${esc(v.village_name)} (${esc(v.x)}|${esc(v.y)})</li>`).join('')}</ul>`);});
      box.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{const list=lists.find(l=>l.id===b.dataset.delete);if(!confirm(`“${list.name}” listesini silmek istiyor musun?`))return;b.disabled=true;const {error}=await db.from('yagma_listeleri').delete().eq('id',list.id).eq('world_id',world.id);if(error){b.disabled=false;alert('Liste silinemedi.');return;}lists=lists.filter(l=>l.id!==list.id);renderLists();});
    }
    load();return ()=>{stopped=true;css.remove();};
  }
  const api={prepare,unpackDay,indexHistory,matchText,mount};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else {
    root.AhirNativeRaid=api;
    try{
      const id=new URL(location.href).searchParams.get('world')??localStorage.getItem('ahirtools-active-world-v1');
      prepare(id,document.body.dataset.page);
    }catch(_){ /* Storage may be unavailable. Mount uses the validated world. */ }
  }
})(typeof window==='undefined'?globalThis:window);
