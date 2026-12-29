import * as T from 'three';
import {makeStage,makeBlock,colors} from './blocks.js';
import {plans,at} from './evidence.js';

// A single teaching model drives the text, the SVG fallback and this mechanism.
export function instrument(canvas,motion,ready){
 const {scene,renderer}=makeStage(canvas);
 scene.traverse(o=>{if(o.material?.isShadowMaterial)o.material.opacity=.09});
 const camera=new T.OrthographicCamera(-5.45,5.45,3.21,-3.21,.1,90);
 const brushed=new T.MeshStandardMaterial({color:0x747abb,metalness:.6,roughness:.32});
 const enamel=new T.MeshPhysicalMaterial({color:0x343872,metalness:.24,roughness:.28,clearcoat:1});
 const gold=new T.MeshPhysicalMaterial({color:0xffb62a,metalness:.46,roughness:.23,clearcoat:1});
 const glow=new T.MeshBasicMaterial({color:0xb7aaff});
 const root=new T.Group();scene.add(root);
 function part(group,geometry,material,x,y,z){
  const m=new T.Mesh(geometry,material);m.castShadow=m.receiveShadow=true;m.position.set(x,y,z);group.add(m);return m;
 }
 function drum(group,r,h,y,mat){
  return part(group,new T.CylinderGeometry(r,r*1.015,h,72),mat,0,y,0);
 }
 function block(group,w,h,d,color,x,y,z,label){
  const obj=makeBlock(w,h,d,color,label);obj.position.set(x,y,z);group.add(obj);return obj;
 }
 const arm=2.87,pivot=1.54;
 drum(root,1.59,.23,.13,enamel);drum(root,1.56,.055,.26,glow);drum(root,1.53,.13,.35,brushed);
 drum(root,1.28,.07,.45,enamel);
 part(root,new T.CylinderGeometry(.32,.86,1.13,8),brushed,0,.98,0);
 for(let i=0;i<22;i++){
  const a=(i-10.5)*.105;
  const mark=part(root,new T.BoxGeometry(.028,.015,i%3===0?.19:.09),glow,Math.sin(a)*1.37,.423,Math.cos(a)*1.37);
  mark.rotation.y=a;
 }
 const beam=new T.Group();beam.position.y=pivot;root.add(beam);
 block(beam,6.25,.36,.62,0x8d93dd,0,0,0);
 block(beam,5.94,.07,.025,0xe3e6ff,0,.01,.315);
 const axle=part(root,new T.CylinderGeometry(.53,.53,1.24,64),enamel,0,pivot,0);axle.rotation.x=Math.PI/2;
 for(const z of [-1,1]){
  part(root,new T.TorusGeometry(.417,.068,12,64),gold,0,pivot,.63*z);
  part(root,new T.CylinderGeometry(.275,.275,.11,48),gold,0,pivot,.66*z).rotation.x=Math.PI/2;
 }
 const warm=new T.PointLight(0xff956b,27,14);warm.position.set(5,4,-2);scene.add(warm);
 const cool=new T.PointLight(0x80ffeb,23,14);cool.position.set(-5,4,-2);scene.add(cool);
 const stacks=plans.slice(0,2).map((p,i)=>{
  const pan=new T.Group();root.add(pan);
  block(pan,3.46,.28,2.13,0x444c8a,0,.16,0);
  block(pan,3.28,.10,2.06,0xbfcaff,0,.34,0);
  block(pan,2.62,.055,.05,i?0xff9a84:0x58ffde,0,.15,1.073);
  let floor=.4;
  const tokens=Array.from({length:i+6},(_,j)=>{
    const fee=i&&j===0,amount=fee?p.fee:p.rate,h=amount*.039;
    const mesh=block(pan,2.75,h-.027,1.63,fee?colors.join:i?0xff8a7b:colors.mint,0,floor+h/2,0,'$'+amount);
    if(i&&!fee)mesh.children[1].material.color.setHex(0x201831);
    floor+=h;
    return {mesh,level:mesh.position.y,rank:j-i};
  });
  return {pan,tokens};
 });
 let n=4,angle=0,target=0,yaw=-.18,goal=0,tilt=.25,pitch=.25;
 let raf=0,active=false,started=false,start=0,from=0;
 function tick(now){
  raf=0;
  if(document.hidden||!active)return;
  const t=motion.matches?1:Math.min(1,(now-start)/880);
  const spring=u=>u>=1?1:1-Math.exp(-6*u)*Math.cos(8*u);
  angle=from+(target-from)*spring(t);beam.rotation.z=angle;
  stacks.forEach(({pan,tokens},i)=>{
   const s=i?1:-1;
   pan.position.set(s*arm*Math.cos(angle),pivot+s*arm*Math.sin(angle),0);
   for(const {mesh,level,rank} of tokens){
    mesh.visible=rank<n;
    const k=Math.min(1,Math.max(0,(t-.075*(rank+1))/.47));
    const f=mesh.userData.land?spring(k):1;
    mesh.position.y=level+(1-f)*2;mesh.scale.setScalar(mesh.userData.land?Math.max(.001,Math.min(1,k*4)):1);
    mesh.rotation.y=s*(1-f)*.42;
   }
  });
  if(motion.matches){goal=0;pitch=.25}
  yaw+=(goal-yaw)*(motion.matches?1:.12);tilt+=(pitch-tilt)*(motion.matches?1:.12);
  camera.position.set(Math.sin(yaw)*20,2.63+20*tilt,20*Math.cos(yaw));camera.lookAt(0,2.63,0);
  renderer.render(scene,camera);
  if(!started){ready();started=true}
  if(t<1||Math.abs(yaw-goal)+Math.abs(tilt-pitch)>.0006)request();
 }
 function request(){if(!raf&&active&&!document.hidden)raf=requestAnimationFrame(tick)}
 new ResizeObserver(()=>{
  const {clientWidth:w,clientHeight:h}=canvas;
  if(w&&h){renderer.setSize(w,h,false);camera.left=-3.21*w/h;camera.right=-camera.left;camera.updateProjectionMatrix();request()}
 }).observe(canvas);
 new IntersectionObserver(([e])=>{active=e.isIntersecting;request()}).observe(canvas);
 document.addEventListener('visibilitychange',request);
 canvas.addEventListener('pointermove',e=>{
  if(motion.matches||e.pointerType!=='mouse')return;
  goal=(e.offsetX/canvas.clientWidth-.5)*.63;pitch=.14+e.offsetY/canvas.clientHeight*.24;request();
 });
 canvas.addEventListener('pointerleave',()=>{goal=0;pitch=.25;request()});
 return count=>{
  for(const {tokens} of stacks)for(const {mesh,rank} of tokens)mesh.userData.land=!started||rank>=n;
  n=count;const [l,r]=at(n);from=angle;target=(l-r)*.011;
  start=performance.now();request();
 };
}