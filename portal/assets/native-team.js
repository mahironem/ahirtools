(() => {
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tribes = {Roma:'romans',Cermen:'teutons',Galya:'gauls',Hun:'huns','Mısır':'egyptians'};
  const localTime = value => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? esc(value) : esc(new Intl.DateTimeFormat('tr-TR', {dateStyle:'short', timeStyle:'short'}).format(date));
  };
  window.AhirNativeTeam = { mount(root, db, world, page, account) {
    let active = true, group = null, edit = null, groups = [], rows = [], version = 0, operationCleanup = null, rivalsCleanup = null;
    const groupKey='ahirtools:ekip:'+account.id+':'+world.id;
    try { group=sessionStorage.getItem(groupKey); } catch {}
    const call = async (name, args) => { const r = await db.rpc(name,args); if (r.error) throw r.error; return r.data; };
    function message(text) { const p=root.querySelector('[data-message]'); if(p) p.textContent=text; }
    async function loadModule(src){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=()=>reject(Error('Planner module failed to load'));document.head.appendChild(script);});}
    function groupScopedDb(groupId,ownArmiesOnly=false,armyPurpose=null,canPlan=false,sharedArmiesOnly=false){
      const rpc=async(name,args)=>{const result=await db.rpc(name,args);if(result.error)throw result.error;return result.data;};
      const assigneeFor=task=>{
        const c=String(task.saldiran_koordinat||'').match(/\(?\s*(-?\d+)\s*\|\s*(-?\d+)\s*\)?/);
        const army=c&&rows.find(r=>r.ekip_paylasimi&&Object.entries(r.asker_verileri||{}).some(([key,value])=>!['_birlik','_kp'].includes(key)&&/^\d+$/.test(String(value))&&Number(value)>0)&&r.kullanici_adi===task.saldiran_oyuncu&&Number(r.x_koordinat)===Number(c[1])&&Number(r.y_koordinat)===Number(c[2]));
        if(!army)throw Error('Attacking army is not in this group.');
        return army.owner_id;
      };
      function query(table){
        const state={action:'select',filters:{},data:null,order:null};
        const q={select(){state.action='select';return q;},insert(data){state.action='insert';state.data=data;return q;},update(data){state.action='update';state.data=data;return q;},delete(){state.action='delete';return q;},
          eq(key,value){state.filters[key]=value;return q;},is(key,value){state.filters[key]=value;return q;},in(key,value){state.filters[key]=value;return q;},neq(key,value){state.filters['!'+key]=value;return q;},order(key,opts){state.order={key,ascending:opts?.ascending!==false};return q;},
          then(resolve,reject){return execute().then(resolve,reject);}};
        async function execute(){
          try{
            let result;
            if(state.action==='select'){
              const fn={ordular:'grup_ordulari',rakipler:'grup_rakipleri',operasyonlar:'grup_gorevleri_yetkili'}[table];
              if(!fn)throw Error('Unsupported group data source.');
              const ownArmyRpc=sharedArmiesOnly?'grup_ordularim_paylasilan':'grup_ordularim';
              result=await rpc(table==='ordular'&&ownArmiesOnly?ownArmyRpc:fn,{p_grup:groupId});
              let data=Array.isArray(result)?result:[];
              if(table==='operasyonlar')data=data.filter(r=>r.saldiri_turu!=='Tılsım');
              if(table==='ordular'&&ownArmiesOnly)data=data.filter(r=>r.owner_id===account.id);
              if(table==='ordular'&&armyPurpose)data=data.filter(r=>r.ekip_paylasimi&&Object.entries(r.asker_verileri||{}).some(([key,value])=>!['_birlik','_kp'].includes(key)&&/^\d+$/.test(String(value))&&Number(value)>0)&&Boolean(armyPurpose==='attack'?(r.ekip_yonetici_saldiri??r.ekip_uye_saldiri??r.ekip_auto_saldiri):(r.ekip_yonetici_savunma??r.ekip_uye_savunma??r.ekip_auto_savunma)));
              if(state.order)data.sort((a,b)=>{const c=String(a[state.order.key]??'').localeCompare(String(b[state.order.key]??''),undefined,{numeric:true});return state.order.ascending?c:-c;});
              return {data,error:null};
            }
            if(table==='ordular'){
                const managerEntry=canPlan&&!ownArmiesOnly&&armyPurpose===null;
              if(state.action==='insert'){
                const item=Array.isArray(state.data)?state.data[0]:state.data;
                const {world_id,group_id,owner_id,...army}=item;
                await rpc(managerEntry?'grup_ordusu_yonetici_kaydet':'grup_ordusu_kaydet',{p_grup:groupId,p_ordu_id:null,p_ordu:army});
              }else if(state.action==='update'){
                const editableRows=ownArmiesOnly?await rpc('grup_ordularim',{p_grup:groupId}):rows;
                const current=(Array.isArray(editableRows)?editableRows:[]).find(r=>Number(r.id)===Number(state.filters.id)&&(!ownArmiesOnly||r.owner_id===account.id));
                if(!current)throw Error('Group army not found.');
                const editableFields=['kullanici_adi','koy_adi','x_koordinat','y_koordinat','irk','turnuva_yeri','guc_puani','asker_verileri','durum'];
                const army=Object.fromEntries(editableFields.flatMap(key=>{
                  if(Object.prototype.hasOwnProperty.call(state.data||{},key))return [[key,state.data[key]]];
                  return current[key]===undefined?[]:[[key,current[key]]];
                }));
                const saveAsManager=managerEntry&&current.owner_id!==account.id;
                await rpc(saveAsManager?'grup_ordusu_yonetici_kaydet':'grup_ordusu_kaydet',{p_grup:groupId,p_ordu_id:Number(state.filters.id),p_ordu:army});
              }else if(state.action==='delete'){
                if(state.filters.id===undefined)throw Error('Group-wide army clearing is disabled.');
                await rpc('grup_ordusu_sil',{p_grup:groupId,p_ordu_id:Number(state.filters.id)});
              }else throw Error('Unsupported group army action.');
            }else if(table==='rakipler'){
              if(state.action==='insert'){
                const item=Array.isArray(state.data)?state.data[0]:state.data;
                const {world_id,group_id,owner_id,...target}=item;
                await rpc('grup_rakip_kaydet',{p_grup:groupId,p_rakip_id:null,p_rakip:target});
              }else if(state.action==='update'){
                await rpc('grup_rakip_kaydet',{p_grup:groupId,p_rakip_id:Number(state.filters.id),p_rakip:state.data});
              }else if(state.action==='delete'){
                const ids=state.filters.id??state.filters.in_id;
                await rpc('grup_rakipleri_sil',{p_grup:groupId,p_ids:Array.isArray(ids)?ids:[Number(ids)]});
              }else throw Error('Unsupported group target action.');
            }else if(table==='operasyonlar'){
              if(state.action==='insert'){
                const items=(Array.isArray(state.data)?state.data:[state.data]).map(({world_id,group_id,plan_adi,...task})=>({atanan_uye_id:assigneeFor(task),gorev:task}));
                await rpc('grup_plani_kaydet',{p_grup:groupId,p_ad:state.data[0].plan_adi,p_gorevler:items});
              }else if(state.action==='update'){
                const task={...state.data};
                await rpc('grup_gorevi_guncelle',{p_grup:groupId,p_gorev_id:Number(state.filters.id),p_uye:assigneeFor(task),p_gorev:task});
              }else if(state.action==='delete'){
                if(state.filters.id===undefined)throw Error('Group-wide task clearing is disabled.');
                await rpc('grup_gorevi_sil',{p_grup:groupId,p_gorev_id:Number(state.filters.id)});
              }else throw Error('Unsupported group operation action.');
            }else throw Error('Unsupported group table.');
            return {data:null,error:null};
          }catch(error){return {data:null,error};}
        }
        return q;
      }
      return {from:query,cancelPlan:id=>rpc('grup_plani_iptal',{p_grup:groupId,p_plan:id})};
    }
    function renderOwnTaskList(content,tasks) {
      const time=value=>{const date=new Date(value);return Number.isNaN(date.getTime())?esc(value):esc(new Intl.DateTimeFormat('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(date));};
      const armyVillage=task=>{const c=String(task.saldiran_koordinat||'').match(/\(?\s*(-?\d+)\s*\|\s*(-?\d+)\s*\)?/);const army=c&&rows.find(r=>r.owner_id===task.atanan_uye_id&&Number(r.x_koordinat)===Number(c[1])&&Number(r.y_koordinat)===Number(c[2]));return army?.koy_adi||'';};
      let sortKey='cikis_saati',sortDir='asc';
      content.innerHTML=`<style>
        .team-own-task-panel{overflow:hidden;border:1px solid var(--line);border-radius:16px;background:var(--panel);box-shadow:var(--shadow)}
        .team-own-task-head{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:15px 18px;background:var(--bg);border-bottom:1px solid var(--line)}
        .team-own-task-title{display:flex;align-items:center;gap:9px;color:var(--text);font-weight:750}.team-own-task-title i{width:19px;height:19px;color:#fbbf24}.team-own-task-count{padding:4px 9px;border:1px solid var(--line);border-radius:999px;background:var(--panel2);color:var(--text);font-size:11px;font-weight:700}
        .team-own-task-scroll{overflow:auto}.team-own-task-table{width:100%;min-width:1080px;border-collapse:collapse;text-align:left;font-size:12px;color:var(--text)}
        .team-own-task-table th{padding:11px 12px;background:var(--bg);color:var(--muted);border-bottom:1px solid var(--line);font-size:10px;line-height:1.35;letter-spacing:.045em;text-transform:uppercase;vertical-align:middle;white-space:nowrap}
        .team-own-task-table td{padding:12px;border-bottom:1px solid var(--line);vertical-align:middle}.team-own-task-table tbody tr{background:var(--panel)}.team-own-task-table tbody tr:hover{background:var(--panel2)}.team-own-task-table tbody tr:last-child td{border-bottom:0}
        .team-own-task-filter-row{display:flex;align-items:center;gap:6px}.team-own-task-filter-stack{display:flex;flex-direction:column;align-items:flex-start;gap:6px}.team-own-task-filter{display:inline-block;width:auto;min-width:112px;max-width:156px;margin:0;padding:6px 9px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--text);font:inherit;font-size:11px;text-transform:none;box-sizing:border-box}.team-own-task-filter:focus{outline:1px solid var(--accent)}.team-own-task-filter.target{border-color:rgba(244,63,94,.6);color:#fb7185}.team-own-task-filter.type{min-width:116px;max-width:132px;border-color:rgba(251,191,36,.45);color:#fbbf24}.team-own-task-filter::placeholder{color:var(--muted)}
        .team-own-task-primary{display:block;color:var(--text);font-weight:750;white-space:nowrap}.team-own-task-sub{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:5px;color:var(--muted);font-size:11px}.team-own-task-coord{color:var(--accent);font-family:ui-monospace,monospace}.team-own-task-village{color:#7dd3fc}.team-own-task-speed{display:block;margin-bottom:6px;color:var(--text);font-weight:700;white-space:nowrap}.team-own-task-badge{display:inline-flex;padding:4px 8px;border:1px solid rgba(251,113,133,.38);border-radius:7px;background:rgba(244,63,94,.12);color:#fb7185;font-size:10px;font-weight:750;white-space:nowrap}
        .team-own-task-effects{display:flex;flex-direction:column;align-items:flex-start;gap:5px}.team-own-task-effect{display:inline-flex;padding:3px 6px;border:1px solid rgba(129,140,248,.28);border-radius:6px;background:rgba(99,102,241,.1);color:#a5b4fc;font-size:10px;font-weight:700;white-space:nowrap}.team-own-task-effect.speed{border-color:rgba(251,191,36,.28);background:rgba(245,158,11,.1);color:#fbbf24}
        .team-own-defense-units{display:flex;flex-wrap:wrap;gap:5px;min-width:180px}.team-own-defense-unit{display:inline-flex;align-items:center;gap:4px;padding:3px 6px;border:1px solid var(--line);border-radius:7px;background:var(--panel2);white-space:nowrap;font-size:10px}.team-own-defense-unit img{width:20px;height:20px;object-fit:contain}.team-own-defense-unit strong{font-variant-numeric:tabular-nums;color:var(--text)}.team-own-defense-note{display:block;margin-top:5px;color:var(--muted);font-size:10px;white-space:normal}
        .team-own-task-times{display:flex;flex-direction:column;gap:6px;white-space:nowrap;font-family:ui-monospace,monospace;font-size:11px;font-weight:700}.team-own-task-depart{color:#fbbf24}.team-own-task-arrive{color:#34d399;white-space:nowrap;font-family:ui-monospace,monospace;font-size:11px;font-weight:750}.team-own-task-number{text-align:center;font-family:ui-monospace,monospace;font-weight:750}.team-own-task-note{max-width:180px;color:var(--muted);font-size:11px;white-space:normal}.team-own-task-status{display:inline-block;padding:4px 8px;border:1px solid rgba(52,211,153,.3);border-radius:7px;background:rgba(16,185,129,.12);color:#34d399;font-size:10px;font-weight:750;white-space:nowrap}.team-own-task-sort{cursor:pointer}.team-own-task-sort:hover{color:var(--text)}
      </style><section class="team-own-task-panel"><header class="team-own-task-head"><div class="team-own-task-title"><i data-lucide="flame" aria-hidden="true"></i><span>Görevlerim</span><span data-task-count class="team-own-task-count"></span></div></header><div class="team-own-task-scroll"><table class="team-own-task-table"><thead><tr><th>Saldıran</th><th><div class="team-own-task-filter-row"><span>Hedef</span><input data-task-target class="team-own-task-filter target" type="search" placeholder="Hedef ara"></div></th><th><div class="team-own-task-filter-stack"><span>Saldırı türü</span><select data-task-type class="team-own-task-filter type"><option value="">Tümü</option></select></div></th><th>Bonuslar / etkiler</th><th><span data-task-sort="sure" class="team-own-task-sort">Süre</span><br><span data-task-sort="cikis_saati" class="team-own-task-sort" style="display:inline-block;margin-top:6px;color:#fbbf24">Çıkış saati</span></th><th><span data-task-sort="varis_saati" class="team-own-task-sort" style="color:#34d399">Varış saati</span></th><th style="text-align:center">Saldırı</th><th>Not</th><th style="text-align:center">Durum</th></tr></thead><tbody data-task-rows></tbody></table></div></section>`;
      const table=content.querySelector('.team-own-task-table'),tbody=content.querySelector('[data-task-rows]'),target=content.querySelector('[data-task-target]'),type=content.querySelector('[data-task-type]'),count=content.querySelector('[data-task-count]');
      const relicPanel=document.createElement('section');
      relicPanel.className='team-own-task-panel';
      relicPanel.style.marginBottom='18px';
      content.insertBefore(relicPanel,table.closest('section'));
      const defensePanel=document.createElement('section');
      defensePanel.className='team-own-task-panel';
      defensePanel.style.marginTop='20px';
      defensePanel.innerHTML='<header class="team-own-task-head"><strong>🛡 Savunma görevlerim</strong></header><div class="team-own-task-scroll"><table class="team-own-task-table"><thead><tr><th>Savunma gönderen</th><th>Savunulan</th><th>Yol süresi</th><th>Son çıkış saati</th><th>Destek varış saati</th><th>Bonuslar / etkiler</th><th>Birlikler / not</th><th>Durum</th></tr></thead><tbody></tbody></table></div>';
      content.appendChild(defensePanel);
      const defenseBody=defensePanel.querySelector('tbody');
      function defenseRow(op){
        const text=String(op.hedef_oyuncu||'');
        // Earlier defense plans stored map village first, followed by player.
        const separator=text.includes(' · ')?' · ':' - ';
        const parts=text.split(separator);
        const player=parts.length>1?parts.slice(1).join(separator):text;
        const village=parts.length>1?parts[0]:'';
        const coord=String(op.saldiran_koordinat||'').match(/\(?\s*(-?\d+)\s*\|\s*(-?\d+)\s*\)?/);
        const army=coord&&rows.find(r=>r.owner_id===op.atanan_uye_id&&Number(r.x_koordinat)===Number(coord[1])&&Number(r.y_koordinat)===Number(coord[2]));
        const note=String(op.oyuncu_notu||'');
        const composition=note.split(' · ')[0].trim();
        const tribe=army&&window.AHIR_TROOPS?.tribes?.find(t=>t.id===tribes[army.irk]);
        const troopEntries=composition.split(',').map(part=>{const match=part.trim().match(/^([\d.]+)\s+(.+)$/);if(!match)return null;const unit=tribe?.units?.find(u=>u.name===match[2])||window.AHIR_TROOPS?.tribes?.flatMap(t=>t.units).find(u=>u.name===match[2]);return unit?{unit,count:match[1]}:null;}).filter(Boolean);
        const troops=troopEntries.map(({unit,count})=>'<span class="team-own-defense-unit" title="'+esc(unit.name)+'"><img src="/portal/assets/troop-icons-v2/'+esc(unit.id)+'.webp" alt=""><span>'+esc(unit.name)+'</span><strong>'+esc(count)+'</strong></span>').join('');
        const arrivalAndNote=note.split(' · Saldırı varışı ');
        const cleanNote=arrivalAndNote.length>1?arrivalAndNote.slice(1).join(' · Saldırı varışı ').split(' · ').slice(1).join(' · ').trim():'';
        const boots=Number.parseInt(op.papuc,10)||0,bootsLabel=String(op.papuc||'').includes('%')?String(op.papuc):boots?`%${[0,25,50,75][boots]??0}`:'Yok';
        const flag=note.match(/(?:^| · )Flama:\s*([^·]+)/i)?.[1]?.trim()||'Kaydedilmemiş';
        const artefact=String(op.tilsim||'1x').replace('×','x');
        const hero=note.match(/(?:^| · )Kahraman:\s*(Var|Yok)(?: · |$)/i)?.[1]||'Bilinmiyor';
        const effects='<div class="team-own-task-effects"><span class="team-own-task-effect">🦸 Kahraman '+esc(hero)+'</span><span class="team-own-task-effect">👟 Pabuç '+esc(bootsLabel)+'</span><span class="team-own-task-effect">🚩 Flama '+esc(flag)+'</span><span class="team-own-task-effect speed">✨ Tılsım '+esc(artefact)+'</span></div>';
        const sender='<strong class="team-own-task-primary">'+esc(op.saldiran_oyuncu)+' <small style="color:#fbbf24">(TY: '+(Number(op.turnuva_yeri)||0)+')</small></strong><div class="team-own-task-sub"><span class="team-own-task-coord">'+esc(op.saldiran_koordinat)+'</span><span class="team-own-task-village">🏠 '+esc(armyVillage(op))+'</span></div>';
        const destination='<strong class="team-own-task-primary">'+esc(player)+'</strong><div class="team-own-task-sub"><span style="color:#fb7185">'+esc(op.hedef_koordinat)+'</span>'+(village?'<span class="team-own-task-village">🏠 '+esc(village)+'</span>':'')+'</div>';
        return '<tr><td>'+sender+'</td><td>'+destination+'</td><td><span class="team-own-task-speed">'+esc(op.sure||'-')+'</span></td><td><div class="team-own-task-times"><span class="team-own-task-depart">'+time(op.cikis_saati)+'</span><small data-defense-deadline="'+new Date(op.cikis_saati).getTime()+'"></small></div></td><td><span class="team-own-task-arrive">'+time(op.varis_saati)+'</span></td><td>'+effects+'</td><td><div class="team-own-defense-units">'+(troops||'<span class="team-own-task-note">Birlik bilgisi bulunmuyor.</span>')+'</div>'+(cleanNote?'<small class="team-own-defense-note">'+esc(cleanNote)+'</small>':'')+'</td><td><span class="team-own-task-status">Atandı</span></td></tr>';
      }
      [...new Set(tasks.map(t=>t.saldiri_turu).filter(t=>t&&t!=='Savunma'))].sort().forEach(v=>type.add(new Option(v,v)));
      const draw=()=>{
        let list=tasks.filter(t=>t.saldiri_turu==='Savunma'||((!type.value||t.saldiri_turu===type.value)&&(!target.value||String(t.hedef_oyuncu||'').toLocaleLowerCase('tr-TR').includes(target.value.toLocaleLowerCase('tr-TR')))));
        list.sort((a,b)=>{let av=a[sortKey]||'',bv=b[sortKey]||'';if(['cikis_saati','varis_saati'].includes(sortKey)){av=new Date(av).getTime()||0;bv=new Date(bv).getTime()||0;}else if(sortKey==='sure'){const sec=v=>String(v).split(':').reduce((n,x)=>n*60+(Number(x)||0),0);av=sec(av);bv=sec(bv);}else{av=String(av);bv=String(bv);}const cmp=typeof av==='string'?av.localeCompare(bv,'tr-TR',{numeric:true}):av-bv;return sortDir==='asc'?cmp:-cmp;});
        count.textContent=list.length+' / '+tasks.length+' Görev';
        const defenseTasks=list.filter(op=>op.saldiri_turu==='Savunma');
        defensePanel.hidden=defenseTasks.length===0;
        defenseBody.innerHTML=defenseTasks.map(defenseRow).join('');
        const relicTasks=list.filter(op=>op.saldiri_turu==='Tılsım');
        relicPanel.hidden=!relicTasks.length;
        relicPanel.innerHTML=`<header class="team-own-task-head"><strong>💎 Tılsım görevlerim · ${relicTasks.length}</strong></header>
          <div class="team-own-task-scroll"><table class="team-own-task-table"><thead><tr><th>Plan / Çıkış köyü</th><th>Tılsım</th><th>Çıkış</th><th>Yol süresi</th><th>Tahmini varış</th><th>Not</th></tr></thead>
          <tbody>${relicTasks.map(t=>`<tr>
            <td><strong>${esc(t.plan_adi)}</strong><div>${esc(armyVillage(t)||t.saldiran_oyuncu)} ${esc(t.saldiran_koordinat)}</div></td>
            <td><strong>${esc(t.hedef_oyuncu)}</strong><div class="team-own-task-arrive">${esc(t.hedef_koordinat)}</div></td>
            <td class="team-own-task-depart">${time(t.cikis_saati)}</td>
            <td>${esc(t.sure)}<div>${esc(t.asker_hizi)} alan/sa · TY ${esc(t.turnuva_yeri)} · Pabuç ${esc(t.papuc)}</div></td>
            <td class="team-own-task-arrive">${time(t.varis_saati)}</td><td class="team-own-task-note">${esc(t.oyuncu_notu)}</td>
          </tr>`).join('')}</tbody></table></div>`;
        const attackTasks=list.filter(op=>!['Savunma','Tılsım'].includes(op.saldiri_turu));
        tbody.innerHTML=attackTasks.length?attackTasks.map(op=>{
          const village=armyVillage(op),targetText=String(op.hedef_oyuncu||''),split=targetText.indexOf(' - '),targetPlayer=split>=0?targetText.slice(0,split):targetText,targetVillage=split>=0?targetText.slice(split+3):'',ty=Number(op.turnuva_yeri)||0;
          const speed=String(op.asker_hizi||'').trim(),speedLabel=/^\d+(?:\.\d+)?\s+-\s+/.test(speed)?speed:(Number.isFinite(Number(speed))&&Number(speed)>0?speed+' Alan/Saat':speed||'-');
        return '<tr><td><strong class="team-own-task-primary">'+esc(op.saldiran_oyuncu)+' <small style="color:#fbbf24;font:700 10px ui-monospace,monospace">(TY: '+ty+')</small></strong><div class="team-own-task-sub"><span class="team-own-task-coord">'+esc(op.saldiran_koordinat)+'</span>'+(village?'<span class="team-own-task-village">🏠 '+esc(village)+'</span>':'')+'</div></td><td><strong class="team-own-task-primary">'+esc(targetPlayer)+'</strong><div class="team-own-task-sub"><span style="color:#fb7185;font-family:ui-monospace,monospace">'+esc(op.hedef_koordinat)+'</span>'+(targetVillage?'<span class="team-own-task-village">🏠 '+esc(targetVillage)+'</span>':'')+'</div></td><td><span class="team-own-task-speed">'+esc(speedLabel)+'</span><span class="team-own-task-badge">'+esc(op.saldiri_turu||'Saldırı')+'</span></td><td><div class="team-own-task-effects"><span class="team-own-task-effect">👟 '+esc(op.papuc||'Yok (%0)')+'</span><span class="team-own-task-effect speed">⚡ '+esc(op.tilsim||'1x Hızlı')+'</span></div></td><td><div class="team-own-task-times"><span>'+esc(op.sure||'-')+'</span><span class="team-own-task-depart">'+time(op.cikis_saati)+'</span></div></td><td><span class="team-own-task-arrive">'+time(op.varis_saati)+'</span></td><td class="team-own-task-number">'+esc(op.saldiri_sayisi||1)+'</td><td class="team-own-task-note">'+esc(op.oyuncu_notu||'-')+'</td><td style="text-align:center"><span class="team-own-task-status">Atandı</span></td></tr>';
        }).join(''):'<tr><td colspan="9" style="padding:30px;text-align:center;color:var(--muted)">'+(tasks.length?'Bu görünümde saldırı görevi yok.':'Henüz sana atanmış görev yok.')+'</td></tr>';
        updateDeadlines();
        if(window.lucide)window.lucide.createIcons();
      };
      function updateDeadlines(){
        content.querySelectorAll('[data-defense-deadline]').forEach(el=>{
          const n=Math.ceil((Number(el.dataset.defenseDeadline)-Date.now())/1000);
          el.textContent=n>0?'Kalan '+Math.floor(n/3600)+' sa '+Math.floor(n%3600/60)+' dk '+n%60+' sn':'Çıkış süresi doldu';
        });
      }
      if(tasks.some(task=>task.saldiri_turu==='Savunma')){
        const timer=setInterval(updateDeadlines,1000);
        operationCleanup=()=>clearInterval(timer);
      }
      type.onchange=draw;target.oninput=draw;
      table.querySelectorAll('[data-task-sort]').forEach(el=>el.onclick=()=>{const key=el.dataset.taskSort;if(sortKey===key)sortDir=sortDir==='asc'?'desc':'asc';else{sortKey=key;sortDir='asc';}draw();});
      draw();
    }
    async function draw() {
      const current=++version;
      if(operationCleanup){operationCleanup();operationCleanup=null;}
      if(rivalsCleanup){rivalsCleanup();rivalsCleanup=null;}
      try {
        groups=(await call('ekiplerim')).filter(g=>g.world_id===world.id);
        if(!active||current!==version)return;
        if(!groups.some(g=>g.group_id===group))group=groups[0]?.group_id||null;
        try { if(group)sessionStorage.setItem(groupKey,group);else sessionStorage.removeItem(groupKey); } catch {}
        if(page==='p-ekip-ruhu-panelim'){
          const selectedGroup=groups.find(g=>g.group_id===group);
          root.innerHTML=`<style>
            .team-groups-panel{overflow:hidden;border:1px solid rgba(197,157,86,.42);border-radius:18px;background:radial-gradient(ellipse at 92% 0%,rgba(173,130,61,.14),transparent 42%),linear-gradient(145deg,rgba(20,32,46,.98),rgba(11,19,30,.98));box-shadow:0 16px 36px rgba(0,0,0,.16)}
            .team-groups-head{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:20px 22px;border-bottom:1px solid rgba(197,157,86,.23)}
            .team-groups-identity{display:flex;align-items:center;gap:13px;min-width:0}.team-groups-emblem{width:48px;height:48px;display:grid;place-items:center;flex:0 0 48px;border:1px solid rgba(231,190,113,.62);border-radius:14px;background:linear-gradient(145deg,rgba(211,171,93,.23),rgba(20,29,41,.72));font-size:24px}
            .team-groups-title small,.team-group-current small,.team-group-action-head small{display:block;color:var(--muted);font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
            .team-groups-title h2{margin:3px 0 0;color:var(--text);font-size:20px}.team-groups-title p{margin:4px 0 0;color:var(--muted);font-size:12px}
            .team-groups-count{padding:7px 11px;border:1px solid rgba(231,190,113,.32);border-radius:999px;color:#f0d18f;background:rgba(211,171,93,.1);font-size:12px;font-weight:700;white-space:nowrap}
            .team-group-current{display:flex;align-items:center;justify-content:space-between;gap:18px;margin:18px 20px;padding:16px 18px;border:1px solid rgba(197,157,86,.3);border-radius:14px;background:linear-gradient(120deg,rgba(211,171,93,.09),rgba(5,12,22,.3) 48%)}
            .team-group-current strong{display:block;margin-top:4px;color:var(--text);font-size:17px;overflow-wrap:anywhere}.team-group-current>div>span{display:block;margin-top:4px;color:var(--muted);font-size:12px}
            .team-group-select{display:grid;gap:6px;width:min(420px,52%);color:var(--muted);font-size:11px;font-weight:650}.team-group-select select{width:100%;min-width:0;padding:10px 34px 10px 12px;border:1px solid rgba(197,157,86,.32);border-radius:10px;background:rgba(5,12,22,.76);color:var(--text);font:inherit;font-size:13px}
            .team-group-empty{display:flex;align-items:center;gap:13px;margin:18px 20px;padding:17px;border:1px dashed rgba(197,157,86,.34);border-radius:14px;background:rgba(5,12,22,.23);color:var(--muted)}.team-group-empty span{font-size:25px}.team-group-empty strong{display:block;margin-bottom:3px;color:var(--text)}
            .team-groups-message{margin:0 20px;color:#65e2c0;font-size:12px}.team-groups-content{display:grid;gap:16px;padding:0 20px}
            .team-group-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;padding:20px;border-top:1px solid rgba(197,157,86,.2)}
            .team-group-action{display:grid;align-content:start;gap:12px;min-width:0;padding:17px;border:1px solid rgba(197,157,86,.28);border-radius:14px;background:linear-gradient(145deg,rgba(23,35,49,.95),rgba(9,17,28,.8));box-shadow:inset 0 1px rgba(255,255,255,.025)}
            .team-group-action-head{display:flex;align-items:center;gap:11px}.team-group-action-icon{width:40px;height:40px;display:grid;place-items:center;flex:0 0 40px;border:1px solid rgba(231,190,113,.4);border-radius:12px;background:rgba(211,171,93,.1);font-size:20px}
            .team-group-action-head h3{margin:2px 0 0;color:var(--text);font-size:15px}.team-group-action>p{margin:0;color:var(--muted);font-size:12px;line-height:1.5}
            .team-group-action label{display:grid;gap:6px;color:var(--muted);font-size:11px;font-weight:650}.team-group-action input{width:100%;box-sizing:border-box;padding:10px 11px;border:1px solid var(--line);border-radius:9px;background:var(--bg);color:var(--text);font:inherit;font-size:13px}
            .team-group-action button{justify-self:start;min-width:112px}.team-group-action button:disabled{opacity:.6;cursor:wait}
            html[data-theme=light] .team-groups-panel{background:radial-gradient(ellipse at 92% 0%,rgba(211,171,93,.12),transparent 42%),linear-gradient(145deg,#fffdf8,#f7f5ef);box-shadow:0 16px 36px rgba(38,48,64,.09)}
            html[data-theme=light] .team-groups-head{border-bottom-color:rgba(153,117,50,.22)}
            html[data-theme=light] .team-group-current{background:linear-gradient(120deg,rgba(211,171,93,.11),rgba(255,255,255,.82) 55%);border-color:rgba(153,117,50,.28)}
            html[data-theme=light] .team-group-select select{background:#fff;color:var(--text);border-color:#d7c69f}
            html[data-theme=light] .team-group-select option{background:#fff;color:#152238}
            html[data-theme=light] .team-group-empty{background:rgba(255,255,255,.62);border-color:rgba(153,117,50,.34)}
            html[data-theme=light] .team-group-actions{border-top-color:rgba(153,117,50,.2)}
            html[data-theme=light] .team-group-action{background:linear-gradient(145deg,#fffdf8,#f7f5ef);border-color:rgba(153,117,50,.26);box-shadow:0 8px 20px rgba(38,48,64,.06)}
            html[data-theme=light] .team-group-action-icon{background:rgba(211,171,93,.13)}
            @media(max-width:700px){.team-groups-head{padding:16px}.team-group-current{align-items:stretch;flex-direction:column;margin:14px;padding:14px}.team-group-select{width:100%}.team-groups-content{padding:0 14px}.team-group-actions{grid-template-columns:1fr;padding:14px}.team-groups-message{margin:0 14px}.team-groups-title h2{font-size:18px}}
          </style><section class="team-groups-panel">
            <header class="team-groups-head"><div class="team-groups-identity"><span class="team-groups-emblem" aria-hidden="true">♜</span><div class="team-groups-title"><small>Ekip Ruhu · Yönetim alanı</small><h2>Gruplarım</h2><p>Grubunu seç, davet koduyla katıl veya yeni bir grup oluştur.</p></div></div><span class="team-groups-count">${groups.length} grup</span></header>
            ${selectedGroup?`<div class="team-group-current"><div><small>Seçili grup</small><strong>${esc(selectedGroup.group_name)}</strong><span>${esc(world.name)} dünyasında aktif</span></div><label class="team-group-select"><span>Grup değiştir</span><select data-group>${groups.map(g=>'<option value="'+esc(g.group_id)+'" '+(g.group_id===group?'selected':'')+'>'+esc(g.group_name)+'</option>').join('')}</select></label></div>`:'<div class="team-group-empty"><span aria-hidden="true">🏰</span><div><strong>Henüz grubun yok</strong>Bir davet koduyla katılabilir veya yeni bir grup kurabilirsin.</div></div>'}
            <p class="team-groups-message" data-message role="status" aria-live="polite"></p><div class="team-groups-content" data-content></div>
            <div class="team-group-actions">
              <form data-create class="team-group-action"><div class="team-group-action-head"><span class="team-group-action-icon" aria-hidden="true">✦</span><div><small>Yeni başlangıç</small><h3>Grup oluştur</h3></div></div><p>Kendi ekibini kur ve üyelerini davet et.</p><label>Grup adı<input name="name" required maxlength="80" placeholder="Örn. Kuzey Cephesi"></label><button class="button primary">Grubu oluştur</button></form>
              <form data-join class="team-group-action"><div class="team-group-action-head"><span class="team-group-action-icon" aria-hidden="true">⌁</span><div><small>Davet kodun hazır mı?</small><h3>Gruba katıl</h3></div></div><p>Birlik yöneticinden aldığın davet kodunu kullan.</p><label>Davet kodu<input name="token" required autocomplete="off" placeholder="Davet kodunu gir"></label><button class="button subtle">Gruba katıl</button></form>
            </div>
          </section>`;
          const content=root.querySelector('[data-content]');
          root.querySelector('[data-group]')?.addEventListener('change',e=>{group=e.target.value;draw();});
          root.querySelector('[data-create]').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;f.querySelector('button').disabled=true;try{group=await call('grup_olustur',{p_world_id:world.id,p_name:f.elements.name.value});await draw();message('Grup oluşturuldu.');}catch(err){message('Grup oluşturulamadı: '+err.message);f.querySelector('button').disabled=false;}};
          root.querySelector('[data-join]').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;f.querySelector('button').disabled=true;try{group=await call('gruba_katil',{p_token:f.elements.token.value.trim()});await draw();message('Gruba katıldın.');}catch(err){message('Katılım başarısız: '+err.message);f.querySelector('button').disabled=false;}};
          if(group){
            const binding=await call('grup_harita_baglantim',{p_grup:group});if(!active||current!==version)return;
            const villages=binding.length?await call('grup_harita_koylerim',{p_grup:group}):[];if(!active||current!==version)return;
            const freshness=binding[0]?.snapshot_date||'—';
            const tribeNames={1:'Romalı',2:'Cermen',3:'Galyalı',6:'Mısırlı',7:'Hun'},tribeName=tribeNames[villages[0]?.tribe]||'—';
            const totalPopulation=villages.reduce((sum,v)=>sum+(Number(v.population)||0),0);
            const alliances=[...new Set(villages.map(v=>String(v.alliance_tag||'').trim()).filter(Boolean))];
            const allianceName=alliances.length===0?'Birlik yok':alliances.length===1?alliances[0]:'Birden fazla birlik';
            content.insertAdjacentHTML('beforeend','<section class="feature-panel"><style>.team-player-profile{display:grid;gap:16px;padding:18px;border:1px solid rgba(197,157,86,.42);border-radius:16px;background:radial-gradient(ellipse at 90% 0%,rgba(173,130,61,.16),transparent 48%),linear-gradient(145deg,rgba(22,34,48,.96),rgba(13,22,34,.96));box-shadow:0 14px 34px rgba(0,0,0,.16)}.team-player-identity{display:flex;align-items:center;gap:14px;min-width:0}.team-player-crest{width:56px;height:56px;flex:0 0 56px;display:grid;place-items:center;border:1px solid rgba(231,190,113,.65);border-radius:14px;background:linear-gradient(145deg,rgba(211,171,93,.24),rgba(20,29,41,.72));font-size:28px}.team-player-title{min-width:0}.team-player-title small,.team-player-stat small{display:block;color:var(--muted);font-size:11px;letter-spacing:.04em;text-transform:uppercase}.team-player-title strong{display:block;margin-top:3px;color:var(--text);font-size:20px;overflow-wrap:anywhere}.team-player-title span{display:block;margin-top:3px;color:var(--muted);font-size:12px}.team-player-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}.team-player-stat{min-width:0;padding:11px 12px;border:1px solid rgba(197,157,86,.2);border-radius:11px;background:rgba(5,12,22,.28)}.team-player-stat strong{display:block;margin-top:5px;color:var(--text);font-size:15px;overflow-wrap:anywhere}.team-player-actions{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.team-player-actions small{color:var(--muted);font-size:11px}html[data-theme=light] .team-player-profile{background:radial-gradient(ellipse at 90% 0%,rgba(211,171,93,.13),transparent 48%),linear-gradient(145deg,#fffdf8,#f7f5ef);box-shadow:0 14px 34px rgba(38,48,64,.09)}html[data-theme=light] .team-player-crest{background:linear-gradient(145deg,rgba(211,171,93,.2),#f7f2e7)}html[data-theme=light] .team-player-stat{background:rgba(255,255,255,.78);border-color:rgba(153,117,50,.2)}@media(max-width:640px){.team-player-profile{padding:14px}.team-player-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.team-player-title strong{font-size:18px}}</style><h2>Travian hesabım</h2><p>Bu grup '+esc(world.name)+' dünyasını kullanır. Bilgiler son günlük harita görüntüsünden alınır; canlı oyun taraması yapılmaz.</p>'+
              (binding.length?'<div class="team-player-profile"><div class="team-player-identity"><div class="team-player-crest" aria-hidden="true">⚔️</div><div class="team-player-title"><small>Travian oyuncu profili</small><strong>'+esc(binding[0].player_name)+'</strong><span>'+esc(world.name)+' · Harita tarihi '+esc(freshness)+'</span></div></div><div class="team-player-stats"><div class="team-player-stat"><small>Halk</small><strong>'+esc(tribeName)+'</strong></div><div class="team-player-stat"><small>Birlik</small><strong>'+esc(allianceName)+'</strong></div><div class="team-player-stat"><small>Toplam nüfus</small><strong>'+totalPopulation.toLocaleString('tr-TR')+'</strong></div><div class="team-player-stat"><small>Köy sayısı</small><strong>'+villages.length+'</strong></div></div><div class="team-player-actions"><small>Profil özeti günlük harita verilerine göre yenilenir.</small><button type="button" class="button subtle" data-player-unlink>Hesabı gruptan ayır</button></div></div>':'<div class="team-player-connect"><div class="team-player-connect-head"><span class="team-player-connect-mark" aria-hidden="true">♜</span><div><small>EKİP RUHU · OYUNCU EŞLEŞMESİ</small><h3>Travian hesabını bağla</h3><p>Bu grupta kullanacağın oyuncuyu seç. Arama, '+esc(world.name)+' dünyasının son harita kayıtlarında yapılır.</p></div></div><label class="team-player-search"><span>Oyuncu adı</span><input data-player-search maxlength="100" autocomplete="off" spellcheck="false" placeholder="Oyuncu adını yazmaya başla…"><small>Son günlük harita verisinde en az 3 karakterle ara.</small></label><div data-player-results class="team-player-results" aria-live="polite"></div><div class="team-player-connect-footer"><p data-player-note role="status">Canlı oyun taraması yapılmaz; yalnızca son harita görüntüsü aranır.</p><button type="button" class="button primary" data-player-link disabled>Hesabı gruba bağla</button></div></div>')+
              '</section>');
            const unlink=content.querySelector('[data-player-unlink]');if(unlink)unlink.onclick=async()=>{if(!confirm('Travian hesabı bu gruptan ayrılacak. Kayıtlı ordu ve görevler korunur; orduların yönetici paylaşımı kapatılır. Devam edilsin mi?'))return;unlink.disabled=true;try{await call('grup_harita_baglantimi_kaldir',{p_grup:group});await draw();message('Travian hesabı gruptan ayrıldı.');}catch(err){message('Hesap bağlantısı kaldırılamadı: '+err.message);unlink.disabled=false;}};
            if(!binding.length){
              let selectedPlayer=null,searchTimer=null,searchSeq=0;const input=content.querySelector('[data-player-search]'),results=content.querySelector('[data-player-results]'),link=content.querySelector('[data-player-link]'),note=content.querySelector('[data-player-note]');
              input.oninput=()=>{const seq=++searchSeq;clearTimeout(searchTimer);selectedPlayer=null;link.disabled=true;results.replaceChildren();if(input.value.trim().length<3){note.textContent='Aramak için en az 3 karakter yaz.';return;}note.textContent='Harita oyuncuları aranıyor…';searchTimer=setTimeout(async()=>{try{const found=await call('grup_harita_oyuncu_ara',{p_grup:group,p_prefix:input.value.trim()});if(!active||current!==version||seq!==searchSeq)return;results.innerHTML=found.map(p=>'<button type="button" class="team-player-result" data-player-id="'+esc(p.player_id)+'" aria-pressed="false"><span class="team-player-result-mark" aria-hidden="true">♟</span><span class="team-player-result-info"><strong>'+esc(p.player_name)+'</strong><small>'+esc(p.village_count)+' köy · '+esc(p.alliance_tag||'Birlik yok')+'</small></span><span class="team-player-result-date">'+esc(p.snapshot_date)+'</span></button>').join('');results.querySelectorAll('[data-player-id]').forEach(button=>button.onclick=()=>{selectedPlayer=Number(button.dataset.playerId)||null;results.querySelectorAll('[data-player-id]').forEach(item=>{item.setAttribute('aria-pressed',String(item===button));item.classList.toggle('selected',item===button);});link.disabled=!selectedPlayer;note.textContent=selectedPlayer?button.querySelector('strong').textContent+' seçildi. Hesabı gruba bağlayabilirsin.':'';});note.textContent=found.length?'Listeden doğru Travian oyuncusunu seç.':'Bu aramayla eşleşen oyuncu bulunamadı.';}catch(err){if(seq===searchSeq)note.textContent='Arama başarısız: '+err.message;}},250);};
              link.onclick=async()=>{if(!selectedPlayer)return;link.disabled=true;try{await call('grup_harita_bagla',{p_grup:group,p_player_id:selectedPlayer});await draw();message('Travian hesabı bu gruba bağlandı.');}catch(err){note.textContent='Bağlantı kurulamadı: '+err.message;link.disabled=false;}};
            }
            try{const links=await call('grup_harita_baglantilari',{p_grup:group});if(!active||current!==version)return;if(links.length){content.insertAdjacentHTML('beforeend','<section class="feature-panel"><h2>Grup oyuncu eşleşmeleri</h2><p>Yetkili planlayıcılar buradan hatalı eşleşmeyi kaldırabilir. Ordu ve görev kayıtları korunur.</p>'+links.map(x=>'<article class="feature-panel"><strong>'+esc(x.account_name)+'</strong> · '+esc(x.player_name)+' <button class="button subtle" type="button" data-unlink="'+esc(x.user_id)+'">Eşleşmeyi kaldır</button></article>').join('')+'</section>');content.querySelectorAll('[data-unlink]').forEach(button=>button.onclick=async()=>{if(!confirm('Oyuncu eşleşmesini kaldır? Ordu ve görev kayıtları korunur; yeni ordu kaydı ve görev ataması için tekrar eşleştirme gerekir.'))return;button.disabled=true;try{await call('grup_harita_baglantisi_kaldir',{p_grup:group,p_user_id:button.dataset.unlink});await draw();message('Oyuncu eşleşmesi kaldırıldı.');}catch(err){message('Eşleşme kaldırılamadı: '+err.message);button.disabled=false;}});}}catch{}
            const founders=await call('grup_yonetim_uyeleri',{p_grup:group});if(!active||current!==version)return;
            if(founders.length){
              const invites=await call('grup_davetlerini_listele',{p_group_id:group});if(!active||current!==version)return;
              const activeInvites=invites.filter(x=>x.status==='active');
              content.insertAdjacentHTML('beforeend','<form data-invite><h2>Davet oluştur</h2><label>Kullanım sınırı<input name="uses" type="number" min="1" max="60" value="1" required></label><label>Geçerlilik (gün)<input name="days" type="number" min="1" max="30" value="7" required></label><button class="button primary">Davet oluştur</button></form><div data-token></div><h2>Kullanılabilir davetler</h2>'+
                (activeInvites.length?activeInvites.map(x=>'<article class="feature-panel">'+esc(x.used_count)+'/'+esc(x.max_uses)+' kullanım · '+localTime(x.expires_at)+' <button type="button" class="button subtle" data-revoke="'+esc(x.id)+'">Sil</button></article>').join(''):'<p>Aktif davet yok.</p>'));
              content.querySelector('[data-invite]').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;f.querySelector('button').disabled=true;try{const token=await call('grup_daveti_olustur',{p_group_id:group,p_max_uses:Number(f.elements.uses.value),p_days:Number(f.elements.days.value)});await draw();root.querySelector('[data-token]').textContent='Davet kodu (yalnız bir kez gösterilir): '+token;message('Davet oluşturuldu.');}catch(err){message('Davet oluşturulamadı: '+err.message);f.querySelector('button').disabled=false;}};
              content.querySelectorAll('[data-revoke]').forEach(b=>b.onclick=async()=>{if(!confirm('Bu davet kalıcı olarak silinecek. Devam edilsin mi?'))return;b.disabled=true;try{await call('grup_davetini_iptal_et',{p_group_id:group,p_invite_id:b.dataset.revoke});await draw();message('Davet silindi.');}catch(err){message('Davet silinemedi: '+err.message);b.disabled=false;}});
            }
          }
          return;
        }
        if(!groups.length){root.innerHTML='<section class="feature-panel">Bu dünyada aktif grubun yok.</section>';return;}
        const context=groups.find(g=>g.group_id===group);
        root.innerHTML='<section class="feature-panel portal-account-form"><label>Grup<select data-group>'+groups.map(g=>'<option value="'+esc(g.group_id)+'" '+(g.group_id===group?'selected':'')+'>'+esc(g.group_name)+'</option>').join('')+'</select></label><p data-message role="status"></p><div data-content></div></section>';
        root.querySelector('[data-group]').onchange=e=>{group=e.target.value;edit=null;draw();};
        const content=root.querySelector('[data-content]');
        if(page==='p-ekip-ruhu-birlik-uyeleri'){
          const members=await call('grup_uyeleri_paneli',{p_grup:group});if(!active||current!==version)return;
          if(!members.length){content.innerHTML='<p>Bu gruba ait üye listesi alınamadı.</p>';return;}
          const me=members.find(m=>m.user_id===account.id),isFounder=!!me?.is_founder;
          const delegatedUsed=members.filter(m=>m.can_plan&&m.delegated_plan).length;
          const planLabel={free:'Ücretsiz',pro:'Pro','team_pro':'Ekip Ruhu Pro'};
          const roleLabel=m=>m.is_founder?'Kurucu':m.can_plan?'Yetkili':'Üye';
          const memberRows=members.map(m=>{
            const tribeLabel={1:'Romalı',2:'Cermen',3:'Galyalı',6:'Mısırlı',7:'Hun'}[m.tribe]||'—';
            const tier=m.plan_code==='team_pro'?'team':m.plan_code==='pro'?'pro':'free';
            return `<tr><td><div class="team-roster-player"><span class="team-roster-crest" aria-hidden="true">${m.is_founder?'♛':m.can_plan?'⚔':'🛡'}</span><span class="team-roster-name"><strong>${esc(m.player_name||'Travian hesabı bağlı değil')}</strong></span></div></td><td>${esc(m.kullanici_adi||'—')}</td><td>${esc(tribeLabel)}</td><td>${esc(m.alliance_tag||'—')}</td><td class="team-roster-number">${Number(m.total_population||0).toLocaleString('tr-TR')}</td><td class="team-roster-number">${Number(m.village_count||0).toLocaleString('tr-TR')}</td><td><span class="team-roster-tier ${tier}">${esc(planLabel[m.plan_code]||'Ücretsiz')}</span></td><td><span class="team-roster-role ${m.is_founder?'founder':m.can_plan?'manager':''}">${roleLabel(m)}</span></td><td>${isFounder&&!m.is_founder?`<button type="button" class="button subtle team-roster-action" data-manager="${esc(m.user_id)}" data-enabled="${m.can_plan?'1':'0'}">${m.can_plan?'Yetkiyi kaldır':'Yetkili yap'}</button>`:'<span class="team-roster-muted">—</span>'}${!m.is_founder&&(isFounder||m.user_id===account.id)?` <button type="button" class="button subtle team-roster-action" data-end-member="${esc(m.user_id)}">${m.user_id===account.id?'Gruptan ayrıl':'Üyeyi çıkar'}</button>`:''}</td></tr>`;
          }).join('');
          const snapshot=members.find(m=>m.snapshot_date)?.snapshot_date||'—';
          content.innerHTML=`<style>
            .team-roster{overflow:hidden;border:1px solid rgba(197,157,86,.38);border-radius:16px;background:radial-gradient(ellipse at 92% 0%,rgba(173,130,61,.13),transparent 45%),linear-gradient(145deg,rgba(20,32,46,.98),rgba(11,19,30,.98));box-shadow:0 16px 36px rgba(0,0,0,.16)}
            .team-roster-head{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:20px 22px;border-bottom:1px solid rgba(197,157,86,.24)}
            .team-roster-title{display:flex;align-items:center;gap:13px;min-width:0}.team-roster-emblem{width:48px;height:48px;display:grid;place-items:center;flex:0 0 48px;border:1px solid rgba(231,190,113,.56);border-radius:14px;background:linear-gradient(145deg,rgba(211,171,93,.22),rgba(20,29,41,.7));font-size:24px}
            .team-roster-title h2{margin:0;color:var(--text);font-size:20px}.team-roster-title p{margin:4px 0 0;color:var(--muted);font-size:12px}
            .team-roster-count{padding:7px 11px;border:1px solid rgba(231,190,113,.32);border-radius:999px;color:#f0d18f;background:rgba(211,171,93,.1);font-size:12px;font-weight:700;white-space:nowrap}
            .team-roster-table-wrap{overflow-x:auto}.team-roster-table{width:100%;min-width:1080px;border-collapse:collapse}.team-roster-table th{padding:10px 12px;color:var(--muted);font-size:10px;line-height:1.35;letter-spacing:.055em;text-align:center;text-transform:uppercase;background:rgba(5,12,22,.23)}.team-roster-table td{padding:11px 12px;border-top:1px solid rgba(147,165,190,.12);color:var(--text);font-size:13px;text-align:center;white-space:nowrap}.team-roster-table th:first-child,.team-roster-table td:first-child{text-align:left}.team-roster-table tbody tr:hover{background:rgba(211,171,93,.055)}
            .team-roster-player{display:flex;align-items:center;gap:9px;min-width:185px}.team-roster-crest{width:32px;height:32px;display:grid;place-items:center;flex:0 0 32px;border:1px solid rgba(197,157,86,.28);border-radius:10px;background:rgba(211,171,93,.09);font-size:16px}.team-roster-name{display:block;min-width:0}.team-roster-name strong{display:block;max-width:210px;overflow:hidden;color:var(--text);text-overflow:ellipsis;white-space:nowrap}
            .team-roster-number{font-variant-numeric:tabular-nums;text-align:right;font-weight:700}.team-roster-tier,.team-roster-role{display:inline-flex;align-items:center;padding:5px 9px;border:1px solid rgba(147,165,190,.18);border-radius:999px;background:rgba(147,165,190,.07);font-size:11px;font-weight:700;white-space:nowrap}.team-roster-tier.pro{border-color:rgba(90,164,255,.28);color:#9bc8ff;background:rgba(90,164,255,.09)}.team-roster-tier.team{border-color:rgba(231,190,113,.4);color:#f0d18f;background:rgba(211,171,93,.12)}.team-roster-role.manager{border-color:rgba(27,201,157,.28);color:#65e2c0;background:rgba(27,201,157,.08)}.team-roster-role.founder{border-color:rgba(231,190,113,.4);color:#f0d18f;background:rgba(211,171,93,.12)}.team-roster-action{padding:7px 10px;font-size:11px;white-space:nowrap}.team-roster-muted{color:var(--muted)}
            .team-roster-foot{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:13px 18px;border-top:1px solid rgba(197,157,86,.2);color:var(--muted);font-size:11px}.team-roster-foot strong{color:var(--text)}
            @media(max-width:640px){.team-roster-head{padding:15px}.team-roster-emblem{width:40px;height:40px;flex-basis:40px}.team-roster-title h2{font-size:18px}.team-roster-table{min-width:1080px}}
          </style><section class="team-roster"><header class="team-roster-head"><div class="team-roster-title"><span class="team-roster-emblem" aria-hidden="true">✦</span><div><h2>Grup Üyeleri</h2><p>Travian haritası ve AhirTools üyelik özeti · Harita ${esc(snapshot)}</p></div></div><span class="team-roster-count">${members.length} üye</span></header><div class="team-roster-table-wrap"><table class="team-roster-table"><thead><tr><th>Travian<br>kullanıcı adı</th><th>AhirTools<br>kullanıcı adı</th><th>Kabile</th><th>Travian<br>birliği</th><th>Toplam nüfus</th><th>Köy sayısı</th><th>Üyelik düzeyi</th><th>Grup rolü</th><th>Üyelik işlemleri</th></tr></thead><tbody>${memberRows}</tbody></table></div><footer class="team-roster-foot"><span>Ücretsiz yönetici kontenjanı: <strong>${delegatedUsed}/3</strong> · Pro üyeler bu kontenjanı tüketmez.</span><span>Nüfus ve köy sayısı son günlük harita görüntüsündendir.</span></footer></section>`;
          content.querySelectorAll('[data-end-member]').forEach(button=>button.onclick=async()=>{
            const member=members.find(m=>m.user_id===button.dataset.endMember);
            const question=member.user_id===account.id?context.group_name+' grubundan ayrılmak istiyor musun?':(member.kullanici_adi||member.player_name)+' adlı üye '+context.group_name+' grubundan çıkarılsın mı?';
            if(!confirm(question))return;
            button.disabled=true;
            try { await call('grup_uyeligini_sonlandir',{p_group_id:group,p_user_id:member.user_id});await draw(); }
            catch(err){message(err.message);button.disabled=false;}
          });
          content.querySelectorAll('[data-manager]').forEach(button=>button.onclick=async()=>{
            button.disabled=true;
            try{await call('grup_planlama_izni_ver',{p_group_id:group,p_user_id:button.dataset.manager,p_can_plan:button.dataset.enabled!=='1'});await draw();message('Yönetici yetkisi güncellendi.');}
            catch(err){message('Yetki güncellenemedi: '+err.message);button.disabled=false;}
          });
          return;
        }
        if(page==='p-ekip-ruhu-kahramanim'){
          const scope={group_id:group,user_id:account.id};
          const {data,error}=await db.from('grup_kahramanlari').select('boots,standard').match(scope).maybeSingle();
          if(!active||current!==version)return;
          if(error){message('Kahraman bilgileri yüklenemedi. Lütfen tekrar dene.');return;}
          const options=(values,selected)=>values.map(value=>
            `<option value="${value}" ${value===selected?'selected':''}>${value?'%'+value:'Yok'}</option>`
          ).join('');
          content.innerHTML=`<form>
            <h2>Kahraman ekipmanı</h2>
            <p>Bu grupta paylaştığın tüm köylerde bu seçimler savunma planına otomatik gelir. Hız bonusları kahraman gönderildiğinde uygulanır.</p>
            <fieldset style="border:0;padding:0;margin:1.25rem 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:1rem">
              <label>Pabuç<select name="boots">${options([0,25,50,75],data?.boots)}</select></label>
              <label>Flama<select name="standard">${options([0,15,20,25],data?.standard)}</select></label>
            </fieldset>
            <button class="button primary" type="submit">Kaydet</button>
            <span role="status"></span>
          </form>`;
          const form=content.querySelector('form'), status=form.querySelector('[role=status]');
          form.onchange=()=>{status.textContent='';};
          form.onsubmit=async event=>{
            event.preventDefault();
            const fields=form.querySelector('fieldset'), button=form.querySelector('button');
            if(!active||current!==version||button.disabled)return;
            const record={...scope,boots:Number(form.elements.boots.value),standard:Number(form.elements.standard.value)};
            fields.disabled=button.disabled=true;
            status.textContent='Kaydediliyor…';
            try{
              const result=await db.from('grup_kahramanlari').upsert(record,{onConflict:'group_id,user_id'});
              if(result.error)throw result.error;
              status.textContent='Kahraman bilgilerin kaydedildi.';
            }catch{
              status.textContent='Kayıt yapılamadı. Lütfen tekrar dene.';
            }finally{fields.disabled=button.disabled=false;}
          };
          return;
        }
        if(page==='p-ekip-ruhu-gorevlerim'){
          rows=await call('grup_ordularim',{p_grup:group});if(!active||current!==version)return;
          const data=await call('grup_gorevlerim',{p_grup:group});if(!active||current!==version)return;
          renderOwnTaskList(content,data);
          return;
        }
        if(!context.can_plan && ['p-ekip-ruhu-rakipler','p-ekip-ruhu-operasyon-kurgu','p-ekip-ruhu-savunma-organize','p-ekip-ruhu-tilsim-yonetimi'].includes(page)){
          content.innerHTML='<p>Grup planlama yetkisi gerekli.</p>';return;
        }
        const isOwnArmyPage=['p-ekip-ruhu-ordu-ekle','p-ekip-ruhu-ordularim'].includes(page);
        const isVillageArmyEntry=page==='p-ekip-ruhu-ordu-ekle';
        const sharedArmiesOnly=page==='p-ekip-ruhu-ordularim';
        const relics=page==='p-ekip-ruhu-tilsim-yonetimi';
        const listRpc=(relics||page==='p-ekip-ruhu-savunma-organize')?'grup_savunma_ordulari':sharedArmiesOnly?'grup_ordularim_paylasilan':isVillageArmyEntry?'grup_ordularim':'grup_ordulari';
        rows=await call(listRpc,{p_grup:group});if(!active||current!==version)return;
        if(relics){
          operationCleanup=window.AhirRelics.mount(content,rows,{world,group,userId:account.id,call});
          return;
        }
        if(page==='p-ekip-ruhu-savunma-organize'){
          const target=document.createElement('div');content.replaceChildren(target);
          if(!window.AhirNativeDefensePlan)await loadModule('/portal/assets/native-team-defense.js?v=21');if(!active||current!==version)return;
          operationCleanup=window.AhirNativeDefensePlan.mount(target,rows,{group,call,world});return;
        }
        if(page==='p-ekip-ruhu-ordular'||isOwnArmyPage||page==='p-ekip-ruhu-ordu-arsivi'||page==='p-ekip-ruhu-rakipler'||page==='p-ekip-ruhu-operasyon-kurgu'){
          const target=document.createElement('div');content.replaceChildren(target);
          if(page==='p-ekip-ruhu-ordu-arsivi'){
            const history=await call('grup_ordu_gecmisi',{p_grup:group});if(!active||current!==version)return;
            if(!window.AhirNativeTeamArchive)await loadModule('/portal/assets/native-team-archive.js?v=11');if(!active||current!==version)return;
            window.AhirNativeTeamArchive.mount(target,history,rows,context.can_plan,{group,call});return;
          }
          const ownArmiesOnly=isOwnArmyPage;
          const armyPurpose=page==='p-ekip-ruhu-operasyon-kurgu'?'attack':page==='p-ekip-ruhu-savunma-organize'?'defense':null;
          const groupDb=groupScopedDb(group,ownArmiesOnly,armyPurpose,context.can_plan,sharedArmiesOnly);
          if(page==='p-ekip-ruhu-ordular'||isOwnArmyPage){
            if(!window.AhirNativeArmy)await loadModule('/portal/assets/native-army.js?v=48');
            if(!active||current!==version)return;
            let teamVillages=[];
            if(isVillageArmyEntry){
              if(!window.AhirArmyPaste)await loadModule('/portal/assets/army-paste.js?v=2');
              const linked=await call('grup_harita_baglantim',{p_grup:group});if(!active||current!==version)return;
              if(linked.length){const mapVillages=await call('grup_harita_koylerim',{p_grup:group});if(!active||current!==version)return;teamVillages=window.AhirArmyPaste.attachPlayerName(mapVillages,linked[0].player_name);}
            }
            const armyTab='ordular';
            operationCleanup=window.AhirNativeArmy.mount(target,groupDb,world,armyTab,{teamMode:true,canEdit:army=>army.owner_id===account.id||(page==='p-ekip-ruhu-ordular'&&context.can_plan),
              canDelete:army=>army.owner_id===account.id||(page==='p-ekip-ruhu-ordular'&&context.can_plan&&army.owner_id===null),canOverrideRole:context.can_plan,
              updateTeamShare:(id,share)=>call('grup_ordusu_paylasim_degistir',{p_grup:group,p_ordu_id:id,p_paylas:share}),
               updateTeamArmyStatus:(id,status)=>call('grup_ordusu_durum_degistir',{p_grup:group,p_ordu_id:id,p_durum:status}),
              updateTeamMemberRole:(id,attack,defense)=>call('grup_ordusu_rol_uye',{p_grup:group,p_ordu_id:id,p_saldiri:attack,p_savunma:defense}),
              updateTeamManagerRole:(id,attack,defense)=>call('grup_ordusu_rol_yonetici',{p_grup:group,p_ordu_id:id,p_saldiri:attack,p_savunma:defense}),
              archiveScope:context.can_plan?'Grup üyelerinin geçmiş kayıtları':'Kendi geçmiş ordu kayıtlarım',villageOverview:isVillageArmyEntry,villages:teamVillages,
              saveTeamBatch:items=>call('grup_ordulari_toplu_kaydet',{p_grup:group,p_ordular:items})});
          }else if(page==='p-ekip-ruhu-rakipler'){
            if(!window.AhirNativeRivals)await loadModule('/portal/assets/native-rivals.js?v=1');
            if(!active||current!==version)return;
            rivalsCleanup=window.AhirNativeRivals.mount(target,groupDb,world);
          }else{
            if(!window.AhirNativeOperation)await loadModule('/portal/assets/native-operation.js?v=6');
            if(!active||current!==version)return;
            operationCleanup=window.AhirNativeOperation.mount(target,groupDb,world,{teamMode:true});
            target.querySelector('button[onclick="tumOperasyonlariTemizle()"]')?.remove();
          }
          return;
        }
        const own=rows.filter(r=>r.owner_id===account.id);
        const list=page==='p-ekip-ruhu-ordularim'?own:rows;
        content.innerHTML='<h2>'+(context.can_plan?'Grup orduları':'Ordularım')+'</h2>'+list.map(r=>'<article class="feature-panel"><strong>'+esc(r.kullanici_adi)+' · '+esc(r.koy_adi)+' ('+esc(r.x_koordinat)+'|'+esc(r.y_koordinat)+')</strong><p>'+esc(r.irk)+' · '+esc(Object.entries(r.asker_verileri||{}).map(([k,v])=>k+': '+v).join(', '))+'</p>'+(r.owner_id===account.id?'<button type="button" class="button subtle" data-edit="'+esc(r.id)+'">Düzenle</button>':'')+'</article>').join('');
        content.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{edit=own.find(r=>String(r.id)===b.dataset.edit);drawForm(content);});
        if(page!=='p-ekip-ruhu-ordular' && page!=='p-ekip-ruhu-operasyon-kurgu')drawForm(content);
      } catch(err){if(active)message('Bilgiler yüklenemedi: '+err.message);}
    }
    function drawForm(content){
      content.querySelector('[data-army]')?.remove();
      content.insertAdjacentHTML('beforeend','<form data-army class="portal-account-form feature-panel"><h2>Ordu bildirimi</h2><label>Oyuncu<input name="player" required></label><label>Köy<input name="village" required></label><label>X<input name="x" type="number" min="-200" max="200" required></label><label>Y<input name="y" type="number" min="-200" max="200" required></label><label>Kabile<select name="tribe">'+Object.keys(tribes).map(x=>'<option>'+x+'</option>').join('')+'</select></label><div data-units></div><button class="button primary">Kaydet</button></form>');
      const f=content.querySelector('[data-army]');
      if(edit){f.elements.player.value=edit.kullanici_adi;f.elements.village.value=edit.koy_adi;f.elements.x.value=edit.x_koordinat;f.elements.y.value=edit.y_koordinat;f.elements.tribe.value=edit.irk;}
      const units=()=>{const tribe=window.AHIR_TROOPS.tribes.find(t=>t.id===tribes[f.elements.tribe.value]);f.querySelector('[data-units]').innerHTML=tribe.units.slice(0,10).map((u,i)=>'<label>'+esc(u.name)+'<input type="number" min="0" step="1" name="unit'+i+'" value="'+esc(edit?.asker_verileri?.[u.name]||0)+'"></label>').join('');};
      f.elements.tribe.onchange=units;units();
      f.onsubmit=async e=>{e.preventDefault();const tribe=window.AHIR_TROOPS.tribes.find(t=>t.id===tribes[f.elements.tribe.value]);const data={};tribe.units.slice(0,10).forEach((u,i)=>data[u.name]=Number(f.elements['unit'+i].value));f.querySelector('button').disabled=true;try{await call('grup_ordusu_kaydet',{p_grup:group,p_ordu_id:edit?.id??null,p_ordu:{kullanici_adi:f.elements.player.value,koy_adi:f.elements.village.value,x_koordinat:Number(f.elements.x.value),y_koordinat:Number(f.elements.y.value),irk:f.elements.tribe.value,asker_verileri:data}});edit=null;await draw();message('Ordu kaydedildi.');}catch(err){message('Ordu kaydedilemedi: '+err.message);}finally{if(f.isConnected)f.querySelector('button').disabled=false;}};
    }
    draw();return()=>{active=false;version++;if(operationCleanup)operationCleanup();if(rivalsCleanup)rivalsCleanup();root.replaceChildren();};
  }};
})();
