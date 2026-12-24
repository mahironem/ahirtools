const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const page='p-yagma-kac-asker-gerekli';
const world={id:'11111111-1111-1111-1111-111111111111',name:'Test',speed:1,map_radius:200};
const paste='Kuzey\nListe\n1/1 yağmalanıyor\nSon yağma\n\t\tHedef\t308\t40\tToytatın Şimşeği 2\nKöylerin: 1/1\nKuzey\n(0|0)';
function setup(){
  const nodes=new Map();
  function get(selector){
    if(!nodes.has(selector))nodes.set(selector,{
      querySelector:get,querySelectorAll:()=>[],replaceChildren(){},focus(){},
      value:selector==='#needs-minutes'?'60':'',reportValidity:()=>true,click(){this.onclick();}
    });
    return nodes.get(selector);
  }
  const requests=[];
  const ctx=vm.createContext({location:{origin:'',href:'https://example.org/'},URL,
    document:{body:{dataset:{page}}},localStorage:{getItem:()=>world.id},
    fetch:url=>new Promise(resolve=>requests.push(data=>resolve({ok:!!data,json:()=>data})))});
  ctx.window=ctx;
  for(const name of ['distance-core','troops-data','native-raid','raid-needs']){
    vm.runInContext(fs.readFileSync(require.resolve('../portal/assets/'+name+'.js'),'utf8'),ctx);
  }
  const view=ctx.AhirNativeRaid.mount(get('root'),page);
  return {get,requests,connect:()=>view.connect(null,world,{id:'test'})};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('calculator accepts input before account verification and refines the report in place',async ()=>{
  const {get,requests,connect}=setup();
  assert.match(get('#raid-body').innerHTML,/Raporu oluştur/);
  get('textarea').value=paste;
  get('#needs-preview').click();
  assert.equal(requests.length,0);
  await connect();
  assert.match(get('#needs-total').innerHTML,/≈ 10 Toytatın Şimşeği/);
  get('#origin-0').oninput({target:{dataset:{field:'arena'},value:'20'}});
  assert.match(get('#needs-total').innerHTML,/≈ 6 Toytatın Şimşeği/);
  requests[0]({dates:['2026-12-20']});
  await tick();
  requests[1]({snapshots:[{date:'2026-12-20',villages:[{x:40,y:0,village_name:'Hedef'}]}]});
  await tick();
  assert.equal(get('#needs-total').innerHTML,'<span>6 Toytatın Şimşeği</span>');
  assert.equal(get('textarea').value,paste);
});
test('opening alone skips map requests and a failed map leaves the report usable',async ()=>{
  const {get,requests,connect}=setup();
  await connect();
  assert.equal(requests.length,0);
  get('textarea').value=paste;
  get('#needs-preview').click();
  requests[0](null);
  await tick();
  assert.match(get('#raid-message').textContent,/Harita alınamadı/);
  get('#needs-minutes').value='30';
  get('#needs-minutes').oninput();
  assert.match(get('#needs-total').innerHTML,/≈ 18 Toytatın Şimşeği/);
});
