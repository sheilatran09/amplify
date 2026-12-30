import '@fontsource-variable/lexend';
import './style.css';
import './gallery.css';
import {celebrate} from './graphics.js';
import './motion.js';
import { coach } from './coach.js';
import { needsHelp } from './engine.js';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const topic=params.get('topic')==='calculus'?'calculus':'primary';
const student=params.get('view')==='student';
document.documentElement.classList.toggle('student',student);
const voice=window.speechSynthesis, video=$('filmPlayer');
const jump=(node)=>node.scrollIntoView({block:'center'});
const stop=()=>voice?.cancel();
function speak(text,done){
  if(!voice)return;
  stop();
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.lang='en-US';utterance.rate=topic==='primary'?.83:.97;
  utterance.onend=done||null;
  utterance.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))$('fallback').textContent='Voice unavailable on this device. Read the captions or transcript.'};
  voice.speak(utterance);
}
async function run(){
 const {lesson:l,explore}=await (topic==='primary'?import('./primary.js'):import('./calculus.js'));
 if(!student)coach(topic);
 const base=import.meta.env.BASE_URL+'video/'+topic;
 const starts=await fetch(base+'.json').then(r=>r.json()).catch(()=>null);
 $('level').textContent=topic==='primary'?'Addition, ages 5–7':'Calculus, ages 16–18';
 document.body.dataset.lesson=topic;
 document.title=l.title+' | More Ways In';
 $('name').textContent=l.title;$('intro').textContent=l.context;
 $('limit').value=['1','2','3'].includes(params.get('after'))?params.get('after'):'2';
 $('read').hidden=$('listen').hidden=!voice;
 $('filmTitle').textContent=l.subtitle;
 video.poster=base+'.jpg';
 video.innerHTML='<source src="'+base+'.mp4" type="video/mp4"><track kind="captions" label="English" srclang="en" src="'+base+'.vtt">';
 $('fallback').textContent='Press play for sound. Turn on CC for captions.';
 const still=document.createElementNS('http://www.w3.org/2000/svg','svg');
 still.setAttribute('viewBox','0 0 600 350');still.hidden=true;still.style.display='none';video.after(still);
 let misses=0,fresh=false,passed=false,offered=false,played=false,finished=false,reading=false,events=[];
 function log(name,description,extra={}){
  events.push({name,q:topic,...extra});
  const li=document.createElement('li');li.textContent=description;$('events').append(li);
 }
 function showStep(i){
   video.pause();still.style.display='block';video.hidden=true;
   l.draw(still,i);$('fallback').textContent=l.scenes[i].caption+' '+l.scenes[i].formula;
 }
 function normal(){
  reading=false;stop();$('listen').textContent='Read the steps aloud';video.hidden=false;still.style.display='none';$('fallback').textContent='Press play for sound. Turn on CC for captions.';
 }
 function readStep(i){
   if(i===4){normal();return}
   reading=true;showStep(i);$('listen').textContent='Stop reading';
   speak(l.scenes[i].spoken,()=>{if(reading)readStep(i+1)});
 }
 $('listen').onclick=()=>{if(reading)normal();else readStep(0)};
 l.scenes.forEach((s,i)=>{
  const li=document.createElement('li');li.textContent=s.spoken;$('script').append(li);
  const button=document.createElement('button');button.textContent=(topic==='primary'?['Meet Pip','Find the empty spots','Hop in','Count on']:['Freeze frame','Average','Zoom in','Take the limit'])[i];
  button.onclick=()=>{normal();if(!starts||!video.canPlayType('video/mp4')||video.error){showStep(i);return}
    video.currentTime=starts[i];video.play().catch(()=>showStep(i))};
  $('jump').append(button);
 });
 fetch(base+'.vtt').then(r=>r.text()).then(track=>{
  const lines=track.trim().split(/\r?\n\r?\n/).slice(1).map(block=>block.split(/\r?\n/).slice(1).join(' ')).filter(Boolean);
  if(!lines.length)return;
  $('script').replaceChildren(...lines.map(s=>{const li=document.createElement('li');li.textContent=s;return li}));
  $('script').previousElementSibling.textContent='Film transcript';
 }).catch(()=>{ /* Keep the four-step explanation offline. */ });
 video.ontimeupdate=()=>{if(starts)Array.from($('jump').children).forEach((b,i)=>b.setAttribute('aria-current',String(video.currentTime>=starts[i]&&video.currentTime<starts[i+1])))};
 video.onplay=()=>{stop();if(!played)log('film_started','Started the worked example.');played=true};
 const review=document.createElement('div');
 review.hidden=true;
 $('jump').after(review);
 review.innerHTML=topic==='primary'
   ? '<h3>Which stars moved?</h3><div class="row"><button class="btn alt">Two green</button><button class="btn alt">Five green</button></div><p role="status"></p>'
   : '<h3>What does 3 m/s measure?</h3><div class="row"><button class="btn alt">Average over 0–3 s</button><button class="btn alt">Velocity at 3 s</button></div><p role="status"></p>';
 review.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   const feedback=topic==='primary'
    ? (i?'Look again. Three stayed below. How many jumped up?':'Yes! Two jumped up. There are still thirteen in all.')
    : (i?'That would require the tangent. Which two times gave you 9 divided by 3?':'Exactly. The secant spans three seconds. The tangent at the finish of that interval is twice as steep.');
   review.querySelector('p').textContent=feedback;
   if(topic==='primary'&&video.paused)speak(feedback);
 });
 video.onended=()=>{review.hidden=false;if(!finished)log('film_finished','Reached the end of the film.');finished=true};
 video.querySelector('source').onerror=()=>{showStep(0);$('script').parentElement.open=true};
 function showHelp(){
  if(fresh)return;
  log('help_shown',offered?'Offered the film again.':'Offered the film.');offered=true;
  $('watch').hidden=false;jump($('watch'));video.focus({preventScroll:true})
 }
 function question(){
  const q=fresh?l.transfer:l;
  $('intro').hidden=fresh;
  $('ask').textContent=q.prompt;$('units').textContent=q.unit;
  $('step').textContent=fresh?'On your own':'Give it a try';
  $('answer').value='';$('feedback').textContent='';
  if(topic==='primary'){
    const choices=document.createElement('div');choices.className='row';
    choices.setAttribute('role','group');choices.setAttribute('aria-label','Tap an answer');
    for(const value of (fresh?[13,15,14]:[12,13,14])){
      const b=document.createElement('button');
      b.type='button';b.className='btn alt';b.textContent=String(value);b.style.minWidth='68px';b.style.fontSize='1.5rem';
      b.onclick=()=>{if(passed)return;$('answer').value=String(value);$('response').requestSubmit()};
      choices.append(b);
    }
    $('quick')?.remove();choices.id='quick';$('response').after(choices);
  }
  $('response').querySelector('button').disabled=false;$('answer').disabled=false;
  $('another').hidden=true;$('help').hidden=fresh;$('watch').hidden=fresh||student;
  $('read').onclick=()=>{video.pause();normal();speak(fresh?l.transfer.read||q.prompt:l.read||l.context+' '+q.prompt)};
  if(fresh){
   $('model').innerHTML=topic==='primary'
     ? '<h3>Can you show your thinking?</h3><p>Draw the stickers or tell a friend how you counted.</p>'
     : '<h3>Defend your reading.</h3><p>What would the average velocity from the start tell you? Explain why the display at four seconds should give a different value.</p>';
  }else{$('model').replaceChildren();explore($('model'))}
 }
 function advance(){
  video.pause();normal();fresh=true;misses=0;passed=false;
  log('retry_started','Started a new problem without the model.');
  $('signal').textContent='New numbers now, with no pictures to help.';
  question();document.querySelector('a[href="#watch"]').hidden=true;jump($('response'));$('answer').focus({preventScroll:true});
 }
 function reset(){
  video.pause();normal();if(video.readyState)video.currentTime=0;
  document.querySelector('a[href="#watch"]').hidden=false;
  review.hidden=true;review.querySelector('p').textContent='';
  misses=0;events=[];fresh=passed=played=offered=finished=false;
  $('events').replaceChildren();
  $('signal').textContent='Try the wrong answer '+l.wrong+' to see what happens. '+l.why;
  question();
 }
 $('response').onsubmit=e=>{
  e.preventDefault();if(passed)return;
  const raw=$('answer').value.trim();
  if(!/^(?:\d+\.?\d*|\.\d+)$/.test(raw)||!Number.isFinite(Number(raw))){$('feedback').textContent='Type a number first.';return}
  const v=Number(raw),q=fresh?l.transfer:l,ok=v===q.answer;
  log('answered',(fresh?'New problem':'First problem')+': '+v+(ok?' correct.':' needs another try.'),{ok,code:ok?'correct':'miss'});
  if(ok){
   if(topic==='primary')celebrate($('response'));
   passed=true;$('quick')?.remove();$('answer').disabled=true;$('response').querySelector('button').disabled=true;
   $('feedback').textContent=fresh?'Yes! '+q.answer+' '+q.unit+'. '+l.transfer.reason:'Yes! '+l.reason;
   $('signal').textContent=fresh?'Solved the new problem on attempt '+(misses+1)+'. '+(played?'The film was opened.':'Film playback was not recorded.'):'Correct on attempt '+(misses+1)+'. Check whether the idea carries over.';
   $('another').hidden=false;$('another').textContent=fresh?'Play again':'Try a new one';
   $('another').onclick=fresh?()=>{reset();$('answer').focus({preventScroll:true});jump($('response'))}:advance;$('another').focus({preventScroll:true});
  }else{
   misses++;
   $('feedback').textContent=fresh?l.transfer.hint:v===l.wrong?l.hint:l.other?.[v]??l.retry;
   $('signal').textContent=!fresh&&v===l.wrong?l.why:'Ask for a drawing or explanation before inferring a strategy.';
   if(!fresh&&needsHelp(events,topic,+$('limit').value))showHelp();
   else if(document.activeElement?.closest('#quick')) document.activeElement.focus();
   else $('answer').select();
   if(fresh&&misses===2){$('another').hidden=false;$('another').textContent=topic==='primary'?'Go back to the pictures':'Go back to the graph';$('another').onclick=()=>{reset();jump($('response'));$('answer').focus({preventScroll:true})}}
  }
  if(topic==='primary'&&video.paused&&!reading)speak($('feedback').textContent);
 };
 $('return').onclick=()=>{video.pause();normal();jump($('response'));if(!passed)$('answer').focus({preventScroll:true})};
 $('fresh').onclick=advance;$('help').onclick=showHelp;$('reset').onclick=reset;
 $('share').onclick=async()=>{
  const u=new URL(location.href);u.search=new URLSearchParams({topic,view:'student',after:$('limit').value});u.hash='';
  try{await navigator.clipboard.writeText(u.href);$('shared').textContent='Student link copied.'}catch{$('shared').textContent=u.href}
 };
 addEventListener('pagehide',stop);
 reset();
 if(location.hash==='#watch'&&!student)jump($('watch'));
}
run().catch(error=>{console.error(error);$('intro').textContent='The lesson could not load. Please refresh or choose another lesson.'});
