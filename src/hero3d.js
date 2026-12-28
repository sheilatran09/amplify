import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { makeBlock, makeStage, loop, colors } from './blocks.js';

// Rigid-body blocks that fall, pile up and move out of the way of the pointer.
export function hero(canvas, calm) {
  const { renderer, scene } = makeStage(canvas), small = innerWidth < 860;
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 80);
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -14, 0) });
  world.allowSleep = true; world.broadphase = new CANNON.SAPBroadphase(world); world.solver.iterations = 12;
  world.defaultContactMaterial.friction = .45; world.defaultContactMaterial.restitution = .22;
  const wall = (x, y, z, rx, ry) => { const b = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() }); b.position.set(x, y, z); b.quaternion.setFromEuler(rx, ry, 0); world.addBody(b); return b; };
  wall(0, 0, 0, -Math.PI / 2, 0);
  const left = small ? -3.4 : .4, right = small ? 3.4 : 7.6;
  wall(left, 0, 0, 0, Math.PI / 2); wall(right, 0, 0, 0, -Math.PI / 2); wall(0, 0, -1.7, 0, 0); wall(0, 0, 1.9, Math.PI, 0);

  const kinds = [['20', 'join'], ['15n', 'visit'], ['=', 'mint'], ['50', 'join'], ['10n', 'visit'], ['+', 'coral'], ['n', 'visit'], ['6', 'mint'], ['$', 'join'], ['×', 'coral'], ['5n', 'visit'], ['30', 'join']];
  const items = Array.from({ length: small ? 14 : 34 }, (_, i) => {
    const [text, kind] = kinds[i % kinds.length], w = text.length > 1 ? 1.35 : .95, h = .92, d = .92;
    const mesh = makeBlock(w, h, d, colors[kind], text); scene.add(mesh);
    const back = mesh.children[1].clone(); back.position.z *= -1; back.rotation.y = Math.PI; mesh.add(back);
    const body = new CANNON.Body({ mass: w, shape: new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)), sleepSpeedLimit: .25, sleepTimeLimit: .6, angularDamping: .25 });
    body.position.set(left + 1 + ((i * 2.37) % (right - left - 2)), 4 + i * .85, ((i * .73) % 1.7) - .8);
    body.quaternion.setFromEuler(((i * 1.3) % 1) - .5, ((i * .7) % 1) - .5, ((i * 2.1) % 1.4) - .7);
    world.addBody(body); return { mesh, body };
  });

  const hand = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, shape: new CANNON.Sphere(.75) }); hand.position.set(0, -20, 0); world.addBody(hand);
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), aim = new THREE.Vector3(0, -20, 0), pointer = new THREE.Vector2();
  if (!calm) canvas.parentElement.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(); pointer.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, camera); ray.ray.intersectPlane(plane, aim); for (const i of items) i.body.wakeUp();
  });
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.position.set(0, 3.4, small ? 25 : 15.5 * Math.max(1, 1.62 / (w / h))); camera.lookAt(0, small ? 7.2 : 3.2, 0); camera.updateProjectionMatrix();
  };
  new ResizeObserver(size).observe(canvas); size();
  if (calm) for (let i = 0; i < 700; i++) world.step(1 / 60);
  loop(canvas, dt => {
    if (!calm) {
      hand.velocity.set((aim.x - hand.position.x) * 9, (Math.max(.6, aim.y) - hand.position.y) * 9, 0);
      world.step(1 / 60, dt, 3);
    }
    for (const { mesh, body } of items) { mesh.position.copy(body.position); mesh.quaternion.copy(body.quaternion); }
    renderer.render(scene, camera);
  });
}
