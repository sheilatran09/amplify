import test from 'node:test';
import assert from 'node:assert/strict';
import {at,record,summary,decide} from '../src/evidence.js';
import {classify} from '../src/reasoning.js';
test('only four visits masks the difference between the two sample strategies',()=>{
 for(let n=0;n<=8;n++)assert.equal(at(n)[0]===at(n)[1],n===4);
 assert.deepEqual(at(4),[60,60,80]);assert.deepEqual(at(0),[0,20,20]);
});
test('mixed operations require follow-up',()=>{
 for(const s of ['I multiplied $15 by 4 then I added $20','15 × 4 + 20','I started at $20 and added $10 four times.'])
  assert.equal(classify('algebra',s).matched,false);
 assert.equal(classify('algebra','I multiplied $15 by 4.').matched,true);
});
test('seat results distinguish procedural and conceptual work and retain the first response',()=>{
 const b=new Map();
 for(const r of [null,{}, {seat:-1,total:53,model:1},{seat:1,total:NaN,model:0},{seat:0,total:10,model:4}]) assert.equal(record(b,r),false);
 for(const [seat,total,model] of [[0,53,0],[1,54,1],[2,35,1]])assert.ok(record(b,{seat,total,model}));
 assert.equal(record(b,{seat:0,total:53,model:1}),false);
 assert.ok(b.get(0).number&&!b.get(0).structure);
 assert.ok(!b.get(2).number&&b.get(2).structure);
 assert.deepEqual(summary(b,6),{total:3,both:1,pending:3});
});
test('missingness and secondary measures can reverse a pilot decision',()=>{
 const d=(wins,missing=10,quiz=1,time=3)=>decide({wins,missing,quiz,time});
 assert.ok(d(58).observed>10);assert.equal(d(58).lower,8);assert.equal(d(58).upper,18);
 assert.equal(d(58).action,'Collect missing attempts');
 assert.equal(d(60,0,0).action,'Review the next-day task');
 assert.equal(d(60,0,2,4).action,'Shorten the interruption');
 assert.equal(d(60).action,'Review for a larger pilot');
 assert.equal(d(49).action,'Revise the intervention');
});