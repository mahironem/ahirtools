(() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = value => Number(value).toLocaleString('tr-TR');
  const time = value => {const date=new Date(value);return Number.isNaN(date.getTime())?esc(value):esc(new Intl.DateTimeFormat('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(date));};
  const tribes = {Roma:'romans',Galya:'gauls',Cermen:'teutons',Hun:'huns','Mısır':'egyptians'};
  const aliases={'Toytatın Şimşeği':['Toytat'],'İmparator Atlısı':['İmparator'],'Equites Imperatoris':['İmparator'],'Equites Caesaris':['Sezar'],'Kopeş Savaşçısı':['Khopesh'],'Savaş Arabalı Reşef':['Resheph'],'Bozkır Atlısı':['Bozkır'],'Balta Sallayan':['Balta'],'Tokmak Sallayan':['Tokmak']};
  const count=(army,unit)=>{const data=army.asker_verileri||{};for(const key of [unit.name,unit.id,...(aliases[unit.name]||[])])if(data[key]!=null)return Number(data[key])||0;return 0;};
  const button = (action,label,id='') => `<button type="button" class="button" data-action="${action}" data-id="${esc(id)}">${label}</button>`;
  function mount(root, rows, {group,call,world,personal=false,db,userId}) {
    const latest=new Map();
    if(personal)for(const row of rows){const key=row.x_koordinat+'|'+row.y_koordinat,previous=latest.get(key);if(!previous||new Date(row.son_guncelleme)>new Date(previous.son_guncelleme))latest.set(key,row);}
    const role=a=>{if(a.bireysel_ordu_turu)return a.bireysel_ordu_turu;const u=window.AHIR_TROOPS.tribes.find(t=>t.id===tribes[a.irk])?.units||[];let attack=0,defense=0;for(const x of u.filter(v=>['infantry','cavalry'].includes(v.type))){const n=count(a,x);attack+=n*x.a;defense+=n*(x.di+x.dc)/2;}return defense>0&&defense>=attack?'defense':'attack';};
    const armies = personal?[...latest.values()].filter(a=>a.durum!=='Pasif'&&['defense','hybrid'].includes(role(a))):rows.filter(a => a.ekip_paylasimi && a.durum !== 'Pasif' && (a.ekip_yonetici_savunma ?? a.ekip_uye_savunma ?? a.ekip_auto_savunma));
    const newTarget = () => ({id:crypto.randomUUID(),x:'',y:'',arrival:'',margin:5,note:'',orders:new Map(), settings:new Map()});
    let targets=[newTarget()], step=1, editing=null, busy=false, map={}, planned=[], deadlineTimer=null;
    const selectedPlanned=new Set();
    let server=Number(world.speed || world.hostname?.match(/\.x(\d+)\./)?.[1] || 1);
    const core=window.AHIR_DISTANCE;
    const units=a=>(window.AHIR_TROOPS.tribes.find(t=>t.id===tribes[a.irk])?.units||[]).slice(0,10).map(u=>({...u,stock:count(a,u)})).filter(u=>u.stock>0);
    const combatUnits = a => units(a).filter(u => ['infantry','cavalry'].includes(u.type));
    const savedBoots=a=>({0:0,25:1,50:2,75:3}[Number(a.asker_verileri?._hero_boots)]??0);
    const savedStandard=a=>({0:0,15:4,20:5,25:6}[Number(a.asker_verileri?._hero_standard)]??0);
    const assignmentSettings=a=>({artefact:1,boots:savedBoots(a),left:savedStandard(a),relation:'ally',hero:false,...modifiers.get(a.id)});
    let publishedStock = new Map(), planName='', planFilter='';
    function reservedKey(army) {
      return '(' + army.x_koordinat + '|' + army.y_koordinat + ')';
    }
    const sum=list=>Object.values(list||{}).reduce((n,v)=>n+v,0);
    const icon=u=>'<img class="dp-unit-icon" src="/portal/assets/troop-icons-v2/'+esc(u.id)+'.webp" alt="" loading="lazy">';
    const reserve = 'reserve';
    const modifiers=new Map();
    let distanceAscending=true;
    let source = reserve, destination = '', splitId = null, undo = null;
    const selected = new Set();
    const selectedUnits = new Map();
    const playerKey=name=>String(name||'').trim().toLocaleLowerCase('tr');
    const publishedHeroUsed=a=>personal&&planned.some(task=>playerKey(task.saldiran_oyuncu)===playerKey(a.kullanici_adi)&&(!task.varis_saati||Number.isNaN(Date.parse(task.varis_saati))||Date.parse(task.varis_saati)>Date.now())&&/(?:^| · )Kahraman:\s*Var(?: · |$)/i.test(String(task.oyuncu_notu||'')));
    const heroUsed=a=>publishedHeroUsed(a)||targets.some(t=>[...t.settings].some(([id,settings])=>settings.hero&&playerKey(armies.find(row=>row.id===id)?.kullanici_adi)===playerKey(a.kullanici_adi)));
    function setHeroForArmy(a,enabled){
      if(!personal)return;
      if(enabled){const player=String(a.kullanici_adi||'').toLocaleLowerCase('tr');for(const other of armies)if(other.id!==a.id&&String(other.kullanici_adi||'').toLocaleLowerCase('tr')===player&&modifiers.has(other.id))modifiers.set(other.id,{...modifiers.get(other.id),hero:false});}
      modifiers.set(a.id,{artefact:1,boots:savedBoots(a),left:savedStandard(a),mount:0,ty:Number(a.turnuva_yeri)||0,...modifiers.get(a.id),hero:!!enabled});
    }
    function clearSelection() {
      selected.clear();
      selectedUnits.clear();
    }
    const selectionCount = () => new Set([...selected, ...selectedUnits.keys()]).size;
    const roster = armies.filter(a => units(a).length);
    const targetById = id => targets.find(t => t.id === id);
    function quantity(a, bucket) {
      if (bucket !== reserve) return targetById(bucket)?.orders.get(a.id) || {};
      const published = publishedStock.get(reservedKey(a)) || {};
      return Object.fromEntries(combatUnits(a).map(u => [u.name, Math.max(0, u.stock - (published[u.name] || 0) - targets.reduce(
        (total, t) => total + (t.orders.get(a.id)?.[u.name] || 0), 0))]));
    }
    const coord=t=>t.x+'|'+t.y;
    const name=t=>map[coord(t)]?.slice(0,2).join(' · ')||'Hedef';
    function journey(t,a,q,override=null){
      const speeds=combatUnits(a).filter(u=>q[u.name]>0).map(u=>u.v);
      if(!speeds.length)return null;
      const speed=Math.min(...speeds);
      const mod=override||(!personal?modifiers.get(a.id):t.settings.get(a.id))||{artefact:1,boots:0,left:0};
      const hero=personal?!!mod.hero:!!(mod.boots||mod.left);
      const trip=core.calculate({hero,heroIgnoreSpeed:personal,mount:3,boots:hero?mod.boots:0,left:hero?mod.left:0,relation:mod.relation||'ally',cavalryOnly:combatUnits(a).filter(u=>q[u.name]>0).every(u=>u.type==='cavalry'),tribe:tribes[a.irk],from:[+a.x_koordinat,+a.y_koordinat],to:[+t.x,+t.y],radius:world.map_radius||200,wrap:true,unitSpeed:speed,server,arena:Number(mod.ty??a.turnuva_yeri??0),artefact:mod.artefact});
      const arrival=new Date(t.arrival).getTime()-Number(t.margin)*60000;
      return {speed,trip,arrival,depart:arrival-trip.out*1000};
    }
    root.innerHTML=`<style>.defense-grid{width:100%;border-collapse:collapse;min-width:1100px}.dp-table-scroll{overflow:auto}.dp-distance-heading{border:0;background:none;color:inherit;font:inherit;padding:0;cursor:pointer}.dp-distance-heading:hover{color:var(--accent)}.dp-check{width:14px;height:14px;accent-color:#10b981}.dp-hero-equipment{display:flex;gap:4px;align-items:end;flex-wrap:nowrap}.dp-hero-equipment label{min-width:0;font-size:10px}.dp-hero-equipment label:first-child{width:62px}.dp-hero-equipment label:last-child{width:102px}.dp-hero-equipment select{width:100%;min-width:0;padding:5px 2px;font-size:11px}.dp-unit-icon{width:25px;height:25px;object-fit:contain}.dp-units{display:flex;gap:7px;flex-wrap:wrap}.dp-unit{display:grid;justify-items:center;gap:2px;min-width:66px;padding:4px;border:1px solid var(--line);border-radius:7px}.dp-unit label{display:flex!important;align-items:center;gap:3px}.dp-unit input{width:13px;height:13px;min-height:0!important}.dp-unit small{font:700 10px ui-monospace,monospace}.dp-ontime{color:#34d399}.dp-late{color:#fb7185}.dp-player-village{min-width:160px}.dp-player-village strong{color:var(--text)}.dp-player-village div{margin-top:5px;white-space:nowrap;font-size:11px}.dp-village{color:#7dd3fc}.dp-coord{color:#34d399}.dp-ty{width:62px!important;text-align:center}.defense-grid th:first-child,.defense-grid td:first-child{width:40px;text-align:center}.defense-grid td:nth-child(2){font-weight:700}.defense-grid td:nth-child(3){min-width:150px}.defense-grid th,.defense-grid td{padding:10px;border-bottom:1px solid var(--line);text-align:left}.defense-grid th{background:var(--bg);color:var(--muted)}.defense-grid select{width:auto}.dp{display:grid;gap:18px;color:var(--text)}.dp h2,.dp h3{margin:0;color:var(--text)}.dp-heading{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.dp-heading p{color:var(--muted);margin:6px 0 0}.dp-eyebrow{font-size:10px;letter-spacing:.12em;font-weight:800;color:#10b981}.dp-count{border:1px solid rgba(16,185,129,.35);background:rgba(16,185,129,.12);color:#10b981;padding:7px 11px;border-radius:999px;font-size:12px;font-weight:700}.dp-tile{transition:border-color .15s,background .15s}.dp-tile[aria-pressed=true]{background:rgba(16,185,129,.12);border-color:#10b981}.dp fieldset{padding:16px}.dp legend{padding:0 7px;color:var(--text);font-weight:700}.dp .row{align-items:end}.dp input,.dp select{min-height:38px;box-sizing:border-box}.dp button.button{min-height:40px;border:1px solid var(--line);border-radius:9px;background:var(--panel2);color:var(--text);padding:8px 14px;font-weight:700;cursor:pointer}.dp button[data-action=next],.dp button[data-action=assign],.dp button[data-action=review],.dp button[data-action=publish]{background:#10b981;color:#06291f;border-color:#10b981}.dp button[data-action=delete-plan]{min-height:30px;padding:4px 9px;font-size:10px}.dp button:hover{filter:brightness(1.12)}.dp-assigned-list{border:1px solid var(--line);border-radius:12px;padding:14px;background:var(--panel2)}.dp-assigned-list h3{font-size:14px;margin-bottom:8px}.dp-assigned{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:9px 0;border-top:1px solid var(--line)}.dp-assigned small{display:block;color:var(--muted)}.dp-empty{text-align:center;color:var(--muted);padding:24px!important}.dp-actions{padding-top:4px}.dp-plan-table{overflow:auto}.dp-planned-panel{overflow:hidden;border:1px solid var(--line);border-radius:16px;background:var(--panel);box-shadow:var(--shadow)}.dp-planned-panel .team-own-task-head{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:15px 18px;background:var(--bg);border-bottom:1px solid var(--line);color:var(--text)}.dp-planned-panel .team-own-task-scroll{overflow:auto}.dp-planned-panel .team-own-task-table{width:100%;min-width:1080px;border-collapse:collapse;text-align:left;font-size:12px;color:var(--text)}.dp-planned-panel .team-own-task-table th{padding:11px 12px;background:var(--bg);color:var(--muted);border-bottom:1px solid var(--line);font-size:10px;line-height:1.35;letter-spacing:.045em;text-transform:uppercase;vertical-align:middle;white-space:nowrap}.dp-planned-panel .team-own-task-table td{padding:12px;border-bottom:1px solid var(--line);vertical-align:middle}.dp-planned-panel .team-own-task-table tbody tr{background:var(--panel)}.dp-planned-panel .team-own-task-table tbody tr:hover{background:var(--panel2)}.dp-planned-panel .team-own-task-table tbody tr:last-child td{border-bottom:0}.dp-planned-panel .team-own-task-primary{display:block;color:var(--text);font-weight:750;white-space:nowrap}.dp-planned-panel .team-own-task-sub{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:5px;color:var(--muted);font-size:11px}.dp-planned-panel .team-own-task-coord{color:var(--accent);font-family:ui-monospace,monospace}.dp-planned-panel .team-own-task-village{color:#7dd3fc}.dp-planned-panel .team-own-task-speed{display:block;margin-bottom:6px;color:var(--text);font-weight:700;white-space:nowrap}.dp-planned-panel .team-own-task-times{display:flex;flex-direction:column;gap:6px;white-space:nowrap;font-family:ui-monospace,monospace;font-size:11px;font-weight:700}.dp-planned-panel .team-own-task-depart{color:#fbbf24}.dp-planned-panel .team-own-task-arrive{color:#34d399;white-space:nowrap;font-family:ui-monospace,monospace;font-size:11px;font-weight:750}.dp-planned-panel .team-own-task-effects{display:flex;flex-direction:column;align-items:flex-start;gap:5px}.dp-planned-panel .team-own-task-effect{display:inline-flex;padding:3px 6px;border:1px solid rgba(129,140,248,.28);border-radius:6px;background:rgba(99,102,241,.1);color:#a5b4fc;font-size:10px;font-weight:700;white-space:nowrap}.dp-planned-panel .team-own-task-effect.speed{border-color:rgba(251,191,36,.28);background:rgba(245,158,11,.1);color:#fbbf24}.dp-planned-panel .team-own-defense-units{display:flex;flex-wrap:wrap;gap:5px;min-width:180px}.dp-planned-panel .team-own-defense-unit{display:inline-flex;align-items:center;gap:4px;padding:3px 6px;border:1px solid var(--line);border-radius:7px;background:var(--panel2);white-space:nowrap;font-size:10px}.dp-planned-panel .team-own-defense-unit img{width:20px;height:20px;object-fit:contain}.dp-planned-panel .team-own-defense-unit strong{font-variant-numeric:tabular-nums;color:var(--text)}.dp-planned-panel .team-own-defense-note{display:block;margin-top:5px;color:var(--muted);font-size:10px;white-space:normal}.dp-planned-panel .team-own-task-note{max-width:180px;color:var(--muted);font-size:11px;white-space:normal}.dp-planned-panel .team-own-task-status{display:inline-block;padding:4px 8px;border:1px solid rgba(52,211,153,.3);border-radius:7px;background:rgba(16,185,129,.12);color:#34d399;font-size:10px;font-weight:750;white-space:nowrap}.dp-planned-panel .dp-manager-plan{display:inline-flex;margin-top:5px;padding:3px 6px;border:1px solid rgba(251,191,36,.28);border-radius:6px;background:rgba(245,158,11,.1);color:#fbbf24;font-size:10px;font-weight:700;white-space:nowrap}.dp-planned-panel .dp-plan-actions{display:flex;align-items:center;gap:7px;justify-content:flex-start}.dp article,.dp fieldset{background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:12px;margin:0}.dp .row{display:flex;gap:10px;flex-wrap:wrap;align-items:end}.dp label{display:grid;gap:4px;color:var(--muted);font-size:12px}.dp input,.dp select{padding:7px;max-width:100%;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:6px}.dp input[type=number]{width:8ch}.dp p{margin:8px 0}.dp [aria-pressed=true]{outline:2px solid var(--accent,#10b981)}.dp .late{color:var(--text);font-weight:700}.dp output{display:block;margin-top:6px}.dp-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:6px}.dp-tile{background:var(--panel2);color:var(--text);border:1px solid var(--line);border-radius:9px;text-align:left;padding:9px;cursor:pointer}.dp-tile span,.dp-army small{display:block;color:var(--muted)}.dp-controls,.dp-army{display:flex;align-items:center;flex-wrap:wrap;gap:8px}.dp-controls{position:sticky;top:var(--header-height,64px);z-index:2;background:var(--panel,var(--bg));border:1px solid var(--line);border-radius:10px;padding:8px}.dp-controls select{max-width:min(65vw,360px)}.dp-army{justify-content:space-between}.dp-army label{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer;color:var(--text);font-size:inherit}.dp-army input{width:18px;height:18px}.dp article>small{display:block;color:var(--muted)}@media(max-width:600px){.dp-tiles{grid-template-columns:repeat(2,minmax(0,1fr));max-height:11rem;overflow:auto}.dp-controls{top:0}.dp article,.dp fieldset{min-width:0}.dp-planned-panel .team-own-task-table{min-width:1080px}}.dp-tile .dp-target-clock{display:inline;font-variant-numeric:tabular-nums}.dp-assigned-detail{gap:16px}.dp-assigned-village{color:var(--muted)}.dp-assigned-units{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.dp-assigned-unit{display:inline-flex;gap:4px;padding:4px 8px;background:var(--bg);border:1px solid var(--line);border-radius:7px;font-size:12px;color:var(--muted)}.dp-assigned-unit b{color:var(--text);font-variant-numeric:tabular-nums}</style><div class="dp"></div><p role="status"></p>`;
    const panel=root.querySelector('.dp'),status=root.querySelector('[role=status]');
    const labelTarget=t=>esc(name(t))+' ('+esc(coord(t))+')';
    function targetForm(t){
      return `<fieldset data-target="${t.id}"><legend>Hedef ${targets.indexOf(t)+1}</legend><div class="row">${['x','y'].map(k=>`<label>${k.toUpperCase()}<input required type="number" min="-200" max="200" data-field="${k}" value="${esc(t[k])}"></label>`).join('')}<label>Saldırı varış zamanı (yerel saat)<input required type="datetime-local" step="1" data-field="arrival" value="${esc(t.arrival)}"></label><label>Kaç dakika önce varsın?<input required type="number" min="1" step="1" data-field="margin" value="${esc(t.margin)}"></label><label>Not<input maxlength="300" data-field="note" value="${esc(t.note)}"></label>${targets.length>1?button('remove','Kaldır',t.id):''}</div><div class="dp-map-name">${esc(map[coord(t)]?.slice(0,2).join(' · ')||'')}</div><div class="dp-remaining"></div></fieldset>`;
    }
    function timing(t,a,q){
      const j=journey(t,a,q);
      return j?`${j.trip.d.toFixed(1)} kare · Yol ${core.duration(j.trip.out)} · En geç çıkış <strong>${time(j.depart)}</strong> · ${j.depart>Date.now()?'Yetişebilir':'Çıkış zamanı geçti'}`:'Kalan asker yok';
    }
    function buckets() {
      return [reserve, ...targets.map(t => t.id)];
    }
    const bucketLabel = id => id === reserve ? 'Yedek' : labelTarget(targetById(id));
    function bucketTotals(id) {
      const counts = roster.map(a => sum(quantity(a, id))).filter(n => n > 0);
      return { armies: counts.length, soldiers: counts.reduce((total, n) => total + n, 0) };
    }
    function changeSource(id) {
      source = id;
      clearSelection();
      splitId = null;
      if (!destination || destination === source || !buckets().includes(destination))
        destination = buckets().find(key => key !== source);
    }
    function transfer(entries) {
      const from = targetById(source), to = targetById(destination);
      if (source === destination || (!to && destination !== reserve)) throw Error('Bir varış hedefi seç.');
      const heroPlayers=new Set();
      const settingsByArmy=new Map();
      for (const [a, q] of entries) {
        if(personal&&to&&to.orders.has(a.id))throw Error('Bu köy için hedefe ayrılmış bir gönderi var. Önce geri alıp yeniden seç.');
        const config=modifiers.get(a.id)||{};
        if(personal&&to&&config.hero){const key=playerKey(a.kullanici_adi);if(publishedHeroUsed(a))throw Error(a.kullanici_adi+' kahramanı kayıtlı bir savunma planında kullanılıyor.');if(heroPlayers.has(key))throw Error(a.kullanici_adi+' kahramanı aynı anda iki gönderiye ayrılamaz.');heroPlayers.add(key);for(const t of targets)for(const [id,existing] of t.settings){const other=armies.find(row=>row.id===id);if(existing.hero&&playerKey(other?.kullanici_adi)===key)throw Error(a.kullanici_adi+' kahramanı başka bir gönderiye ayrılmış. Önce onu geri al.');}}
        const stock = quantity(a, source);
        if (!sum(q) || Object.entries(q).some(([k,n]) => !Number.isSafeInteger(n) || n < 0 || n > (stock[k] || 0)))
          throw Error('Ayıracağın miktarı eldeki asker sayısına göre gir.');
        if(personal&&to){
          const settings=assignmentSettings(a);
          const trip=journey(to,a,q,settings);
          if(!trip||!(trip.depart>Date.now())){
            throw Error(`${a.kullanici_adi} · ${a.koy_adi}: Seçilen birlikler yetişemiyor. Daha hızlı birlikleri seçip tekrar dene.`);
          }
          settingsByArmy.set(a.id,settings);
        }
      }
      undo = targets.map(t => [t.id, new Map(t.orders)]);
      for (const [a, q] of entries) {
        if (from) {
          const rest = {...from.orders.get(a.id)};
          for (const [k,n] of Object.entries(q)) rest[k] -= n;
          if (sum(rest)) from.orders.set(a.id, rest);
          else from.orders.delete(a.id);
        }
        if (to) {
          const next = {...to.orders.get(a.id)};
          for (const [k,n] of Object.entries(q)) next[k] = (next[k] || 0) + n;
          to.orders.set(a.id, next);
          if(personal){to.settings.set(a.id,settingsByArmy.get(a.id));if(modifiers.get(a.id)?.hero){const player=String(a.kullanici_adi||'').toLocaleLowerCase('tr');for(const other of armies)if(String(other.kullanici_adi||'').toLocaleLowerCase('tr')===player&&modifiers.has(other.id))modifiers.set(other.id,{...modifiers.get(other.id),hero:false});}}
        }
      }
      selected.clear(); splitId = null;
    }
    function board() {
      const target=targetById(destination)||targets[0];
      destination=target.id;
      const totalFor=t=>[...t.orders.values()].reduce((n,q)=>n+sum(q),0);
      const choices=targets.map(t=>`<button type="button" class="dp-tile" data-action="target-select" data-id="${t.id}" aria-pressed="${t.id===target.id}"><strong>${labelTarget(t)}</strong><span>${personal?`${fmt(totalFor(t))} asker · <span class="dp-target-clock" data-target-arrival="${new Date(t.arrival).getTime()}">${targetCountdown(new Date(t.arrival).getTime())}</span>`:`${t.orders.size} ordu · ${Math.max(0,Math.ceil((new Date(t.arrival).getTime()-Date.now())/60000))} dk kaldı`}</span></button>`).join('');
      // Keep armies with only excluded units out of the allocator. Partial allocations
      // can leave such units in reserve even though they have no usable journey speed.
      const available=roster.filter(a=>combatUnits(a).some(u=>(quantity(a,reserve)[u.name]||0)>0));
      available.sort((a,b)=>{
        const x=journey(target,a,quantity(a,reserve)),y=journey(target,b,quantity(b,reserve));
        return ((x?.trip?.d??Infinity)-(y?.trip?.d??Infinity))*(distanceAscending?1:-1);
      });
      const options=(key,values,current)=>`<select data-mod="${key}" data-army="${esc(current.id)}">${values.map(([v,label])=>`<option value="${v}" ${(modifiers.get(current.id)?.[key]??(key==='artefact'?1:personal&&key==='boots'?savedBoots(current):personal&&key==='left'?savedStandard(current):0))===v?'selected':''}>${label}</option>`).join('')}</select>`;
      const body=available.map(a=>{
        const used=personal&&heroUsed(a);
        const q=quantity(a,reserve),u=combatUnits(a),trip=journey(target,a,q);
        const power=Math.round(u.reduce((n,v)=>n+(q[v.name]||0)*((v.di+v.dc)/2),0));
        const combat=combatUnits(a);
        const chosen=selected.has(a.id)?q:Object.fromEntries(selectedUnits.get(a.id)||[]);
        const chosenTrip=personal&&sum(chosen)>0?journey(target,a,chosen,{artefact:1,ty:Number(a.turnuva_yeri)||0,boots:savedBoots(a),left:savedStandard(a),relation:'ally',...modifiers.get(a.id),hero:!used&&!!modifiers.get(a.id)?.hero}):null;
        const troopCounts=combat.filter(v=>q[v.name]>0).map(v=>{const unitTrip=journey(target,a,{[v.name]:1},personal?{artefact:1,ty:Number(a.turnuva_yeri)||0,boots:savedBoots(a),left:savedStandard(a),mount:0,relation:'ally',...modifiers.get(a.id),hero:false}:null);const heroTrip=personal?journey(target,a,{[v.name]:1},{artefact:1,ty:Number(a.turnuva_yeri)||0,boots:savedBoots(a),left:savedStandard(a),mount:0,relation:'ally',...modifiers.get(a.id),hero:true}):null;
          const amount=selectedUnits.get(a.id)?.get(v.name);
          const onTime=unitTrip.depart>Date.now();
          return `<span class="dp-unit"><label><input type="checkbox" aria-label="${esc(v.name)} seç" data-unit-pick="${esc(a.id)}" data-unit-name="${esc(v.name)}" ${amount!==undefined||selected.has(a.id)?'checked':''}>${icon(v)}<b>${fmt(q[v.name])}</b></label><small style="${personal&&!modifiers.get(a.id)?.hero?'font-weight:900;text-decoration:underline':''}" class="${onTime?'dp-ontime':'dp-late'}">${core.duration(unitTrip.trip.out)}</small>${personal&&modifiers.get(a.id)?.hero&&!used?`<small class="${heroTrip.depart>Date.now()?'dp-ontime':'dp-late'}">Kahramanla: ${core.duration(heroTrip.trip.out)}</small>`:''}${amount===undefined?'':`<input type="number" data-amount="${esc(a.id)}" data-name="${esc(v.name)}" aria-label="${esc(v.name)} adedi" min="1" max="${q[v.name]}" step="1" value="${esc(amount)}" style="width:9ch;height:30px">`}</span>`;}).join('');
        return `<tr${personal?` data-army-row="${esc(a.id)}" data-hero-used="${used}"`:''}><td><input class="dp-check" type="checkbox" data-pick="${esc(a.id)}" ${selected.has(a.id)?'checked':''} aria-label="Ordunu seç"></td>${personal?`<td class="dp-player-village"><strong>${esc(a.kullanici_adi)}</strong><div><small class="dp-coord">(${a.x_koordinat}|${a.y_koordinat})</small> <span class="dp-village">🏠 ${esc(a.koy_adi)}</span></div></td>`:`<td>${esc(a.kullanici_adi)}</td><td><span class="dp-village">🏠 ${esc(a.koy_adi)}</span><br><small class="dp-coord">(${a.x_koordinat}|${a.y_koordinat})</small></td>`}${personal?'':`<td>${fmt(power)}</td>`}<td><div class="dp-units">${troopCounts||'—'}${personal&&!used?`<span class="dp-unit"><label title="Kahraman"><input type="checkbox" data-hero="${esc(a.id)}" aria-label="Kahraman seç" ${modifiers.get(a.id)?.hero?'checked':''}><span aria-hidden="true">🦸</span><b>1</b></label></span>`:''}</div>${chosenTrip?`<small class="${chosenTrip.depart>Date.now()?'dp-ontime':'dp-late'}" style="display:block;margin-top:6px;font-weight:700">Birlikte gönderim süresi: ${core.duration(chosenTrip.trip.out)}</small>`:''}</td><td><input class="dp-ty" type="number" min="0" max="20" value="${Number(modifiers.get(a.id)?.ty??a.turnuva_yeri)||0}" data-mod="ty" data-army="${esc(a.id)}" aria-label="Bu plan için Turnuva Yeri"></td><td>${options('artefact',[[1,'1×'],[1.5,'1,5×'],[2,'2×']],a)}</td>${personal?`<td colspan="2">${used?'<strong style="color:#fb7185">Kahraman kullanıldı</strong>':'<small>Kahraman asker listesinden seçilir</small>'}<div class="dp-hero-equipment"><label>Pabuç ${options('boots',[[0,'Yok'],[1,'%25'],[2,'%50'],[3,'%75']],a)}</label><label>Flama ${options('left',[[0,'Yok'],[4,'Birlik %15'],[5,'Birlik %20'],[6,'Birlik %25'],[1,'Kendi %30'],[2,'Kendi %40'],[3,'Kendi %50']],a)}</label></div></td>`:`<td>${options('boots',[[0,'Yok'],[1,'%25'],[2,'%50'],[3,'%75']],a)}</td><td>${options('left',[[0,'Yok'],[4,'%15'],[5,'%20'],[6,'%25']],a)}</td>`}<td>${trip?.trip?.d?.toFixed(1)||'—'}</td></tr>`;
      }).join('');
      const assigned=[...target.orders].map(([id,q])=>{const a=roster.find(o=>o.id===id);const detail=Object.entries(q).filter(([,n])=>n>0).map(([unit,n])=>`<span class="dp-assigned-unit"><b>${fmt(n)}</b> ${esc(unit)}</span>`).join('');return personal?`<div class="dp-assigned dp-assigned-detail"><div><strong>${esc(a?.kullanici_adi||'Oyuncu')}</strong><span class="dp-assigned-village"> · ${esc(a?.koy_adi||'Köy')} ${a?`<span class="dp-coord">(${esc(a.x_koordinat)}|${esc(a.y_koordinat)})</span>`:''}</span><div class="dp-assigned-units">${detail}</div></div>${button('unassign','Geri al',id)}</div>`:`<div class="dp-assigned"><span><strong>${esc(a?.kullanici_adi||'Oyuncu')}</strong> · ${esc(a?.koy_adi||'Köy')} <small>${fmt(sum(q))} asker</small></span>${button('unassign','Geri al',id)}</div>`}).join('');
      return `<div class="dp-heading"><div><span class="dp-eyebrow">SAVUNMA ORGANİZASYONU</span><h2>Ordu seçimi</h2><p>Hedefi seç ve göndermek istediğin orduları ekle.</p></div><span class="dp-count">${personal?fmt(totalFor(target))+' asker ayrıldı':target.orders.size+' ordu ayrıldı'}</span></div><div class="dp-tiles">${choices}</div><div class="dp-table-scroll"><table class="defense-grid"><thead><tr><th>Seç</th>${personal?'<th>Oyuncu / Köy</th>':'<th>Oyuncu</th><th>Köy</th>'}${personal?'':'<th>Savunma gücü</th>'}<th>Birlik · Varış süresi</th><th>TY</th><th>Tılsım</th>${personal?'<th colspan="2">Kahraman · Pabuç · Flama</th>':'<th>Pabuç</th><th>Flama</th>'}<th><button type="button" data-action="distance-sort" class="dp-distance-heading">Mesafe <span aria-hidden="true">${distanceAscending?'↑':'↓'}</span></button></th></tr></thead><tbody>${body||'<tr><td colspan="9" class="dp-empty">Yedekte kullanılabilir savunma ordusu kalmadı. Seçili hedefe ayrılan ordular aşağıda görünüyor.</td></tr>'}</tbody></table></div>${assigned?'<section class="dp-assigned-list"><h3>Bu hedefe ayrılan ordular</h3>'+assigned+'</section>':''}<div class="row dp-actions">${button('assign','Seçilenleri hedefe ekle ('+selectionCount()+')')}${button('back','← Hedefler')}${button('review','İleri →')}</div>`;
    }
    async function loadPlanned(){
      if(personal){const result=await db.from('operasyonlar').select('*').eq('world_id',world.id).eq('owner_id',userId).is('group_id',null).eq('saldiri_turu','Savunma').order('cikis_saati',{ascending:true});if(result.error)throw result.error;planned=result.data||[];}else planned=await call('grup_gorevleri_yetkili',{p_grup:group});
      planned=(Array.isArray(planned)?planned:[]).filter(task=>task.saldiri_turu==='Savunma');
      if(personal){const ids=new Set(planned.map(task=>String(task.id)));for(const id of selectedPlanned)if(!ids.has(id))selectedPlanned.delete(id);}
      publishedStock=new Map();
      for(const task of planned){
        const key=String(task.saldiran_koordinat).replace(/\s/g,'');
        const counts=publishedStock.get(key)||Object.create(null);
        const text=String(task.oyuncu_notu||'').split(' · ')[0];
        for(const entry of text.split(',')){
          const m=entry.trim().match(/^([\d.]+)\s+(.+)$/);
          if(m)counts[m[2]]=(counts[m[2]]||0)+Number(m[1].replace(/\./g,''));
        }
        publishedStock.set(key,counts);
      }
      draw();
      if(deadlineTimer)clearInterval(deadlineTimer);
      deadlineTimer=setInterval(updatePlannedDeadlines,1000);
    }
    function targetCountdown(arrival){
      if(!Number.isFinite(arrival))return 'Süre bilinmiyor';
      const seconds=Math.max(0,Math.ceil((arrival-Date.now())/1000));
      if(!seconds)return 'Saldırı zamanı geçti';
      return 'Saldırıya '+Math.floor(seconds/3600)+' sa '+String(Math.floor(seconds%3600/60)).padStart(2,'0')+' dk '+String(seconds%60).padStart(2,'0')+' sn';
    }
    function updatePlannedDeadlines(){
      panel.querySelectorAll('[data-target-arrival]').forEach(el=>{el.textContent=targetCountdown(Number(el.dataset.targetArrival));});
      panel.querySelectorAll('[data-plan-deadline]').forEach(el=>{
        const seconds=Math.ceil((Number(el.dataset.planDeadline)-Date.now())/1000);
        el.textContent=seconds>0?'Kalan '+Math.floor(seconds/3600)+' sa '+Math.floor(seconds%3600/60)+' dk '+seconds%60+' sn':'Çıkış süresi doldu';
      });
      panel.querySelectorAll('[data-plan-arrival]').forEach(el=>{
        const arrival=Number(el.dataset.planArrival);
        el.textContent=Number.isFinite(arrival)&&arrival<=Date.now()?'Varış zamanı geçti':'Planlandı';
      });
      // Update only rows whose hero availability changed; do not interrupt an active input.
      if(personal&&step===2){
        const changed=[...panel.querySelectorAll('[data-army-row]')].filter(row=>{
          const army=roster.find(a=>String(a.id)===row.dataset.armyRow);
          return army&&String(heroUsed(army))!==row.dataset.heroUsed&&!row.contains(document.activeElement);
        });
        if(changed.length){
          const template=document.createElement('template');template.innerHTML=board();
          const fresh=[...template.content.querySelectorAll('[data-army-row]')];
          for(const row of changed){const replacement=fresh.find(item=>item.dataset.armyRow===row.dataset.armyRow);if(replacement)row.replaceWith(replacement);}
        }
      }
    }
    function plannedDefenseRow(item){
      const senderCoord=String(item.saldiran_koordinat||'').match(/\(?\s*(-?\d+)\s*\|\s*(-?\d+)\s*\)?/);
      const army=senderCoord&&rows.find(r=>r.kullanici_adi===item.saldiran_oyuncu&&Number(r.x_koordinat)===Number(senderCoord[1])&&Number(r.y_koordinat)===Number(senderCoord[2])&&(personal?r.owner_id===userId:(item.atanan_uye_id==null?r.owner_id==null:r.owner_id===item.atanan_uye_id)));
      const note=String(item.oyuncu_notu||'');
      const composition=(personal?note.split(' · ')[0]:note.split(' · Saldırı varışı ')[0].split(' · Flama:')[0]).trim();
      const tribe=army&&window.AHIR_TROOPS?.tribes?.find(t=>t.id===tribes[army.irk]);
      const troopEntries=composition.split(',').map(part=>{const match=part.trim().match(/^([\d.]+)\s+(.+)$/);if(!match)return null;const unit=tribe?.units?.find(u=>u.name===match[2])||window.AHIR_TROOPS?.tribes?.flatMap(t=>t.units).find(u=>u.name===match[2]);return unit?{unit,count:match[1]}:null;}).filter(Boolean);
      const troops=troopEntries.map(({unit,count})=>'<span class="team-own-defense-unit" title="'+esc(unit.name)+'"><img src="/portal/assets/troop-icons-v2/'+esc(unit.id)+'.webp" alt=""><span>'+esc(unit.name)+'</span><strong>'+esc(count)+'</strong></span>').join('');
      const arrivalAndNote=note.split(' · Saldırı varışı ');
      const cleanNote=arrivalAndNote.length>1?arrivalAndNote.slice(1).join(' · Saldırı varışı ').split(' · ').slice(1).join(' · ').trim():'';
      const boots=Number.parseInt(item.papuc,10)||0,bootsLabel=String(item.papuc||'').includes('%')?String(item.papuc):boots?`%${[0,25,50,75][boots]??0}`:'Yok';
      const flag=note.match(/(?:^| · )Flama:\s*([^·]+)/i)?.[1]?.trim()||'Kaydedilmemiş';
      const artefact=String(item.tilsim||'1x').replace('×','x');
      const heroState=note.match(/(?:^| · )Kahraman:\s*(Var|Yok)(?: · |$)/i)?.[1];
      const effects='<div class="team-own-task-effects">'+(personal?'<span class="team-own-task-effect">🦸 Kahraman '+esc(heroState||'Bilinmiyor')+'</span>':'')+'<span class="team-own-task-effect">👟 Pabuç '+esc(bootsLabel)+'</span><span class="team-own-task-effect">🚩 Flama '+esc(flag)+'</span><span class="team-own-task-effect speed">✨ Tılsım '+esc(artefact)+'</span></div>';
      const village=army?.koy_adi||'';
      const sender='<strong class="team-own-task-primary">'+esc(item.saldiran_oyuncu)+' <small style="color:#fbbf24">(TY: '+(Number(item.turnuva_yeri)||0)+')</small></strong><div class="team-own-task-sub"><span class="team-own-task-coord">'+esc(item.saldiran_koordinat)+'</span>'+(village?'<span class="team-own-task-village">🏠 '+esc(village)+'</span>':'')+'</div>'+(!personal&&item.atanan_uye_id==null?'<small class="dp-manager-plan">Yönetici planı · atama yok</small>':'');
      const targetText=String(item.hedef_oyuncu||''),separator=targetText.includes(' · ')?' · ':' - ',targetParts=targetText.split(separator);
      const targetPlayer=targetParts.length>1?targetParts.slice(1).join(separator):targetText,targetVillage=targetParts.length>1?targetParts[0]:'';
      const destination='<strong class="team-own-task-primary">'+esc(targetPlayer)+'</strong><div class="team-own-task-sub"><span style="color:#fb7185;font-family:ui-monospace,monospace">'+esc(item.hedef_koordinat)+'</span>'+(targetVillage?'<span class="team-own-task-village">🏠 '+esc(targetVillage)+'</span>':'')+'</div>';
      const arrival=Date.parse(item.varis_saati),status=personal?(Number.isFinite(arrival)&&arrival<=Date.now()?'Varış zamanı geçti':'Planlandı'):item.atanan_uye_id==null?'Atama yok':'Atandı';
      return '<tr>'+(personal?'<td><input type="checkbox" class="dp-check" data-planned-select="'+esc(item.id)+'" aria-label="'+esc(item.saldiran_oyuncu)+' savunma görevini seç" '+(selectedPlanned.has(String(item.id))?'checked':'')+(busy?' disabled':'')+'></td>':'')+'<td>'+sender+'</td><td>'+destination+'</td><td><span class="team-own-task-speed">'+esc(item.sure||'-')+'</span></td><td><div class="team-own-task-times"><span class="team-own-task-depart">'+time(item.cikis_saati)+'</span><small data-plan-deadline="'+new Date(item.cikis_saati).getTime()+'"></small></div></td><td><span class="team-own-task-arrive">'+time(item.varis_saati)+'</span></td><td>'+effects+'</td><td><div class="team-own-defense-units">'+(troops||'<span class="team-own-task-note">Birlik bilgisi bulunmuyor.</span>')+'</div>'+(cleanNote?'<small class="team-own-defense-note">'+esc(cleanNote)+'</small>':'')+'</td><td><div class="dp-plan-actions"><span class="team-own-task-status"'+(personal&&Number.isFinite(arrival)?' data-plan-arrival="'+arrival+'"':'')+'>'+status+'</span>'+button('delete-plan','Sil',item.id)+'</div></td></tr>';
    }
    function draw(){
      if(step===1)panel.innerHTML='<h2>Savunulacak köyler</h2>'+targets.map(targetForm).join('')+'<div class="row">'+button('add','＋ Hedef ekle')+button('next','Savunmaları eşleştir →')+'</div>';
      const plans=new Map(planned.filter(p=>p.plan_id).map(p=>[p.plan_id,p.plan_adi]));
      if(!plans.has(planFilter))planFilter='';
      if(step===1&&planned.length) panel.innerHTML+='<section class="dp-planned-panel"><header class="team-own-task-head"><strong>Planlanan savunma kurgusu</strong><div><select aria-label="Plan seç" data-plan-filter><option value="">Tüm planlar</option>'+[...plans].map(([id,name])=>`<option value="${esc(id)}" ${id===planFilter?'selected':''}>${esc(name)}</option>`).join('')+'</select> '+(planFilter?button('cancel-plan','Seçili planı iptal et',planFilter):'')+'</div></header>'+(personal?'<div class="row" style="padding:10px 16px;align-items:center">'+button('planned-select-all','Tümünü seç')+button('planned-clear','Seçimi temizle')+'<span aria-live="polite">'+selectedPlanned.size+' görev seçildi</span>'+button('planned-delete-selected','Seçilenleri sil')+'</div>':'')+'<div class="team-own-task-scroll"><table class="team-own-task-table"><thead><tr>'+(personal?'<th>Seç</th>':'')+'<th>Savunma gönderen</th><th>Savunulan</th><th>Yol süresi</th><th>Son çıkış saati</th><th>Destek varış saati</th><th>Bonuslar / etkiler</th><th>Birlikler / not</th><th>Durum</th></tr></thead><tbody>'+planned.filter(p=>!planFilter||p.plan_id===planFilter).map(plannedDefenseRow).join('')+'</tbody></table></div></section>';
      if(step===2)panel.innerHTML=board();
      if(step===3)panel.innerHTML=(personal?'<h2>Hedeflere göre savunma özeti</h2><p>Her köye ayrılan askerlerin toplamı ve temel savunma gücü.</p>'+targets.map(targetSummary).join(''):'<h2>Oyunculara göre dağıtım</h2>')+'<label>Plan adı<input data-plan-name maxlength="80" value="'+esc(planName)+'"></label>'+(personal?'':playerCards().map((card,i)=>`<article><h3>${esc(card.player)}</h3><div style="white-space:pre-line">${esc(card.body)}</div><div class="row">${button('text','Metni kopyala',i)}${button('image','Görseli kopyala',i)}</div></article>`).join(''))+(button('return','← Dağıtıma dön')+button('publish','Kurguyu savunma listesine aktar'));
      updatePlannedDeadlines();
    }
    const composition=q=>Object.entries(q).filter(([,n])=>n>0).map(([k,n])=>fmt(n)+' '+k).join(', ');
    function targetSummary(target){
      let infantry=0,cavalry=0,defInfantry=0,defCavalry=0;
      for(const [id,quantities] of target.orders){
        const army=armies.find(a=>a.id===id);if(!army)continue;
        for(const unit of combatUnits(army)){
          const n=Number(quantities[unit.name])||0;
          if(unit.type==='infantry')infantry+=n;
          if(unit.type==='cavalry')cavalry+=n;
          defInfantry+=n*(Number(unit.di)||0);defCavalry+=n*(Number(unit.dc)||0);
        }
      }
      const metrics=[['Toplam asker',infantry+cavalry],['Yaya asker',infantry],['Atlı asker',cavalry],['Yayaya karşı savunma',defInfantry],['Atlıya karşı savunma',defCavalry]];
      return '<article><h3>'+labelTarget(target)+'</h3><p>'+target.orders.size+' ordu · Saldırı varışı: '+time(target.arrival)+'</p><div class="dp-tiles">'+metrics.map(([label,value])=>'<div class="dp-tile"><span>'+label+'</span><strong>'+fmt(value)+'</strong></div>').join('')+'</div></article>';
    }
    panel.oninput=e=>{
      const el=e.target;
      if(el.hasAttribute('data-plan-name'))planName=el.value;
      if(el.hasAttribute('data-plan-filter')){planFilter=el.value;selectedPlanned.clear();draw();return;}
      if(el.hasAttribute('data-planned-select')){if(busy){el.checked=selectedPlanned.has(el.dataset.plannedSelect);return;}if(el.checked)selectedPlanned.add(el.dataset.plannedSelect);else selectedPlanned.delete(el.dataset.plannedSelect);draw();return;}
      if(el.dataset.field){const card=el.closest('fieldset'),t=targets.find(v=>v.id===card.dataset.target);t[el.dataset.field]=el.value;const mapName=card.querySelector('.dp-map-name');if(mapName)mapName.textContent=map[coord(t)]?.slice(0,2).join(' · ')||'';const remain=card.querySelector('.dp-remaining');if(remain)remain.textContent=t.arrival?`Saldırıya kalan ${core.duration(Math.max(0,Math.floor((new Date(t.arrival)-Date.now())/1000)))}`:'';if(step===2)draw();}
      if(el.hasAttribute('data-hero')){const a=roster.find(row=>String(row.id)===el.dataset.hero);setHeroForArmy(a,el.checked&&!heroUsed(a));draw();return;}
      if(el.dataset.mod==='ty')return;
      if(el.dataset.mod){const a=roster.find(o=>String(o.id)===el.dataset.army);const mod=modifiers.get(a.id)||{artefact:1,boots:personal?savedBoots(a):0,left:personal?savedStandard(a):0,mount:0,ty:Number(a.turnuva_yeri)||0};mod[el.dataset.mod]=Number(el.value);if(el.dataset.mod==='left')mod.relation=mod.left>=1&&mod.left<=3?'own':'ally';modifiers.set(a.id,mod);draw();}
      if(el.dataset.amount){
        const a=roster.find(row=>String(row.id)===el.dataset.amount);
        selectedUnits.get(a.id).set(el.dataset.name,el.valueAsNumber);
      }
      if(el.hasAttribute('data-unit-pick')){
        const a=roster.find(row=>String(row.id)===el.dataset.unitPick);
        const stock=quantity(a,reserve);
        const picks=selected.delete(a.id)?new Map(Object.entries(stock).filter(([,n])=>n>0)):selectedUnits.get(a.id)||new Map();
        if(el.checked)picks.set(el.dataset.unitName,stock[el.dataset.unitName]);
        else picks.delete(el.dataset.unitName);
        if(picks.size)selectedUnits.set(a.id,picks);else selectedUnits.delete(a.id);
        draw();
      }
      if(el.hasAttribute('data-pick')){
        const a=roster.find(row=>String(row.id)===el.dataset.pick);
        selectedUnits.delete(a.id);
        if(el.checked)selected.add(a.id);else selected.delete(a.id);
        if(personal)setHeroForArmy(a,el.checked&&!heroUsed(a));
        draw();
      }
      if(el.hasAttribute('data-dest')) { destination = el.value; draw(); }
      if(el.dataset.unit&&editing){editing.q[el.dataset.unit]=Number(el.value);const a=armies.find(o=>o.id===editing.id);const preview=el.closest('article').querySelector('[data-timing]');if(preview)preview.innerHTML=timing(targetById(destination),a,editing.q);}
    };
    panel.onchange=e=>{
      const el=e.target;
      if(el.dataset.mod!=='ty')return;
      const a=roster.find(row=>String(row.id)===el.dataset.army);
      if(!el.value||!el.reportValidity()){draw();return;}
      modifiers.set(a.id,{artefact:1,boots:personal?savedBoots(a):0,left:personal?savedStandard(a):0,mount:0,...modifiers.get(a.id),ty:el.valueAsNumber});
      draw();
    };
    function checkTargets(){
      for(const el of panel.querySelectorAll('input[required]'))if(!el.reportValidity())return false;
      if(targets.some(t=>!(new Date(t.arrival)>new Date())))throw Error('Her hedef için gelecekteki saldırı saatini gir.');
      return true;
    }
    function tasks(validateDeadline=true){
      if (!targets.some(t=>t.orders.size)) throw Error('En az bir hedefe savunma ayır.');
      return targets.filter(t=>t.orders.size).flatMap(t=>{
        return [...t.orders].map(([id,q])=>{
          const a=armies.find(o=>o.id===id),j=journey(t,a,q);
          if(!j||(validateDeadline&&j.depart<=Date.now()))throw Error(a.koy_adi+' için çıkış zamanı geçti.');
          // grup_ordulari only returns owner IDs that are current group members;
          // manager-entered standalone armies have owner_id NULL and stay unassigned.
          const settings=personal?(t.settings.get(a.id)||{}):(modifiers.get(a.id)||{});const flagLevel=Number(settings.hero===false?0:settings.left||0),flagLabel=flagLevel?`%${({1:30,2:40,3:50,4:15,5:20,6:25})[flagLevel]||0}`:'Yok';
          if(personal&&settings.hero&&publishedHeroUsed(a))throw Error(a.kullanici_adi+' kahramanı kayıtlı bir savunma planında kullanılıyor.');
          return {atanan_uye_id:a.owner_id??null,gorev:{saldiran_oyuncu:a.kullanici_adi,saldiran_koordinat:'('+a.x_koordinat+'|'+a.y_koordinat+')',hedef_oyuncu:name(t),hedef_koordinat:'('+coord(t)+')',saldiri_turu:'Savunma',asker_hizi:String(j.speed),papuc:String(settings.hero===false?0:settings.boots||0),tilsim:String(settings.artefact||1)+'x',turnuva_yeri:settings.ty??a.turnuva_yeri??0,saldiri_sayisi:1,sure:core.duration(j.trip.out),cikis_saati:new Date(j.depart).toISOString(),varis_saati:new Date(j.arrival).toISOString(),oyuncu_notu:composition(q)+(personal?' · Kahraman: '+(settings.hero?'Var':'Yok'):'')+' · Flama: '+flagLabel+' · Saldırı varışı '+time(new Date(t.arrival))+' ('+t.margin+' dk pay)'+(t.note?' · '+t.note:'')}};
        });
      });
    }
    function playerCards(){
      const groups=new Map();
      const orders=tasks(false).sort((a,b)=>a.gorev.cikis_saati.localeCompare(b.gorev.cikis_saati));
      for(const {atanan_uye_id,gorev:g} of orders){
        const key=atanan_uye_id||'köy:'+g.saldiran_oyuncu;
        if(!groups.has(key))groups.set(key,{player:g.saldiran_oyuncu,lines:[]});
        groups.get(key).lines.push([
          'En geç çıkış · '+time(g.cikis_saati),
          g.saldiran_koordinat+' → '+g.hedef_oyuncu+' '+g.hedef_koordinat,
          'Destek varışı · '+time(g.varis_saati)+' · Yol '+g.sure,
          g.oyuncu_notu
        ].join('\n'));
      }
      return [...groups.values()].map(g=>({player:g.player,body:g.lines.join('\n\n')}));
    }
    function imageBlob(message){
      const canvas=document.createElement('canvas');
      canvas.width=900;
      const ctx=canvas.getContext('2d');
      ctx.font='22px sans-serif';
      const lines=[];
      for(const paragraph of message.split('\n')){
        let line='';
        for(const word of paragraph.split(' ')){
          if(line && ctx.measureText(line+' '+word).width>836){lines.push(line);line='';}
          line+=(line?' ':'')+word;
        }
        lines.push(line);
      }
      canvas.height=60+lines.length*34;
      ctx.fillStyle='#101b2d';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.font='22px sans-serif';
      lines.forEach((line,i)=>{ctx.fillStyle=i===0||line.startsWith('En geç çıkış')?'#6ce4bc':'#f1f5fb';ctx.fillText(line,32,39+i*34);});
      return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Görsel oluşturulamadı.')),'image/png'));
    }
    panel.onclick=async e=>{
      const b=e.target.closest('[data-action]');if(!b||busy)return;
      const id=b.dataset.id,a=armies.find(o=>String(o.id)===id);
      status.textContent='';
      try{
        switch(b.dataset.action){
          case 'distance-sort':distanceAscending=!distanceAscending;draw();return;
          case 'planned-select-all':if(personal){selectedPlanned.clear();planned.filter(p=>!planFilter||p.plan_id===planFilter).forEach(p=>selectedPlanned.add(String(p.id)));}break;
          case 'planned-clear':if(personal)selectedPlanned.clear();break;
          case 'planned-delete-selected':{
            if(!personal||!selectedPlanned.size){status.textContent='Silinecek görevleri seçin.';return;}
            const ids=[...selectedPlanned].map(Number);
            if(!confirm(`Seçilen ${ids.length} savunma görevi kalıcı olarak silinsin mi?\n\nBu işlem geri alınamaz; güncel ordular etkilenmez.`))return;
            busy=true;draw();const result=await db.rpc('bireysel_savunma_toplu_sil',{p_world:world.id,p_ids:ids});
            if(result.error)throw result.error;if(result.data!==ids.length)throw Error('Silinen görev sayısı doğrulanamadı.');
            selectedPlanned.clear();await loadPlanned();status.textContent=ids.length+' savunma görevi silindi.';break;
          }
          case 'add':targets.push({...newTarget(),arrival:targets.at(-1).arrival});break;
          case 'remove':targets=targets.filter(t=>t.id!==id);break;
          case 'next':if(!checkTargets())return;busy=true;await loadPlanned();changeSource(reserve);step=2;break;
          case 'bucket':changeSource(id);break;
          case 'target-select':destination=id;clearSelection();break;
          case 'unassign':targetById(destination).orders.delete(a.id);targetById(destination).settings.delete(a.id);clearSelection();break;
          case 'assign':{
            const assignments=new Map(roster.filter(o=>selected.has(o.id)).map(o=>[o,quantity(o,reserve)]));
            for(const [armyId,picks] of selectedUnits){
              if([...picks.values()].some(n=>!Number.isSafeInteger(n)||n<1))throw Error('Seçilen birlik için pozitif bir tam sayı gir.');
              assignments.set(roster.find(row=>row.id===armyId),Object.fromEntries(picks));
            }
            transfer([...assignments]);selectedUnits.clear();break;
          }
          case 'split':selected.clear();splitId=splitId===a.id?null:a.id;editing={id:a.id,q:{}};break;
          case 'move':transfer(roster.filter(o=>selected.has(o.id)).map(o=>[o,quantity(o,source)]));break;
          case 'apply':transfer([[a,editing.q]]);break;
          case 'undo':for(const [key,orders] of undo)targetById(key).orders=orders;undo=null;changeSource(source);break;
          case 'back':step=1;splitId=null;undo=null;break;
          case 'return':step=2;break;
          case 'review':if(splitId!==null)throw Error('Birlik seçimini uygula veya kapat.');tasks();if(!planName)planName='Savunma · '+time(new Date());step=3;break;
          case 'text':case 'image':{
            const card=playerCards()[Number(id)],message='Savunma desteği · '+card.player+'\n\n'+card.body;
            if(b.dataset.action==='image'){
              if(!window.ClipboardItem||!navigator.clipboard?.write)throw Error('Bu tarayıcı görsel kopyalamayı desteklemiyor. Metni kopyalayabilirsin.');
              await navigator.clipboard.write([new ClipboardItem({'image/png':imageBlob(message)})]);
            }else await navigator.clipboard.writeText(message);
            status.textContent='WhatsApp için panoya kopyalandı.';break;
          }
          case 'publish':busy=true;b.disabled=true;{if(personal)await loadPlanned();const payload=tasks();if(personal){const result=await db.rpc('bireysel_savunma_kaydet',{p_world:world.id,p_ad:planName.trim()||'Savunma · '+time(new Date()),p_gorevler:payload.map(({gorev})=>gorev)});if(result.error)throw result.error;}else await call('grup_plani_kaydet',{p_grup:group,p_ad:planName,p_gorevler:payload});step=1;planName='';planFilter='';modifiers.clear();clearSelection();targets=[newTarget()];await loadPlanned();status.textContent='Savunma kurgusu kaydedildi.';}break;
          case 'cancel-plan':if(!confirm('Seçili planın bütün görevleri kaldırılsın mı?'))return;busy=true;if(personal){const result=await db.from('operasyonlar').delete().eq('world_id',world.id).eq('owner_id',userId).is('group_id',null).eq('plan_id',id).eq('saldiri_turu','Savunma');if(result.error)throw result.error;}else await call('grup_plani_iptal',{p_grup:group,p_plan:id});await loadPlanned();break;
          case 'delete-plan':if(personal){if(!confirm('Bu savunma görevi silinsin mi?'))return;const result=await db.from('operasyonlar').delete().eq('world_id',world.id).eq('owner_id',userId).is('group_id',null).eq('id',Number(id)).eq('saldiri_turu','Savunma');if(result.error)throw result.error;}else await call('grup_gorevi_sil',{p_grup:group,p_gorev_id:Number(id)});await loadPlanned();status.textContent='Savunma görevi silindi.';break;
        }
        draw();
      }catch(err){status.textContent=err.message;}finally{busy=false;b.disabled=false;if(personal&&b.dataset.action==='planned-delete-selected')draw();}
    };
    const controller=new AbortController();
    fetch('/api/map-read?world_id='+encodeURIComponent(world.id),{signal:controller.signal}).then(r=>r.ok?r.json():null).then(d=>{if(d?.harita){map=d.harita;panel.querySelectorAll('[data-target]').forEach(card=>{const t=targets.find(v=>v.id===card.dataset.target);const mapName=card.querySelector('.dp-map-name');if(mapName)mapName.textContent=map[coord(t)]?.slice(0,2).join(' · ')||'';});}}).catch(()=>{});
    draw();
    loadPlanned().catch(err=>{status.textContent=err.message;});
    return ()=>{controller.abort();if(deadlineTimer)clearInterval(deadlineTimer);root.replaceChildren();};
  }
  window.AhirNativeDefensePlan={mount};
})();
