import {at,plans} from './evidence.js';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const $=id=>document.getElementById(id);
export function mountExhibit(webgl){
 const slider=$('countVisits'),stage=$('exhibit'),canvas=$('instrument');
 let update3D,frame,visible=true;
 function draw(n){
  const [l,r]=at(n);
  $('leoCost').textContent='$'+l;$('samCost').textContent='$'+r;
  $('leoRule').textContent=n+' × $15';$('samRule').textContent='$20 + '+n+' × $10';
  $('visitWord').textContent=n===1?'visit':'visits';$('turns').textContent=n;slider.value=n;
  slider.setAttribute('aria-valuetext',n+(n===1?' visit, Leo ':' visits, Leo ')+l+' dollars, Sam '+r+' dollars');
  slider.style.setProperty('--pct',100*n/6+'%');
  $('relation').textContent=l===r?'=':l>r?'>':'<';
  if(update3D){update3D(n);return}
  const d=(l-r)*2.3;
  let svg='<ellipse cx="310" cy="301" rx="165" ry="28" fill="#343467"/><path d="M255 296L310 198L365 296Z" fill="#928af9"/><path d="M126 '+(216+d)+'L494 '+(216-d)+'" stroke="#b0b7ff" stroke-width="17"/><circle cx="310" cy="216" r="24" fill="#ffcd52"/>';
  for(const side of [0,1]){
    const x=side?494:126,y=side?216-d:216+d;
    svg+='<rect x="'+(x-99)+'" y="'+(y-4)+'" width="198" height="17" rx="8" fill="#a6afff"/>';
    let top=y-7;
    for(const val of [...(side?[plans[1].fee]:[]),...Array(n).fill(plans[side].rate)]){
      const h=val*1.95;top-=h;
      svg+='<rect x="'+(x-76)+'" y="'+top+'" width="152" height="'+(h-2)+'" rx="6" fill="'+(val===20?'#ffdb54':side?'#cbaaff':'#8fd3ff')+'"/><text x="'+x+'" y="'+(top+h*.71)+'" text-anchor="middle" font-size="16" font-weight="800" fill="#111832">$'+val+'</text>';
    }
  }
  $('lineScale').innerHTML=svg;
 }
 draw(4);
 function stop(){clearInterval(frame);frame=null;$('balanceReplay').textContent='↻ Replay'}
 function replay(){
  if(frame){stop();return}
  if(motion.matches){draw(4);return}
  let n=0;draw(n);$('balanceReplay').textContent='Ⅱ Pause';
  frame=setInterval(()=>{draw(++n);if(n===4)stop()},750);
 }
 slider.oninput=()=>{stop();draw(+slider.value)};
 $('balanceReplay').onclick=replay;
 function preference(){stop();$('balanceReplay').hidden=motion.matches;update3D?.(+slider.value)}
 motion.addEventListener('change',preference);preference();
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible)stop()}).observe(stage);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 if(webgl)Promise.all([import('./instrument.js'),document.fonts.load('800 92px "Lexend Variable"')]).then(([m])=>{
  update3D=m.instrument(canvas,motion,()=>{stage.classList.add('rendered')});
  canvas.addEventListener('webglcontextlost',()=>{stage.classList.remove('rendered');update3D=null;draw(+slider.value)});
  update3D(+slider.value);
 }).catch(()=>{stage.classList.remove('rendered');update3D=null;draw(+slider.value)});
}