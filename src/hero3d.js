import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { makeBlock, makeStage, dispose, loop, colors } from './blocks.js';
import { stepFall } from './physics.js';

const UNIT = .058, WIDE = 1.75, DEEP = 1.15;
const fee = v => ({ v, kind: 'join', label: `$${v} join` }), visits = v => Array.from({ length: 4 }, () => ({ v, kind: 'visit', label: `$${v}` }));
const towers = [
  { name: 'Leo', blocks: visits(15) },
  { name: 'Sam', blocks: [fee(20), ...visits(10)] },
  { name: 'Gym A', blocks: [fee(20), ...visits(15)] },
];

// Two students, two ways to $60, drawn to the same scale. Loose blocks tumble around them and move away from the pointer.
export function hero(canvas, calm) {
  const { renderer, scene } = makeStage(canvas);
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 80);
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -14, 0) });
  world.allowSleep = true; world.broadphase = new CANNON.SAPBroadphase(world); world.solver.iterations = 10;
  world.defaultContactMaterial.friction = .45; world.defaultContactMaterial.restitution = .25;
  const wall = (x, y, z, rx, ry) => { const b = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() }); b.position.set(x, y, z); b.quaternion.setFromEuler(rx, ry, 0); world.addBody(b); };
  wall(0, 0, 0, -Math.PI / 2, 0); wall(-3.75, 0, 0, 0, Math.PI / 2); wall(3.75, 0, 0, 0, -Math.PI / 2); wall(0, 0, -2.4, 0, 0); wall(0, 0, 2.3, Math.PI, 0);

  let third = false, clock = 0;
  const columns = towers.map((t, i) => {
    const group = new THREE.Group(); scene.add(group);
    const tag = makeBlock(1.3, .42, .1, 0x2a2e63, t.name); tag.position.set(0, .23, 1.02); group.add(tag);
    const body = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, shape: new CANNON.Box(new CANNON.Vec3(WIDE / 2, 2.2, DEEP / 2 + .85)) }); body.position.set(0, i === 2 ? -20 : 2.2, .85); world.addBody(body);
    return { group, body, x: [-1.35, 1.35, 9][i], blocks: [], shown: -1, start: i === 2 ? Infinity : .25 + i * .15 };
  });
  columns.forEach(c => { c.group.position.x = c.x; });
  const fill = (c, blocks) => {
    let y = 0;
    c.blocks = blocks.map((b, i) => {
      const h = b.v * UNIT, mesh = makeBlock(WIDE, h - .03, DEEP, colors[b.kind], b.label); mesh.visible = false; c.group.add(mesh);
      const block = { v: b.v, h, mesh, floor: y, y: calm ? y : 8.5, speed: 0, landed: calm, at: i * .13 }; y += h; return block;
    });
    c.top = y;
  };
  columns.slice(0, 2).forEach((c, i) => fill(c, towers[i].blocks));

  // The learner towers are already present when switching from the scale.
  for(const c of columns.slice(0,2)){
    c.start=-2;
    for(const b of c.blocks){b.y=b.floor;b.speed=0;b.landed=true}
  }
  const kinds = [['+', 'coral'], ['n', 'visit'], ['=', 'mint'], ['20', 'join'], ['×', 'coral'], ['4', 'visit'], ['?', 'pale'], ['15', 'visit'], ['60', 'mint']];
  const loose = Array.from({ length: innerWidth < 860 ? 7 : 12 }, (_, i) => {
    const [text, kind] = kinds[i % kinds.length], w = text.length > 1 ? .82 : .62, h = .6;
    const mesh = makeBlock(w, h, .6, colors[kind], text), back = mesh.children[1].clone(); back.position.z *= -1; back.rotation.y = Math.PI; mesh.add(back); scene.add(mesh);
    const body = new CANNON.Body({ mass: w, shape: new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, .3)), sleepSpeedLimit: .25, sleepTimeLimit: .6, angularDamping: .3 });
    const side = i % 2 ? 1 : -1; body.position.set(side * (2.5 + (i * .77) % .9), 5 + i * .6, i % 3 ? .4 : -1.5);
    body.quaternion.setFromEuler((i * 1.3) % 1 - .5, (i * .7) % 1 - .5, (i * 2.1) % 1.4 - .7); world.addBody(body); return { mesh, body };
  });

  const hand = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, shape: new CANNON.Sphere(.6) }); hand.position.set(0, -20, 0); world.addBody(hand);
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1), aim = new THREE.Vector3(0, -20, 0), pointer = new THREE.Vector2(); let sway = 0;
  if (!calm) canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(); if(!r.width||!r.height)return; pointer.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, camera); ray.ray.intersectPlane(plane, aim); for (const i of loose) i.body.wakeUp();
  }, { passive: true });

  let far = 14;
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; far = Math.max(12.4, 16.2 / Math.max(.5, w / h)); camera.updateProjectionMatrix();
  };
  new ResizeObserver(size).observe(canvas); size();

  // The number above a tower counts what has landed.
  function total(c) {
    const sum = c.blocks.reduce((s, b) => s + (b.landed ? b.v : 0), 0);
    if (sum === c.shown) return;
    c.shown = sum; if (c.sign) { c.group.remove(c.sign); dispose(c.sign); }
    c.sign = makeBlock(1.25, .62, .16, sum === 80 ? colors.mint : colors.pale, `$${sum}`); c.pulse = 1; c.group.add(c.sign);
  }
  function step(dt) {
    clock += dt;
    for (const c of columns) {
      for (const b of c.blocks) {
        if (!calm && clock < c.start + b.at) continue;
        b.mesh.visible = true; if (!calm) stepFall(b, b.floor, dt); b.mesh.position.set(0, .46 + b.y + b.h / 2, 0);
      }
      if (c.blocks.length) { total(c); c.pulse *= Math.exp(-dt * 7); const top = c.blocks.reduce((m, b) => b.landed ? Math.max(m, b.floor + b.h) : m, 0); c.high = (c.high ?? top) + (top - (c.high ?? top)) * (calm ? 1 : Math.min(1, dt * 14)); c.sign.position.set(0, .46 + c.high + .5, 0); c.sign.scale.setScalar(1 + c.pulse * .16); }
      const speed = calm ? 1 : Math.min(1, dt * 6); c.group.position.x += (c.x - c.group.position.x) * speed; c.body.position.x = c.group.position.x;
    }
  }
  if (calm) { for (let i = 0; i < 500; i++) world.step(1 / 60); step(1 / 60); }
  loop(canvas, dt => {
    step(dt);
    if (!calm) { hand.velocity.set((aim.x - hand.position.x) * 9, (Math.max(.5, aim.y) - hand.position.y) * 9, (1.2 - hand.position.z) * 9); world.step(1 / 60, dt, 3); sway += (pointer.x * .1 - sway) * Math.min(1, dt * 3); }
    for (const { mesh, body } of loose) { mesh.position.copy(body.position); mesh.quaternion.copy(body.quaternion); }
    camera.position.set(Math.sin(sway - .06) * far, 3.5, Math.cos(sway - .06) * far); camera.lookAt(0, 2.45, 0);
    renderer.render(scene, camera);
    if(third && columns[2].blocks.every(b=>b.landed))canvas.dataset.settled='true';
  });

  return function compare() {
    delete canvas.dataset.settled;third = !third; const c = columns[2];
    [columns[0].x, columns[1].x, c.x] = third ? [-2.35, 0, 2.35] : [-1.35, 1.35, 9];
    for (const b of c.blocks) { c.group.remove(b.mesh); dispose(b.mesh); }
    c.blocks = []; if (c.sign) { c.group.remove(c.sign); dispose(c.sign); c.sign = null; } c.shown = -1; c.high = undefined;
    c.body.position.y = third ? 2.2 : -20; for (const i of loose) { i.body.wakeUp(); i.mesh.visible=!third; }
    if (third) { c.group.position.x = calm ? 2.35 : 6; c.start = clock + .35; fill(c, towers[2].blocks); }
    return third;
  };
}
