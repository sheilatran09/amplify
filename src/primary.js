// Positions stay fixed between frames. No external fonts, images or SVG filters.
const x = i => 116 + 92 * (i % 5);
const y = i => 82 + 83 * Math.floor(i / 5);
const starPath = 'M-5-28Q0-39 5-28L12-15 27-12Q39-10 30 0L20 11 22 26Q24 37 13 32L0 25-13 32Q-24 37-22 26L-20 11-30 0Q-39-10-27-12L-12-15Z';
const sparkle = (a,b,r) => `<path transform="translate(${a} ${b}) scale(${r})" d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10" fill="#ffefaa"/>`;
function star(i,a,b,mint) {
  const face=mint?'#5fe0b5':'#ffd338', edge=mint?'#169c91':'#e9823c';
  return `<g transform="translate(${a} ${b})"><g data-star="${i}">
    <path fill="${edge}" d="${starPath}" transform="translate(0 4)"/>
    <path fill="${face}" stroke="${mint?'#baffea':'#fff28a'}" stroke-width="2" d="${starPath}"/>
    <path d="M-18-10L-9-12-5-20" fill="none" stroke="white" opacity=".68" stroke-width="3.6" stroke-linecap="round"/>
    <g fill="#111532"><ellipse cx="-8" rx="3" ry="4.5" cy="3"/><ellipse cx="8" rx="3" ry="4.5" cy="3"/></g>
    <path d="M-4 10Q0 15 4 10" fill="none" stroke="#111532" stroke-width="2.8" stroke-linecap="round"/>
    <g fill="#ec7379"><ellipse cx="-14" cy="9" rx="4" ry="2.3"/><ellipse cx="14" cy="9" rx="4" ry="2.3"/></g>
    </g></g>`;
}
const label = (a,b,t,c='#ffffff') => `<text x="${a}" y="${b}" font-family="Arial,sans-serif" font-size="23" font-weight="bold" fill="${c}" text-anchor="middle">${t}</text>`;
function board(svg,moved,stage,progress=1) {
  const full=moved.length===2;
  const t=Math.max(0,Math.min(progress,1));
  const flying=stage===2 && t<0.78;
  const arriving=stage===0 && t<0.6;
  const left=5-moved.length;
  const slots=Array.from({length:10},(_,i)=>{
    const open=i>=8+(flying?Number(t>=.39):moved.length);
    return `<rect x="${x(i)-43}" y="${y(i)-39}" width="86" height="78" rx="16" fill="${open?'#141a3d':'#343c74'}" stroke="${open?'#a7f8dd':'#4a5389'}" stroke-width="${open?3:1.5}" ${open?'stroke-dasharray="6 5"':''}/>`;
  }).join('');
  svg.setAttribute('aria-label',`${8+moved.length} stars in the ten-frame. ${left} stars below it.`);
  svg.innerHTML=`<rect width="600" height="350" rx="22" fill="#111532"/>
    <path d="M0 300Q36 251 74 307Q119 289 172 350H0M600 232Q561 234 559 273Q506 259 489 314Q469 300 430 350H600" fill="#242b56"/>
    ${[[30,67,1],[558,85,.8],[41,243,.8],[550,199,1.1],[577,34,.6],[160,21,.6],[24,182,.5],[427,22,.7],[567,299,.8],[58,330,.7]].map(t=>sparkle(...t)).join('')}
    ${label(300,28,stage===1?'2 empty spots':flying?'Fill the box':full?'10 stars':(8+moved.length)+' stars',full?'#5fe0b5':'#ffea94')}
    <rect x="64" y="36" width="472" height="175" rx="22" fill="#222855" stroke="${full?'#5fe0b5':'#6874ac'}" stroke-width="2"/>
    ${slots}
    ${Array.from({length:8},(_,i)=>star(i,x(i),y(i),false)).join('')}
    ${Array.from({length:5},(_,i)=>{
      const j=moved.indexOf(i);
      if(j<0){
        const u=arriving?Math.min(1,Math.max(0,(t-i*.07)/.31)):1;
        return star(i+8,x(i),274+128*(1-u)**3,true);
      }
      const u=flying?Math.min(1,Math.max(0,(t-j*.39)/.39)):1;
      const glide=u*u*(3-2*u);
      return star(i+8,x(i)+(x(j+8)-x(i))*glide+9*Math.sin(Math.PI*u),274+(y(j+8)-274)*glide,true);
    }).join('')}
    ${stage===1?[3,4].map(i=>`<path transform="translate(${x(i)} 0)" d="M0 232V206M-8 214L0 205 8 214" stroke="#a7f8dd" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`).join(''):''}
    ${stage>=2&&!flying?`<rect x="70" y="234" width="276" height="81" rx="19" fill="none" stroke="#5fe0b5" stroke-width="2"/>`:''}
    ${label(300,341,flying?'':full?'3 left':left+' more','#92f6d5')}`;
}

export const lesson={
  title:'Light up the sky with Pip',
  subtitle:'Can you fill Pip’s sky?',
  context:'Pip has 8 gold stars. 5 green stars fly in.',
  prompt:'How many stars are in the sky?',
  unit:'stars', answer:13, wrong:12,
  retry:'Tap the green stars. Count the full box, then count on.',
  hint:'Look at the empty spots. Can you fill the box with green stars?',
  why:'You may have counted 8 as your first step. Start at 8. The first new star makes 9.',
  transfer:{prompt:'You put 9 star stickers on a card. A friend adds 5 more. How many stickers are on the card?',answer:14,unit:'stickers',hint:'Start with nine. Use one sticker to make ten. How many are left to count?',reason:'One sticker makes ten. Four more make fourteen!'},
  reason:'Move 2 of the 5 stars to make 10. There are still 3 more. That makes 13 stars.',
  scenes:[
    {caption:'8 gold stars. 5 green stars.',spoken:'Here are eight gold stars. Five green stars came to play. How many stars are here now?',formula:'8 + 5 = ?'},
    {caption:'Can you fill the two spots?',spoken:'This box holds ten stars. Look for the two empty spots. Which stars could we move?',formula:'8 + ? = 10'},
    {caption:'Move 2 stars. Now you have 10 in the box.',spoken:'Move two green stars up. Nine, ten! The box is full. How many green stars are still below?',formula:'8 + 2 = 10'},
    {caption:'10 and 3 more make 13!',spoken:'Three are still below. Start at ten. Eleven, twelve, thirteen! We moved the stars. We did not add any new ones.',formula:'10 + 3 = 13'}
  ],
  draw(svg,step,progress=1){board(svg,step<2?[]:[3,4],step,progress)}
};

export function explore(container) {
  container.innerHTML=`<style>
    .star-lab{max-width:650px;margin:auto;color:#fff;font-family:inherit}
    .star-lab .sky{position:relative;margin:.65rem 0}
    .star-lab svg{display:block;width:100%;height:auto}
    .star-lab .sky button{position:absolute;top:78.29%;width:15%;height:24%;min-height:40px;transform:translate(-50%,-50%);border-radius:50%;border:2px dotted #c5ffed;background:transparent;padding:0;cursor:pointer;touch-action:manipulation}
    .star-lab .sky button:hover,.star-lab .sky button:focus-visible{outline:3px solid #fff;background:#ffffff1c}
    .star-lab .foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
    .star-lab .foot b{font-size:clamp(22px,4vw,34px);color:#ffd338;font-variant-numeric:tabular-nums}
    .star-lab .foot button{padding:.5rem 1rem;border:1px solid #9ca6db;background:#242b56;color:#fff;border-radius:12px;font:inherit;cursor:pointer}
  </style><div class="star-lab">
    <strong role="status" aria-live="polite"></strong>
    <div class="sky"><svg role="img" viewBox="0 0 600 350"></svg></div>
    <div class="foot"><b></b><button type="button">Start over</button></div>
  </div>`;
  const sky=container.querySelector('.sky'), svg=sky.querySelector('svg');
  const reset=container.querySelector('.foot button'), status=container.querySelector('[role="status"]');
  const moved=[];
  function render() {
    board(svg,moved,-1);
    status.textContent=['Tap two green stars to fill the box.','One more! Tap a green star.','You made ten! Three more make thirteen.'][moved.length];
    container.querySelector('.foot b').textContent=['8 + 5 = ?','9 + 4 = ?','10 + 3 = 13'][moved.length];
    sky.querySelectorAll('button').forEach(b=>b.remove());
    if(moved.length===2)return;
    for(let i=0;i<5;i++){
      if(moved.includes(i))continue;
      const btn=document.createElement('button');
      btn.type='button';
      btn.style.left=x(i)/6+'%';
      btn.setAttribute('aria-label','Move green star '+(i+1)+' into the box');
      btn.onclick=event=>{
        const j=moved.length;
        moved.push(i);render();
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
          const token=svg.querySelector('[data-star="'+(8+i)+'"]');
          token.animate?.([{transform:'translate('+(x(i)-x(8+j))+'px,109px)'},{transform:'translate(0,0)'}],{duration:450,easing:'cubic-bezier(.21,.8,.35,1)'});
        }
        if(event.detail===0)(sky.querySelector('button')||reset).focus({preventScroll:true});
      };
      sky.append(btn);
    }
  }
  reset.onclick=()=>{moved.length=0;render();sky.querySelector('button').focus({preventScroll:true})};
  render();
}
