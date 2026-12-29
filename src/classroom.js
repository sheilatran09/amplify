import '@fontsource-variable/lexend';
import './style.css';
import './gallery.js';
import {cohort,motion} from './graphics.js';
import './classroom.css';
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
 document.querySelector('nav').remove();$('teacher').remove();
 document.title='Exit ticket';
 const seat=Number(session[1]),link=new BroadcastChannel(session[2]);
 $('lab').innerHTML='<section><p class="tag">Seat '+(seat+1)+' · Practice</p><article id="student"></article></section>';
 let timer;
 link.onmessage=({data})=>{
  if(data?.seat!==seat||data.type!=='received')return;
  clearTimeout(timer);$('student').textContent='This seat has submitted. Return to the teacher tab.';
 };
 form($('student'),seat,r=>{
  link.postMessage(r);clearTimeout(timer);
  $('student').querySelector('[role=status]').textContent='Sending…';
  timer=setTimeout(()=>{const el=$('student').querySelector('[role=status]');if(el)el.textContent='No confirmation. Open a new seat from the active teacher tab.'},2500);
 });
}
function graph(){
 const n=Number($('visits').value),truth=$('truth').checked,values=at(n);
 const x=v=>48+52*v,y=d=>209-1.32*d;
 const line=(a,b,c,d,color,w=1,dash='')=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
 const label=(u,v,s)=>'<text x="'+u+'" y="'+v+'" fill="#c4cbec" font-size="14">'+s+'</text>';
 let svg='';
 for(let j=0;j<= 4;j++)svg+=line(48,y(j*30),464,y(j*30),'#394064')+label(2,y(j*30)+4,'$'+j*30)+label(x(j*2)-5,232,j*2);
 svg+=line(x(n),16,x(n),210,'#ffffff88',2,'3 4');
 $('values').replaceChildren();
 plans.slice(0,truth?3:2).forEach((p,i)=>{
  const color=['#66efcc','#ff9986','#ffda60'][i];
  svg+=line(x(0),y(p.fee),x(8),y(at(8)[i]),color,4,['','9 4','3 4'][i]);
  svg+='<circle cx="'+x(n)+'" cy="'+y(values[i])+'" r="'+(10-3*i)+'" fill="'+color+'"/>';
  const box=document.createElement('b');box.style.color=color;box.textContent=p.name+' $'+values[i];$('values').append(box);
 });
 const prior=[...$('plot').querySelectorAll('circle')].map(c=>[+c.getAttribute('cx'),+c.getAttribute('cy')]);
 $('plot').innerHTML=svg;
 $('plot').querySelectorAll('circle').forEach((c,i)=>{
  const [u,v]=prior[i]||[x(0),y(plans[i].fee)];
  motion(c,[{transform:'translate('+(u-x(n))+'px,'+(v-y(values[i]))+'px)'},{transform:'none'}],{duration:prior.length?180:540,easing:'ease-out'});
 });
 $('num').textContent=n;
 $('insight').textContent=n===4?'Their totals agree here. Try zero visits to reveal the starting fee.':n===0?'Leo starts at zero. Sam starts at $20. Compare what changes after one visit.':'Each extra visit adds $15 for Leo and $10 for Sam. Their totals are $'+Math.abs(values[0]-values[1])+' apart.';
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
  $('suggest').textContent=m.prompt;$('reply').textContent='Select a question for a scripted reply.';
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
 for(let i=0;i<seats;i++)$('seat').add(new Option('Seat '+(i+1),i));
 function draw(){
  const {both,total,pending}=summary(book,seats);
  $('board').innerHTML='<strong>'+both+' / '+total+'</strong><p>Correct total and expression among submissions · '+pending+' seats pending</p>';
  for(const [id,r] of book){
    const row=document.createElement('p');
    row.className='result';row.textContent='Seat '+(id+1)+'  ·  $'+r.total+'  ·  '+expressions(tickets[id%2])[r.model]+' — '+r.next+'.';
    $('board').append(row);
  }
  if(!total)$('board').insertAdjacentHTML('beforeend','<p>Awaiting the first response. Try a correct total paired with an expression that leaves out the entry fee.</p>');
 }
 function select(){
  const n=Number($('seat').value);
  $('open').disabled=!link||book.has(n);
  if(book.has(n))$('inline').textContent='Seat '+(n+1)+' submitted. Select a different seat to try again.';
  else form($('inline'),n,receive);
 }
 function receive(data){
  if(record(book,data)){
    draw();if(Number($('seat').value)===data.seat)select();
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
 $('winsN').textContent=wins;$('missingN').textContent=missing;$('quizN').textContent=quiz+' pp';$('timeN').textContent=time+' min';
 const signed=x=>(x>0?'+':'')+x;
 const plot=$('decision').querySelector('.outcomes');
 $('decision').innerHTML='<span class="tag">Recommendation</span><h3>'+action+'</h3><p>Observed recovery is '+wins+'/'+(100-missing)+' versus 50/100. The difference is '+signed(+observed.toFixed(1))+' percentage points.</p><strong>'+signed(lower)+' to '+signed(upper)+' pp</strong><div class="rail"><i style="left:'+((lower+20)/70*100)+'%;width:'+((upper-lower)/70*100)+'%"></i></div><p>Possible difference if all missing results fail or all succeed. The gold line marks the +10 point target. This range only accounts for missing responses.</p>';
 if(plot)$('decision').append(plot);
 cohort($('decision'),wins,missing);
}
if(session)learner();
else{
 $('lab').append($('teacher').content.cloneNode(true));
 $('visits').oninput=$('truth').onchange=graph;
 for(const b of $('jumps').children)b.onclick=()=>{$('visits').value=b.dataset.n;graph()};
 graph();coach();classroom();pilot();
 $('pilot').oninput=pilot;
 $('baseline').onclick=()=>{for(const el of $('pilot').querySelectorAll('input'))el.value=el.defaultValue;pilot()};
 if(location.hash)$(location.hash.slice(1))?.scrollIntoView();
}
