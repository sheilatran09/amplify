import * as THREE from 'three';
import { makeBlock, makeStage, dispose, loop, colors } from './blocks.js';
import { stepBeam, stepFall } from './physics.js';

const UNIT = .0185, ARM = 1.72, PIVOT = .95;

// A 3D balance scale. Give it the blocks for each side and physics does the rest.
export class Scale3D {
  constructor(canvas, { calm = false, names = ['Gym A', 'Gym B'] } = {}) {
    Object.assign(this, { canvas, calm, sides: [[], []], beam: { angle: 0, speed: 0 }, yaw: 0, turn: 0 });
    const { renderer, scene } = makeStage(canvas);
    this.renderer = renderer; this.scene = scene;
    this.camera = new THREE.PerspectiveCamera(31, 1, .1, 60);
    const metal = new THREE.MeshPhysicalMaterial({ color: 0x59609f, roughness: .3, metalness: .5 });
    const part = (geo, mat, y, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(0, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
    part(new THREE.CylinderGeometry(.95, 1.1, .18, 48), metal, .09);
    part(new THREE.CylinderGeometry(.1, .16, .85, 24), metal, .5);
    this.bar = makeBlock(ARM * 2 + .3, .14, .26, 0xffffff); this.bar.position.y = PIVOT; scene.add(this.bar);
    const pin = part(new THREE.SphereGeometry(.16, 32, 24), new THREE.MeshPhysicalMaterial({ color: colors.join, roughness: .25, clearcoat: 1 }), PIVOT, .14); pin.castShadow = false;
    this.pans = names.map(() => {
      const g = new THREE.Group(), post = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .24, 16), metal), plate = makeBlock(1.9, .1, 1.45, colors.pale);
      post.position.y = .16; plate.position.y = .3; plate.name = 'plate'; g.add(post, plate); scene.add(g); return g;
    });
    this.setNames(names);
    let from = null;
    canvas.addEventListener('pointerdown', e => { from = { x: e.clientX, yaw: this.turn }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (from) this.turn = Math.max(-.8, Math.min(.8, from.yaw + (e.clientX - from.x) * .006)); });
    for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { from = null; });
    new ResizeObserver(() => this.resize()).observe(canvas); this.resize();
    loop(canvas, dt => this.frame(dt));
  }

  setNames(names) {
    this.pans.forEach((pan, i) => {
      if (pan.userData.name === names[i]) return;
      pan.userData.name = names[i];
      const old = pan.getObjectByName('tag'); if (old) { pan.remove(old); dispose(old); }
      const tag = makeBlock(1.05, .34, .08, 0x2a2e63, names[i]); tag.name = 'tag'; tag.position.set(0, .06, .8); pan.add(tag);
    });
  }

  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.far = 10.2 / Math.min(1, (w / h) / 1.12); this.camera.updateProjectionMatrix();
  }

  // blocks: [{ id, label, value, kind }] from the bottom up
  set(a, b) {
    this.dirty = true;
    [a, b].forEach((next, s) => {
      const now = this.sides[s];
      for (const block of now) if (!block.leaving && !next.some(n => n.id === block.id)) { block.leaving = .001; }
      next.forEach((n, order) => {
        let block = now.find(k => k.id === n.id && !k.leaving);
        if (!block) {
          block = { id: n.id, speed: 0, landed: false }; now.push(block);
          const top = next.slice(0, order).reduce((sum, k) => sum + (k.show ?? k.value) * UNIT, 0);
          block.y = this.calm ? top : Math.max(top + 1.6, 3.1) + order * .16;
        }
        if (block.label !== n.label || block.value !== n.value) {
          const h = (n.show ?? n.value) * UNIT;
          if (block.mesh) { block.grow = block.h / h; this.pans[s].remove(block.mesh); dispose(block.mesh); }
          block.mesh = makeBlock(1.55, Math.max(.05, h - .028), 1.15, colors[n.kind], n.label); block.h = h;
          this.pans[s].add(block.mesh);
        }
        Object.assign(block, { label: n.label, value: n.value, order });
      });
      now.sort((p, q) => p.order - q.order);
    });
  }

  weight(s) { return this.sides[s].reduce((sum, b) => sum + (b.leaving || !b.landed ? 0 : b.value), 0); }

  step(dt) {
    this.sides.forEach((side, s) => {
      let floor = 0;
      for (const b of side) {
        if (b.leaving) { b.leaving += dt; b.y += dt * 2.4; continue; }
        stepFall(b, floor, dt); floor += b.h;
      }
      this.sides[s] = side.filter(b => { if (b.leaving > .45) { this.pans[s].remove(b.mesh); dispose(b.mesh); return false; } return true; });
    });
    stepBeam(this.beam, this.weight(0) - this.weight(1), dt);
  }

  frame(dt) {
    if (this.calm) { if (this.dirty) for (let i = 0; i < 400; i++) this.step(1 / 60); this.dirty = false; } else for (let i = 0; i < 4; i++) this.step(dt / 4);
    const { angle } = this.beam;
    this.bar.rotation.z = angle;
    this.pans.forEach((pan, s) => { const d = s ? 1 : -1; pan.position.set(d * ARM * Math.cos(angle), PIVOT + d * ARM * Math.sin(angle), 0); });
    this.sides.forEach((side, s) => side.forEach(b => {
      b.grow = this.calm ? 1 : b.grow ? b.grow + (1 - b.grow) * Math.min(1, dt * 9) : 1;
      b.mesh.scale.y = b.grow; b.mesh.position.set((b.leaving ? b.leaving * b.leaving * 9 : 0) * (s ? 1 : -1), .36 + b.y + b.h * b.grow / 2, 0);
      if (b.leaving) b.mesh.scale.setScalar(Math.max(.01, 1 - b.leaving * 2));
    }));
    this.yaw += (this.turn - this.yaw) * Math.min(1, dt * 6);
    this.camera.position.set(Math.sin(this.yaw) * this.far, 2.75, Math.cos(this.yaw) * this.far);
    this.camera.lookAt(0, 1.78, 0);
    this.renderer.render(this.scene, this.camera);
  }
}
