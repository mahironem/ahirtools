(function(root){
'use strict';
const storeKey=(world,user)=>'ahir:map-groups:1:'+world+':'+(user||'guest');
function decode(text){
  const groups=JSON.parse(text||'[]');
  if(!Array.isArray(groups)||!groups.every(g=>g&&typeof g.name==='string'&&typeof g.visible==='boolean'&&
    /^#[0-9a-f]{6}$/i.test(g.color)&&Array.isArray(g.members)&&g.members.length&&
    g.members.every(m=>Array.isArray(m)&&/^[pa]\d+$/.test(m[0])&&typeof m[1]==='string')))throw Error('invalid groups');
  return groups;
}
function layers(groups,items){
  const active=new Map();
  for(const g of groups){
    if(!g.visible)continue;
    for(const [k] of g.members){
      if(items.has(k))active.set(k,{item:items.get(k),group:g,color:g.color,visible:true});
    }
  }
  return active;
}
function mount({root:el,byKey,selected,world,user,palette,esc,norm,n,ico,refresh}){
  const q=s=>el.querySelector(s),panel=q('.at-groups'),modal=q('.at-editor');
  const get=s=>modal.querySelector(s);
  let storage,original,groups=[],members,index,imported,active=new Map(),unavailable=false;
  const warn=msg=>{(modal.open?get('.ag-error'):q('.ag-message')).textContent=msg;};
  function read(account){
    if(modal.open)modal.close();
    storage=storeKey(world,account);
    groups=[];unavailable=false;
    q('.ag-message').textContent='';
    try{original=localStorage.getItem(storage);groups=decode(original);}
    catch{unavailable=true;warn('Gruplar okunamadı. Tarayıcı depolamasını kontrol et.');}
    render();
  }
  function render(){
    active=layers(groups,byKey);
    panel.innerHTML=groups.map((g,i)=>{
      const a=g.members.filter(([k])=>k[0]==='a').length,p=g.members.length-a;
      const names=g.members.map(([k,name])=>byKey.get(k)?.name||name);
      const missing=g.members.filter(([k])=>!byKey.has(k)).length;
      return `<div class="ag-row" style="--ag:${g.color}">
        <button data-eye="${i}" aria-label="${esc(g.name)} görünür" aria-pressed="${g.visible}" title="${g.visible?'Gizle':'Göster'}">${ico(g.visible?'eye':'eye-off')}</button>
        <button class="ag-info" data-edit="${i}" title="${esc(names.join(', '))}"><b>${esc(g.name)}</b>
          <small>${[a&&a+' birlik',p&&p+' oyuncu',missing&&missing+' bulunamadı'].filter(Boolean).join(' · ')}</small></button>
        <button data-edit="${i}" aria-label="${esc(g.name)} düzenle">${ico('pencil')}</button>
      </div>`;
    }).join('');
    q('[data-new]').disabled=unavailable;
    q('[data-hide-all]').hidden=!groups.length;
    q('[data-hide-all]').textContent=groups.some(g=>g.visible)?'Tümünü gizle':'Tümünü göster';
    root.lucide?.createIcons();
  }
  function persist(next){
    if(unavailable)return false;
    try{
      if(original!==localStorage.getItem(storage)){warn('Gruplar başka sekmede değişti. Sayfayı yenile.');return false;}
      const value=JSON.stringify(next);
      localStorage.setItem(storage,value);original=value;
    }catch{warn('Kaydedilemedi. Tarayıcı depolama iznini ve boş alanı kontrol et.');return false;}
    groups=next;q('.ag-message').textContent='';render();return true;
  }
  function search(){
    const text=norm(get('input[type=search]').value),type=get('select').value;
    const list=[...byKey].filter(([k,x])=>!members.has(k)&&(!type||x.type===type)&&norm(x.name).includes(text))
      .sort(([,x],[,y])=>Number(norm(y.name)===text)-Number(norm(x.name)===text)||y.pop-x.pop).slice(0,30);
    get('.ag-results').innerHTML=list.map(([k,x])=>`<button type="button" data-join="${k}"><span>${x.type==='a'?'Birlik':'Oyuncu'}</span>
      <b>${esc(x.name)}</b><small>${x.type==='p'?esc(x.tag)+' · ':''}${n(x.rows.length)} köy</small> ＋</button>`).join('')||'<small>Eklenecek sonuç yok.</small>';
    get('.ag-results').scrollTop=0;
  }
  function chips(){
    get('.ag-chips').innerHTML=[...members].map(([k,name])=>`<button type="button" data-leave="${k}" aria-label="${esc(name)} gruptan çıkar">${k[0]==='a'?'■':'●'} ${esc(byKey.get(k)?.name||name)}${byKey.has(k)?'':' (son kayıtta yok)'} ×</button>`).join('')||'<small>Aşağıdan birlik veya oyuncu seç.</small>';
    get('[type=submit]').disabled=!members.size;
    get('.ag-count').textContent=members.size;
    search();
  }
  function edit(i,fromSelection=false){
    index=i;imported=fromSelection;
    const g=groups[i];
    members=new Map(g?.members||(fromSelection?[...selected].filter(([,l])=>l.visible).map(([k,l])=>[k,l.item.name]):[]));
    const color=g?.color||palette.find(c=>!groups.some(x=>x.color===c))||palette[groups.length%palette.length];
    modal.innerHTML=`<form class="ag-form">
      <div class="at-bar"><h2>${ico('layers')} ${g?'Grubu düzenle':'Yeni harita grubu'}</h2><button type="button" data-cancel aria-label="Kapat">✕</button></div>
      <label>Grup adı<input type="text" maxlength="56" placeholder="Örn. Çevremdekiler" value="${esc(g?.name)}" autofocus></label>
      <div class="ag-colors">Renk ${palette.map(c=>`<button type="button" data-color="${c}" aria-label="Renk ${c}" style="background:${c}"></button>`).join('')}
        <input type="color" aria-label="Özel renk" value="${color}"></div>
      <strong>Seçilenler · <span class="ag-count"></span></strong><div class="ag-chips"></div>
      <div class="ag-find"><select aria-label="Üye türü"><option value="">Tümü</option><option value="a">Birlikler</option><option value="p">Oyuncular</option></select>
      <input type="search" aria-label="Gruba ekle" placeholder="Birlik veya oyuncu ara…" autocomplete="off"></div>
      <div class="ag-results"></div>
      <small>Bu tarayıcıda, seçili hesap ve oyun dünyası için saklanır.</small>
      <div role="alert" class="ag-error"></div>
      <div class="at-bar">${g?`<button type="button" data-delete>${ico('trash-2')} Sil</button>`:''}
      <button type="button" data-cancel>Vazgeç</button><button type="submit">${ico('check')} ${g?'Güncelle':'Kaydet'}</button></div>
    </form>`;
    function tint(){
      const value=get('[type=color]').value;
      modal.style.setProperty('--ag',value);
      for(const b of modal.querySelectorAll('[data-color]'))b.setAttribute('aria-pressed',b.dataset.color===value);
    }
    get('[type=color]').oninput=tint;
    get('[type=search]').oninput=search;
    get('select').onchange=search;
    get('[type=search]').onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault();get('[data-join]')?.click();}
    };
    get('.ag-colors').onclick=e=>{
      const c=e.target.dataset.color;
      if(c){get('[type=color]').value=c;tint();}
    };
    get('form').onsubmit=e=>{
      e.preventDefault();
      if(!members.size)return;
      let name=get('[type=text]').value.trim();
      if(!name){
        let j=1;
        while(groups.some(x=>x.name==='Grup '+j))j++;
        name='Grup '+j;
      }
      if(groups.some((x,j)=>j!==index&&norm(x.name)===norm(name))){warn('Bu grup adı kullanılıyor. Başka bir ad seç.');return;}
      const next=groups.slice();
      next[index<0?groups.length:index]={name,color:get('[type=color]').value,visible:true,members:[...members]};
      if(!persist(next))return;
      if(imported)for(const k of members.keys())selected.delete(k);
      modal.close();refresh();
    };
    chips();tint();root.lucide?.createIcons();modal.showModal();
  }
  modal.onclick=e=>{
    e.stopPropagation();
    const d=e.target.closest('button')?.dataset;
    if(!d)return;
    if('cancel'in d)modal.close();
    if(d.join){members.set(d.join,byKey.get(d.join).name);chips();}
    if(d.leave){members.delete(d.leave);chips();}
    if('delete'in d&&confirm(groups[index].name+' grubu silinsin mi?')&&persist(groups.filter((_,j)=>j!==index))){
      modal.close();refresh();
    }
  };
  function act(d){
    if('new'in d)edit(-1);
    if('saveSelection'in d)edit(-1,true);
    if('edit'in d)edit(+d.edit);
    if('eye'in d&&persist(groups.map((g,i)=>i===+d.eye?{...g,visible:!g.visible}:g)))refresh();
    if('hideAll'in d){
      const visible=!groups.some(x=>x.visible);
      if(persist(groups.map(g=>({...g,visible}))))refresh();
    }
  }
  read(user);
  return {act,read,get active(){return active;},get enabled(){return groups.some(g=>g.visible);}};
}
const api={storeKey,decode,layers,mount};
if(typeof module!=='undefined')module.exports=api;else root.AtlasGroups=api;
})(globalThis);
