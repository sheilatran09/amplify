import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const colors = { join: 0xffd338, visit: 0x4b6bff, coral: 0xff6b57, mint: 0x5fe0b5, pale: 0xcfd5ff };
const labels = new Map();

function labelTexture(text, dark) {
  const key = text + dark;
  if (labels.has(key)) return labels.get(key);
  const c = document.createElement('canvas'), x = c.getContext('2d'), font = '800 92px "Lexend Variable", sans-serif';
  x.font = font;
  c.width = Math.ceil(x.measureText(text).width) + 20; c.height = 116;
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = dark ? '#12132b' : '#ffffff';
  x.fillText(text, c.width / 2, 62);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData = { ratio: c.width / c.height };
  labels.set(key, t);
  return t;
}

export function makeBlock(w, h, d, color, text) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new RoundedBoxGeometry(w, h, d, 4, Math.min(.09, h * .28)),
    new THREE.MeshPhysicalMaterial({ color, roughness: .34, clearcoat: .7, clearcoatRoughness: .25 }),
  );
  body.castShadow = body.receiveShadow = true;
  group.add(body);
  if (text) {
    const map = labelTexture(text, color === colors.join || color === colors.mint || color === colors.pale);
    const size = Math.min(h * .8, .46, (w * .86) / map.userData.ratio);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(size * map.userData.ratio, size), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }));
    face.position.z = d / 2 + .006;
    group.add(face);
  }
  return group;
}

export function dispose(group) {
  group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
}

export function makeStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .42; pm.dispose();
  const sun = new THREE.DirectionalLight(0xffffff, 2.1);
  sun.position.set(4, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -4, far: 30 });
  const rim = new THREE.PointLight(colors.visit, 60, 30); rim.position.set(-6, 4, -4);
  scene.add(sun, rim);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .34 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  return { renderer, scene };
}

// Run a loop only while its canvas is on screen and the tab is open.
export function loop(canvas, frame) {
  let id = 0, last = 0, seen = false;
  const tick = now => { id = requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000); last = now; frame(dt, now / 1000); };
  const update = () => {
    const run = seen && !document.hidden;
    if (run && !id) { last = performance.now(); id = requestAnimationFrame(tick); }
    if (!run && id) { cancelAnimationFrame(id); id = 0; }
  };
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; update(); }).observe(canvas);
  document.addEventListener('visibilitychange', update);
}
