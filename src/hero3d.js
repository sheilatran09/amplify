import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { makeBlock, makeStage, loop, colors } from './blocks.js';

// Rigid-body blocks that fall, pile up and move out of the way of the pointer.
export function hero(canvas) {
  const { renderer, scene } = makeStage(canvas);
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 80);
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -14, 0) });
  world.allowSleep = true; world.broadphase = new CANNON.SAPBroadphase(world); world.solver.iterations = 12;
  world.defaultContactMaterial.friction = .45; world.defaultContactMaterial.restitution = .22;
  const wall = (x, y, z, rx, ry) => { const b = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() }); b.position.set(x, y, z); b.quaternion.setFromEuler(rx, ry, 0); world.addBody(b); return b; };
  wall(0, 0, 0, -Math.PI / 2, 0);
  const left = -3.4, right = 3.4;
  wall(left, 0, 0, 0, Math.PI / 2); wall(right, 0, 0, 0, -Math.PI / 2); wall(0, 0, -1.7, 0, 0); wall(0, 0, 1.9, Math.PI, 0);

  const kinds = [['20', 'join'], ['15n', 'visit'], ['=', 'mint'], ['50', 'join'], ['10n', 'visit'], ['+', 'coral'], ['n', 'visit'], ['6', 'mint'], ['$', 'join'], ['×', 'coral'], ['5n', 'visit'], ['30', 'join']];
  const items = Array.from({ length: 21 }, (_, i) => {
    const [text, kind] = kinds[i % kinds.length], w = text.length > 1 ? 1.35 : .95, h = .92, d = .92;
    const mesh = makeBlock(w, h, d, colors[kind], text); scene.add(mesh);
    const back = mesh.children[1].clone(); back.position.z *= -1; back.rotation.y = Math.PI; mesh.add(back);
    const body = new CANNON.Body({ mass: w, shape: new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)), sleepSpeedLimit: .25, sleepTimeLimit: .6, angularDamping: .25 });
    body.position.set(left + 1 + ((i * 2.37) % (right - left - 2)), 4 + i * .85, ((i * .73) % 1.7) - .8);
    body.quaternion.setFromEuler(((i * 1.3) % 1) - .5, ((i * .7) % 1) - .5, ((i * 2.1) % 1.4) - .7);
    world.addBody(body); return { mesh, body, initial:body.position.clone(), rotation:body.quaternion.clone() };
  });

  const hand = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, shape: new CANNON.Sphere(.75) }); hand.position.set(0, -20, 0); world.addBody(hand);
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), aim = new THREE.Vector3(0, -20, 0), pointer = new THREE.Vector2();
  let active=false,dirty=true,until=0;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  canvas.addEventListener('pointerleave',()=>{active=false;hand.position.set(0,-20,0);hand.velocity.setZero()});
  canvas.addEventListener('pointermove', e => {
    if(reduce.matches||e.pointerType!=='mouse')return;
    active=true;until=performance.now()+4000;
    const r = canvas.getBoundingClientRect(); pointer.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, camera); ray.ray.intersectPlane(plane, aim); for (const i of items) i.body.wakeUp();
  });
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    dirty=true;renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.position.set(0, 4, Math.max(10,14/camera.aspect));camera.lookAt(0,2.35,0); camera.updateProjectionMatrix();
  };
  new ResizeObserver(size).observe(canvas); size();
  function replay(){
    for(const i of items){
      i.body.position.copy(i.initial);i.body.quaternion.copy(i.rotation);
      i.body.velocity.setZero();i.body.angularVelocity.setZero();i.body.wakeUp();
    }
    hand.velocity.setZero();hand.position.set(0,-20,0);active=false;dirty=true;
    until=performance.now()+4400;
    if(reduce.matches){for(let i=0;i<360;i++)world.step(1/60);until=0}
  }
  reduce.addEventListener('change',replay);
  replay();
  loop(canvas, dt=>{
    if(!dirty && performance.now()>until)return;
    dirty=false;
    if(!reduce.matches){
      if(active)hand.velocity.set((aim.x-hand.position.x)*10,(Math.max(.65,aim.y)-hand.position.y)*10,0);
      world.step(1/60,dt,3);
    }
    for(const {mesh,body} of items){mesh.position.copy(body.position);mesh.quaternion.copy(body.quaternion)}
    renderer.render(scene,camera);
  });
  return replay;
}
