const prefers=matchMedia('(prefers-reduced-motion: reduce)');
export function motion(el,frames,options){
 if(!prefers.matches&&el?.animate)return el.animate(frames,options);
}
export function receipt(host,p){
 const strip=document.createElement('div');
 strip.className='moneyStrip';strip.setAttribute('aria-hidden','true');
 const values=[...(p.fee?[p.fee]:[]),...Array(4).fill(p.rate)];
 values.forEach((v,i)=>{
  const tile=document.createElement('span');tile.textContent='$'+v;
  tile.style.flex=v+' 1 0';tile.dataset.amount=v;
  strip.append(tile);
  motion(tile,[{transform:'translateY(-15px) rotateX(40deg)',opacity:0},{transform:'none',opacity:1}],{duration:360,delay:58*i,fill:'backwards',easing:'cubic-bezier(.25,.7,.4,1)'});
 });
 host.querySelector('strong').after(strip);
}
export function cohort(host,wins,missing){
 let panel=host.querySelector('.outcomes');
 if(!panel){
  panel=document.createElement('div');panel.className='outcomes';
  panel.innerHTML='<div class="dotPlot" aria-hidden="true">'+'<i></i>'.repeat(100)+'</div><div class="plotKey"></div>';
  host.append(panel);
 }
 const key=panel.lastChild;
 key.innerHTML='<span>'+wins+' recovered</span><span>'+(100-wins-missing)+' did not recover</span><span>'+missing+' missing</span>';
 [...panel.firstChild.children].forEach((cell,i)=>{
  const group=i<wins?'pass':i>=100-missing?'absent':'miss';
  if(cell.className!==group){
   cell.className=group;
   motion(cell,[{transform:'scale(.38)'},{transform:'scale(1)'}],{duration:280,delay:3*i,easing:'ease-out'});
  }
 });
}
export function celebrate(host){
 if(prefers.matches)return;
 const box=document.createElement('div');box.className='stardust';box.setAttribute('aria-hidden','true');host.append(box);
 for(let i=0;i<18;i++){
  const chip=document.createElement('i'),a=2*Math.PI*i/18;
  chip.textContent=i%2?'✦':'★';box.append(chip);
  const x=105*Math.cos(a),y=70*Math.sin(a);
  motion(chip,[{opacity:0,transform:'scale(.3)'},{opacity:1,offset:.3},{opacity:0,transform:'translate('+x+'px,'+y+'px) rotate(115deg) scale(1.4)'}],{duration:760,delay:i%3*55,fill:'both',easing:'ease-out'});
 }
 setTimeout(()=>box.remove(),980);
}