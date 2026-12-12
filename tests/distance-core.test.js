"use strict";
const assert=require("node:assert/strict");
require("../portal/assets/distance-core");
const api=globalThis.AHIR_DISTANCE;

const route={from:[31,32],to:[40,41],radius:200,wrap:true,mode:"manual",unitSpeed:6,server:1,hero:false,arena:0,artefact:1,boots:0,left:0,relation:"other"};
const slow=api.calculate(route);
const fast=api.calculate({...route,server:2});
assert.equal(slow.d,Math.hypot(9,9));
assert.equal(slow.out,7637);
assert.equal(api.duration(slow.out),"2:07:17");
assert.equal(fast.out,3818);
assert.ok(fast.out<slow.out);
assert.equal(api.calculate({...route,arena:5}).out,slow.out);
assert.throws(()=>api.calculate({...route,to:[201,0]}),/harita sınırları/);
console.log("distance core tests passed");
