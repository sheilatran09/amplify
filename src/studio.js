import {corpusSize} from './reasoning.js';
document.getElementById('sampleCount').textContent=corpusSize;
import { lesson as stars } from './primary.js';
import { lesson as rate } from './calculus.js';
const $=id=>document.getElementById(id);
const key=$('boardTopic'), scrub=$('boardScrub');
const label=['Set it up','Show the likely mistake','Change one thing','Connect it to the math'];
function draw(){
 const lesson=key.value==='primary'?stars:rate;
 const frame=+scrub.value,index=Math.min(3,Math.floor(frame/100)),s=lesson.scenes[index];
 lesson.draw($('boardFrame'),index,(frame-100*index)/100);
 $('boardLine').textContent=s.spoken;
 $('boardMath').textContent=s.formula;
 $('boardPhase').textContent='Scene '+(index+1)+' of 4: '+label[index].toLowerCase();
 $('boardCap').textContent=s.caption;
 $('boardResult').href='./course?topic='+key.value+'#watch';
 scrub.setAttribute('aria-valuetext','Scene '+(index+1)+' of 4, '+s.caption);
}
key.onchange=()=>{scrub.value=240;draw()};
scrub.oninput=draw;
$('boardNext').onclick=()=>{scrub.value=(Math.min(3,Math.floor(+scrub.value/100))+1)%4*100+70;draw()};
draw();
function estimate(){
 const hours=$('hours').valueAsNumber,rate=$('hourly').valueAsNumber,films=$('quantity').valueAsNumber;
 $('estimate').textContent=[hours,rate,films].every(n=>Number.isFinite(n)&&n>=0)&&hours<=1000&&rate<=10000&&films>0&&films<=500&&Number.isInteger(films)?
  new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(hours*rate*films)+' for '+(hours*films).toFixed(1)+' hours of work':'Check the inputs.';
}
for(const id of ['hours','hourly','quantity'])$(id).oninput=estimate;
estimate();