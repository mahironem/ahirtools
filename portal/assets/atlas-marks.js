(function(root){
'use strict';
const types={
  target:['Hedef','#ff646f','crosshair','◎'],
  scout:['Casuslandı','#62baff','eye','◉'],
  risk:['Tehlike','#ffae42','triangle-alert','!'],
  ally:['Dost','#3ddbad','shield','◆'],
  note:['Not','#c2a0ff','bookmark','✎']
};
const storeKey=(world,user)=>'ahir:atlas-marks:1:'+world+':'+(user||'guest');
const point=(x,y)=>x+'|'+y;
const playerKey=v=>'p'+v.player_id;
function decode(raw,radius){
  const list=JSON.parse(raw??'[]');
  if(!Array.isArray(list)||!list.every(m=>m&&Object.hasOwn(types,m.type)&&typeof m.text==='string'&&
    typeof m.title==='string'&&[m.x,m.y].every(z=>Number.isInteger(z)&&Math.abs(z)<=radius)&&
    (m.id===point(m.x,m.y)||/^p\d+$/.test(m.id))))throw Error('invalid marks');
  return new Map(list.map(m=>[m.id,m]));
}
function mount({el,world,user,radius,locations,hiddenAt,byKey,esc,link,n,ico,tribes,village,paint,go,panel}){
  const q=s=>el.querySelector(s),box=q('.am-inspector'),list=q('.am-list'),filter=q('[data-mark-filter]');
  const iconRefresh=()=>root.lucide?.createIcons();
  const title=(x,y)=>locations.get(point(x,y))?.village_name||'Arazi';
  let marks,storage,raw,locked,focus;
  const status=msg=>q('.am-status').textContent=msg;
  function hiddenMark(m){
    const p=m.id.startsWith('p')&&byKey.get(m.id);
    const v=p?.rows[0]||m;
    return hiddenAt(point(v.x,v.y));
  }
  const visible=m=>m&&!hiddenMark(m)&&(!filter.value||filter.value===m.type);
  function refreshVisibility(){
    if(focus)box.hidden=hiddenAt(point(focus.x,focus.y));
    render();
  }
  function read(id){
    storage=storeKey(world,id);locked=false;focus=null;box.hidden=true;box.replaceChildren();status('');
    try{raw=localStorage.getItem(storage);marks=decode(raw,radius);}
    catch{marks=new Map();locked=true;status('İşaretler okunamadı. Tarayıcı depolamasını kontrol et.');}
    render();
  }
  function render(){
    list.innerHTML=[...marks.values()].filter(visible).reverse().map(m=>{
      const [label,color,icon]=types[m.type],p=byKey.get(m.id);
      return `<button data-pin="${m.id}" style="--pin:${color}">${ico(icon)}<span>${esc(p?.name||m.title)} <small>${m.id.startsWith('p')?'Oyuncu':'('+point(m.x,m.y)+')'}</small><small>${label}${m.text?' · '+esc(m.text):''}</small></span></button>`;
    }).join('');
    q('[data-mark-count]').textContent=[...marks.values()].filter(m=>!hiddenMark(m)).length;
    iconRefresh();
  }
  function save(m,remove){
    if(locked)return;
    const next=new Map(marks);next.delete(m.id);
    if(!remove)next.set(m.id,m);
    try{
      if(localStorage.getItem(storage)!==raw){status('Başka sekmede değişiklik var. Sayfayı yenile.');return;}
      const value=JSON.stringify([...next.values()]);
      localStorage.setItem(storage,value);raw=value;marks=next;
    }catch{status('Kayıt yapılamadı. Tarayıcı depolamasını kontrol et.');return;}
    filter.value='';render();paint();inspect(m.x,m.y,m.id);status(remove?'İşaret kaldırıldı.':'İşaret kaydedildi.');
  }
  function inspect(x,y,scope){
    if(hiddenAt(point(x,y))){status('Bu konum pasif hesap filtresiyle gizlendi.');return;}
    const xy=point(x,y),v=locations.get(xy),pk=v&&playerKey(v),p=byKey.get(pk);
    const id=scope||(p&&marks.has(pk)&&!marks.has(xy)?pk:xy);
    const m=marks.get(id),person=id.startsWith('p');
    focus={x,y,id};
    box.hidden=false;
    if(!locked)status('');
    box.innerHTML=`<div class="at-bar"><b>${v?village(v):'Arazi'} (${xy})</b><button data-dismiss aria-label="Ayrıntıyı kapat">×</button></div>
      ${v?`<div class="am-info">${link(p)} ${link(byKey.get('a'+v.alliance_id))} <small>${esc(tribes[v.tribe]||'')} · ${n(v.population)} nüfus</small></div>`:''}
      ${p?`<div class="am-tabs"><button data-scope="${xy}" aria-pressed="${!person}">Konum${marks.has(xy)?' •':''}</button><button data-scope="${pk}" aria-pressed="${person}">Oyuncu · ${p.rows.length} köy${marks.has(pk)?' •':''}</button></div>`:''}
      <div class="am-options">${Object.entries(types).map(([k,[label,color,icon]])=>`<button data-kind="${k}" style="--pin:${color}" aria-pressed="${k===(m?.type||'target')}">${ico(icon)}${label}</button>`).join('')}</div>
      <textarea aria-label="Harita notu" maxlength="300" placeholder="${person?'Oyuncunun tüm köyleri için not…':'Bu koordinat için not…'}">${esc(m?.text||'')}</textarea>
      <div class="at-bar"><button data-mark-save ${locked?'disabled':''}>${ico('bookmark')} ${m?'Güncelle':'Kaydet'}</button>${m?'<button data-mark-delete>Sil</button>':''}<button data-detail>Köy ölçeği</button></div>
      <a href="/portal/harita/bolgesel-analiz/?mapWorld=${world}&amp;x=${x}&amp;y=${y}">${ico('radar')} Bölgesel Analiz</a>`;
    iconRefresh();
    panel(true);q('.at-panel').scrollTop=0;paint();

  }
  function act(d){
    if('dismiss'in d){box.hidden=true;focus=null;status('');panel(false);paint();}
    if('inspect'in d)inspect(...d.inspect.split('|').map(Number));
    if(d.scope)inspect(focus.x,focus.y,d.scope);
    if(d.kind)for(const b of box.querySelectorAll('[data-kind]'))b.setAttribute('aria-pressed',b.dataset.kind===d.kind);
    if('markSave'in d){
      const {x,y,id}=focus;
      save({...focus,type:q('[data-kind][aria-pressed=true]').dataset.kind,title:byKey.get(id)?.name||title(x,y),text:box.querySelector('textarea').value.trim()});
    }
    if('markDelete'in d&&confirm('Bu işaret ve not silinsin mi?'))save(focus,true);
    if('detail'in d)go(focus.x,focus.y);
    if(d.pin){
      const m=marks.get(d.pin),p=byKey.get(d.pin);
      if(d.pin.startsWith('p')&&!p){
        if(confirm('Oyuncu artık haritada yok. Kayıtlı işareti silmek istiyor musun?')){
          save(m,true);box.hidden=true;focus=null;
        }
        return;
      }
      const {x,y}=p?.rows.find(v=>v.is_capital)||p?.rows[0]||m;
      go(x,y);inspect(x,y,m.id);
    }
  }
  function draw(ctx,px,py,z){
    if(!marks.size)return;
    ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 15px system-ui';
    for(const m of [...marks.values()].sort((a,b)=>Number(b.id.startsWith('p'))-Number(a.id.startsWith('p')))){
      if(!visible(m))continue;
      const rows=m.id.startsWith('p')?byKey.get(m.id)?.rows||[]:[m];
      for(const v of rows){
        const x=px(v.x),y=py(v.y);
        if(x<0||y<0||x>ctx.canvas.width||y>ctx.canvas.height)continue;
        ctx.fillStyle=types[m.type][1];ctx.strokeStyle='#fcffff';ctx.lineWidth=1.6;
        ctx.beginPath();ctx.arc(x,y,z<4&&rows.length>1?5:11,0,Math.PI*2);ctx.fill();ctx.stroke();
        if(z>=4||rows.length===1){ctx.fillStyle='#071322';ctx.fillText(types[m.type][3],x,y);}
      }
    }
    ctx.restore();
  }
  filter.innerHTML='<option value="">Tümü</option>'+Object.entries(types).map(([k,[label]])=>`<option value="${k}">${label}</option>`).join('');
  filter.onchange=()=>{render();paint();};
  read(user);
  return {read,inspect,draw,act,refreshVisibility,get focus(){return box.hidden?null:focus;}};
}
const api={mount,storeKey,decode};
if(typeof module!=='undefined')module.exports=api;else root.AtlasMarks=api;
})(globalThis);
