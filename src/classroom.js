import '@fontsource-variable/lexend';
import './style.css';
import './classroom.css';
import {cohort} from './cohort.js';
import {calm} from './motion.js';
import {classify,corpusSize} from './reasoning.js';
import {plans,at,tickets,expressions,record,summary,decide} from './evidence.js';
const $=id=>document.getElementById(id);
const session=location.hash.match(/^#seat-([0-5])-([a-f0-9-]{36})$/);
function form(node,seat,submit){
 const t=tickets[seat%2];
 node.innerHTML='<form><h3>'+t.story+'</h3><p><label>Total in dollars <input name="total" type="number" min="0" max="9999" required></label></p><fieldset><legend>Which expression matches your thinking?</legend>'+
 (seat%2?[2,0,3,1]:[0,1,2,3]).map(i=>'<label class="choice"><input name="model" type="radio" required value="'+i+'"> '+expressions(t)[i]+'</label>').join('')+
 '</fieldset><button class="btn">Submit once</button><p role="status"></p></form>';
 node.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  const data=new FormData(e.target);
  submit({seat,total:Number(data.get('total')),model:Number(data.get('model'))});
 };
}
function learner(){
 for(const el of document.querySelectorAll('nav,footer,.skip'))el.remove();
 document.title='Exit ticket';
 const seat=Number(session[1]),link=new BroadcastChannel(session[2]);
 $('lab').innerHTML='<section><h1 class="tag">Exit ticket, student '+(seat+1)+'</h1><article id="student"></article></section>';
 let timer;
 link.onmessage=({data})=>{
  if(data?.seat!==seat||data.type!=='received')return;
  clearTimeout(timer);$('student').innerHTML='<p role="status" tabindex="-1">Submitted. You can close this tab.</p>';$('student').firstChild.focus();
 };
 form($('student'),seat,r=>{
  link.postMessage(r);clearTimeout(timer);
  $('student').querySelector('[role=status]').textContent='Sending…';
  timer=setTimeout(()=>{const el=$('student').querySelector('[role=status]');if(el)el.textContent='The teacher page did not answer. Open a new ticket from there.'},2500);
 });
}
let shownVisits=4,tween=0;
function graph(){
 const to=Number($('visits').value),from=shownVisits,t0=performance.now();cancelAnimationFrame(tween);
 const move=time=>{const u=calm||from===to?1:Math.min(1,Math.max(0,time-t0)/380);shownVisits=from+(to-from)*(1-(1-u)**3);plot(shownVisits,to);if(u<1)tween=requestAnimationFrame(move)};
 move(t0);
}
function plot(now,n){
 const truth=$('truth').checked,values=at(n),live=at(now);
 const x=v=>48+52*v,y=d=>209-1.32*d;
 const line=(a,b,c,d,color,w=1,dash='')=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
 const label=(u,v,s)=>'<text x="'+u+'" y="'+v+'" fill="#c4cbec" font-size="14">'+s+'</text>';
 let svg='';
 for(let j=0;j<= 4;j++)svg+=line(48,y(j*30),464,y(j*30),'#394064')+label(2,y(j*30)+4,'$'+j*30)+label(x(j*2)-5,232,j*2);
 svg+=line(x(now),16,x(now),210,'#ffffff55',2,'3 4');
 const gap=Math.abs(live[0]-live[1]),left=now>5;
 if(gap>4)svg+=line(x(now)+(left?-13:13),y(live[0]),x(now)+(left?-13:13),y(live[1]),'var(--sun)',3)+'<text x="'+(x(now)+(left?-22:now<2?8:22))+'" y="'+(now<2?y(Math.max(live[0],live[1]))-34:y((live[0]+live[1])/2)+5)+'" fill="var(--sun)" font-size="15" font-weight="650" text-anchor="'+(left?'end':'start')+'">$'+Math.round(gap)+' apart</text>';
 $('values').replaceChildren();
 plans.slice(0,truth?3:2).forEach((p,i)=>{
  const color=['var(--a)','var(--b)','var(--sun)'][i];
  svg+=line(x(0),y(p.fee),x(8),y(at(8)[i]),color,4,['','9 4','3 4'][i]);
  svg+='<circle cx="'+x(now)+'" cy="'+y(live[i])+'" r="'+(10-3*i)+'" fill="'+color+'"/>';
  const box=document.createElement('b');box.style.color=color;box.textContent=p.name+' $'+values[i];$('values').append(box);
 });
 $('plot').innerHTML=svg;$('num').textContent=n;
 $('insight').textContent=n===4?'At 4 visits both pay $60. Move the slider to tell them apart.':n===0?'Before any visit, Leo pays nothing and Sam pays $20. Leo left out the join fee.':'Each visit adds $15 for Leo and $10 for Sam.';
}
function coach(){
 $('sampleCount').textContent=corpusSize;
 let active;
 const samples=[...plans.slice(0,2).map(x=>x.work),'I multiplied $15 by 4 then I added $20.'];
 const replies=[
 ['I put zero because I haven’t visited yet.','I only used the $15 from Gym A.','Four groups of $15. I stopped at $60.'],
 ['I already paid $20 to join.','The $20 comes from A. I took $10 from the next row.','I added $40 for visits to $20 for joining.'],
 ['I would still pay $20.','Both are from Gym A.','Four visits cost $60. Then I added $20, so I got $80.']
 ];
 const learn=['Have Leo place the joining fee on the graph at zero visits.','Have Sam trace both prices back to the same gym.','The complete calculation works. Ask for a general rule.'];
 function show(i){
  active=i;const m=classify('algebra',samples[i]);
  $('quote').textContent='“'+samples[i]+'”';$('label').textContent=m.label;$('why').textContent=m.evidence;
  $('suggest').textContent=m.prompt;$('reply').textContent='Choose a question to read a sample reply.';
  for(const b of $('cases').children)b.setAttribute('aria-pressed',String(+b.dataset.case===i));
  for(const b of $('probes').children)b.removeAttribute('aria-pressed');
 }
 for(const b of $('cases').children)b.onclick=()=>show(+b.dataset.case);
 for(const b of $('probes').children)b.onclick=()=>{
  const j=+b.dataset.probe;
  for(const q of $('probes').children)q.setAttribute('aria-pressed',String(q===b));
  $('reply').textContent='“'+replies[active][j]+'” '+(j===active?learn[active]:['Ask what’s due at zero visits.','Trace each price to its gym.','Ask to see every step.'][active]);
 };
 show(0);
}
function classroom(){
 const book=new Map(),seats=6;
 let link,channel;
 for(let i=0;i<seats;i++)$('seat').add(new Option('Student '+(i+1),i));
 function draw(){
  const {both,total,pending}=summary(book,seats);
  $('board').innerHTML='<strong>'+(total?both+' of '+total:'No responses yet')+'</strong><p>'+(total?'have the right total and a matching expression. '+pending+' still to answer.':'Submit an answer to see it here.')+'</p>';
  for(const [id,r] of book){
    const row=document.createElement('p');
    row.className='result';row.textContent='Student '+(id+1)+': $'+r.total+', '+expressions(tickets[id%2])[r.model]+'. '+r.next+'.';
    $('board').append(row);
  }
  if(!total)$('board').insertAdjacentHTML('beforeend','<p>Try the right total with an expression that leaves out the entry fee. A correct number can hide a wrong method.</p>');
 }
 function select(){
  const n=Number($('seat').value);
  $('open').disabled=!link||book.has(n);
  if(book.has(n))$('inline').innerHTML='<p tabindex="-1">Student '+(n+1)+' has submitted. Choose another student to try again.</p>';
  else form($('inline'),n,receive);
 }
 function receive(data){
  if(record(book,data)){
    draw();if(Number($('seat').value)===data.seat){const typing=$('inline').contains(document.activeElement);select();if(typing)$('inline').firstChild.focus()}
  }
  if(book.has(data?.seat))link?.postMessage({type:'received',seat:data.seat});
 }
 function reset(){
  link?.close();book.clear();$('seat').value='0';
  if(window.BroadcastChannel&&crypto.randomUUID){
    channel=crypto.randomUUID();link=new BroadcastChannel(channel);link.onmessage=e=>receive(e.data);
  }
  draw();select();
 }
 $('open').onclick=()=>window.open(location.pathname+'#seat-'+$('seat').value+'-'+channel,'_blank','noopener');
 $('seat').onchange=select;$('print').onclick=()=>window.print();
 $('reset').onclick=()=>{if(!book.size||confirm('Clear all responses and disconnect open seats?'))reset()};
 reset();
}
function pilot(){
 const [wins,missing,quiz,time]=['wins','missing','quiz','time'].map(id=>Number($(id).value));
 const {action,lower,upper,observed}=decide({wins,missing,quiz,time});
 $('winsN').textContent=wins;$('missingN').textContent=missing;$('quizN').textContent=(quiz>0?'+':'')+quiz+' points';$('timeN').textContent=time+' min';
 const signed=x=>(x>0?'+':'')+x;
 const dots=$('decision').querySelector('.cohort');
 $('decision').innerHTML='<p class="by">Decision</p><h3>'+action+'</h3><p>Of the film students with results, '+wins+' of '+(100-missing)+' solved it, against 50 of 100 without the film. That looks like '+signed(+observed.toFixed(1))+' points.</p><strong>'+signed(lower)+' to '+signed(upper)+' points</strong><div class="rail"><i style="left:'+((lower+20)/70*100)+'%;width:'+((upper-lower)/70*100)+'%"></i></div><p>The range covers every missing student getting it wrong, or every one getting it right. The gold line is the 10-point target. It does not account for chance.</p>';
 if(dots)$('decision').append(dots);cohort($('decision'),wins,missing);
}
if(session)learner();
else{
 $('visits').oninput=$('truth').onchange=graph;
 for(const b of $('jumps').children)b.onclick=()=>{$('visits').value=b.dataset.n;graph()};
 graph();coach();classroom();pilot();
 $('pilot').oninput=pilot;
 $('baseline').onclick=()=>{for(const el of $('pilot').querySelectorAll('input'))el.value=el.defaultValue;pilot()};
 if(location.hash)$(location.hash.slice(1))?.scrollIntoView();
}
