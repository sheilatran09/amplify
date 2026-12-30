// The secant through (3,9) and (3+h,(3+h)^2) has slope 6+h.
const calm=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export const slope=h=>6+h;
function plot(svg,h,phase,trail=[]){
 const X=t=>62+86*t,Y=y=>298-11*y;
 const p=3+h,m=slope(h);
 const line=(x1,y1,x2,y2,color,width=2,extra='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+width+'" '+extra+'/>';
 const label=(x,y,v,c='#cbd5ff',size=16)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" font-family="Lexend Variable,sans-serif">'+v+'</text>';
 const a='#ffd338',b='#5fe0b5';
 const grid=Array.from({length:6},(_,i)=>line(X(i),23,X(i),298,'#29325a',1)+line(62,Y(i*5),492,Y(i*5),'#29325a',1)+label(X(i)-4,320,i)+label(30,Y(i*5)+5,i*5)).join('');
 const path=Array.from({length:101},(_,i)=> (i?'L':'M')+X(i/20)+' '+Y((i/20)**2)).join(' ');
 const marker=(x,y,col)=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+col+'" stroke="#111532" stroke-width="2"/>';
 svg.setAttribute('aria-label','Position versus time. '+(h?'Secant slope ':'Tangent slope ')+m.toFixed(2)+' meters per second.');
 svg.innerHTML='<rect width="600" height="350" rx="18" fill="#111532"/>'+grid+
 line(62,298,498,298,'#8491ba')+line(62,24,62,298,'#8491ba')+label(74,43,'Position (m)')+label(424,342,'Time (s)')+
 '<path d="'+path+'" fill="none" stroke="#91aaff" stroke-width="4"/>'+
 line(X(3),Y(9),X(3),298,'#8491ba',2,'stroke-dasharray="4 4"')+
 line(62,Y(9),X(3),Y(9),'#8491ba',2,'stroke-dasharray="4 4"')+
 trail.map((g,i)=>line(X(3-9/slope(g)),298,X(5),Y(9+2*slope(g)),a,2,'opacity="'+(.06+.07*i)+'"')).join('')+
 line(X(3-9/m),298,X(5),Y(9+2*m),h?a:b,h?3:5)+
 (h?marker(X(p),Y(p*p),a):'')+marker(X(3),Y(9),b)+
 label(334,219,'(3, 9)',b,18)+label(85,89,h?'Secant slope':'Tangent slope',h?a:b,18)+
 label(85,119,m.toFixed(2)+' m/s',h?a:b,25)+label(85,149,'s(t) = t²','#91aaff',19);
}
export const lesson={
 title:'Race day: the broken speed display',subtitle:'Recover the missing speed',
 context:'Your race car’s speed display goes dark on a straightaway. The track camera records position in meters as s(t) = t², with t in seconds.',
 prompt:'What is the instantaneous velocity at t = 3 seconds?',unit:'m/s',answer:6,wrong:3,
 read:'Your race car loses its speed display. Position in meters is time squared. What is the instantaneous velocity at three seconds?',
 retry:'Find the average velocity from t = 2 to 3, then from t = 3 to 4. Shrink both intervals. What value do they get close to?',
 other:{9:'9 meters is the car’s position. How fast is the position changing?'},
 hint:'Three is the average velocity from 0 to 3. Move the second point closer to t = 3. What happens to the slope?',
 why:'The answer 3 may come from averaging over three seconds. Ask which interval the student used.',
 reason:'The secant slope is 6 + h for nonzero h. As h approaches zero, the slope approaches 6 m/s.',
 transfer:{prompt:'A second car follows s(t) = 2t² meters. What is its instantaneous velocity at t = 4 seconds?',answer:16,unit:'m/s',read:'A second car has position two times t squared in meters. Find its velocity at four seconds.',hint:'Use the change in position from 4 to 4 + h. Divide by h before taking the limit.',reason:'The average over the first four seconds is 8 m/s. The slope over the short interval is 16 + 2h, which approaches 16.'},
 scenes:[
 {caption:'At 3 seconds the car has traveled 9 meters.',spoken:'The graph shows position. At three seconds the car is nine meters along the track. That is distance, not speed.',formula:'s(3) = 3² = 9 m'},
 {caption:'The line through two points measures an average.',spoken:'From zero to three seconds the car traveled nine meters. Three meters per second is its average velocity over that interval.',formula:'(9 − 0) / (3 − 0) = 3 m/s'},
 {caption:'Slide the gold point toward t = 3 from the left.',spoken:'Move the second point closer. The slope is six plus h. As the time gap shrinks, the average velocity gets closer to six.',formula:'[(3 + h)² − 9] / h = 6 + h,  h ≠ 0'},
 {caption:'Approach from the right. Both slopes tend to 6.',spoken:'The same limit appears from the right. The tangent slope gives the velocity at that instant. Six meters per second.',formula:'As h → 0, 6 + h → 6, so s′(3) = 6 m/s'}
 ],
 draw(svg,step,progress=1){plot(svg,[-3,-3,-3+2.95*progress,2*(1-progress)][step],step)}
};
export function explore(container){
 container.innerHTML='<svg viewBox="0 0 600 350" role="img" style="width:100%"></svg><label for="gap">Slide the second point toward t = 3</label><input id="gap" type="range" min="-3" max="2" step=".05" value="-3" style="width:100%;accent-color:#ffd338;min-height:44px"><p role="status"></p><button class="btn alt">Slide it for me</button>';
 const input=container.querySelector('input'),svg=container.querySelector('svg'),trail=[];let last=-3;
 function draw(){
 const h=+input.value;
 if(Math.abs(h-last)>=.2){trail.push(last);if(trail.length>5)trail.shift();last=h}
 plot(svg,h,undefined,trail);
 container.querySelector('p').textContent=h?'At t = '+(3+h).toFixed(2)+' s, the secant slope is '+slope(h).toFixed(2)+' m/s.':'The two points are now one, so there is no second point to use. The slopes on both sides were closing in on this line.';
 }
 let raf=0;
 const show=container.querySelector('button');
 function stop(){cancelAnimationFrame(raf);show.textContent='Show the limit'}
 input.oninput=()=>{stop();draw()};
 show.onclick=()=>{
  stop();
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){input.value=0;draw();return}
  const start=performance.now(),from=Number(input.value)||2;
  show.textContent='Approaching the tangent…';
  function zoom(now){
   if(!container.contains(input))return;
   const u=Math.min(1,(now-start)/1550);
   input.value=u===1?0:Math.sign(from)*Math.max(.05,Math.abs(from)*(1-u)**2);
   draw();
   if(u<1)raf=requestAnimationFrame(zoom);else stop();
  }
  raf=requestAnimationFrame(zoom);
 };draw();
}
