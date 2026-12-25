(function(root){
'use strict';
// Screen y increases downwards, world y increases northwards. Keep sub-tile offsets.
function camera(radius){
  const width=2*radius+1;
  const wrap=v=>v-width*Math.floor(v/width+.5);
  const state={x:0,y:0,z:1};
  function move(x,y){state.x=wrap(x);state.y=wrap(y);}
  let w=1,h=1;
  function viewport(x,y){w=x;h=y;}
  // At 1× the long side spans one world. Higher zoom adds equal pixels on both axes.
  const scale=()=> (Math.max(w,h)+Math.min(w,h)*(state.z-1))/width;
  function point(u,v){return [wrap(state.x+w*u/scale()),wrap(state.y-h*v/scale())];}
  function zoom(factor,u=0,v=0){
    const [x,y]=point(u,v);
    state.z=Math.max(1,Math.min(64,state.z*factor));
    move(x-w*u/scale(),y+h*v/scale());
  }
  function pan(start,dx,dy){move(start.x-w*dx/scale(),start.y+h*dy/scale());}
  return {state,move,point,zoom,pan,wrap,width,viewport,scale};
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
    }else hover(...cam.point(...at(e)).map(Math.round),e);
  };
  function end(e){
    if(e.pointerId!==drag?.id)return;
    const up=e.type==='pointerup';
    if(up)slide(e);
    const click=up&&!drag.moved;
    drag=null;
    if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
    if(click)commit(true,...cam.point(...at(e)).map(Math.round));
    else commit(false);
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end;
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||drag||!e.deltaY)return;
    const factor=e.deltaY<0?2:.5;
    if((cam.state.z===1&&factor<1)||(cam.state.z===64&&factor>1))return;
    e.preventDefault();
    cam.zoom(factor,...at(e));commit(false);
  },{passive:false});
}
const palette=['#2dd4bf','#ffc45f','#a791ff','#5bb7ff','#fa8199','#aff06e','#ff9459','#f58efa'];
// Accumulate compact radial kernels per faction on the wrapping world grid.
// Reuse one scratch buffer, visiting only cells touched by this faction.
function territory(width,dots){
  const radius=(width-1)/2,area=width*width;
  const power=new Float32Array(area),scratch=new Float32Array(area),owner=new Uint32Array(area);
  const sets=new Map(),colors=[''],labels=[],kernel=[],touched=[];
  for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){
    const d=x*x+y*y;
    if(d<49)kernel.push([x,y,(1-d/49)**3]);
  }
  for(const dot of dots){
    if(!dot.key)continue;
    if(!sets.has(dot.key))sets.set(dot.key,[]);
    sets.get(dot.key).push(dot);
  }
  const cell=(x,y)=>((y%width+width)%width)*width+(x%width+width)%width;
  // A compact outpost should not steal the label from the main cluster.
  const neighborhood=[];
  for(let y=-32;y<=32;y+=4)for(let x=-32;x<=32;x+=4){
    if(x*x+y*y<1024)neighborhood.push([x,y,1-(x*x+y*y)/1024]);
  }
  for(const list of sets.values()){
    const {color,name}=list[0],id=colors.push(color)-1;
    for(const {v} of list){
      const cx=v.x+radius,cy=radius-v.y;
      for(const [x,y,w] of kernel){
        const i=cell(cx+x,cy+y);
        if(!scratch[i])touched.push(i);
        scratch[i]+=w;
      }
    }
    let peak=0,anchor;
    for(const {v} of list){
      const cx=v.x+radius,cy=radius-v.y;
      let score=scratch[cell(cx,cy)];
      if(list.length>10)for(const [x,y,w] of neighborhood)score+=w*scratch[cell(cx+x,cy+y)];
      if(score>peak){peak=score;anchor=v;}
    }
    labels.push({v:anchor,color,name,count:list.length});
    for(const i of touched){
      if(scratch[i]>power[i]||(scratch[i]===power[i]&&color<colors[owner[i]])){
        power[i]=scratch[i];owner[i]=id;
      }
      scratch[i]=0;
    }
    touched.length=0;
  }
  return {power,owner,colors,labels:labels.sort((a,b)=>b.count-a.count)};
}
function texture(width,field){
  const tile=document.createElement('canvas');
  tile.width=tile.height=width;
  const c=tile.getContext('2d'),image=c.createImageData(width,width);
  const rgb=field.colors.map(color=>{
    if(/^#[0-9a-f]{6}$/i.test(color))return color.slice(1).match(/../g).map(x=>parseInt(x,16));
    if(!color)return null;
    c.fillStyle=color;c.fillRect(0,0,1,1);
    return c.getImageData(0,0,1,1).data;
  });
  field.owner.forEach((id,i)=>{
    if(!id)return;
    const j=i*4,tone=rgb[id];
    image.data[j]=tone[0];image.data[j+1]=tone[1];image.data[j+2]=tone[2];
    image.data[j+3]=145*(1-Math.exp(-.53*field.power[i]));
  });
  c.putImageData(image,0,0);
  return tile;
}
function drawRegions(ctx,tile,x,y,size){
  const w=ctx.canvas.width;
  for(const u of [x-size,x,x+size])for(const v of [y-size,y,y+size]){
    if(u<w&&v<ctx.canvas.height&&u+size>0&&v+size>0)ctx.drawImage(tile,u,v,size,size);
  }
}
function drawNames(ctx,labels,px,py){
  const w=ctx.canvas.width,placed=[];
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.font='800 24px system-ui';ctx.lineWidth=6;ctx.strokeStyle='#071529';
  for(const {v,name,color} of labels){
    const x=px(v.x),y=py(v.y)-17,half=Math.min(115,ctx.measureText(name).width/2)+7;
    if(x<half||x>w-half||y<38||y>ctx.canvas.height-16||placed.some(b=>Math.abs(x-b.x)<half+b.half&&Math.abs(y-b.y)<34))continue;
    const dark=color.startsWith('#')&&parseInt(color.slice(1,3),16)*.3+parseInt(color.slice(3,5),16)*.6+parseInt(color.slice(5),16)*.1<95;
    ctx.strokeStyle=dark?'#f4f8ff':'#071529';
    ctx.strokeText(name,x,y,216);ctx.fillStyle=color;ctx.fillText(name,x,y,216);
    placed.push({x,y,half});
  }
  ctx.restore();
}
function layer(v,selected,groups){
  const player=selected.get('p'+v.player_id),ally=selected.get('a'+v.alliance_id);
  if(player?.visible)return player;
  const groupedPlayer=groups?.get('p'+v.player_id);
  if(groupedPlayer)return groupedPlayer;
  if(ally?.visible)return ally;
  return groups?.get('a'+v.alliance_id);
}
function axisTicks(radius,step,project,extent,spacing){
  const ticks=[];
  for(let i=-Math.floor(radius/step)*step;i<=radius;i+=step){
    const pos=project(i);
    if(pos>=spacing/2&&pos<=extent-spacing/2)ticks.push({value:i,pos});
  }
  ticks.sort((a,b)=>a.pos-b.pos);
  let last=-Infinity;
  return ticks.filter(t=>{
    if(t.pos-last<spacing)return false;
    last=t.pos;return true;
  });
}
function drawAxis(axis,horizontal,ticks){
  const {width,height}=axis.getBoundingClientRect(),ratio=Math.min(2,window.devicePixelRatio||1);
  if(axis.width!==Math.round(width*ratio))axis.width=Math.round(width*ratio);
  if(axis.height!==Math.round(height*ratio))axis.height=Math.round(height*ratio);
  const ctx=axis.getContext('2d');
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,width,height);
  ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const {value,pos} of ticks){
    ctx.fillStyle=value?'#f1f6ff':'#51f2ce';
    ctx.fillText(value,horizontal?pos:width/2-2,horizontal?height/2-1:pos);
    ctx.fillStyle='#5edacb';
    if(horizontal)ctx.fillRect(pos-.75,height-5,1.5,5);
    else ctx.fillRect(width-5,pos-.75,5,1.5);
  }
}
function detailLevel(unit){
  return {opacity:Math.max(0,Math.min(1,(18-unit)/13)),houses:unit>=14,titles:unit>=18};
}
function house(ctx,x,y,size,color,capital){
  ctx.save();ctx.translate(x,y);ctx.scale(size/24,size/24);
  ctx.lineWidth=1.4;ctx.lineJoin='round';ctx.strokeStyle='#061624';
  ctx.fillStyle='#f0d7a1';ctx.fillRect(-8,-2,16,11);ctx.strokeRect(-8,-2,16,11);
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-11,0);ctx.lineTo(0,-10);ctx.lineTo(11,0);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#412f28';ctx.fillRect(-2,3,4,6);ctx.fillRect(-6,2,2,3);ctx.fillRect(4,2,2,3);
  if(capital){ctx.fillStyle='#ffcc55';ctx.fillRect(-1,-15,2,7);ctx.fillRect(1,-15,7,4);}
  ctx.restore();
}
function villageNames(ctx,points,unit){
  const occupied=[],w=ctx.canvas.width;
  ctx.save();ctx.font='600 16px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  points.sort((a,b)=>b.priority-a.priority);
  for(const {x,y,v,selected:central} of points){
    const name=v.village_name,half=Math.min(86,ctx.measureText(name).width/2)+7;
    const cy=y+Math.min(48,unit*.55+15);
    if(cy>ctx.canvas.height-13||x<half||x>w-half||occupied.some(b=>Math.abs(x-b.x)<half+b.half+3&&Math.abs(cy-b.y)<25))continue;
    if(points.some(p=>Math.abs(p.x-x)<half+8&&Math.abs(p.y-cy)<Math.min(28,unit*.35+11)))continue;
    ctx.fillStyle=central?'#57edcb':'#e8f5f5';
    ctx.beginPath();ctx.moveTo(x,cy-17);ctx.lineTo(x-5,cy-10);ctx.lineTo(x+5,cy-10);ctx.fill();
    ctx.beginPath();ctx.roundRect(x-half,cy-11,half*2,22,5);ctx.fill();
    ctx.fillStyle='#102633';ctx.fillText(name,x,cy,172);occupied.push({x,y:cy,half});
  }
  ctx.restore();
}
function mapVillages(all,activity){
  const rows=activity?all.filter(v=>activity.get(v.player_id)!=='passive'):all;
  return {rows,locations:new Map(rows.map(v=>[v.x+'|'+v.y,v]))};
}
function mount({tribes,village,root,all,days,radius,players,alliances,form,user,world,ico,draw,esc,link,n,norm}){
  const q=s=>root.querySelector(s),canvas=q('.at-map canvas'),mini=q('.at-mini');
  const tip=document.createElement('div');
  tip.className='at-tip';tip.hidden=true;
  canvas.after(tip);
  const resetHover=()=>{
    tip.hidden=true;
    q('#at-hover').textContent='Sürükleyerek gez · Tekerlekle yakınlaştır · Tıklayarak incele';
  };
  canvas.onpointerleave=resetHover;
  canvas.addEventListener('pointerdown',resetHover);
  const cam=camera(radius),{state,wrap,width}=cam;
  const selected=new Map(),hide=q('[data-hide-passive]');
  const complete=mapVillages(all);
  let current=complete,filtered;
  const locations={get:key=>current.locations.get(key)};
  const hiddenAt=key=>current!==complete&&complete.locations.has(key)&&!current.locations.has(key);
  function setPassiveFilter(enabled){
    hide.checked=enabled;
    if(enabled&&!filtered)filtered=mapVillages(all,globalThis.AtlasCore.accountActivity(days));
    current=enabled?filtered:complete;
    resetHover();
    marks.refreshVisibility();
  }
  hide.onchange=()=>{setPassiveFilter(hide.checked);draw();};
  const f=form.elements;
  let dots=[],background=false,tile,labels=[],previous=new Map();
  const regions=q('[data-regions]'),names=q('[data-labels]'),grid=q('[data-grid]');
  for(const control of [regions,names,grid])control.onchange=()=>paint();
  function paint(){
    const rect=canvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const ratio=Math.min(2,960/Math.min(rect.width,rect.height),3072/Math.max(rect.width,rect.height));
    const w=Math.round(rect.width*ratio),h=Math.round(rect.height*ratio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    cam.viewport(w,h);
    const ctx=canvas.getContext('2d'),mid=w/2,top=h/2,unit=cam.scale();
    const focus=marks.focus,fx=focus?.x??Math.round(state.x),fy=focus?.y??Math.round(state.y);
    const px=x=>mid+wrap(x-state.x)*unit,py=y=>top-wrap(y-state.y)*unit;
    const level=detailLevel(unit),points=[];
    ctx.fillStyle=level.houses?'#102c33':'#091424';ctx.fillRect(0,0,w,h);
    if(level.houses){
      for(let i=0;i<Math.ceil(w/unit)+1;i++)for(let j=0;j<Math.ceil(h/unit)+1;j++){
        const xx=Math.round(state.x-w/(2*unit))+i,yy=Math.round(state.y+h/(2*unit))-j;
        const shade=Math.sin(xx*23.8+yy*57.1)*.022+.025;
        ctx.fillStyle='rgba(119,225,175,'+shade+')';
        ctx.fillRect(px(xx)-unit/2,py(yy)-unit/2,unit,unit);
      }
    }
    if(regions.checked&&tile&&level.opacity){
      ctx.globalAlpha=level.opacity;
      drawRegions(ctx,tile,mid-(width/2+state.x)*unit,top-(width/2-state.y)*unit,width*unit);
      ctx.globalAlpha=1;
    }
    if(level.houses&&grid.checked){
      ctx.fillStyle='#90b5df19';
      for(let x=(px(0)+unit/2)%unit;x<w;x+=unit)ctx.fillRect(x,0,1,h);
      for(let y=(py(0)+unit/2)%unit;y<h;y+=unit)ctx.fillRect(0,y,w,1);
    }
    const step=[1,2,5,10,20,25,50,100,200,400].find(t=>t*unit/ratio>=48)||400;
    const xt=axisTicks(radius,step,i=>px(i)*rect.width/w,rect.width,40);
    const yt=axisTicks(radius,step,i=>py(i)*rect.height/h,rect.height,22);
    drawAxis(q('.at-axis-x'),true,xt);
    drawAxis(q('.at-axis-y'),false,yt);
    if(grid.checked&&!level.houses){
      for(const {value} of xt){ctx.fillStyle=value?'#92b8dc24':'#c0ddf577';ctx.fillRect(px(value),0,1,h);}
      for(const {value} of yt){ctx.fillStyle=value?'#92b8dc24':'#c0ddf577';ctx.fillRect(0,py(value),w,1);}
    }
    const size=Math.min(16,Math.max(2.6,unit*.76));
    if(background){
      ctx.fillStyle='#35465c';
      for(const v of current.rows)ctx.fillRect(px(v.x)-1,py(v.y)-1,2,2);
    }
    for(const {v,color,player} of dots){
      const x=px(v.x),y=py(v.y);
      if(x<0||y<0||x>w||y>h)continue;
      ctx.fillStyle=color;
      if(level.houses){
        house(ctx,x,y,Math.min(unit*.94,44),color,v.is_capital);
        if(level.titles&&names.checked)points.push({v,x,y,selected:v.x===fx&&v.y===fy,priority:(v.x===fx&&v.y===fy?10:0)+(player?4:0)+(v.is_capital?2:0)-Math.hypot(x-mid,y-top)/w});
      }else if(player){ctx.beginPath();ctx.arc(x,y,Math.max(4,size*.55),0,Math.PI*2);ctx.fill();}
      else ctx.fillRect(x-size/2,y-size/2,size,size);
    }
    if(names.checked&&!level.houses)drawNames(ctx,labels,px,py);
    if(points.length)villageNames(ctx,points,unit);
    marks.draw(ctx,px,py,state.z);
    ctx.strokeStyle='white';ctx.lineWidth=2;ctx.beginPath();ctx.arc(focus?px(fx):mid,focus?py(fy):top,level.houses?Math.min(28,unit*.56):13,0,Math.PI*2);ctx.stroke();
    const m=mini.getContext('2d'),s=mini.width,unitM=s/width,vw=w*unitM/unit,vh=h*unitM/unit;
    m.fillStyle='#091424';m.fillRect(0,0,s,s);
    if(regions.checked&&tile)m.drawImage(tile,0,0,s,s);
    for(const {v,color} of dots){
      m.fillStyle=color;
      const d=selected.size?3:1.5;
      m.fillRect(s/2+v.x*unitM-d/2,s/2-v.y*unitM-d/2,d,d);
    }
    m.strokeStyle='#fff';m.lineWidth=2;
    for(const u of [-s,0,s])for(const v of [-s,0,s])
      m.strokeRect(s/2+state.x*unitM-vw/2+u,s/2-state.y*unitM-vh/2+v,vw,vh);
    q('[data-inspect]').dataset.inspect=fx+'|'+fy;
    q('#at-zoom').textContent=state.z+'×';
    q('#at-center').textContent=`(${Math.round(state.x)}|${Math.round(state.y)})`;
  }
  function commit(click,x,y){
    resetHover();
    if(click){
      stage.classList.toggle('at-panel-left',wrap(x-state.x)>0);
      marks.inspect(x,y);return;
    }
    f.x.value=Math.round(state.x);f.y.value=Math.round(state.y);
    draw();
  }
  bind(canvas,cam,paint,commit,(x,y,e)=>{
    const v=locations.get(x+'|'+y);
    tip.hidden=!v||state.z<4||e.pointerType==='touch';
    if(!tip.hidden){
      const key=x+'|'+y;
      if(tip.dataset.tile!==key){
        tip.dataset.tile=key;
        tip.innerHTML=`<b>${esc(v.village_name)} (${key})</b><span>${esc(v.player_name)} ${esc(v.alliance_tag||'')} · ${n(v.population)} nüfus</span>`;
      }
      const bounds=canvas.parentElement.getBoundingClientRect(),u=e.clientX-bounds.left,t=e.clientY-bounds.top;
      tip.style.left=Math.max(0,u+tip.offsetWidth+20>bounds.width?u-tip.offsetWidth-14:u+14)+'px';
      tip.style.top=Math.max(0,t+tip.offsetHeight+20>bounds.height?t-tip.offsetHeight-14:t+14)+'px';
    }
    q('#at-hover').textContent=`(${x}|${y}) · `+(v?`${v.village_name} · ${v.player_name} ${v.alliance_tag||''} · ${n(v.population)}`:'Not eklemek için tıkla');
  });
  mini.onclick=e=>{
    const r=mini.getBoundingClientRect();
    cam.move(Math.round(((e.clientX-r.left)/r.width-.5)*width),Math.round((.5-(e.clientY-r.top)/r.height)*width));
    commit(false);
  };
  const id=x=>x.type+x.id;
  const byKey=new Map([...players,...alliances].map(x=>[id(x),x]));
  const groups=globalThis.AtlasGroups.mount({root,byKey,selected,world,user,palette,esc,norm,n,ico,refresh:()=>{matches();draw();}});
  function go(x,y){
    cam.move(x,y);state.z=Math.max(state.z,width>500?64:32);commit(false);
  }
  const marks=globalThis.AtlasMarks.mount({el:root,world,user,radius,locations,hiddenAt,byKey,esc,link,n,ico,tribes,village,paint,go,panel});
  const stage=q('.at-grid'),full=q('[data-full]'),find=q('.am-jump input');
  const resize=new ResizeObserver(()=>{if(root.isConnected)paint();else resize.disconnect();});
  resize.observe(canvas);
  const panelButton=q('[data-panel]');
  function panel(on){
    stage.classList.toggle('at-show-panel',on);
    panelButton.setAttribute('aria-expanded',String(on));
  }
  function expanded(on){
    panel(false);
    resetHover();stage.classList.remove('at-panel-left');
    stage.classList.toggle('at-wide',on);
    full.title=on?'Tam ekrandan çık':'Tam ekran';
    full.setAttribute('aria-label',full.title);
    full.innerHTML=ico(on?'minimize':'maximize');
    globalThis.lucide?.createIcons();
    if(on)full.focus();
  }
  stage.onfullscreenchange=()=>expanded(document.fullscreenElement===stage);
  async function fullscreen(){
    if(document.fullscreenElement===stage){await document.exitFullscreen();return;}
    if(stage.classList.contains('at-wide')){expanded(false);return;}
    try{await stage.requestFullscreen();}catch{expanded(true);}
  }
  stage.onkeydown=e=>{
    if(e.key==='Escape'&&!document.fullscreenElement&&stage.classList.contains('at-wide'))expanded(false);
  };
  function locate(){
    const text=norm(find.value.trim()),xy=find.value.trim().match(/^\(?\s*(-?\d+)\s*[,| ]\s*(-?\d+)\s*\)?$/);
    const row=xy?{x:+xy[1],y:+xy[2]}:text&&(current.rows.find(v=>norm(v.village_name)===text)||current.rows.find(v=>norm(v.player_name)===text&&v.is_capital)||current.rows.find(v=>norm(v.player_name)===text));
    if(!row||Math.max(Math.abs(row.x),Math.abs(row.y))>radius){find.setCustomValidity('Tam köy veya oyuncu adı ya da geçerli bir X|Y yaz.');find.reportValidity();return;}
    go(row.x,row.y);marks.inspect(row.x,row.y);
  }
  find.oninput=()=>find.setCustomValidity('');
  find.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();locate();}};
  function add(k){
    if(!byKey.has(k)||selected.has(k))return;
    const used=new Set([...selected.values(),...groups.active.values()].map(l=>l.color));
    const preferred=k[0]==='a'&&auto.get(byKey.get(k).id)?.color;
    let unused=preferred&&!used.has(preferred)?preferred:palette.find(c=>!used.has(c));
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
  const auto=new Map([...alliances].sort((a,b)=>b.pop-a.pop).map((item,i)=>[item.id,{
    item,color:['#ff4545','#549aff','#ff962c','#b779ff','#33d386','#21cdd9','#ffdf38','#fa55af','#bcdb4e','#dc7950'][i]||`hsl(${i*137.51%360} 65% 62%)`
  }]));
  function update(rows){
    const counts=new Map(),visible=new Map();
    for(const v of rows){
      if(v.alliance_id)counts.set(v.alliance_id,(counts.get(v.alliance_id)||0)+1);
      const k='p'+v.player_id;
      visible.set(k,(visible.get(k)||0)+1);
    }
    const top=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)).slice(0,10);
    dots=rows.map(v=>{
      const l=layer(v,selected,groups.active)||auto.get(v.alliance_id);
      return {v,key:l?.group||l?.item,name:l?.group?.name||l?.item.name,color:l?.color||'#657b94',player:l?.item.type==='p'};
    });
    if(selected.size||groups.enabled)dots.sort((a,b)=>Number(a.player)-Number(b.player));
    // A camera move can reorder rows by distance. Reuse the same world texture.
    if(!tile||previous.size!==dots.length||dots.some(d=>previous.get(d.v)?.key!==d.key||previous.get(d.v)?.color!==d.color)){
      const field=territory(width,dots);
      tile=texture(width,field);labels=selected.size||groups.enabled?field.labels:field.labels.slice(0,10);
      previous=new Map(dots.map(d=>[d.v,d]));
    }
    background=rows.length<current.rows.length;
    q('#at-legend').innerHTML=selected.size||groups.enabled?'':top.map(a=>`<button data-add="a${a}"><span style="color:${auto.get(a).color}">●</span> ${esc(byKey.get('a'+a).name)} · ${counts.get(a)} ＋</button>`).join('');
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
    if('panel'in d)panel(!stage.classList.contains('at-show-panel'));
    if('full'in d)fullscreen();
    if('find'in d)locate();
    marks.act(d);
    groups.act(d);
    if(d.add)choose(d.add);
    else if(d.drop){selected.delete(d.drop);matches();draw();}
    else if('unselect'in d){selected.clear();matches();draw();}
    else if(d.zoom){cam.zoom(+d.zoom>0?2:.5);commit(false);}
    else if('home'in d){cam.move(0,0);state.z=1;commit(false);}
  }
  function center(x,y,z=state.z){cam.move(x,y);state.z=z;}
  return {get villages(){return current.rows;},update,act,center,add,account:id=>{selected.clear();groups.read(id);marks.read(id);matches();},clear:()=>{setPassiveFilter(false);selected.clear();search.value='';matches();center(0,0,1);},
    accepts:v=>(!selected.size&&!groups.enabled)||!!layer(v,selected,groups.active)};
}
const api={mapVillages,camera,bind,layer,mount,territory,detailLevel,axisTicks};
if(typeof module!=='undefined')module.exports=api;else root.AtlasMap=api;
})(globalThis);
