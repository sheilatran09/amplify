/** Only for the first Gym A problem, original numbers, $60 subtotal. */
export function mountRebuild(host) {
  host.innerHTML = `
  <style>
    .mw-rebuild{container-type:inline-size;isolation:isolate;background:radial-gradient(ellipse at top,#303675 0%,#111532 77%);border:1px solid #5760a2;border-radius:18px;overflow:hidden;padding:14px;margin:0 0 18px;color:#f6f7ff;font:inherit;font-size:15px;line-height:1.42;font-variant-numeric:tabular-nums}
    .mw-rebuild *{box-sizing:border-box}
    .mw-rebuild .rb-heading{font-size:19px;line-height:1.2;letter-spacing:-.015em;display:block;margin:0 0 6px}
    .mw-rebuild .rb-note{font-size:14px;color:#ced4fa;margin:0 0 10px}
    .mw-rebuild button{font:inherit;min-height:44px;color:inherit;cursor:pointer;border:1px solid transparent}
    .mw-rebuild button:focus-visible{outline:3px solid #fff;outline-offset:3px}
    .mw-rebuild .rb-space{height:184px;position:relative;perspective:760px;margin:0 2px 8px}
    .mw-rebuild .rb-space::before{content:"";position:absolute;inset:45% -15px 0;background-image:radial-gradient(#7788f579 1px,transparent 1.3px);background-size:14px 14px;transform:rotateX(48deg);mask-image:linear-gradient(transparent,black);pointer-events:none}
    .mw-rebuild .rb-space .rb-card{position:absolute;top:91px;left:calc(var(--i) * 25% + 1%);width:23%;height:78px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0;color:white;border-radius:8px;background:linear-gradient(135deg,#526fff,#2944c7);border-top:1px solid #9baaff;box-shadow:0 4px 0 #182c8e,0 9px 12px #05062280;transform:rotateX(13deg) rotateY(-7deg);transition:left .65s cubic-bezier(.25,.85,.3,1),width .65s,top .65s,transform .65s;animation:rb-deal .5s backwards;animation-delay:calc(var(--i) * .08s)}
    .mw-rebuild .rb-card::after{content:"";width:65%;height:5px;background:repeating-linear-gradient(to right,currentColor 0 2px,transparent 2px 4px,currentColor 4px 5px,transparent 5px 8px);opacity:.7}
    .mw-rebuild .rb-card span{font-weight:650;font-size:clamp(9px,2.8cqw,13px);letter-spacing:.01em}
    .mw-rebuild .rb-card b{font-size:clamp(15px,4.8cqw,23px)}
    .mw-rebuild .rb-space .rb-pass{left:1%;top:0;width:37%;background:linear-gradient(125deg,#ffe99b,#ffcb42 62%,#f9ae20);color:#1a1843;border-top-color:#fff4b5;box-shadow:0 4px 0 #b07016,0 9px 16px #04082188;z-index:2;transform:rotateY(10deg) rotateZ(-4deg);touch-action:none;user-select:none;cursor:grab;animation:none}
    .mw-rebuild .rb-pass:hover{filter:brightness(1.07)}
    .mw-rebuild .rb-pass[data-drag]{transition:none;cursor:grabbing;transform:translate(var(--x),var(--y)) rotateZ(4deg) scale(1.04)}
    .mw-rebuild .rb-invite{position:absolute;top:5px;left:44%;right:0;font-size:14px;line-height:1.35;color:#ffe28b}
    .mw-rebuild .rb-invite b{display:block;margin-bottom:2px}
    .mw-rebuild .rb-complete .rb-card{left:calc((var(--i) + 1) * 20% + 1%);width:18%;transform:rotateX(6deg);top:85px}
    .mw-rebuild .rb-complete .rb-pass{left:1%}
    .mw-rebuild .rb-complete .rb-invite{left:0;right:0;text-align:center;color:#84eed1;animation:rb-deal .4s}
    .mw-rebuild .rb-sum{display:flex;justify-content:space-between;align-items:center;padding:10px 2px;border-top:1px dashed #7279b0;margin:0;gap:6px}
    .mw-rebuild .rb-sum b{font-size:23px;color:#5fe0b5}
    .mw-rebuild .rb-toggle{width:100%;border-radius:11px;background:#ffd338;color:#13132b;font-weight:650;padding:8px}
    .mw-rebuild .rb-tabs{display:flex;gap:5px;margin-top:8px}
    .mw-rebuild .rb-tabs button{background:#ffffff0b;border-radius:9px;flex:1;padding:5px 3px;font-size:14px}
    .mw-rebuild .rb-tabs [aria-pressed=true]{background:#303d84;border-color:#849afa}
    .mw-rebuild .rb-panel{min-height:184px;animation:rb-deal .4s}
    .mw-rebuild .rb-panel[hidden]{display:none}
    .mw-rebuild table{width:100%;font-size:14px;border-collapse:collapse}
    .mw-rebuild table :is(td,th){border:0;border-bottom:1px solid #ffffff1c;text-align:right;padding:5px 4px}
    .mw-rebuild table :is(td,th):first-child{text-align:left}
    .mw-rebuild table tbody tr:last-child{font-weight:bold;color:#5fe0b5}
    .mw-rebuild .rb-math{padding:16px 0;text-align:center;font-size:clamp(17px,5.6cqw,26px);font-weight:650}
    .mw-rebuild .rb-math p{font:inherit;margin:8px 0;color:inherit}
    .mw-rebuild .rb-math small{display:block;color:#d2d5f3;font-size:14px;font-weight:400}
    .mw-rebuild .rb-fee{color:#ffd338}.mw-rebuild .rb-visit{color:#aebfff}
    @keyframes rb-deal{from{opacity:0;transform:translateY(-12px) rotateX(22deg)}}
    @media(prefers-reduced-motion:reduce){.mw-rebuild *{animation:none!important;transition:none!important}}
  </style>
  <section class="mw-rebuild" aria-label="Rebuild the Gym A cost">
    <strong class="rb-heading">Rebuild your $60</strong>
    <p class="rb-note">Four visits at $15 each. What did you pay before the first visit?</p>
    <div class="rb-panel rb-space">
      <div class="rb-invite"></div>
      <button type="button" class="rb-card rb-pass" style="--i:-1"><span>JOIN</span><b>$20</b></button>
      ${[0,1,2,3].map(i=>'<div class="rb-card" style="--i:'+i+'"><span>VISIT '+(i+1)+'</span><b>$15</b></div>').join('')}
    </div>
    <div class="rb-panel" hidden></div>
    <div class="rb-panel rb-math" hidden></div>
    <div class="rb-sum" role="status" aria-atomic="true"></div>
    <button type="button" class="rb-toggle"></button>
    <div class="rb-tabs" role="group" aria-label="Show the same cost another way">
      <button type="button">Cards</button><button type="button">Table</button><button type="button">Equation</button>
    </div>
  </section>`;
  const root=host.querySelector('.mw-rebuild');
  const get=selector=>root.querySelector(selector);
  const panels=[...root.querySelectorAll('.rb-panel')];
  const modes=[...root.querySelectorAll('.rb-tabs button')];
  const pass=get('.rb-pass'), toggle=get('.rb-toggle');
  let joined=false, drag=null, suppressClick=false;
  function display(index) {
    panels.forEach((node,i)=>{node.hidden=i!==index;});
    modes.forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)));
  }
  function refresh() {
    const fee=joined?20:0;
    const action=joined?'Remove the $20 fee':'Add the $20 joining fee';
    toggle.textContent=action;
    pass.setAttribute('aria-label',action);
    pass.setAttribute('aria-pressed',String(joined));
    panels[0].classList.toggle('rb-complete',joined);
    get('.rb-invite').innerHTML=joined?'<b>One fee. Four visits.</b>Only visits repeat.':'<b>Pay once</b>Tap or drag the pass down.';
    get('.rb-sum').innerHTML='<span>'+(joined?'Gym A total':'Visits only')+'</span><b>$'+(60+fee)+'</b>';
    panels[1].innerHTML='<table aria-label="Cost as visits increase"><thead><tr><th>Visits</th><th>Visit cost</th><th>'+(joined?'Total':'Subtotal')+'</th></tr></thead><tbody>'+
      [0,1,2,3,4].map(n=>'<tr><td>'+n+'</td><td>$'+15*n+'</td><td>$'+(fee+15*n)+'</td></tr>').join('')+'</tbody></table>';
    panels[2].innerHTML=joined?
      '<small>One fee plus the visits</small><p><span class="rb-fee">$20</span> + <span class="rb-visit">4 × $15</span></p><p>= $20 + $60</p><p>= $80</p>':
      '<small>Visits only</small><p class="rb-visit">4 × $15 = $60</p><small>Which charge stays the same even at zero visits?</small>';
  }
  function flip(){joined=!joined;refresh();}
  modes.forEach((button,i)=>button.onclick=()=>display(i));
  toggle.onclick=flip;
  pass.onclick=e=>{if(!suppressClick || e.detail===0)flip();suppressClick=false;};
  pass.onpointerdown=e=>{
    suppressClick=false;
    if(joined || e.button!==0 || !e.isPrimary)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    pass.setPointerCapture(e.pointerId);
  };
  pass.onpointermove=e=>{
    if(!drag || drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)<6 && !suppressClick)return;
    suppressClick=true;
    pass.setAttribute('data-drag','');
    pass.style.setProperty('--x',Math.min(panels[0].clientWidth*.59,Math.max(-4,dx))+'px');
    pass.style.setProperty('--y',Math.min(96,Math.max(-4,dy))+'px');
  };
  pass.onpointerup=e=>{
    if(!drag || drag.id!==e.pointerId)return;
    const accept=e.clientY-drag.y>42;
    drag=null;pass.removeAttribute('data-drag');
    if(accept){suppressClick=true;flip();}
  };
  pass.onpointercancel=pass.onlostpointercapture=()=>{drag=null;pass.removeAttribute('data-drag');};
  display(0);refresh();
  return ()=>root.parentNode===host&&host.replaceChildren();
}

export function mountPaths(host,report){
  host.innerHTML='<section class="path-picker"><h3>How did you get $60?</h3><p>Choose what looks like your work. You can change your mind.</p><div class="row"><button type="button" class="btn alt" data-path="visits">4 × $15</button><button type="button" class="btn alt" data-path="rates">$20 + 4 × $10</button><button type="button" class="btn alt" data-path="other">Another way</button></div><div class="path-detail"></div></section>';
  const detail=host.querySelector('.path-detail'),buttons=host.querySelectorAll('[data-path]');
  let cleanup;
  for(const b of buttons)b.onclick=()=>{
    if(b.getAttribute('aria-pressed')==='true')return;
    for(const el of buttons)el.setAttribute('aria-pressed',String(el===b));
    cleanup?.();cleanup=null;detail.replaceChildren();
    const path=b.dataset.path;
    report(path);
    if(path==='visits')cleanup=mountRebuild(detail);
    else if(path==='other')detail.innerHTML='<p>Try a sketch. Draw one box for each visit. Where does the cost to join go? Check that each price comes from Gym A.</p>';
    else{
      detail.innerHTML='<p>The $20 joining fee belongs to Gym A. Which price belongs with it?</p><div class="row"><button type="button" class="btn alt" data-rate="10">$10 a visit</button><button type="button" class="btn alt" data-rate="15">$15 a visit</button></div><p role="status"></p>';
      for(const rate of detail.querySelectorAll('button'))rate.onclick=()=>{
        detail.querySelector('p[role]').textContent=rate.dataset.rate==='10'
          ? 'That price belongs to Gym B. Look at the two prices in Gym A’s column.'
          : 'Yes. Keep $20, then add four groups of $15. Try the total below.';
      };
    }
  };
  return ()=>{cleanup?.();host.replaceChildren()};
}
