import { mountExhibit } from './exhibit.js';
import { mountPaths } from './rebuild.js';
import '@fontsource-variable/lexend';
import './style.css';
import './gallery.js';
import { count, question, diagnose, needsHelp, filmFor, metrics, cost } from './engine.js';
import films from './films.json';
import { reveal, webgl, calm } from './motion.js';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search), student = params.get('view') === 'student';
if (student) document.documentElement.classList.add('student');
reveal();
if(!student)mountExhibit(webgl);

/* ---------- 3D, loaded after the text so the page is readable at once ---------- */
let scale = null;
const visitBlocks = (side, g, n) => [{ id: `${side}join`, label: `$${g.join} join`, value: g.join, kind: 'join' },
  ...Array.from({ length: n }, (_, i) => ({ id: `${side}${i}`, label: `$${g.per}`, value: g.per, kind: 'visit' }))];
if (webgl) document.fonts.load('800 92px "Lexend Variable"', '$20 join 15n').then(async () => {
  const { Scale3D } = await import('./scale3d.js');
  scale = new Scale3D($('scale'), { calm }); drawStage();
  const story = new Scale3D($('story3d'), { calm });
  const J = (id, label, value) => ({ id, label, value, kind: 'join' }), V = (id, label, value, show) => ({ id, label, value, kind: 'visit', show });
  const five = (id, label, make) => Array.from({ length: 5 }, (_, i) => make(id + i, label, 6, 12));
  const steps = [
    [[J('aj', '$20 join', 20), V('ax', '15n', 90)], [J('bj', '$50 join', 50), V('bx', '10n', 60)]],
    [[J('aj', '$20 join', 20), V('ax', '5n', 30)], [J('bj', '$50 join', 50)]],
    [[V('ax', '5n', 30, 60)], [{ ...J('bj', '30', 30), show: 60 }]],
    [five('an', 'n', V), five('bn', '6', (id, label, value, show) => ({ id, label, value, show, kind: 'join' }))],
    [[J('aj', '$20', 20), V('ay', '15 × 6', 90)], [J('bj2', '$50', 50), V('by', '10 × 6', 60)]],
  ];
  let shown = -1;
  const go = i => { if (i !== shown) { shown = i; story.set(...steps[i]); document.querySelectorAll('.step').forEach((s, k) => s.classList.toggle('on', k === i)); } };
  go(0);
  const stepsOnPage=[...document.querySelectorAll('.step')];
  let pending=false;
  function nearest(){
    pending=false;
    const target=innerHeight*(innerWidth<=860?.76:.5);
    let distance=Infinity,chosen=0;
    stepsOnPage.forEach((s,i)=>{
      const r=s.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-target);
      if(d<distance){distance=d;chosen=i}
    });
    if(distance<innerHeight)go(chosen);
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(nearest)}}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);schedule();
}).catch(() => { document.documentElement.classList.add('flat'); if (way === 'scale') { way = 'table'; drawStage(); } });
else document.documentElement.classList.add('flat');

/* ---------- lesson ---------- */
let at = 0, version = 0, solved = false, visits = 1, way = webgl ? 'scale' : 'table', limit = [1, 2, 3].includes(Number(params.get('after'))) ? Number(params.get('after')) : 2, events = [], started = Date.now(), film = null, played = false, finished = false, lastCode = '', tapped = -1e3;
const justTapped = () => performance.now() - tapped < 450;
const q = () => question(at, version);
function track(name, data = {}) { events.push({ name, t: Math.round((Date.now() - started) / 1000), ...data }); drawData(); }

let clearRebuild;
function drawQuestion() {
  if(student){$('membership').pause();$('cinema').hidden=true;}
  clearRebuild?.(); clearRebuild=null; $('rebuild').replaceChildren();
  const x = q();
  $('dots').innerHTML = Array.from({ length: count }, (_, i) => `<i class="${i < at || (i === at && solved) ? 'done' : i === at ? 'now' : ''}"></i>`).join('');
  $('dots').setAttribute('aria-label', `Question ${at + 1} of ${count}`);
  $('prices').innerHTML = [x.a, x.b].map(g => `<div><b>${g.name}</b><span>$${g.join}</span> to join<br><span>$${g.per}</span> a visit</div>`).join('');
  $('help').hidden = solved; $('done').hidden = !(solved && at === count - 1);
  if (student) {
    $('predict').hidden = $('done').hidden;
    if (!$('predict').hidden) import('./lab.js');
  }
  $('fresh').hidden = version === 0; $('ask').textContent = x.ask;
  $('next').hidden = !solved || at === count - 1; $('check').disabled = solved;
  drawStage();
}

function drawStage() {
  const x = q(), { a, b } = x, locked = x.id === 'transfer' && !solved, totals = (at > 1 || solved) && !locked, n = visits, max = 10;
  $('locked').hidden = !locked; $('tools').hidden = locked;
  document.querySelectorAll('#ways button').forEach(k => k.setAttribute('aria-pressed', k.dataset.w === way));
  $('n').value = n; $('nl').textContent = n;
  $('scalebox').hidden = way !== 'scale'; $('stage').hidden = way === 'scale';
  const ca = cost(a, n), cb = cost(b, n);
  $('read').textContent = totals ? `${a.name} $${ca}, ${b.name} $${cb}. ${ca === cb ? `${way === 'scale' ? 'Level: they' : 'They'} cost the same.` : `${ca > cb ? a.name : b.name} costs more${way === 'scale' ? ', so its side goes down' : ''}.`}` : way === 'scale' ? 'Yellow is the join fee. Each blue block is one visit.' : 'Change the visits to see each cost grow.';
  if (scale) { scale.setNames([a.name, b.name]); scale.set(visitBlocks(`${at}-${version}a`, a, n), visitBlocks(`${at}-${version}b`, b, n)); }
  if (way === 'table') {
    const rows = Array.from({ length: n + 1 }, (_, i) => i), cell = (g, v) => totals ? `$${cost(g, v)}` : `${g.join} + ${g.per} × ${v}`;
    $('stage').innerHTML = `<table><thead><tr><th>Visits</th><th>${a.name}</th><th>${b.name}</th></tr></thead><tbody>${rows.map(v => `<tr><td>${v}</td><td>${cell(a, v)}</td><td>${cell(b, v)}</td></tr>`).join('')}</tbody></table>`;
  } else if (way === 'graph') {
    const top = Math.max(cost(a, max), cost(b, max)), X = v => 44 + v * 36, Y = c => 290 - c / top * 240;
    $('stage').innerHTML = `<svg viewBox="-14 0 440 336" role="img" aria-label="Graph of ${a.name} and ${b.name} up to ${n} visits">${Array.from({ length: 6 }, (_, i) => `<path d="M${X(i * 2)} 40V290" class="grid"/><text x="${X(i * 2)}" y="310" text-anchor="middle">${i * 2}</text>`).join('')}${[0, 50, 100, 150].filter(c => c <= top).map(c => `<path d="M44 ${Y(c)}H404" class="grid"/><text x="38" y="${Y(c) + 5}" text-anchor="end">$${c}</text>`).join('')}<text x="224" y="328" text-anchor="middle">visits</text>${[[a, 'coral'], [b, 'blue']].map(([g, c]) => `<path class="line ${c}" d="M${X(0)} ${Y(g.join)}L${X(n)} ${Y(cost(g, n))}"/><circle class="dot ${c}" cx="${X(n)}" cy="${Y(cost(g, n))}" r="8"/>`).join('')}<text x="44" y="22" class="coral">${a.name}${totals ? ` $${ca}` : ''}</text><text x="404" y="22" text-anchor="end" class="blue">${b.name}${totals ? ` $${cb}` : ''}</text></svg>`;
  }
}

function drawData() {
  const m = metrics(events);
  [[`${m.solved}/${count}`, 'k1'], [`${m.first}/${m.tried}`, 'k2'], [`${m.finished}/${m.offers}`, 'k3'], [`${m.recovered}/${m.helped}`, 'k4']].forEach(([v, id]) => {
    if ($(id).textContent !== v) { $(id).textContent = v; $(id).classList.remove('pop'); void $(id).offsetWidth; $(id).classList.add('pop'); }
  });
  $('log').innerHTML = events.length ? events.slice().reverse().map(e => `<li><span>${e.t}s</span> ${[e.name, e.q, e.code, e.version ? 'new numbers' : ''].filter(Boolean).join(' · ')}</li>`).join('') : '<li>Answer a question to see events arrive.</li>';
}
const say = (text, kind = '') => { $('say').textContent = text; $('say').className = kind; };

/* ---------- films: the browser's own player, so sound, captions, speed and full screen all work ---------- */
function openFilm(key, reason) {
  // The prediction refers to the film's numbers. It never scores the live item.
  const [challenge,answers,correct,why]={
    start:['A friend signs up but misses practice. How much do they still owe Gym A?', ['Zero','$20','$35'],1,'Signing up costs $20 even with zero visits.'],
    tie:['The gap starts at $30 and shrinks by $5 per visit. When does it close?', ['Visit 5','Visit 6','Visit 7'],1,'Six $5 differences erase the $30 gap.'],
    cheaper:['The teams tie at six visits. Who saves money on the seventh?', ['Gym A','Gym B','Still tied'],1,'Gym B adds $10 while Gym A adds $15. That puts B ahead by $5.']
  }[key];
  $('callIt').textContent='Call it before the reveal. '+challenge;
  $('betResult').textContent='';
  $('bets').replaceChildren(...answers.map((s,i)=>{
    const btn=document.createElement('button');btn.className='btn alt';btn.textContent=s;
    btn.onclick=()=>{$('betResult').textContent=(i===correct?'You called it! ':'Check the replay. ')+why};
    return btn;
  }));
  film = key; played = finished = false; const f = films[key], v = $('player'), base = `${import.meta.env.BASE_URL}video/${key}`;
  $('ft').textContent = f.title; $('fq').textContent = `Your question: ${q().ask}`; $('film').hidden = false; $('bigplay').hidden = false; $('tryit').textContent = 'Keep trying without it'; $('tryit').className = 'btn alt';
  v.innerHTML = `<source src="${base}.mp4" type="video/mp4"><track kind="captions" srclang="en" label="English" src="${base}.vtt" default><track kind="captions" srclang="es" label="Español (draft)" src="${base}.es.vtt">`;
  v.poster = `${base}.jpg`; if (!v.dataset.set) { v.volume = .9; v.dataset.set = '1'; } v.load();
  $('chapters').innerHTML = f.chapters.map(c => `<button type="button" data-t="${c.start}">${c.name}</button>`).join('');
  $('script').textContent = f.lines.join(' ');
  track('help_shown', { q: q().id, idea: q().idea, code: `${key} (${reason})` });
  $('bigplay').focus({ preventScroll: true });
  $('film').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
}
function closeFilm(fresh) {
  if (!film) return;
  if (!finished) track('film_skipped', { q: q().id, idea: q().idea });
  $('player').pause(); film = null; $('film').hidden = true;
  if (fresh && !solved && !played) $('ans').focus();
  if (fresh && !solved && played) {
    if (version === 0) {
      version = 1;
      track('retry_started', { q: q().id, idea: q().idea, version });
    }
    visits = 1; say(''); $('ans').value = ''; drawQuestion(); $('ans').focus();
  }
}
$('bigplay').onclick = () => { $('player').play().catch(() => say('The film could not start. Read the transcript, or try again.', 'no')); };
$('player').addEventListener('play', () => { played = true; if (document.activeElement === $('bigplay')) $('player').focus({ preventScroll: true }); $('bigplay').hidden = true; $('tryit').textContent = 'Try new numbers'; $('tryit').className = 'btn'; });
$('player').addEventListener('error', e => { if (e.target.tagName === 'TRACK') return; const lost = document.activeElement === $('bigplay'); $('bigplay').hidden = true; $('fq').textContent = 'The film did not load. Read the transcript below, then try new numbers.'; $('film').querySelector('details').open = true; played = true; $('tryit').textContent = 'Try new numbers'; if (lost) $('tryit').focus(); }, true);
$('player').addEventListener('ended', () => { if (!finished) { finished = true; track('film_finished', { q: q().id, idea: q().idea }); } $('tryit').classList.add('ready'); });
$('player').addEventListener('timeupdate', () => {
  if (!film) return; const t = $('player').currentTime, c = films[film].chapters;
  $('chapters').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', t >= c[i].start && t < (c[i + 1]?.start ?? 1e9)));
});
$('chapters').onclick = e => { const b = e.target.closest('button'); if (b) { $('player').currentTime = Number(b.dataset.t); $('player').play().catch(() => {}); } };
$('tryit').onclick = () => { $('tryit').classList.remove('ready'); closeFilm(true); };

$('form').onsubmit = e => {
  e.preventDefault(); if (solved || justTapped()) return; tapped = performance.now();
  if (film && played) { say('Close the film first. Then try the new numbers.', 'no'); return; }
  const x = q(), raw = $('ans').value, r = diagnose(x, raw === '' ? NaN : Number(raw));
  if (r.code==='multiple-paths' && !$('rebuild').childElementCount) {
    clearRebuild=mountPaths($('rebuild'),code=>track('strategy_selected',{q:x.id,code,version}));
    if(student){
      $('cinema').hidden=false;
      const link=document.createElement('a');
      link.href='#cinema';link.textContent='Watch the 24-second example ↓';
      $('rebuild').append(link);
    }
    $('rebuild').querySelector('button').focus();
  }
  track('answered', { q: x.id, idea: x.idea, ok: r.ok, code: r.code, version });
  if (r.ok) {
    solved = true; closeFilm(false); if (!x.gym) visits = Number(raw); else visits = x.visits; drawQuestion();
    say(at === count - 1 ? 'Yes. You solved a new situation with the same idea.' : r.say, 'yes'); $('lesson').classList.remove('win'); void $('lesson').offsetWidth; $('lesson').classList.add('win');
    const go = at < count - 1 ? $('next') : $('again');
    go.focus({ preventScroll: true }); setTimeout(() => { const r = go.getBoundingClientRect(); if (r.top < 100 || r.bottom > innerHeight) go.scrollIntoView({ behavior: 'instant', block: 'center' }); }, 60);
  } else { say(r.say, 'no'); lastCode = r.code; if (!film && needsHelp(events, x.id, limit)) { track('help_eligible', { q: x.id, idea: x.idea }); openFilm(filmFor(x, r.code), 'offered'); } }
};
$('next').onclick = () => { tapped = performance.now(); at += 1; version = 0; lastCode = ''; solved = false; visits = 1; $('ans').value = ''; say(''); drawQuestion(); $('ans').focus({ preventScroll: true }); };
$('help').onclick = () => { if (!film && !justTapped()) openFilm(filmFor(q(), lastCode), 'asked'); };
$('ways').onclick = e => { const b = e.target.closest('button'); if (b) { way = b.dataset.w; track('way_chosen', { code: way }); drawStage(); } };
const setVisits = v => { visits = Math.max(0, Math.min(10, v)); drawStage(); };
$('n').oninput = e => setVisits(Number(e.target.value)); $('less').onclick = () => setVisits(visits - 1); $('more').onclick = () => setVisits(visits + 1);
$('limit').value = limit; $('limit').onchange = e => { limit = Number(e.target.value); };
const link = () => { const u = new URL(location.href); u.search = `?view=student&after=${limit}`; u.hash = ''; return u.href; };
$('share').onclick = async () => { try { await navigator.clipboard.writeText(link()); $('shared').textContent = 'Copied. Students see only the lesson, with your setting.'; } catch { $('shared').textContent = link(); } };
$('again').onclick = () => $('reset').click();
$('reset').onclick = () => { closeFilm(false); at = version = 0; lastCode = ''; solved = false; visits = 1; events = []; started = Date.now(); $('ans').value = ''; say(''); drawQuestion(); drawData(); $('lesson').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); $('ans').focus({ preventScroll: true }); };
$('form').addEventListener('keydown', e => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); });
drawQuestion(); drawData();

if (!student) import('./lab.js');

if (!student) import('./coach.js').then(({coach})=>coach('algebra'));

// A short visual explanation is separate from the narrated intervention.
const shortFilm=$('membership'), pauseChoice=$('predictPause'), cueText=$('pausePrompt');
const scenes=[...document.querySelectorAll('#cinema [data-scene]')];
let waiting=false, pausedOnce=false;
function chapter(){
  const t=shortFilm.currentTime;
  scenes.forEach((b,i)=>b.setAttribute('aria-current',String(t>=i*4 && (i===scenes.length-1||t<(i+1)*4))));
  if(t<12){$('overtime').hidden=true;$('extraFeedback').textContent='';pausedOnce=false;cueText.textContent=''}
  if(pauseChoice.checked && !pausedOnce && t>=14.4 && t<16 && !shortFilm.paused && !shortFilm.seeking){
    pausedOnce=true;shortFilm.pause();
    cueText.textContent='What would you still owe with zero visits? Press play to check.';
  }
}
shortFilm.addEventListener('timeupdate',chapter);
shortFilm.addEventListener('ended',()=>{
  $('overtime').hidden=false;
  cueText.textContent='Try the fifth Friday challenge.';
});
for(const button of document.querySelectorAll('[data-extra]')){
  button.onclick=()=>{
    $('extraFeedback').textContent={
      15:'Yes. One more visit adds $15. Your total goes from $80 to $95.',
      35:'The $20 joining fee is already on your receipt. Which charge repeats?',
      95:'That’s the five-visit total. How much of that is new since Friday four?'
    }[button.dataset.extra];
  };
}
shortFilm.addEventListener('play',()=>{cueText.textContent=''});
shortFilm.addEventListener('loadedmetadata',()=>{
  if(waiting!==false){shortFilm.currentTime=waiting;waiting=false}
});
for(const b of scenes)b.addEventListener('click',()=>{
  const t=Number(b.dataset.scene);pausedOnce=t>=16;
  if(shortFilm.readyState)shortFilm.currentTime=t;
  else waiting=t;
  shortFilm.play().catch(()=>{cueText.textContent='Use the video controls or open the MP4 below.'});
});
document.addEventListener('play',e=>{
  if(e.target instanceof HTMLVideoElement){
    for(const video of document.querySelectorAll('video'))if(video!==e.target)video.pause();
  }
},true);
chapter();
