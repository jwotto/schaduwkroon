// Bliksemschichten en de ijsstraal van de magiër.

import { G } from '../staat.js';
import { K, rnd, op } from '../basis.js';
import { THREE, scene } from '../render.js';
// bliksemschicht (magiër)
const schichten = [],
  schichtMat = new THREE.LineBasicMaterial({ color: K.ZON });
op('bliksem', (van, naar) => {
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const u = i / 6;
    pts.push(
      new THREE.Vector3()
        .lerpVectors(van, naar, u)
        .add(new THREE.Vector3(rnd(-0.5, 0.5), rnd(-0.5, 0.5), rnd(-0.5, 0.5)).multiplyScalar(i && i < 6 ? 1 : 0)),
    );
  }
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), schichtMat);
  scene.add(l);
  schichten.push([l, 0.14]);
});
// ijsstraal van de magiër
const straal = new THREE.Mesh(
  new THREE.CylinderGeometry(0.12, 0.12, 1, 5).rotateX(Math.PI / 2).translate(0, 0, 0.5),
  new THREE.MeshBasicMaterial({ color: 0x9fd8ff }),
);
straal.visible = false;
scene.add(straal);

export function werkStralen(dt) {
  const sp = G.speler;
  for (let i = schichten.length - 1; i >= 0; i--) {
    schichten[i][1] -= dt;
    if (schichten[i][1] <= 0) {
      scene.remove(schichten[i][0]);
      schichten[i][0].geometry.dispose();
      schichten.splice(i, 1);
    }
  }
  // de richtstraal
  straal.visible = !!sp.straal && !sp.dood;
  if (straal.visible) {
    straal.position.set(sp.pos.x, sp.pos.y + 1.6, sp.pos.z);
    straal.lookAt(G.richt.punt);
    straal.scale.set(1, 1, Math.min(26, G.richt.punt.distanceTo(straal.position)));
  }
}
