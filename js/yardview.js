// SST The Art of Play: what a property round leaves behind on the map. Presentation only, read from saved state.
// Sandbag lines stay in front of a protected row until its storm; a tarp hangs on a covered unit until it expires, tears off or
// the unit is repaired. Drawn as three instanced meshes at most, and rebuilt only when one of those facts changes.
import * as THREE from 'three';
import { FLOOR_H } from './data.js';
import { stormAhead, unitRows, tarped } from './yardwork.js';
export function installYardView(game) {
  const rend = game.rend; let key = '', group = null;
  const clear = () => { if (!group) return; rend.scene.remove(group); group.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); o.dispose?.(); }); group = null; };
  const build = (sim, storm) => {
    clear(); const s = sim.s, bags = [], tarps = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    if (storm?.bags?.length) for (const r of unitRows(sim)) if (storm.bags.includes(r.key)) for (const id of r.units) {
      const u = s.objects[id], [dx, dz] = u.dir, w = dx ? u.h : u.w, n = Math.max(2, Math.round(w / 0.3)), fx = u.x + u.w / 2 + dx * (u.w / 2 + 0.13), fz = u.y + u.h / 2 + dz * (u.h / 2 + 0.13);
      for (let l = 0; l < 2; l++) for (let k = 0; k < n - l; k++) { const o = (k - (n - l - 1) / 2) * (w / n); bags.push([fx + (dx ? 0 : o), 0.05 + l * 0.085, fz + (dx ? o : 0), dx ? Math.PI / 2 : 0, w / n * 0.94]); }
    }
    for (const d of s.scenario?.kit?.damage || []) { const u = s.objects[d.unit]; if (d.state !== 'fixed' && tarped(d, sim.day) && u) tarps.push(u); }
    if (!bags.length && !tarps.length) return;
    group = new THREE.Group(); rend.scene.add(group);
    if (bags.length) {
      const g = new THREE.CapsuleGeometry(0.5, 0.7, 3, 8); g.rotateZ(Math.PI / 2); const mesh = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xc9b17c, roughness: 0.95 }), bags.length);
      bags.forEach(([x, y, z, r, len], i) => { m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, r), new THREE.Vector3(len / 1.7, 0.095, 0.17)); mesh.setMatrixAt(i, m); }); mesh.castShadow = mesh.receiveShadow = true; group.add(mesh);
    }
    if (tarps.length) {
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x2f6fb5, roughness: 0.55 }), tarps.length);
      tarps.forEach((u, i) => { const [dx, dz] = u.dir; m.compose(new THREE.Vector3(u.x + u.w / 2 + dx * (u.w / 2 + 0.03), (u.f || 0) * FLOOR_H + 0.42, u.y + u.h / 2 + dz * (u.h / 2 + 0.03)), q.identity(), new THREE.Vector3(dx ? 0.03 : u.w * 0.9, 0.7, dx ? u.h * 0.9 : 0.03)); mesh.setMatrixAt(i, m); }); group.add(mesh);
    }
  };
  const prev = rend.onFrame;
  rend.onFrame = (dt) => {
    prev?.(dt); const sim = game.sim, s = sim?.s; if (!s) return; const kit = s.scenario?.id === 'stormseason' && s.scenario.kit;
    const storm = kit ? stormAhead(sim) : null, next = kit && !game.ui?.title ? [s.structV, storm?.n, storm?.bags?.join(), kit.damage.filter((d) => d.state !== 'fixed' && tarped(d, sim.day)).map((d) => d.unit).join()].join('|') : '';
    if (next !== key || (group && group.userData.sim !== sim)) { key = next; if (next) build(sim, storm); else clear(); if (group) group.userData.sim = sim; }
    if (group) group.visible = rend.view === 'ext' || rend.view === 0;
  };
}
