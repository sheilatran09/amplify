import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {lesson as primary} from '../src/primary.js';
import {lesson as calculus,slope} from '../src/calculus.js';
for (const [key,l] of Object.entries({primary,calculus})) {
 test(key+' · film, chapters and animations agree',()=>{
  const read=ext=>fs.readFileSync(new URL('../public/video/'+key+'.'+ext,import.meta.url));
  const cues=JSON.parse(read('json')), captions=read('vtt').toString();
  assert.equal(cues.length,5);assert.equal(cues[0],0);assert.equal(l.scenes.length,4);
  const movie=read('mp4');
  for(const track of ['avc1','mp4a','soun']) assert.ok(movie.includes(track));
  assert.ok(movie.indexOf('moov')>0 && movie.indexOf('moov')<movie.indexOf('mdat'));
  assert.match(captions,key==='primary'?/Pip/:/velocity/);
  const times=[...captions.matchAll(/^(\d\d):(\d\d):(\d\d\.\d+) -->/gm)].map(m=>3600*m[1]+60*m[2]+Number(m[3]));
  assert.ok(times.length>=9);
  assert.ok(times.every((t,i)=>t<cues[4]&&(!i||t>times[i-1])));
  assert.ok(read('jpg').length>10000);assert.notEqual(l.answer,l.wrong);
  l.scenes.forEach((scene,i)=>{
    assert.ok(cues[i+1]>cues[i]);assert.ok(scene.spoken.length>10);assert.ok(times.some(t=>t>=cues[i]&&t<cues[i+1]));
    for (const t of [0,.5,1]){
      const svg={setAttribute(){}};
      l.draw(svg,i,t);
      assert.doesNotMatch(svg.innerHTML,/NaN|Infinity|undefined/);
      if(key==='primary')assert.equal((svg.innerHTML.match(/data-star=/g)||[]).length,13);
    }
  });
 });
}
test('independent items use different numbers',()=>{
 assert.equal(primary.answer,8+5);assert.equal(primary.transfer.answer,9+5);
 assert.equal(calculus.answer,2*3);assert.equal(calculus.transfer.answer,4*4);
 for(const h of [-3,-1,-.05,.05,1,2])assert.ok(Math.abs(slope(h)-((3+h)**2-9)/h)<1e-9);
});