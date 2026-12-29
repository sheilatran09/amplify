import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { count, question, answer, diagnose, filmFor, needsHelp, metrics, cost, tieAt } from '../src/engine.js';
import { stepBeam, stepFall, targetAngle } from '../src/physics.js';

const films = JSON.parse(readFileSync(new URL('../src/films.json', import.meta.url)));
const all = [0, 1].flatMap(v => Array.from({ length: count }, (_, i) => question(i, v)));
const find = (id, v = 0) => all.find(q => q.id === id && q.version === v);

test('every answer is correct in both versions', () => {
  assert.deepEqual(all.map(answer), [80, 90, 6, 7, 8, 102, 100, 4, 10, 5]);
  for (const q of all.filter(q => ['tie', 'cheaper'].includes(q.id))) assert.ok(Number.isInteger(tieAt(q.a, q.b)));
  for (const q of all.filter(q => ['cheaper', 'transfer'].includes(q.id))) {
    const n = answer(q);
    assert.ok(cost(q.b, n) < cost(q.a, n)); assert.ok(cost(q.b, n - 1) >= cost(q.a, n - 1));
  }
});

test('the second version always has a different answer or different prices', () => {
  for (let i = 0; i < count; i++) assert.notDeepEqual(question(i, 0).a, question(i, 1).a);
});

test('common mistakes get their own reason in every version', () => {
  for (const q of all.filter(q => q.gym)) {
    const g = q[q.gym];
    assert.equal(diagnose(q, g.per * q.visits).code, q.id==='cost-a' && !q.version ? 'multiple-paths':'forgot-join');
    assert.equal(diagnose(q, (g.join + g.per) * q.visits).code, 'join-every-visit');
    assert.equal(diagnose(q, g.per + g.join * q.visits).code, 'swapped');
  }
  for (const q of all.filter(q => q.gym)) {
    assert.equal(diagnose(q, cost(q[q.gym === 'a' ? 'b' : 'a'], q.visits)).code, 'wrong-gym');
    assert.equal(diagnose(q, q[q.gym].join).code, 'join-only');
  }
  assert.equal(diagnose(find('tie'), 110).code, 'dollars');
  assert.equal(diagnose(find('tie'), 30).code, 'join-gap');
  assert.equal(diagnose(find('transfer'), 7.67).say, 'That is where the costs meet. Can you make part of a visit?');
  for (const q of all.filter(q => q.id === 'transfer')) assert.ok(!Number.isInteger(tieAt(q.a, q.b)));
  for (const q of all.filter(q => q.id === 'cheaper')) {
    assert.equal(diagnose(q, tieAt(q.a, q.b)).code, 'tie-is-not-cheaper');
    assert.equal(diagnose(q, answer(q) + 1).code, 'not-first');
  }
  assert.equal(diagnose(find('tie'), 2.5).code, 'not-whole');
});

test('no hint gives away the final answer', () => {
  for (const q of all) for (let v = 0; v <= 200; v++) {
    const r = diagnose(q, v); if (r.ok || !q.gym) continue;
    assert.ok(!r.say.includes(String(answer(q))), r.say);
  }
});

test('the film follows the mistake', () => {
  assert.equal(filmFor(find('cost-a'), 'forgot-join'), 'start');
  assert.equal(filmFor(find('cheaper'), 'compare'), 'tie');
  assert.equal(filmFor(find('cheaper'), ''), 'cheaper');
  assert.equal(filmFor(find('cheaper'), 'tie-is-not-cheaper'), 'cheaper');
});

const wrong = (idea, q = 'cheaper') => ({ name: 'answered', q, idea, ok: false, code: 'compare' });
test('help appears at the limit, for that question only, then resets', () => {
  assert.equal(needsHelp([wrong('cross'), wrong('cross', 'tie')], 'cheaper', 2), false);
  const log = [wrong('cross'), wrong('cross')];
  assert.equal(needsHelp(log, 'cheaper', 2), true);
  log.push({ name: 'help_shown', q: 'cheaper', idea: 'cross' });
  assert.equal(needsHelp(log, 'cheaper', 2), false);
  assert.equal(needsHelp([{ name: 'answered', q: 'tie', ok: false, code: 'invalid' }], 'tie', 1), false);
});

test('recovery counts only a correct answer to the new numbers, within two tries', () => {
  const log = v => [wrong('cross'), { name: 'help_shown', q: 'cheaper' }, { name: 'film_finished' }, { name: 'retry_started', q: 'cheaper' }, { ...wrong('cross'), version: v }, { name: 'answered', q: 'cheaper', ok: true, code: 'correct', version: v }];
  assert.deepEqual(metrics(log(1)), { tried: 1, solved: 1, first: 0, offers: 1, helped: 1, recovered: 1, finished: 1 });
  assert.equal(metrics(log(0)).recovered, 0);
});

test('dismissed help is an offer, while an assisted first submission is never an unaided success', () => {
  const offer = { name: 'help_shown', q: 'tie' };
  const log = [offer, { name: 'film_skipped', q: 'tie' }];
  assert.equal(metrics(log).helped, 0);
  log.push(offer, { name: 'film_finished', q: 'tie' }, { name: 'retry_started', q: 'tie' });
  assert.equal(metrics(log).helped, 1);
  assert.equal(metrics(log).recovered, 0);
  log.push({ name: 'answered', q: 'tie', ok: true, version: 1 });
  assert.deepEqual(metrics(log), { tried: 1, solved: 1, first: 0, offers: 2, finished: 1, helped: 1, recovered: 1 });
});

test('replays cannot reset a retry window or count a successful retry twice', () => {
  const start = [{ name: 'help_shown', q: 'tie' }, { name: 'retry_started', q: 'tie' }];
  const miss = { ...wrong('cross', 'tie'), version: 1 };
  const correct = { ...miss, ok: true, code: 'correct' };
  const log = [...start, miss, { ...miss, code: 'invalid' }, ...start, { ...correct, q: 'cheaper', version: 0 }];
  assert.deepEqual(metrics([...log, correct]), { tried: 2, solved: 2, first: 1, offers: 2, finished: 0, helped: 1, recovered: 1 });
  assert.equal(metrics([...log, miss, ...start, correct]).recovered, 0);
});

test('the scale rests level only when costs tie, and the heavier side sinks', () => {
  const rest = d => { const b = { angle: .1, speed: 0 }; for (let i = 0; i < 2400; i++) stepBeam(b, d, 1 / 240); return b.angle; };
  assert.equal(targetAngle(0), 0); assert.ok(Math.abs(rest(0)) < 1e-4);
  assert.ok(rest(5) > .03); assert.ok(rest(-30) < -.1);
});

test('a falling block comes to rest on the block below it', () => {
  const b = { y: 3, speed: 0 }; for (let i = 0; i < 1200; i++) stepFall(b, .5, 1 / 240);
  assert.equal(b.y, .5); assert.equal(b.landed, true);
});

test('every film has a file, four chapters and captions that match its script', () => {
  for (const [key, film] of Object.entries(films)) {
    assert.ok(statSync(new URL(`../public/video/${key}.mp4`, import.meta.url)).size > 1e6);
    assert.equal(film.chapters.length, 4); assert.ok(film.length < 75);
    const vtt = readFileSync(new URL(`../public/video/${key}.vtt`, import.meta.url), 'utf8');
    const es = readFileSync(new URL(`../public/video/${key}.es.vtt`, import.meta.url), 'utf8');
    assert.equal(es.match(/-->/g).length, vtt.match(/-->/g).length);
    const words = vtt.split('\n').filter(l => l && l !== 'WEBVTT' && !l.includes('-->')).join(' ');
    assert.equal(words, film.lines.join(' '));
  }
});

test('a shared answer invites a strategy and a copied film answer fails transfer',()=>{
 const q=question(0);
 assert.equal(q.a.per*q.visits,q.a.join+q.visits*q.b.per);
 assert.equal(diagnose(q,60).code,'multiple-paths');
 for(const version of [0,1]){
  assert.equal(diagnose(question(4,version),answer(question(3,version))).ok,false);
 }
 assert.equal(metrics([{name:'strategy_selected',code:'rates'}]).tried,0);
});
