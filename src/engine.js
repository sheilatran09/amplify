// Lesson rules. There is no page code here, so every rule can be tested on its own.

export const cost = (gym, visits) => gym.join + gym.per * visits;
export const tieAt = (a, b) => (b.join - a.join) / (a.per - b.per);

const pair = (name, aj, ap, bj, bp, visits) => ({
  a: { name: `${name} A`, join: aj, per: ap }, b: { name: `${name} B`, join: bj, per: bp }, visits,
});

// The last question is a real transfer: its costs meet between two visits, so "tie plus one" does not work.
// Each question has two versions. After help, the student gets the second one,
// so a right answer shows understanding and not a number copied from the film.
const bank = [
  { id: 'cost-a', idea: 'start', gym: 'a', sets: [pair('Gym', 20, 15, 50, 10, 4), pair('Gym', 30, 12, 60, 8, 6)] },
  { id: 'cost-b', idea: 'start', gym: 'b', sets: [pair('Gym', 20, 15, 50, 10, 4), pair('Gym', 25, 20, 40, 15, 4)] },
  { id: 'tie', idea: 'cross', sets: [pair('Gym', 20, 15, 50, 10), pair('Gym', 15, 10, 35, 5)] },
  { id: 'cheaper', idea: 'cross', sets: [pair('Gym', 20, 15, 50, 10), pair('Gym', 15, 9, 33, 7)] },
  { id: 'transfer', idea: 'cross', sets: [pair('Park', 10, 8, 33, 5), pair('Park', 12, 9, 30, 5)] },
];
export const count = bank.length;

const ask = {
  'cost-a': q => `Your friends climb once a week. What will you pay at ${q.a.name} for ${q.visits} visits, including sign-up?`,
  'cost-b': q => `Check the other climbing gym. How much should you budget for ${q.visits} visits at ${q.b.name}, including sign-up?`,
  tie: () => 'Your group is split between gyms. At how many visits would you pay the same at either one?',
  cheaper: q => `${q.b.name} costs more at first. What is the first number of visits where ${q.b.name} costs less?`,
  transfer: q => `Switch to skate parks for summer. What is the first number of visits where ${q.b.name} costs less than ${q.a.name}?`,
};

export function question(index, version = 0) {
  const { sets, ...rest } = bank[index];
  const q = { ...rest, ...sets[version], version };
  return { ...q, ask: ask[q.id](q) };
}

export function answer(q) {
  if (q.gym) return cost(q[q.gym], q.visits);
  const tie = tieAt(q.a, q.b);
  return q.id === 'tie' ? tie : Math.floor(tie) + 1;
}

const miss = (code, say) => ({ ok: false, code, say });
const visitsWord = n => `${n} ${n === 1 ? 'visit' : 'visits'}`;

// Turn a wrong answer into the most likely reason for it.
export function diagnose(q, value) {
  if (!Number.isFinite(value) || value < 0) return miss('invalid', 'Enter a number that is zero or more.');
  if (value === answer(q)) return { ok: true, code: 'correct', say: 'Yes, that works.' };

  if (q.gym) {
    const g = q[q.gym];
    const other = q[q.gym === 'a' ? 'b' : 'a'];
    if (value === g.per*q.visits && value === g.join+other.per*q.visits)
      return miss('multiple-paths','Not yet. Which one looks like what you did?');
    if (value === g.per * q.visits) return miss('forgot-join', `$${value} pays for the ${visitsWord(q.visits)}. Now add the cost to join.`);
    if (value === g.join) return miss('join-only', `Yes, it costs $${value} to join. Now add the ${visitsWord(q.visits)}.`);
    if (value === cost(other, q.visits)) return miss('wrong-gym', `That is the cost for ${other.name}. The question asks about ${g.name}.`);
    if (value === cost({ join: g.join, per: other.per }, q.visits)) return miss('wrong-rate', `The $${g.join} fee is right. Check the visit price for ${g.name}.`);
    if (value === (g.join + g.per) * q.visits) return miss('join-every-visit', 'That pays the join fee on every visit. How many times do you pay it?');
    if (value === g.per + g.join * q.visits) return miss('swapped', 'Which price do you pay once? Which do you pay every visit?');
    if (value === g.join + g.per) return miss('one-visit', `That is the cost after 1 visit. We need ${q.visits}.`);
    return miss('other', 'Not yet. Start with the join fee, then add the visits one at a time.');
  }

  const tie = tieAt(q.a, q.b), n = answer(q);
  if ([cost(q.a, n), cost(q.b, n), cost(q.a, tie)].includes(value)) return miss('dollars', 'That looks like dollars. The question asks for visits.');
  if (value === q.b.join - q.a.join) return miss('join-gap', 'That is the difference in join fees. How much smaller does it get each visit?');
  if (!Number.isInteger(value)) return miss('not-whole', Math.abs(value - tie) < .1 ? 'That is where the costs meet. Can you make part of a visit?' : 'Visits are whole numbers.');
  const a = cost(q.a, value), b = cost(q.b, value);
  const compare = `At ${visitsWord(value)}, ${q.a.name} costs $${a} and ${q.b.name} costs $${b}.`;
  if (q.id !== 'tie' && a === b) return miss('tie-is-not-cheaper', `${compare} Same price. The question asks when ${q.b.name} costs less.`);
  if (q.id !== 'tie' && b < a) return miss('not-first', `${compare} That is cheaper, but is it the first time?`);
  if (q.id !== 'tie' && value === Math.floor(tie)) return miss('rounded-down', `Close. Work out both costs at ${visitsWord(value)}. Which one costs less?`);
  if (q.id === 'transfer') return miss('compare', `Not yet. Write a cost for each park. When are they equal?`);
  return miss('compare', `${compare} ${b > a ? 'Try more visits.' : 'Try fewer visits.'}`);
}

// Pick the film that matches the mistake, not only the topic.
export function filmFor(q, code) {
  if (q.idea === 'start') return 'start';
  return q.id === 'tie' || code === 'compare' || code === 'join-gap' ? 'tie' : 'cheaper';
}

// Offer help once a student has missed the same question `limit` times since the last help on it.
export function needsHelp(events, q, limit) {
  let misses = 0;
  for (const e of events) {
    if (e.q !== q) continue;
    if (e.name === 'help_shown') misses = 0;
    if (e.name === 'answered' && !e.ok && e.code !== 'invalid') misses += 1;
  }
  return misses >= limit;
}

// Each film offer is a completion opportunity. Each question can start a fresh item only once.
export function metrics(events) {
  const seen = new Set(), solved = new Set(), fresh = new Map(), recovered = new Set();
  let first = 0, offers = 0, finished = 0;
  for (const e of events) {
    if (e.name === 'help_shown') offers++;
    if (e.name === 'film_finished') finished++;
    if (e.name === 'retry_started' && !fresh.has(e.q)) fresh.set(e.q, 0);
    if (e.name !== 'answered' || e.code === 'invalid') continue;
    if (!seen.has(e.q) && e.ok && e.version === 0) first++;
    seen.add(e.q);
    if (e.ok) solved.add(e.q);
    if (e.version !== 1 || !fresh.has(e.q)) continue;
    const attempt = fresh.get(e.q) + 1;
    fresh.set(e.q, attempt);
    if (e.ok && attempt <= 2) recovered.add(e.q);
  }
  return { tried: seen.size, solved: solved.size, first, offers, finished,
    helped: fresh.size, recovered: recovered.size };
}
