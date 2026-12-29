import { cost, question, diagnose, filmFor } from './engine.js';
import films from './films.json';
import { webgl, calm } from './motion.js';

const el = id => document.getElementById(id);

// Both visualizations use the exact same inputs as the feedback.
function experiment() {
  const fees = [50, 55, 58];
  const a = { join: 20, per: 15 }, b = { join: 50, per: 10 };
  let model, round = 0, visits = 6, prediction, timer;
  const buttons = [...el('choices').children];
  function render() {
    const totals = [cost(a, visits), cost(b, visits)];
    el('visitCount').textContent = visits + ' visits';
    el('aTotal').textContent = '$' + totals[0];
    el('bTotal').textContent = '$' + totals[1];
    el('bars').querySelectorAll('i').forEach((bar,i) => bar.style.height = [a,b][i].per * visits / 145 * 100 + '%');
    el('bars').querySelectorAll('u').forEach((bar,i) => bar.style.height = [a,b][i].join / 145 * 100 + '%');
    if (model) {
      const blocks = (g,id) => [{id, kind:'join', value:g.join, label:'$'+g.join},
        ...Array.from({length:visits}, (_,i) => ({ id:id+i, kind:'visit', value:g.per, label:'$'+g.per }))];
      model.set(blocks(a,'A'), blocks(b,'B'));
    }
    return totals;
  }
  function start() {
    clearTimeout(timer);
    visits = 6; b.join = fees[round];
    el('prompt').textContent = ['After 6 visits, the costs are tied.', 'What if B charges $5 more to join?', 'What if B charges $8 more to join?'][round];
    el('rates').textContent = 'A costs $20 to join plus $15 per visit. B costs $'+b.join+' to join plus $10 per visit.';
    el('explain').textContent = '';
    el('follow').hidden = true; el('askNext').hidden = false;
    el('reason').open = false;
    buttons.forEach(btn => {btn.disabled=false;btn.removeAttribute('aria-pressed')});
    render();
  }
  function reveal() {
    visits = 7;
    const [x,y] = render();
    const heavier = x===y ? 'tie' : x>y?'A':'B';
    const outcome = x===y?'Both cost $'+x+', so the scale is level.':'Gym '+heavier+' costs $'+Math.abs(x-y)+' more, so its side sits lower.';
    el('prompt').textContent = 'After 7 visits, A costs $'+x+' and B costs $'+y+'.';
    el('explain').className = prediction===heavier?'yes':'no';
    el('explain').textContent = (prediction===heavier?'You called it. ':'Not this time. ')+outcome;
    el('answerKey').textContent = ['Both started at $110. A added $15 and B added $10. A is now $125 and B is $120. This is the first visit when B costs less.',
      'B began this step $5 higher. A gained exactly $5 more, so both now cost $125. B will first cost less at visit eight.',
      'B began this step $8 higher. A closed $5 of that gap. B still costs $3 more. At visit eight A costs $140 and B costs $138. There is no whole visit at which they tie.'][round];
    el('change').textContent = round===2?'Back to the first prices':'Change B’s join fee';
    el('follow').hidden=false; el('askNext').hidden = true;
  }
  buttons.forEach(btn => btn.onclick=()=>{
    prediction=btn.dataset.pick;
    buttons.forEach(b=>{b.disabled=true;b.setAttribute('aria-pressed',String(b===btn))});
    reveal();
    el('reason').querySelector('summary').focus({preventScroll:true});
  });
  el('change').onclick=()=>{round=(round+1)%fees.length;start();buttons[0].focus({preventScroll:true})};
  el('repeat').onclick=()=>{
    clearTimeout(timer); visits=6;render();
    timer=setTimeout(reveal,calm?1300:1750);
  };
  el('reset')?.addEventListener('click',()=>{round=0;start()});
  start();
  if (webgl) {
    const observer = new IntersectionObserver(async entries=>{
      if(!entries.some(e=>e.isIntersecting))return;
      observer.disconnect();
      const canvas=el('trial');
      try {
        const { Scale3D } = await import('./scale3d.js');
        canvas.hidden=false;
        model=new Scale3D(canvas,{calm});render();
        el('bars').hidden=true;
        el('gesture').textContent=calm?'The side that costs more sits lower.':'Drag to rotate the scale. Each blue block is one visit.';
      } catch {canvas.hidden=true;model=null}
    },{rootMargin:'250px'});
    observer.observe(el('predict'));
  }
}

// Film previews are independent of recorded lesson attempts.
export function screeningRoom() {
  const video=el('screening');
  const choices = [[0,60,'Four visits','Compare a missing fee with a rate from the other gym.'],
    [2,30,'When do they tie?','The gap between joining fees is $30. How does each visit change it?'],
    [3,6,'When is B cheaper?','Matching prices and paying less are two different conditions.']];
  const buttons = choices.map(([index,value,label,why],i)=>{
    const q=question(index), code=diagnose(q,value).code;
    const key=filmFor(q,code), f=films[key];
    const btn=document.createElement('button');
    btn.innerHTML='<small>'+label+'</small><strong>'+(i===0?'$':'')+value+(i?' visits':'')+'</strong><span>'+why+'</span>';
    el('filmMenu').append(btn);
    btn.onclick=()=>{
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      const base=import.meta.env.BASE_URL+'video/'+key;
      video.pause();video.poster=base+'.jpg';
      video.setAttribute('aria-label',f.title);
      video.innerHTML='<source src="'+base+'.mp4" type="video/mp4"><track kind="captions" srclang="en" label="English" default src="'+base+'.vtt"><track kind="captions" srclang="es" label="Español (draft)" src="'+base+'.es.vtt">';
      video.load();
      el('screenStatus').textContent=f.title+'. Computer voice. Spanish captions are a draft.';
      el('words').open=false;
      el('captions').replaceChildren(...f.lines.map(line=>{const p=document.createElement('p');p.textContent=line;return p}));
      el('markers').replaceChildren(...f.chapters.map(c=>{
        const marker=document.createElement('button');marker.textContent=c.name;
        marker.onclick=()=>{video.currentTime=c.start;video.play().catch(()=>{video.focus()})};
        return marker;
      }));
      video.ontimeupdate=()=>f.chapters.forEach((c,j)=>el('markers').children[j].setAttribute('aria-current',String(video.currentTime>=(j?c.start:0)&&video.currentTime<(f.chapters[j+1]?.start??Infinity))));
      if (el('trace')) el('trace').textContent='The lesson reads this as “'+({'multiple-paths':'two possible reasons, so ask','join-gap':'found the gap in join fees','tie-is-not-cheaper':'found the tie, not the cheaper visit'}[code]||code)+'” and offers “'+f.title+'”.';
    };
    return btn;
  });
  buttons[0].click();
  video.addEventListener('error',e=>{
    if(e.target.tagName==='TRACK' || video.readyState>0)return;
    el('screenStatus').textContent='Film unavailable. The full transcript is open below.';
    el('words').open=true;
  },true);
  const lesson=el('player');
  if(lesson){
    video.onplay=()=>lesson.pause();
    lesson.addEventListener('play',()=>video.pause());
  }
}
if (el('predict')) {
  experiment();

}
if (el('screening') && !document.documentElement.classList.contains('student')) screeningRoom();