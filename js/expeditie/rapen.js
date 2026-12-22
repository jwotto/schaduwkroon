// Dingen die je oppakt door eroverheen te lopen: neerleggen en oprapen. Welke soorten er zijn staat in inhoud/rapers.js
import { scene } from '../render.js';
import { K } from '../basis.js';
import { G } from '../staat.js';
import { stoot, v3 } from '../spel/effecten.js';
import { plaatjeIn } from '../buitplaatjes.js';
import { RAPERS } from '../inhoud/rapers.js';
import { E } from './stand.js';

export function legRaper(wat, x, y, z) {
  const { plaatje = 'krat', maat = 0.9 } = RAPERS[wat],
    mesh = plaatjeIn(scene, plaatje, x, y, z, maat, 2);
  mesh.eigenGeo = false;
  E.meshes.push(mesh);
  E.rapers.push({ wat, x, y, z, mesh });
}
export function werkRapers(t) {
  const { pos } = G.speler;
  for (let i = E.rapers.length - 1; i >= 0; i--) {
    const r = E.rapers[i];
    r.mesh.position.y = r.y + 0.15 + Math.sin(t * 3 + i) * 0.12;
    if (Math.abs(pos.x - r.x) > 1.5 || Math.abs(pos.z - r.z) > 1.5 || Math.abs(pos.y - r.y) > 2.2) continue;
    scene.remove(r.mesh);
    E.rapers.splice(i, 1);
    stoot(v3(r.x, r.y + 0.8, r.z), 14, [K.ZON, K.CREAM, K.BUBBLEGUM], 4, 5);
    RAPERS[r.wat].pak();
  }
}
