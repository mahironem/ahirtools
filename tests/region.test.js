const test=require('node:test');
const assert=require('node:assert/strict');
const {analyze}=require('../portal/assets/region.js');
const {decode}=require('../portal/assets/atlas-groups.js');
const {build}=require('../portal/assets/atlas-core.js');
const village=(id,x,y,owner=id,aid=1)=>({village_id:id,x,y,player_id:owner,alliance_id:aid,
  population:10*id,alliance_tag:'A'+aid,is_capital:id===1});
const snapshot=(d,...villages)=>({date:'2026-12-'+d,villages});
const scan=(db,extra={})=>analyze({...db,all:[...db.now.v.values()],radius:200,x:0,y:0,range:5,groups:[],...extra});
test('regional shares count each village once, including hidden groups and direct player overrides',()=>{
  const groups=decode(JSON.stringify([
    {name:'Personal',members:[['p1','One']],visible:false,color:'#ee1122',role:'enemy'},
    {name:'Team',members:[['a1','Alliance']],visible:true,color:'#22ee11',role:'friend'}
  ]));
  const db=build([snapshot(19,village(1,3,4),village(2,-1,0,1),village(3,0,4),village(4,3,3,4,0),village(5,4,4))]);
  const r=scan(db,{groups});
  assert.equal(r.rows.length,4);
  assert.equal(r.pop,100);
  assert.equal(r.players,3);
  assert.equal(r.capitals,1);
  assert.deepEqual(r.balance,{neutral:1,enemy:2,friend:1});
  assert.equal(r.nearest.enemy.village_id,2);
  assert.deepEqual(r.groups.map(g=>g.count),[2,1,1]);
  assert.equal(r.groups[0].color,'#ee1122');
  assert.equal(r.alliances[0].pop,60);
  assert.equal(r.hasHistory,false);
});
test('regional distances wrap at edges, exact zero and empty regions work',()=>{
  const db=build([snapshot(20,village(1,-200,0),village(2,200,0))]);
  assert.equal(scan(db,{x:200,range:1}).rows.length,2);
  assert.equal(scan(db,{x:200,range:0}).rows.length,1);
  assert.equal(scan(db).groups.length,0);
});
test('regional activity includes departures, counts repeated transfers once and skips gaps',()=>{
  const db=build([snapshot(18),snapshot(20,village(1,1,0),village(2,2,0)),
    snapshot(21,village(1,1,0,4),village(3,3,0),village(4,8,0)),
    snapshot(22,village(1,1,0,5),village(3,3,0))]);
  const r=scan(db);
  assert.deepEqual([...r.taken],[1]);
  assert.deepEqual([...r.lost],[2]);
  assert.deepEqual([...r.fresh],[3]);
  assert.equal(r.changes.length,4);
  assert.equal(r.hasHistory,true);
});
const {villageActivity,activityMatch}=require('../portal/assets/region.js');
function activity(a,b,c,middleDay=19){
  const db=build([snapshot(18,...(a?[a]:[])),snapshot(middleDay,b),snapshot(20,c)]);
  return villageActivity(db.days,c);
}
test('two-day village status checks each interval independently of other villages',()=>{
  const a=village(1,0,0),b={...a,population:12};
  assert.equal(activity(a,b,a),'growing');
  assert.equal(activity(a,a,b),'growing');
  assert.equal(activity(b,a,a),'passive');
  assert.equal(activity(a,a,a),'passive');
});
test('missing history and ownership changes remain visible when hiding passive villages',()=>{
  const a=village(1,0,0);
  assert.equal(activity(null,a,a),'unknown');
  assert.equal(activity(a,{...a,player_id:5},a),'unknown');
  assert.equal(activity(a,a,a,18),'unknown');
  assert.equal(villageActivity([],a),'unknown');
  for(const state of ['unknown','passive','growing']){
    assert.equal(activityMatch(state,''),true);
    assert.equal(activityMatch(state,'hide'),state!=='passive');
    assert.equal(activityMatch(state,'passive'),state==='passive');
    assert.equal(activityMatch(state,'growing'),state==='growing');
    assert.equal(activityMatch(state,'unknown'),state==='unknown');
  }
});
