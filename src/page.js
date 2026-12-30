import '@fontsource-variable/lexend';
import './style.css';
import './gallery.css';
import {motion} from './graphics.js';
import { reveal } from './motion.js';
reveal();
const rice = document.getElementById('rice');
if (rice) {
  const rows = [['Mistake-matched films', 45, 2, .6, 6], ['Spanish narration and captions', 20, 2, .8, 4], ['Teacher summary of mistakes', 60, 1, .7, 6], ['3D scale, table and graph', 100, 1, .5, 8], ['Paper version of the help', 25, 1, .6, 3], ['AI-drafted scripts, expert approved', 45, 1, .4, 8]];
  const items=rows.map(([title,reach,impact,confidence,effort],i)=>{
    const el=document.createElement('div');el.className='bar';el.dataset.index=i;
    el.innerHTML='<div><b>'+title+'</b><small></small></div><i></i><b></b>';
    return {el,reach,impact,confidence,effort};
  });
  const slider=document.getElementById('confidence');
  function sort(){
    items[0].confidence=slider.valueAsNumber/100;
    document.getElementById('percent').textContent=slider.value+'%';
    for(const item of items){
      item.top=item.el.isConnected?item.el.getBoundingClientRect().top:null;
      item.score=item.reach*item.impact*item.confidence/item.effort;
    }
    const ranked=[...items].sort((a,b)=>b.score-a.score);
    document.getElementById('rank').textContent='Films rank '+(ranked.indexOf(items[0])+1)+' of 6 by score.';
    for(const {el,reach,impact,confidence,effort,score} of ranked){
      el.querySelector('small').textContent=reach+' × '+impact+' × '+Math.round(confidence*100)+'% ÷ '+effort;
      el.querySelector('i').style.setProperty('--w',100*score/ranked[0].score+'%');
      el.lastChild.textContent=score.toFixed(1);
      rice.append(el);
    }
    for(const {el,top} of ranked){
      el.getAnimations().forEach(a=>a.cancel());
      const dy=top===null?0:top-el.getBoundingClientRect().top;
      if(dy)motion(el,[{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:340,easing:'ease-out'});
    }
  }
  sort();slider.oninput=sort;
  document.getElementById('restore').onclick=()=>{slider.value=60;sort()};
}

if (document.getElementById('screening')) import('./lab.js');

const drop=document.getElementById('drop');
if(drop){
 let replay;
 drop.onclick=async()=>{
  const note=document.getElementById('physicsNote');
  if(replay){replay();return}
  drop.disabled=true;note.textContent='Preparing the 3D scene…';
  try{
   const {hero}=await import('./sandbox.js');
   replay=hero(document.getElementById('blocks'));
   document.querySelector('.rig').classList.add('running');
   note.textContent='Reduced motion displays the settled stack.';
   drop.textContent='Drop again';drop.disabled=false;
  }catch{
   note.textContent='WebGL is unavailable. The equation shown is the cost of four visits.';
  }
 };
}