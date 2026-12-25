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
  assert.equal(r.group(r.rows[1]),0);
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

const {accountActivity}=require('../portal/assets/region.js');
test('a growing village outside the radius keeps all the account’s villages even with flat total population',()=>{
  const local=village(1,0,0),far=village(2,50,0,1),other=village(3,60,0,1),quiet=village(4,0,1);
  const changed=[local,{...far,population:21},{...other,population:29},quiet];
  const db=build([snapshot(18,local,far,other,quiet),snapshot(19,...changed),snapshot(20,local,far,other,quiet)]);
  assert.equal(accountActivity(db.days).get(1),'active');
  assert.equal(scan(db).rows.length,2);
  const filtered=scan(db,{hidePassive:true});
  assert.deepEqual(filtered.rows,[local]);
  assert.equal(filtered.alliances[0].count,1);
  assert.equal(filtered.players,1);
  assert.equal(filtered.pop,local.population);
});
test('two days of flat or falling populations hide the whole account and update movement history',()=>{
  const a=village(1,0,0),b=village(2,1,1,1);
  const db=build([snapshot(18,a,b),snapshot(19,a,b),snapshot(20,{...a,population:8},b)]);
  assert.equal(accountActivity(db.days).get(1),'passive');
  assert.equal(scan(db,{hidePassive:true}).rows.length,0);
  const growing=build([snapshot(18,a,b),snapshot(19,a,b),snapshot(20,a,{...b,population:24})]);
  assert.equal(scan(growing,{hidePassive:true}).rows.length,2);
});
test('incomplete history, ownership changes and lost villages do not establish inactivity',()=>{
  const a=village(1,0,0),b=village(2,1,1,1);
  for(const history of [[snapshot(20,a)],[snapshot(17,a),snapshot(19,a),snapshot(20,a)],
    [snapshot(18,a,b),snapshot(19,a),snapshot(20,a)],
    [snapshot(18,a),snapshot(19,{...a,player_id:3}),snapshot(20,a)]]){
    assert.deepEqual(scan(build(history),{hidePassive:true}).rows,[a]);
  }
});
