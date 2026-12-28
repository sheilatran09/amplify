import '@fontsource-variable/lexend';
import './style.css';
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
 $('level').textContent=topic==='primary'?'Age 6 · Make ten':'Calculus · Rates of change';
 document.title=l.title+' | More Ways In';
 $('name').textContent=l.title;$('intro').textContent=l.context;
 $('limit').value=['1','2','3'].includes(params.get('after'))?params.get('after'):'2';
 $('read').hidden=$('listen').hidden=!voice;
 $('filmTitle').textContent=l.subtitle;
 video.poster=base+'.jpg';
 video.innerHTML='<source src="'+base+'.webm" type="video/webm"><track kind="captions" label="English" srclang="en" src="'+base+'.vtt">';
 $('fallback').textContent='Animated film with on-screen text. Use Read the steps aloud for device narration.';
 const still=document.createElementNS('http://www.w3.org/2000/svg','svg');
 still.setAttribute('viewBox','0 0 600 350');still.hidden=true;still.style.display='none';video.after(still);
 let misses=0,fresh=false,passed=false,offered=false,played=false,finished=false,reading=false,events=[];
 function log(name,description,extra={}){
  events.push({name,q:topic,...extra});
  const li=document.createElement('li');li.textContent=description;$('events').append(li);
 }
 function showStep(i){
   video.pause();still.style.display='block';video.hidden=true;
   l.draw(still,i);$('fallback').textContent=l.scenes[i].caption+'  ·  '+l.scenes[i].formula;
 }
 function normal(){
  reading=false;stop();$('listen').textContent='Read the steps aloud';video.hidden=false;still.style.display='none';$('fallback').textContent='Animated film with on-screen text.';
 }
 function readStep(i){
   if(i===4){normal();return}
   reading=true;showStep(i);$('listen').textContent='Stop reading';
   speak(l.scenes[i].spoken,()=>{if(reading)readStep(i+1)});
 }
 $('listen').onclick=()=>{if(reading)normal();else readStep(0)};
 l.scenes.forEach((s,i)=>{
  const li=document.createElement('li');li.textContent=s.spoken;$('script').append(li);
  const button=document.createElement('button');button.textContent='Step '+(i+1);
  button.onclick=()=>{normal();if(!starts||!video.canPlayType('video/webm')||video.error){showStep(i);return}
    video.currentTime=starts[i];video.play().catch(()=>showStep(i))};
  $('jump').append(button);
 });
 video.ontimeupdate=()=>{if(starts)Array.from($('jump').children).forEach((b,i)=>b.setAttribute('aria-current',String(video.currentTime>=starts[i]&&video.currentTime<starts[i+1])))};
 video.onplay=()=>{stop();if(!played)log('film_started','Started the worked example.');played=true};
 video.onended=()=>{if(!finished)log('film_finished','Reached the end of the film.');finished=true};
 video.querySelector('source').onerror=()=>{showStep(0);$('script').parentElement.open=true};
 function showHelp(){
  if(fresh)return;
  if(!offered){log('help_shown','Offered the worked example.');offered=true}
  $('watch').hidden=false;jump($('watch'));video.focus({preventScroll:true})
 }
 function question(){
  const q=fresh?l.transfer:l;
  $('intro').hidden=fresh;
  $('ask').textContent=q.prompt;$('units').textContent=q.unit;
  $('step').textContent=fresh?'02 · On your own':'01 · Give it a try';
  $('answer').value='';$('feedback').textContent='';
  $('response').querySelector('button').disabled=false;$('answer').disabled=false;
  $('another').hidden=true;$('help').hidden=fresh;$('watch').hidden=fresh||student;
  $('read').onclick=()=>speak((fresh?'':l.context+' ')+q.prompt);
  if(fresh){
   $('model').innerHTML='<p class="kicker">Your turn</p><h3>Can you explain how you got it?</h3><p>Draw it on paper or tell someone your idea.</p>';
  }else{$('model').replaceChildren();explore($('model'))}
 }
 function advance(){
  video.pause();normal();fresh=true;misses=0;passed=false;
  log('retry_started','Started a new problem without the model.');
  $('signal').textContent='Look for a strategy that works with new numbers.';
  question();document.querySelector('a[href="#watch"]').hidden=true;jump($('response'));$('answer').focus({preventScroll:true});
 }
 function reset(){
  video.pause();normal();if(video.readyState)video.currentTime=0;
  document.querySelector('a[href="#watch"]').hidden=false;
  misses=0;events=[];fresh=passed=played=offered=finished=false;
  $('events').replaceChildren();
  $('signal').textContent='Try '+l.wrong+' on the first question. '+l.why;
  question();
 }
 $('response').onsubmit=e=>{
  e.preventDefault();if(passed)return;
  const raw=$('answer').value.trim();
  if(!/^(?:\d+\.?\d*|\.\d+)$/.test(raw)||!Number.isFinite(Number(raw))){$('feedback').textContent='Type a number first.';return}
  const v=Number(raw),q=fresh?l.transfer:l,ok=v===q.answer;
  log('answered',(fresh?'New problem':'First problem')+' · '+v+(ok?' correct.':' needs another try.'),{ok,code:ok?'correct':'miss'});
  if(ok){
   passed=true;$('answer').disabled=true;$('response').querySelector('button').disabled=true;
   $('feedback').textContent=fresh?'Yes! '+q.answer+' '+q.unit+'. Tell someone how you know.':'Yes! '+l.reason;
   $('signal').textContent=fresh?'Solved the new problem on attempt '+(misses+1)+'. '+(played?'The film was opened.':'Film playback was not recorded.'):'Correct on attempt '+(misses+1)+'. Check whether the idea carries over.';
   $('another').hidden=false;$('another').textContent=fresh?'Play again':'Try a new one →';
   $('another').onclick=fresh?reset:advance;$('another').focus({preventScroll:true});
  }else{
   misses++;
   $('feedback').textContent=fresh?'Try again. Draw what changed.':v===l.wrong?l.hint:'Try the picture. What do you notice?';
   $('signal').textContent=!fresh&&v===l.wrong?l.why:'Ask for a drawing or explanation before inferring a strategy.';
   if(!fresh&&needsHelp(events,topic,+$('limit').value))showHelp();
   else $('answer').select();
  }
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
