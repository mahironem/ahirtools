(function(root){
'use strict';
// Screen y increases downwards, world y increases northwards. Keep sub-tile offsets.
function camera(radius){
  const width=2*radius+1;
  const wrap=v=>v-width*Math.floor(v/width+.5);
  const state={x:0,y:0,z:1};
  function move(x,y){state.x=wrap(x);state.y=wrap(y);}
  function point(u,v){return [wrap(state.x+width*u/state.z),wrap(state.y-width*v/state.z)];}
  function zoom(factor,u=0,v=0){
    const [x,y]=point(u,v);
    state.z=Math.max(1,Math.min(16,state.z*factor));
    move(x-width*u/state.z,y+width*v/state.z);
  }
  function pan(start,dx,dy){move(start.x-width*dx/start.z,start.y+width*dy/start.z);}
  return {state,move,point,zoom,pan,wrap,width};
}
function bind(canvas,cam,paint,commit,hover){
  let drag=null,frame=0;
  const request=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint();});};
  function at(e){
    const rect=canvas.getBoundingClientRect();
    return [(e.clientX-rect.left)/rect.width-.5,(e.clientY-rect.top)/rect.height-.5];
  }
  canvas.onpointerdown=e=>{
    if(drag||e.button!==0||!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:{...cam.state},rect:canvas.getBoundingClientRect(),moved:false};
  };
  function slide(e){
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<3)return;
    drag.moved=true;
    cam.pan(drag.start,dx/drag.rect.width,dy/drag.rect.height);
    request();
  }
  canvas.onpointermove=e=>{
    if(drag){
      if(e.pointerId===drag.id)slide(e);
    }else hover(...cam.point(...at(e)).map(Math.round));
  };
  function end(e){
    if(e.pointerId!==drag?.id)return;
    const up=e.type==='pointerup';
    if(up)slide(e);
    const click=up&&!drag.moved;
    drag=null;
    if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
    if(click)cam.move(...cam.point(...at(e)).map(Math.round));
    commit(click);
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end;
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||drag||!e.deltaY)return;
    const factor=e.deltaY<0?2:.5;
    if((cam.state.z===1&&factor<1)||(cam.state.z===16&&factor>1))return;
    e.preventDefault();
    cam.zoom(factor,...at(e));commit(false);
  },{passive:false});
}
const palette=['#2dd4bf','#ffc45f','#a791ff','#5bb7ff','#fa8199','#aff06e','#ff9459','#f58efa'];
function layer(v,selected,groups){
  const player=selected.get('p'+v.player_id),ally=selected.get('a'+v.alliance_id);
  if(player?.visible)return player;
  const groupedPlayer=groups?.get('p'+v.player_id);
  if(groupedPlayer)return groupedPlayer;
  if(ally?.visible)return ally;
  return groups?.get('a'+v.alliance_id);
}
function mount({root,all,radius,players,alliances,form,user,world,ico,draw,esc,link,n,norm}){
  const q=s=>root.querySelector(s),canvas=q('.at-map canvas'),mini=q('.at-mini');
  const cam=camera(radius),{state,wrap,width}=cam;
  const selected=new Map(),locations=new Map(all.map(v=>[v.x+'|'+v.y,v]));
  const f=form.elements;
  let dots=[],background=false;
  function paint(){
    const ctx=canvas.getContext('2d'),w=canvas.width,mid=w/2,unit=w*state.z/width;
    const px=x=>mid+wrap(x-state.x)*unit,py=y=>mid-wrap(y-state.y)*unit;
    ctx.fillStyle='#091424';ctx.fillRect(0,0,w,w);
    const step=state.z>=8?5:state.z>=4?10:state.z===2?25:50;
    ctx.font='16px sans-serif';
    for(let i=-radius;i<=radius;i+=step){
      const u=px(i),v=py(i);
      ctx.fillStyle=i?'#192d43':'#39516d';ctx.fillRect(u,0,2,w);ctx.fillRect(0,v,w,2);
      ctx.fillStyle='#8ea3ba';ctx.fillText(i,u+4,20);ctx.fillText(i,4,v-4);
    }
    const size=Math.min(16,Math.max(3.5,unit*.76));
    if(background){
      ctx.fillStyle='#35465c';
      for(const v of all)ctx.fillRect(px(v.x)-1,py(v.y)-1,2,2);
    }
    for(const {v,color,player} of dots){
      const x=px(v.x),y=py(v.y);
      if(x<0||y<0||x>w||y>w)continue;
      ctx.fillStyle=color;
      if(player){ctx.beginPath();ctx.arc(x,y,Math.max(4,size*.55),0,Math.PI*2);ctx.fill();}
      else ctx.fillRect(x-size/2,y-size/2,size,size);
    }
    ctx.strokeStyle='white';ctx.lineWidth=2;ctx.beginPath();ctx.arc(mid,mid,13,0,Math.PI*2);ctx.stroke();
    const m=mini.getContext('2d'),s=mini.width,unitM=s/width,view=s/state.z;
    m.fillStyle='#091424';m.fillRect(0,0,s,s);
    for(const {v,color} of dots){
      m.fillStyle=color;
      const d=selected.size?3:1.5;
      m.fillRect(s/2+v.x*unitM-d/2,s/2-v.y*unitM-d/2,d,d);
    }
    m.strokeStyle='#fff';m.lineWidth=2;
    for(const u of [-s,0,s])for(const v of [-s,0,s])
      m.strokeRect(s/2+state.x*unitM-view/2+u,s/2-state.y*unitM-view/2+v,view,view);
    q('#at-zoom').textContent=state.z+'×';
    q('#at-center').textContent=`(${Math.round(state.x)}|${Math.round(state.y)})`;
  }
  function commit(click){
    f.x.value=Math.round(state.x);f.y.value=Math.round(state.y);
    if(click)f.order.value='distance';
    q('#at-hover').textContent='Sürükleyerek gez · Tekerlekle yakınlaştır · Tıklayarak ortala';
    draw();
  }
  bind(canvas,cam,paint,commit,(x,y)=>{
    const v=locations.get(x+'|'+y);
    q('#at-hover').textContent=`(${x}|${y}) · `+(v?`${v.village_name} · ${v.player_name} ${v.alliance_tag||''} · ${n(v.population)}`:'Çevreyi görmek için tıkla');
  });
  mini.onclick=e=>{
    const r=mini.getBoundingClientRect();
    cam.move(Math.round(((e.clientX-r.left)/r.width-.5)*width),Math.round((.5-(e.clientY-r.top)/r.height)*width));
    commit(true);
  };
  const id=x=>x.type+x.id;
  const byKey=new Map([...players,...alliances].map(x=>[id(x),x]));
  const groups=globalThis.AtlasGroups.mount({root,byKey,selected,world,user,palette,esc,norm,n,ico,refresh:()=>{matches();draw();}});
  function add(k){
    if(!byKey.has(k)||selected.has(k))return;
    const used=new Set([...selected.values(),...groups.active.values()].map(l=>l.color));
    let unused=palette.find(c=>!used.has(c));
    for(let i=0;!unused;i++){
      const color=`hsl(${i*137.51%360} 80% 65%)`;
      if(!used.has(color))unused=color;
    }
    selected.set(k,{item:byKey.get(k),visible:true,color:unused});
  }
  const search=q('#at-add'),results=q('#at-results');
  function matches(){
    const text=norm(search.value);
    if(!text){results.replaceChildren();return [];}
    const list=[...byKey.values()].filter(x=>!selected.has(id(x))&&norm(x.name).includes(text))
      .sort((a,b)=>Number(norm(b.name)===text)-Number(norm(a.name)===text)||b.pop-a.pop).slice(0,8);
    results.innerHTML=list.map(x=>`<button data-add="${id(x)}"><small>${x.type==='a'?'Birlik':'Oyuncu'}</small> ${esc(x.name)} · ${n(x.rows.length)} köy</button>`).join('')||'<small>Eklenecek sonuç bulunamadı.</small>';
    return list;
  }
  search.oninput=matches;
  search.onkeydown=e=>{
    if(e.key==='Escape'){search.value='';matches();}
    if(e.key==='Enter'){e.preventDefault();const x=matches()[0];if(x)choose(id(x));}
  };
  function choose(k){
    add(k);search.value='';matches();draw();
  }
  function update(rows){
    const counts=new Map(),visible=new Map();
    for(const v of rows){
      if(v.alliance_id)counts.set(v.alliance_id,(counts.get(v.alliance_id)||0)+1);
      const k='p'+v.player_id;
      visible.set(k,(visible.get(k)||0)+1);
    }
    const top=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)).slice(0,6);
    dots=rows.map(v=>{
      const l=layer(v,selected,groups.active);
      return {v,color:l?.color||palette[top.indexOf(v.alliance_id)]||'#869bb8',player:l?.item.type==='p'};
    });
    if(selected.size||groups.enabled)dots.sort((a,b)=>Number(a.player)-Number(b.player));
    background=rows.length<all.length;
    q('#at-legend').innerHTML=selected.size||groups.enabled?'':top.map((a,i)=>`<button data-add="a${a}"><span style="color:${palette[i]}">●</span> ${esc(byKey.get('a'+a).name)} · ${counts.get(a)} ＋</button>`).join('');
    for(const type of ['a','p']){
      const list=selected.size?[...selected.values()].filter(l=>l.item.type===type):[];
      q('#at-'+type).innerHTML=list.map(({item:x,color,visible:on})=>`<div class="at-layer">
        <input type="checkbox" aria-label="${esc(x.name)} görünür" data-toggle="${id(x)}" ${on?'checked':''} style="accent-color:${color}">
        <span style="color:${color}">${type==='a'?'■':'●'}</span>${link(x)}
        <small>${on?n(type==='a'?counts.get(x.id)||0:visible.get(id(x))||0)+' köy':'Gizli'}</small>
        <button data-drop="${id(x)}" aria-label="${esc(x.name)} kaldır">×</button></div>`).join('')||'<small>Henüz seçim yok</small>';
    }
    q('[data-unselect]').hidden=!selected.size;
    q('[data-save-selection]').hidden=![...selected.values()].some(l=>l.visible);
    for(const type of ['a','p']){
      const node=q('#at-'+type);
      node.hidden=node.previousElementSibling.hidden=!node.querySelector('.at-layer');
    }
    paint();
  }
  q('.at-panel').onchange=e=>{
    const l=selected.get(e.target.dataset.toggle);
    if(l){l.visible=e.target.checked;draw();}
  };
  function act(d){
    groups.act(d);
    if(d.add)choose(d.add);
    else if(d.drop){selected.delete(d.drop);matches();draw();}
    else if('unselect'in d){selected.clear();matches();draw();}
    else if(d.zoom){cam.zoom(+d.zoom>0?2:.5);commit(false);}
    else if('home'in d){cam.move(0,0);state.z=1;commit(false);}
  }
  function center(x,y,z=state.z){cam.move(x,y);state.z=z;}
  return {update,act,center,add,account:id=>{selected.clear();groups.read(id);matches();},clear:()=>{selected.clear();search.value='';matches();center(0,0,1);},
    accepts:v=>(!selected.size&&!groups.enabled)||!!layer(v,selected,groups.active)};
}
const api={camera,bind,layer,mount};
if(typeof module!=='undefined')module.exports=api;else root.AtlasMap=api;
})(globalThis);
