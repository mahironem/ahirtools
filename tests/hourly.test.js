const test=require('node:test');
const assert=require('node:assert/strict');
const {amount,local,start,analyze}=require('../portal/assets/hourly');
const row=(t,total)=>({time:Date.parse(t+'+03:00'),total});
test('interval and weighted week average after a backdated entry',()=>{
  const a=row('2026-11-30T13:00',100000), b=row('2026-11-30T16:00',145000);
  const [first,next]=analyze([b,a]);
  assert.equal(first.rate,10000);
  assert.equal(next.rate,15000);
  assert.equal(next.avg,145000/13);
  assert.equal(analyze([b])[0].rate,145000/13);
});
test('UTC Monday is independent of display offset and resets the baseline',()=>{
  const before=row('2026-11-30T02:59',900000);
  const after=row('2026-11-30T03:01',20);
  const b=start(after.time);
  assert.equal(local(b,180),'2026-11-30T03:00');
  assert.equal(local(b,300),'2026-11-30T05:00');
  assert.equal(local(b,-210),'2026-11-29T20:30');
  assert.equal(analyze([before,after])[1].rate,1200);
  assert.equal(analyze([{time:b,total:0}])[0].rate,null);
});
test('Turkish totals and fractional hours use exact minute differences',()=>{
  assert.ok(Number.isNaN(amount('12.34')));
  const list=analyze([row('2026-11-30T22:21',amount('1.935.000')),row('2026-12-01T10:45',amount('4.415.000')),row('2026-12-03T00:39',8205000),row('2026-12-04T08:57',17895000)]);
  assert.deepEqual(list.map(r=>r.hours),[19.35,12.4,37.9,32.3]);
  assert.deepEqual(list.map(r=>Math.round(r.rate)),[100000,200000,100000,300000]);
});
