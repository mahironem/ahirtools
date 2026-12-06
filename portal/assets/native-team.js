(() => {
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tribes = {Roma:'romans',Cermen:'teutons',Galya:'gauls',Hun:'huns','Mısır':'egyptians'};
  const localTime = value => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? esc(value) : esc(new Intl.DateTimeFormat('tr-TR', {dateStyle:'short', timeStyle:'short'}).format(date));
  };
  window.AhirNativeTeam = { mount(root, db, world, page, account) {
    let active = true, group = null, edit = null, groups = [], rows = [], version = 0;
    const call = async (name, args) => { const r = await db.rpc(name,args); if (r.error) throw r.error; return r.data; };
    function message(text) { const p=root.querySelector('[data-message]'); if(p) p.textContent=text; }
    function taskCard(x, assignee) {
      return '<article class="feature-panel"><strong>'+esc(x.saldiran_oyuncu)+' → '+esc(x.hedef_oyuncu)+'</strong>'
        +(assignee?'<p>Atanan: '+esc(assignee)+'</p>':'')
        +'<p>'+esc(x.saldiran_koordinat)+' → '+esc(x.hedef_koordinat)+' · '+esc(x.saldiri_turu)+'</p>'
        +'<p>Çıkış '+localTime(x.cikis_saati)+' · Varış '+localTime(x.varis_saati)+'</p>'
        +'<p>Asker hızı: '+esc(x.asker_hizi)+' · Süre: '+esc(x.sure)+'</p>'
        +(x.oyuncu_notu?'<p>'+esc(x.oyuncu_notu)+'</p>':'')+'</article>';
    }
    async function draw() {
      const current=++version;
      try {
        groups=(await call('ekiplerim')).filter(g=>g.world_id===world.id);
        if(!active||current!==version)return;
        if(page==='p-ekip-ruhu-panelim'){
          if(!groups.some(g=>g.group_id===group))group=groups[0]?.group_id||null;
          root.innerHTML='<section class="feature-panel portal-account-form"><h2>Gruplarım</h2>'+
            (groups.length?'<label>Grup<select data-group>'+groups.map(g=>'<option value="'+esc(g.group_id)+'" '+(g.group_id===group?'selected':'')+'>'+esc(g.group_name)+'</option>').join('')+'</select></label>':'<p>Bu dünyada grubun yok.</p>')+
            '<p data-message role="status"></p><div data-content></div>'+
            '<form data-create><h2>Grup oluştur</h2><label>Grup adı<input name="name" required maxlength="80"></label><button class="button primary">Oluştur</button></form>'+
            '<form data-join><h2>Gruba katıl</h2><label>Davet kodu<input name="token" required></label><button class="button primary">Katıl</button></form></section>';
          const content=root.querySelector('[data-content]');
          root.querySelector('[data-group]')?.addEventListener('change',e=>{group=e.target.value;draw();});
          root.querySelector('[data-create]').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;f.querySelector('button').disabled=true;try{group=await call('grup_olustur',{p_world_id:world.id,p_name:f.elements.name.value});await draw();message('Grup oluşturuldu.');}catch(err){message('Grup oluşturulamadı: '+err.message);f.querySelector('button').disabled=false;}};
          root.querySelector('[data-join]').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;f.querySelector('button').disabled=true;try{group=await call('gruba_katil',{p_token:f.elements.token.value.trim()});await draw();message('Gruba katıldın.');}catch(err){message('Katılım başarısız: '+err.message);f.querySelector('button').disabled=false;}};
          if(group){
            const founders=await call('grup_yonetim_uyeleri',{p_grup:group});if(!active||current!==version)return;
            if(founders.length){
              const invites=await call('grup_davetlerini_listele',{p_group_id:group});if(!active||current!==version)return;
              content.innerHTML='<form data-invite><h2>Davet oluştur</h2><label>Kullanım sınırı<input name="uses" type="number" min="1" max="60" value="1" required></label><label>Geçerlilik (gün)<input name="days" type="number" min="1" max="30" value="7" required></label><button class="button primary">Davet oluştur</button></form><div data-token></div><h2>Davetler</h2>'+
                (invites.length?invites.map(x=>'<article class="feature-panel">'+esc(x.status)+' · '+esc(x.used_count)+'/'+esc(x.max_uses)+' · '+localTime(x.expires_at)+(x.status==='active'?' <button type="button" class="button subtle" data-revoke="'+esc(x.id)+'">İptal et</button>':'')+'</article>').join(''):'<p>Henüz davet yok.</p>');
              content.querySelector('[data-invite]').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;f.querySelector('button').disabled=true;try{const token=await call('grup_daveti_olustur',{p_group_id:group,p_max_uses:Number(f.elements.uses.value),p_days:Number(f.elements.days.value)});await draw();root.querySelector('[data-token]').textContent='Davet kodu (yalnız bir kez gösterilir): '+token;message('Davet oluşturuldu.');}catch(err){message('Davet oluşturulamadı: '+err.message);f.querySelector('button').disabled=false;}};
              content.querySelectorAll('[data-revoke]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await call('grup_davetini_iptal_et',{p_group_id:group,p_invite_id:b.dataset.revoke});await draw();message('Davet iptal edildi.');}catch(err){message('Davet iptal edilemedi: '+err.message);b.disabled=false;}});
            }
          }
          return;
        }
        if(!groups.length){root.innerHTML='<section class="feature-panel">Bu dünyada aktif grubun yok.</section>';return;}
        if(!groups.some(g=>g.group_id===group))group=groups[0].group_id;
        const context=groups.find(g=>g.group_id===group);
        root.innerHTML='<section class="feature-panel portal-account-form"><label>Grup<select data-group>'+groups.map(g=>'<option value="'+esc(g.group_id)+'" '+(g.group_id===group?'selected':'')+'>'+esc(g.group_name)+'</option>').join('')+'</select></label><p data-message role="status"></p><div data-content></div></section>';
        root.querySelector('[data-group]').onchange=e=>{group=e.target.value;edit=null;draw();};
        const content=root.querySelector('[data-content]');
        if(page==='p-ekip-ruhu-birlik-uyeleri'){
          const members=await call('grup_yonetim_uyeleri',{p_grup:group});if(!active||current!==version)return;
          if(!members.length){content.innerHTML='<p>Yönetici yetkilerini yalnız grup kurucusu düzenleyebilir.</p>';return;}
          const freeUsed=members.filter(m=>m.user_id!==account.id&&m.can_plan&&!m.personal_pro).length;
          content.innerHTML='<h2>Birlik üyeleri</h2><p>Ücretsiz yönetici hakkı: '+freeUsed+'/3</p>'+members.map(m=>
            '<article class="feature-panel"><strong>'+esc(m.kullanici_adi)+'</strong><p>'+(m.user_id===account.id?'Kurucu':m.can_plan?'Yönetici':'Üye')+' · '+(m.personal_pro?'Aktif Pro':'Ücretsiz')+'</p>'+
            (m.user_id===account.id?'':'<button type="button" class="button subtle" data-manager="'+esc(m.user_id)+'" data-enabled="'+(m.can_plan?'1':'0')+'">'+(m.can_plan?'Yetkiyi kaldır':'Yönetici yap')+'</button>')+'</article>').join('');
          content.querySelectorAll('[data-manager]').forEach(button=>button.onclick=async()=>{
            button.disabled=true;
            try{await call('grup_planlama_izni_ver',{p_group_id:group,p_user_id:button.dataset.manager,p_can_plan:button.dataset.enabled!=='1'});await draw();message('Yönetici yetkisi güncellendi.');}
            catch(err){message('Yetki güncellenemedi: '+err.message);button.disabled=false;}
          });
          return;
        }
        if(page==='p-ekip-ruhu-gorevlerim'){
          const data=await call('grup_gorevlerim',{p_grup:group});if(!active||current!==version)return;
          content.innerHTML='<h2>Görevlerim</h2>'+data.map(x=>taskCard(x)).join('');
          if(!data.length) content.innerHTML+='<p>Atanmış görevin yok.</p>';
          return;
        }
        if(!context.can_plan && (page==='p-ekip-ruhu-ordular'||page==='p-ekip-ruhu-operasyon-kurgu')){
          content.innerHTML='<p>Grup planlama yetkisi gerekli.</p>';return;
        }
        rows=await call('grup_ordulari',{p_grup:group});if(!active||current!==version)return;
        const own=rows.filter(r=>r.owner_id===account.id);
        const list=page==='p-ekip-ruhu-ordularim'?own:rows;
        content.innerHTML='<h2>'+(context.can_plan?'Grup orduları':'Ordularım')+'</h2>'+list.map(r=>'<article class="feature-panel"><strong>'+esc(r.kullanici_adi)+' · '+esc(r.koy_adi)+' ('+esc(r.x_koordinat)+'|'+esc(r.y_koordinat)+')</strong><p>'+esc(r.irk)+' · '+esc(Object.entries(r.asker_verileri||{}).map(([k,v])=>k+': '+v).join(', '))+'</p>'+(r.owner_id===account.id?'<button type="button" class="button subtle" data-edit="'+esc(r.id)+'">Düzenle</button>':'')+'</article>').join('');
        content.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{edit=own.find(r=>String(r.id)===b.dataset.edit);drawForm(content);});
        if(page!=='p-ekip-ruhu-ordular' && page!=='p-ekip-ruhu-operasyon-kurgu')drawForm(content);
        if(context.can_plan && (page==='p-ekip-ruhu-ordular'||page==='p-ekip-ruhu-operasyon-kurgu')){
          const members=await call('grup_planlama_uyeleri',{p_grup:group});if(!active||current!==version)return;
          if(page==='p-ekip-ruhu-operasyon-kurgu'){
            const tasks=await call('grup_gorevleri_yetkili',{p_grup:group});if(!active||current!==version)return;
            content.insertAdjacentHTML('beforeend','<section class="feature-panel"><h2>Tüm operasyonlar</h2>'+
              (tasks.length?tasks.map(x=>taskCard(x,x.atanan_uye_id?(members.find(m=>m.user_id===x.atanan_uye_id)?.kullanici_adi||'Eski üye'):'Üyelik sona erdi')).join(''):'<p>Henüz operasyon yok.</p>')+'</section>');
          }
          content.insertAdjacentHTML('beforeend','<form data-task class="portal-account-form feature-panel"><h2>Görev ata</h2><label>Ordu<select name="army" required>'+rows.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.kullanici_adi)+' · '+esc(r.koy_adi)+'</option>').join('')+'</select></label><label>Üye<select name="member" required>'+members.map(m=>'<option value="'+esc(m.user_id)+'">'+esc(m.kullanici_adi)+'</option>').join('')+'</select></label><label>Hedef<input name="target" required></label><label>Hedef koordinatı<input name="coords" required></label><label>Saldırı türü<input name="type" required></label><label>Asker hızı<input name="speed" required></label><label>Süre<input name="duration" required></label><label>Çıkış<input name="departure" type="datetime-local" required></label><label>Varış<input name="arrival" type="datetime-local" required></label><label>Not<input name="note"></label><button class="button primary">Görevi ata</button></form>');
          const form=content.querySelector('[data-task]');
          const selectOwner=()=>{const army=rows.find(r=>String(r.id)===form.elements.army.value);if(army)form.elements.member.value=army.owner_id;};
          form.elements.army.addEventListener('change',selectOwner);
          selectOwner();
          form.onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;const army=rows.find(r=>String(r.id)===f.elements.army.value);if(!army)return;f.querySelector('button').disabled=true;try{await call('grup_gorevi_olustur',{p_grup:group,p_uye:f.elements.member.value,p_gorev:{saldiran_oyuncu:army.kullanici_adi,saldiran_koordinat:'('+army.x_koordinat+'|'+army.y_koordinat+')',hedef_oyuncu:f.elements.target.value,hedef_koordinat:f.elements.coords.value,saldiri_turu:f.elements.type.value,asker_hizi:f.elements.speed.value,sure:f.elements.duration.value,cikis_saati:new Date(f.elements.departure.value).toISOString(),varis_saati:new Date(f.elements.arrival.value).toISOString(),oyuncu_notu:f.elements.note.value}});await draw();message('Görev atandı.');}catch(err){message('Görev atanamadı: '+err.message);}finally{if(f.isConnected)f.querySelector('button').disabled=false;}};
        }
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
    draw();return()=>{active=false;version++;root.replaceChildren();};
  }};
})();
