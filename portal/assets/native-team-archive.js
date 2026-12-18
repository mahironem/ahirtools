(() => {
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = value => new Intl.NumberFormat('tr-TR',{maximumFractionDigits:0}).format(Number(value)||0);
  const dayOf = value => new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
  const niceDay = value => new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',day:'2-digit',month:'short',year:'numeric'}).format(new Date(value+'T12:00:00+03:00'));
 const fullUnitRosters={"Cermen":[{"name":"Tokmak Sallayan","idx":0,"art":"teutons","keys":["Tokmak","Tokmak Sallayan"]},{"name":"Mızrakçı","idx":1,"art":"teutons","keys":["Mızrakçı"]},{"name":"Balta Sallayan","idx":2,"art":"teutons","keys":["Balta","Balta Sallayan"]},{"name":"Casus","idx":3,"art":"teutons","keys":["Casus"]},{"name":"Paladin","idx":4,"art":"teutons","keys":["Paladin"]},{"name":"Toyton","idx":5,"art":"teutons","keys":["Toyton"]},{"name":"Koçbaşı","idx":6,"art":"teutons","keys":["_koc","Koç","Koçbaşı"]},{"name":"Mancınık","idx":7,"art":"teutons","keys":["_manco","Manco","Mancınık","Trebüşe","Ateş Mancınığı","Taş Mancınığı"]},{"name":"Reis","idx":8,"art":"teutons","keys":["_reis","Reis","Senatör","Kabile Reisi","Eyalet Başkanı","Logades"]},{"name":"Göçmen","idx":9,"art":"teutons","keys":["Göçmen"]}],"Galya":[{"name":"Phalanx","idx":0,"art":"gauls","keys":["Phalanx"]},{"name":"Kılıçlı","idx":1,"art":"gauls","keys":["Kılıçlı"]},{"name":"Casus","idx":2,"art":"gauls","keys":["Casus"]},{"name":"Toytatın Şimşeği","idx":3,"art":"gauls","keys":["Toytat","Toytatın Şimşeği"]},{"name":"Druyid","idx":4,"art":"gauls","keys":["Druyid"]},{"name":"Heduan","idx":5,"art":"gauls","keys":["Heduan"]},{"name":"Koçbaşı","idx":6,"art":"gauls","keys":["_koc","Koç","Koçbaşı"]},{"name":"Mancınık","idx":7,"art":"gauls","keys":["_manco","Manco","Mancınık","Trebüşe","Ateş Mancınığı","Taş Mancınığı"]},{"name":"Kabile Reisi","idx":8,"art":"gauls","keys":["_reis","Reis","Senatör","Kabile Reisi","Eyalet Başkanı","Logades"]},{"name":"Göçmen","idx":9,"art":"gauls","keys":["Göçmen"]}],"Roma":[{"name":"Lejyoner","idx":0,"art":"romans","keys":["Lejyoner"]},{"name":"Pretoryan","idx":1,"art":"romans","keys":["Pretoryan"]},{"name":"Emperyan","idx":2,"art":"romans","keys":["Emperyan"]},{"name":"Equites Legati","idx":3,"art":"romans","keys":["Equites Legati"]},{"name":"Equites Imperatoris","idx":4,"art":"romans","keys":["İmparator","Equites Imperatoris"]},{"name":"Equites Caesaris","idx":5,"art":"romans","keys":["Sezar","Equites Caesaris"]},{"name":"Koçbaşı","idx":6,"art":"romans","keys":["_koc","Koç","Koçbaşı"]},{"name":"Ateş Mancınığı","idx":7,"art":"romans","keys":["_manco","Manco","Mancınık","Trebüşe","Ateş Mancınığı","Taş Mancınığı"]},{"name":"Senatör","idx":8,"art":"romans","keys":["_reis","Reis","Senatör","Kabile Reisi","Eyalet Başkanı","Logades"]},{"name":"Göçmen","idx":9,"art":"romans","keys":["Göçmen"]}],"Hun":[{"name":"Paralı Asker","idx":0,"art":"huns","keys":["Paralı Asker"]},{"name":"Okçu","idx":1,"art":"huns","keys":["Okçu"]},{"name":"Gözcü","idx":2,"art":"huns","keys":["Gözcü"]},{"name":"Bozkır Atlısı","idx":3,"art":"huns","keys":["Bozkır","Bozkır Atlısı"]},{"name":"Nişancı","idx":4,"art":"huns","keys":["Nişancı"]},{"name":"Akasir Atlısı","idx":5,"art":"huns","keys":["Akasir Atlısı"]},{"name":"Koçbaşı","idx":6,"art":"huns","keys":["_koc","Koç","Koçbaşı"]},{"name":"Mancınık","idx":7,"art":"huns","keys":["_manco","Manco","Mancınık","Trebüşe","Ateş Mancınığı","Taş Mancınığı"]},{"name":"Logades","idx":8,"art":"huns","keys":["_reis","Reis","Senatör","Kabile Reisi","Eyalet Başkanı","Logades"]},{"name":"Göçmen","idx":9,"art":"huns","keys":["Göçmen"]}],"Mısır":[{"name":"Köle Milis","idx":0,"art":"egyptians","keys":["Köle Milis"]},{"name":"Kül Bekçisi","idx":1,"art":"egyptians","keys":["Kül Bekçisi"]},{"name":"Kopeş Savaşçısı","idx":2,"art":"egyptians","keys":["Khopesh","Kopeş","Kopeş Savaşçısı"]},{"name":"Sopdu Kâşifi","idx":3,"art":"egyptians","keys":["Sopdu Kâşifi"]},{"name":"Anhur Bekçisi","idx":4,"art":"egyptians","keys":["Anhur Bekçisi"]},{"name":"Savaş Arabalı Reşef","idx":5,"art":"egyptians","keys":["Resheph","Reşef","Savaş Arabalı Reşef"]},{"name":"Koçbaşı","idx":6,"art":"egyptians","keys":["_koc","Koç","Koçbaşı"]},{"name":"Taş Mancınığı","idx":7,"art":"egyptians","keys":["_manco","Manco","Mancınık","Trebüşe","Ateş Mancınığı","Taş Mancınığı"]},{"name":"Eyalet Başkanı","idx":8,"art":"egyptians","keys":["_reis","Reis","Senatör","Kabile Reisi","Eyalet Başkanı","Logades"]},{"name":"Göçmen","idx":9,"art":"egyptians","keys":["Göçmen"]}]};
  function unitStrip(army) {
    const units=fullUnitRosters[army.irk];
    if(!units)return '<span>Bu kabile için asker bilgisi bulunamadı.</span>';
    const data=army.asker_verileri||{};
    return `<div class="archive-unit-strip">${units.map(unit=>{const key=unit.keys.find(k=>data[k]!==undefined&&data[k]!==null);const count=key===undefined?0:data[key];return `<div class="archive-unit" title="${esc(unit.name)}"><div class="archive-unit-icon"><img src="/portal/assets/troop-icons-v2/${unit.art}-${unit.idx}.webp${unit.art==='teutons'?'?v=correct-teutons-v4':''}" alt="${esc(unit.name)}" loading="lazy"></div><strong>${fmt(count)}</strong></div>`;}).join('')}</div>`;
  }
  function mount(target, history, armies, canPlan, options={}) {
    const sharedArmies=new Map(armies.filter(a=>a.ekip_paylasimi&&a.owner_id).map(a=>[String(a.id),a]));
    const visibleIds=new Set(sharedArmies.keys());
    // 027.20 arşiv RPC'si owner_id döndürmez; ordu id'si üzerinden güvenli şekilde tamamla.
    // 027.21 sonrasında owner_id doğrudan gelir. İki RPC biçimi de desteklenir.
    const records=history.filter(h=>visibleIds.has(String(h.army_id))).map(h=>({...h,owner_id:h.owner_id||sharedArmies.get(String(h.army_id))?.owner_id})).filter(h=>h.owner_id);
    const peopleMap=new Map();
    for(const army of armies){
      if(!army.ekip_paylasimi||!army.owner_id)continue;
      const id=String(army.owner_id);if(!peopleMap.has(id))peopleMap.set(id,{id,names:new Set(),profile:''});
      if(army.kullanici_adi)peopleMap.get(id).names.add(army.kullanici_adi);
    }
    const byPerson=new Map();
    for(const record of records){
      const id=String(record.owner_id),person=peopleMap.get(id);if(person&&record.owner_name)person.profile=record.owner_name;
      if(!byPerson.has(id))byPerson.set(id,[]);byPerson.get(id).push(record);
    }
    const people=[...peopleMap.values()].sort((a,b)=>(a.profile||[...a.names][0]||'').localeCompare(b.profile||[...b.names][0]||'','tr'));
    const autoSelect=!canPlan&&people.length===1?people[0].id:'';
    target.innerHTML=`<style>
      .team-progress{overflow:hidden;border:1px solid var(--line);border-radius:16px;background:var(--panel);box-shadow:var(--shadow)}
      .team-progress-head{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:18px 20px;background:var(--bg);border-bottom:1px solid var(--line)}.team-progress-head h2{margin:0;font-size:20px}.team-progress-head p{margin:6px 0 0;color:var(--muted);font-size:13px}
      .team-progress-picker{min-width:min(340px,100%);display:grid;gap:6px;color:var(--muted);font-size:12px;font-weight:650}.team-progress-picker select{min-width:260px;padding:10px 12px;border:1px solid var(--line);border-radius:9px;background:var(--panel);color:var(--text);font:inherit}
      .team-progress-body{padding:18px 20px}.team-progress-empty{padding:26px;border:1px dashed var(--line);border-radius:12px;color:var(--muted);text-align:center}
      .team-progress-controls{display:flex;align-items:end;gap:10px}.team-progress-delete{min-height:39px;padding:8px 12px;border:1px solid #dc2626;border-radius:9px;background:color-mix(in srgb,#dc2626 9%,var(--panel));color:#dc2626;font:inherit;font-size:12px;font-weight:700;cursor:pointer}.team-progress-delete:hover{background:color-mix(in srgb,#dc2626 16%,var(--panel))}.team-progress-delete:disabled{opacity:.5;cursor:not-allowed}.team-progress-status{margin:6px 0 0;color:var(--muted);font-size:12px}
      .team-progress-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px}.team-progress-kpi{padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--panel2)}.team-progress-kpi span{display:block;color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.04em}.team-progress-kpi strong{display:block;margin-top:6px;color:var(--text);font-size:21px;font-variant-numeric:tabular-nums}.team-progress-kpi small{display:block;margin-top:4px;color:var(--muted);font-size:11px}
      .team-progress-charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.team-progress-chart{padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--panel2);min-width:0}.team-progress-chart h3{margin:0 0 10px;font-size:13px}.team-progress-chart svg{display:block;width:100%;height:auto;overflow:visible}.team-progress-chart text{fill:var(--muted);font:10px system-ui,sans-serif}
      .team-progress-table-wrap{overflow:auto;margin-top:16px;border:1px solid var(--line);border-radius:12px}.team-progress-table{width:100%;border-collapse:collapse;text-align:left;color:var(--text);font-size:12px}.team-progress-table th{padding:10px 12px;background:var(--bg);color:var(--muted);font-size:10px;text-transform:uppercase;white-space:nowrap;text-align:left}.team-progress-table td{padding:10px 12px;border-top:1px solid var(--line);font-variant-numeric:tabular-nums}.team-progress-table td:nth-child(n+2){text-align:left}.team-progress-table thead th:nth-child(2),.team-progress-table thead th:nth-child(3),.team-progress-table thead th:nth-child(4),.team-progress-table .archive-entry>tr:first-child td:nth-child(2),.team-progress-table .archive-entry>tr:first-child td:nth-child(3),.team-progress-table .archive-entry>tr:first-child td:nth-child(4){text-align:center}.team-progress-delta.up{color:#10b981}.team-progress-delta.down{color:#f87171}
      .archive-unit-strip{display:grid;grid-template-columns:repeat(10,minmax(52px,1fr));width:min(100%,720px);border:1px solid var(--line);border-radius:8px;overflow:hidden}.archive-unit{text-align:center;min-width:0;border-right:1px solid var(--line)}.archive-unit:last-child{border-right:0}.archive-unit-icon{height:36px;display:grid;place-items:center;background:var(--bg)}.archive-unit-icon img{width:26px;height:26px;object-fit:contain}.archive-unit strong{display:block;padding:5px 2px;font-size:12px;font-variant-numeric:tabular-nums}.archive-unit-wrap{overflow-x:auto}.archive-unit-wrap .archive-unit-strip{min-width:520px}.archive-unit-row td{text-align:left!important;padding:8px 12px 12px!important}.archive-unit-row td:empty{display:none}
      .team-progress-table .archive-entry{background:var(--panel2);border-bottom:8px solid var(--bg)}.team-progress-table .archive-entry:last-child{border-bottom:0}.team-progress-table .archive-entry>tr:first-child td{border-top:1px solid var(--line);font-weight:700}.team-progress-table .archive-entry .archive-unit-row td{border-top:0;padding-top:2px!important;padding-bottom:16px!important}
      @media(max-width:760px){.team-progress-head{align-items:stretch;flex-direction:column}.team-progress-controls{align-items:stretch;flex-direction:column}.team-progress-picker select{width:100%;min-width:0}.team-progress-kpis{grid-template-columns:1fr}.team-progress-charts{grid-template-columns:1fr}.team-progress-body{padding:12px}}
    </style><section class="team-progress"><header class="team-progress-head"><div><h2>Ordu gelişimi</h2><p>Yalnızca üyelerin paylaşıma açtığı orduların geçmiş özeti.</p><p class="team-progress-status" data-archive-status aria-live="polite">${esc(options.notice||'')}</p></div><div class="team-progress-controls"><label class="team-progress-picker">${canPlan?'Oyuncu seç':'Gelişimim'}<select data-progress-player aria-label="Ordu gelişimi için oyuncu seç"><option value="">${canPlan?'Bir oyuncu seçin':'Geçmiş kaydı aranıyor…'}</option>${people.map(person=>{const aliases=[...person.names],title=person.profile||aliases[0]||'Üye',suffix=aliases.length?' · '+aliases.join(', '):'';return `<option value="${esc(person.id)}">${esc(title+suffix)}</option>`;}).join('')}</select></label>${records.length?`<button class="team-progress-delete" type="button" data-delete-all>${canPlan?'Gruptaki görünen geçmişi':'Geçmiş kayıtlarımı'} sil (${records.length})</button>`:''}</div></header><div class="team-progress-body" data-progress-body></div></section>`;
    const select=target.querySelector('[data-progress-player]'),body=target.querySelector('[data-progress-body]');
    function chart(points,key,color,label){
      if(!points.length)return '<div class="team-progress-empty">Henüz gelişim kaydı yok.</div>';
      const values=points.map(p=>Number(p[key])||0),min=Math.min(...values),max=Math.max(...values),span=max-min||Math.max(max,1),w=640,h=190,left=48,right=12,top=12,bottom=28;
      const x=i=>left+(points.length===1?(w-left-right)/2:i*(w-left-right)/(points.length-1)),y=value=>top+(max-value)*(h-top-bottom)/span;
      const path=values.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join(' '),first=points[0],last=points.at(-1);
      return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)} zaman içindeki değişimi"><line x1="${left}" y1="${top}" x2="${left}" y2="${h-bottom}" stroke="var(--line)"/><line x1="${left}" y1="${h-bottom}" x2="${w-right}" y2="${h-bottom}" stroke="var(--line)"/><text x="2" y="${top+4}">${esc(fmt(max))}</text><text x="2" y="${h-bottom}">${esc(fmt(min))}</text><path d="${path}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${points.map((p,i)=>`<circle cx="${x(i)}" cy="${y(Number(p[key])||0)}" r="3.5" fill="${color}"><title>${esc(niceDay(p.day))}: ${esc(fmt(p[key]))}</title></circle>`).join('')}<text x="${left}" y="${h-5}">${esc(niceDay(first.day))}</text><text x="${w-right}" y="${h-5}" text-anchor="end">${esc(niceDay(last.day))}</text></svg>`;
    }
    function drawPerson(id){
      const villages=[...sharedArmies.values()].filter(a=>String(a.owner_id)===String(id));
      const recordsForPerson=(byPerson.get(String(id))||[]).slice().sort((a,b)=>new Date(b.recorded_at)-new Date(a.recorded_at));
      const villageName=a=>`${a.koy_adi||'Köy'} (${a.x_koordinat ?? '?'}|${a.y_koordinat ?? '?'})`;
      const troopTotal=s=>Object.entries(s?.asker_verileri||{}).reduce((sum,[key,value])=>sum+(key.startsWith('_')?0:Number(value)||0),0);
      body.innerHTML=`<h3>Güncel paylaşılan ordular</h3><div class="team-progress-table-wrap"><table class="team-progress-table"><thead><tr><th>Köy / koordinat</th><th>Toplam asker</th><th>Ordu gücü</th><th>Son güncelleme</th></tr></thead>${villages.map(a=>`<tbody class="archive-entry"><tr><td>${esc(villageName(a))}</td><td>${fmt(troopTotal(a))}</td><td>${fmt(a.guc_puani)}</td><td>${esc(a.son_guncelleme?new Date(a.son_guncelleme).toLocaleString('tr-TR'):'—')}</td></tr><tr class="archive-unit-row"><td colspan="4"><div class="archive-unit-wrap">${unitStrip(a)}</div></td></tr></tbody>`).join('')}</table></div><h3 style="margin-top:24px">Köylerin ordu geçmişi</h3><label>Köy seç <select data-village-filter><option value="">Tüm köyler</option>${villages.map(a=>`<option value="${esc(a.id)}">${esc(villageName(a))}</option>`).join('')}</select></label><label>Başlangıç <input type="date" data-from></label> <label>Bitiş <input type="date" data-to></label><div data-village-history></div>`;
      const filter=body.querySelector('[data-village-filter]'), historyBody=body.querySelector('[data-village-history]');
      let page=0;
      const selectedIds=new Set();
      const from=body.querySelector("[data-from]"),to=body.querySelector("[data-to]");
      function drawHistory(){
        const selected=recordsForPerson.filter(r=>{
          const date=new Date(r.recorded_at), day=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
          return (!filter.value||String(r.army_id)===filter.value)&&(!from.value||day>=from.value)&&(!to.value||day<=to.value);
        });
        if(!selected.length){historyBody.innerHTML='<div class="team-progress-empty">Bu seçim için geçmiş kaydı bulunamadı.</div>';return;}
        historyBody.innerHTML=`<div class="team-progress-controls"><button type="button" data-select-all>Tümünü seç</button><button type="button" data-clear-selection>Seçimi temizle</button><span data-selection-count>0 kayıt seçildi</span><button class="team-progress-delete" type="button" data-delete-selected>Seçilenleri sil</button></div><div class="team-progress-table-wrap"><table class="team-progress-table"><thead><tr><th>Seç</th><th>Tarih</th><th>Köy / koordinat</th><th>Toplam asker</th><th>Ordu gücü</th><th>İşlem</th></tr></thead>${selected.slice(page*20,page*20+20).map(r=>{const s=r.snapshot||{};return `<tbody class="archive-entry"><tr><td><input type="checkbox" data-history-select="${esc(r.id)}" ${selectedIds.has(String(r.id))?'checked':''} aria-label="Geçmiş kaydını seç"></td><td>${esc(new Date(r.recorded_at).toLocaleString('tr-TR'))}</td><td>${esc(villageName(s))}</td><td>${fmt(troopTotal(s))}</td><td>${fmt(s.guc_puani)}</td><td><button type="button" data-edit-history="${esc(r.id)}">Düzenle</button> <button class="team-progress-delete" type="button" data-delete-history="${esc(r.id)}" aria-label="${esc(villageName(s))} ${esc(new Date(r.recorded_at).toLocaleString('tr-TR'))} geçmiş kaydını sil">Sil</button></td></tr><tr class="archive-unit-row"><td colspan="6"><div class="archive-unit-wrap">${unitStrip(s)}</div></td></tr></tbody>`;}).join('')}</table></div>`;

        const updateCount=()=>{historyBody.querySelector('[data-selection-count]').textContent=selectedIds.size+' kayıt seçildi';};
        updateCount();
        historyBody.querySelectorAll('[data-history-select]').forEach(input=>input.onchange=()=>{if(input.checked)selectedIds.add(input.dataset.historySelect);else selectedIds.delete(input.dataset.historySelect);updateCount();});
        historyBody.querySelector('[data-select-all]').onclick=()=>{if(selected.length>10000){alert('En fazla 10.000 kayıt seçilebilir. Filtreleri daraltın.');return;}selectedIds.clear();selected.forEach(r=>selectedIds.add(String(r.id)));drawHistory();};
        historyBody.querySelector('[data-clear-selection]').onclick=()=>{selectedIds.clear();drawHistory();};
        historyBody.querySelector('[data-delete-selected]').onclick=async e=>{
          if(!selectedIds.size)return;
          const ids=[...selectedIds].map(Number);
          if(!confirm(`Seçilen ${ids.length} geçmiş kaydı kalıcı olarak silinsin mi? Güncel ordular etkilenmez.`))return;
          const deleteButton=e.currentTarget;
          deleteButton.disabled=true;
          try{await options.call('grup_ordu_gecmisi_toplu_sil',{p_grup:options.group,p_ids:ids});const next=await options.call('grup_ordu_gecmisi',{p_grup:options.group});mount(target,next,armies,canPlan,{...options,notice:ids.length+' geçmiş kaydı silindi.',selectedPlayer:String(id)});}
          catch(err){deleteButton.disabled=false;target.querySelector('[data-archive-status]').textContent='Kayıtlar silinemedi: '+err.message;}
        };
        historyBody.querySelectorAll('[data-edit-history]').forEach(button=>button.onclick=()=>{
          const record=selected.find(r=>String(r.id)===button.dataset.editHistory);
          const snapshot=record?.snapshot||{}, units=fullUnitRosters[snapshot.irk];
          if(!units){alert('Bu kaydın asker türleri bulunamadı.');return;}
          const dialog=document.createElement('dialog');
          dialog.style.cssText='width:min(720px,90vw);max-height:90vh;overflow:auto;background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:16px;padding:20px';
          const original=snapshot.asker_verileri||{};
          dialog.innerHTML=`<form><h3>Geçmiş kaydını düzenle</h3><p>${esc(villageName(snapshot))} · ${esc(new Date(record.recorded_at).toLocaleString('tr-TR'))}</p><label>Turnuva Yeri <input name="ty" type="number" min="0" max="20" step="1" placeholder="Bilinmiyor" value="${snapshot.turnuva_yeri==null?'':esc(snapshot.turnuva_yeri)}"></label><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:10px;margin:16px 0">${units.map((u,i)=>{const key=u.keys.find(k=>original[k]!=null);return `<label style="display:grid;gap:4px;font-size:12px">${esc(u.name)}<input style="min-width:0;width:100%" name="unit${i}" type="number" min="0" max="1000000000" step="1" required value="${esc(key===undefined?0:original[key])}"></label>`;}).join('')}</div><p role="alert"></p><button type="button" data-cancel>Vazgeç</button> <button type="submit">Geçmişi kaydet</button></form>`;
          target.append(dialog);
          dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();
          dialog.addEventListener('close',()=>dialog.remove());
          dialog.querySelector('form').onsubmit=async e=>{
            e.preventDefault();const form=e.currentTarget, data={...original};
            for(const unit of units)for(const key of unit.keys)delete data[key];
            units.forEach((unit,i)=>{const value=Number(form.elements['unit'+i].value);data[unit.name]=value;if(i===6)data._koc=value;if(i===7)data._manco=value;if(i===8)data._reis=value;});
            const tribeId={Roma:'romans',Galya:'gauls',Cermen:'teutons',Hun:'huns','Mısır':'egyptians'}[snapshot.irk];
            const tribe=window.AHIR_TROOPS?.tribes?.find(t=>t.id===tribeId);
            if(!tribe){dialog.querySelector('[role=alert]').textContent='Asker güçleri yüklenemedi.';return;}
            const power=Math.round(tribe.units.filter(u=>!['scout','settler','hero'].includes(u.type)).reduce((n,u)=>n+(Number(data[u.name])||0)*(Number(u.a)||0),0));
            const save=form.querySelector('[type=submit]');save.disabled=true;
            try{await options.call('grup_ordu_gecmisi_duzenle',{p_grup:options.group,p_id:record.id,p_asker:data,p_ty:form.elements.ty.value===''?null:Number(form.elements.ty.value),p_guc:power});dialog.close();const next=await options.call('grup_ordu_gecmisi',{p_grup:options.group});mount(target,next,armies,canPlan,{...options,notice:'Geçmiş kaydı güncellendi.',selectedPlayer:String(id)});}
            catch(err){save.disabled=false;dialog.querySelector('[role=alert]').textContent='Kayıt güncellenemedi: '+err.message;}
          };
          dialog.showModal();
        });
        historyBody.querySelectorAll('[data-delete-history]').forEach(button=>button.onclick=async()=>{
          if(!options.call||!options.group)return;
          const record=selected.find(item=>String(item.id)===button.dataset.deleteHistory);
          if(!record||!window.confirm('Bu geçmiş kaydı kalıcı olarak silinecek. Güncel ordu kaydı korunur. Emin misiniz?'))return;
          button.disabled=true;
          try{
            await options.call('grup_ordu_gecmisi_sil',{p_grup:options.group,p_gecmis_id:record.id});
            const nextHistory=await options.call('grup_ordu_gecmisi',{p_grup:options.group});
            mount(target,nextHistory,armies,canPlan,{...options,notice:'Geçmiş kaydı silindi.',selectedPlayer:String(id)});
          }catch(err){button.disabled=false;const status=target.querySelector('[data-archive-status]');if(status)status.textContent='Kayıt silinemedi: '+(err.message||'Bir hata oluştu.');}
        });
        if(selected.length>20){
          historyBody.insertAdjacentHTML('beforeend',`<button data-prev ${page===0?'disabled':''}>Önceki</button> ${page+1} / ${Math.ceil(selected.length/20)} <button data-next ${(page+1)*20>=selected.length?'disabled':''}>Sonraki</button>`);
          historyBody.querySelector('[data-prev]').onclick=()=>{page--;drawHistory();};
          historyBody.querySelector('[data-next]').onclick=()=>{page++;drawHistory();};
        }
      }
      for(const el of [filter,from,to])el.onchange=()=>{page=0;selectedIds.clear();drawHistory();};
      drawHistory();
    }
    const bulkButton=target.querySelector('[data-delete-all]');
    if(bulkButton)bulkButton.onclick=async()=>{
      if(!options.call||!options.group)return;
      const count=records.length;
      const scope=canPlan?'Bu grupta ekranda görünen paylaşımlı ordu geçmişi':'Kendi paylaşımlı ordu geçmişin';
      if(!count||!window.confirm(`${scope} içindeki ${count} kayıt kalıcı olarak silinecek. Güncel ordu kayıtları etkilenmez. Bu işlem geri alınamaz. Emin misiniz?`))return;
      bulkButton.disabled=true;
      try{
        const deleted=await options.call('grup_ordu_gecmisi_toplu_sil',{p_grup:options.group,p_ids:records.map(record=>record.id)});
        const nextHistory=await options.call('grup_ordu_gecmisi',{p_grup:options.group});
        mount(target,nextHistory,armies,canPlan,{...options,notice:`${fmt(deleted)} geçmiş kaydı silindi.`,selectedPlayer:canPlan?'':String(people[0]?.id||'')});
      }catch(err){bulkButton.disabled=false;const status=target.querySelector('[data-archive-status]');if(status)status.textContent='Kayıtlar silinemedi: '+(err.message||'Bir hata oluştu.');}
    };
    select.addEventListener('change',()=>select.value?drawPerson(select.value):body.innerHTML='<div class="team-progress-empty">Gelişimini görmek istediğin oyuncuyu seç.</div>');
    const selectedPlayer=options.selectedPlayer||autoSelect;
    if(selectedPlayer&&peopleMap.has(String(selectedPlayer))){select.value=String(selectedPlayer);drawPerson(selectedPlayer);}else if(!people.length)body.innerHTML='<div class="team-progress-empty">Paylaşıma açılmış ordu kaydı bulunamadı.</div>';else body.innerHTML='<div class="team-progress-empty">Gelişimini görmek istediğin oyuncuyu seç.</div>';
  }
  window.AhirNativeTeamArchive={mount};
})();
