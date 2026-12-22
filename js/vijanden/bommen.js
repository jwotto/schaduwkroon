// Dingen die een monster met een boog gooit.
import { THREE, scene } from '../render.js';
import { lerp } from '../basis.js';
import { G } from '../staat.js';
import { v3 } from '../spel/effecten.js';

const bommen = [];
export function werkBommen() {
  for (let i = bommen.length - 1; i >= 0; i--) {
    const A = bommen[i],
      u = (G.tijd - A.t0) / A.a2.vlucht;
    if (u >= 1) {
      scene.remove(A.mesh);
      A.mesh.geometry.dispose();
      bommen.splice(i, 1);
      continue;
    }
    A.mesh.position.set(
      lerp(A.van.x, A.bom.x, u),
      lerp(A.van.y, A.bom.y, u) + Math.sin(u * Math.PI) * 7,
      lerp(A.van.z, A.bom.z, u),
    );
    A.mesh.rotation.x += 0.2;
  }
}
export function gooiBom(v, a, A) {
  if (A.mesh || !A.bom) return;
  A.mesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.5, 0),
    new THREE.MeshBasicMaterial({ color: a.naam === 'rotsblok' ? 0x8d93a6 : 0xff9a3c }),
  );
  scene.add(A.mesh);
  A.van = v3(v.pos.x, v.pos.y + v.def.hoog * 0.8, v.pos.z);
  bommen.push(A);
  A.a2 = a;
  A.t0 = G.tijd;
}
