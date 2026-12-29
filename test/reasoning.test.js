import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, examples, corpusSize } from '../src/reasoning.js';

test('teacher examples distinguish three hypotheses per topic and one abstention',()=>{
  const labels={
    primary:['Counting the starting number','Losing track of the group','Regrouping at ten'],
    algebra:['Left out the join fee','Paid the join fee every visit','Swapped the two prices'],
    calculus:['Interval average','Position and velocity','Power rule step']
  };
  for(const [topic,expected] of Object.entries(labels)){
    const rows=examples[topic].map(text=>classify(topic,text));
    assert.deepEqual(rows.slice(0,3).map(row=>row.label),expected);
    assert.deepEqual(rows.map(row=>row.matched),[true,true,true,false]);
    for(const row of rows) {
      assert.ok(row.prompt && row.evidence);
      assert.doesNotMatch(row.prompt,/\b(13|80|6|thirteen|eighty|six)\b/i);
    }
  }
});

test('operator variants and word numbers support the same suggestion',()=>{
  for(const text of ['4 × 15','15x4','I multiplied four by fifteen','15 * 4'])
    assert.equal(classify('algebra',text).label,'Left out the join fee');
  for(const text of ['9 / 3','9 ÷ 3','I divided nine by three'])
    assert.equal(classify('calculus',text).label,'Interval average');
});

test('abstain on ambiguity, negation, unknown inputs or very little evidence',()=>{
  for(const [topic,text] of [
    ['primary','I did not count eight as the first step'],
    ['algebra','I didn’t multiply by 4 and 15'],
    ['calculus','I never used average velocity'],
    ['calculus','I used average velocity or I dropped the exponent'],
    ['algebra','I added the joining fee every visit and I swapped the rate and fee'],
    ['primary','I counted'],['primary','12'],['algebra','60'],['calculus','3'],
    ['primary','I really like building model planes.'],['primary',''],
    ['unknown','15 × 4'],['calculus',null],['primary','a'.repeat(501)]
  ]) assert.equal(classify(topic,text).matched,false,text);
});

test('output does not repeat arbitrary student input',()=>{
  const name='Alexandra';
  const result=classify('algebra',name+' multiplied fifteen by four');
  assert.ok(!JSON.stringify(result).includes(name));
});

test('public example counts track the current training corpus',()=>assert.equal(corpusSize,12+14+15));
