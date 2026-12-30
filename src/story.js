import '@fontsource-variable/lexend';
import './style.css';
import './story.css';
import './gallery.css';
import {receipt} from './graphics.js';
import './cinema.js';
import { cohort } from './cohort.js';
import { reveal } from './motion.js';
import {question,diagnose,answer,cost} from './engine.js';
import {plans,at,decide} from './evidence.js';
import {classify,corpusSize} from './reasoning.js';
const $=id=>document.getElementById(id);
reveal();
$('sampleCount').textContent=corpusSize;
const first=question(0),park=question(4);
function select(i){
 const p=plans[i],sum=at(4)[i];
 [...$('work').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 $('equation').innerHTML='<strong>'+(p.fee?'$'+p.fee+' + ':'')+'4 × $'+p.rate+' = $'+sum+'</strong>'+
 '<p>'+ (i?'Sam used Gym A’s fee with Gym B’s visit price.':'Leo paid for four visits at the right price.')+'</p><h3>Ask: '+
 (i?'Which gym charges $10 a visit?':'What would you owe before your first visit?')+'</h3><p class="small">'+(diagnose(first,sum).code==='multiple-paths'?'The lesson sees only $60, so it asks before it hints.':'')+'</p>';
 receipt($('equation'),p);
}
[...$('work').children].forEach((b,i)=>b.onclick=()=>select(i));select(0);
function check(full){
 const phrase='I multiplied $15 by 4'+(full?' then I added $20.':'.');
 const r=classify('algebra',phrase);
 $('phrase').textContent='“'+phrase+'”';
 $('change').textContent=full?'Remove the last step':'Add the last step';
 $('finding').innerHTML='<h3>'+r.label+'</h3><p>'+r.evidence+'</p>';
 $('change').onclick=()=>check(!full);
}
check(false);
const n=answer(park);
$('comparison').innerHTML='<table><thead><tr><th>Visits</th><th>Park A</th><th>Park B</th></tr></thead><tbody>'+
 [n-1,n].map(v=>'<tr><td>'+v+'</td><td>$'+cost(park.a,v)+'</td><td>$'+cost(park.b,v)+'</td></tr>').join('')+'</tbody></table>';
$('proof').textContent='A starts at $'+park.a.join+' and adds $'+park.a.per+'. B starts at $'+park.b.join+' and adds $'+park.b.per+'. Visit '+n+' is the first one where Park B costs less.';
const d=decide({wins:58,missing:10,quiz:2,time:2});
$('observed').textContent='A gain of '+d.observed.toFixed(1)+' points, if we ignore the missing ten';
$('range').innerHTML='<strong>+'+d.lower+' to +'+d.upper+' points</strong><b>Decision: '+d.action+'</b>';
cohort($('range'),58,10);
$('share').onclick=async()=>{
 const url=location.origin+'/story';
 try{await navigator.clipboard.writeText(url);$('copied').textContent='Link copied.'}catch{$('copied').textContent=url}
};
$('print').onclick=()=>window.print();
