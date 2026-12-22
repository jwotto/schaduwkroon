// Eiland voor eiland: het volgende stuk van de kerker zie je pas als je het vorige hebt gehaald. Dan komt het uit de diepte omhoog.
// Alles staat er al (botsdozen en al), alleen de tekening zit nog onder water in een groep per kamer. Staat het eiland, dan gaat alles los de wereld in.

import { THREE, scene } from '../render.js';
import { K, stuur } from '../basis.js';
import { G } from '../staat.js';
import { stoot, ring, v3 } from '../spel/effecten.js';
import { sfx } from '../geluid.js';
import { E } from './stand.js';

const DIEP = 34,
  DUUR = 1.15;
// bouwt een kamer en vangt alles wat daarbij in de wereld komt in een groep
export function inGroep(bouw) {
  const n = scene.children.length,
    k = bouw(),
    groep = new THREE.Group();
  groep.add(...scene.children.slice(n));
  groep.visible = false;
  groep.position.y = -DIEP;
  scene.add(groep);
  k.groep = groep;
}
function staat(k) {
  const { groep } = k;
  k.groep = null;
  groep.position.y = 0;
  groep.visible = true;
  const los = groep.children.slice();
  scene.add(...los);
  scene.remove(groep);
  for (const m of los) m.updateMatrixWorld(true); // ook wat zichzelf niet bijwerkt weet nu weer waar het staat
}
// haalt een kamer omhoog, meteen of met een aanloop van wacht tellen
function omhoog(k, meteen, wacht = 0) {
  if (!k?.groep) return;
  if (meteen) return staat(k);
  k.opT ??= G.tijd + wacht;
}
// de kamers die je nu mag zien: tot en met deze, en als die gehaald is ook de volgende (een gang telt niet als halte: het stuk erachter komt mee)
export function toonTot(nr, meteen) {
  for (const k of E.kamers) if (k.nr <= nr) omhoog(k, true);
  if (!E.kamers[nr]?.schoon) return;
  let i = nr + 1;
  for (; E.kamers[i]?.soort === 'gang'; i++) omhoog(E.kamers[i], meteen, (i - nr - 1) * 0.35);
  omhoog(E.kamers[i], meteen, (i - nr - 1) * 0.35);
}
export function werkOpkomst(t) {
  for (const k of E.kamers) {
    if (!k.groep || k.opT === undefined || t < k.opT) continue;
    const u = Math.min(1, (t - k.opT) / DUUR),
      [mx, mz] = k.midden;
    if (!k.groep.visible) {
      k.groep.visible = true;
      sfx('eilandOp', { vol: 0.8 });
      stuur('schud', 0.22);
    }
    // iets te hoog en dan terugzakken
    const v = u - 1,
      e = 1 + 2.1 * v * v * v + 1.1 * v * v;
    k.groep.position.y = -DIEP * (1 - e);
    if (u < 1) continue;
    staat(k);
    stuur('schud', 0.3);
    sfx('eilandVast', { vol: 0.7 });
    ring(v3(mx, k.y, mz), Math.max(k.maxX - k.minX, k.maxZ - k.minZ) * 0.6, k.kl.rand, 0.7);
    for (const [x, z] of [[k.minX, k.minZ], [k.maxX, k.minZ], [k.minX, k.maxZ], [k.maxX, k.maxZ], k.begin])
      stoot(v3(x * 0.7 + mx * 0.3, k.y + 0.3, z * 0.7 + mz * 0.3), 10, [k.kl.rand, K.CREAM], 5, 5, 1.4);
  }
}
// een expeditie die stopt voordat alles boven was
export function ruimOpkomst() {
  for (const k of E.kamers)
    if (k.groep) {
      k.groep.traverse(m => m.geometry && m.isMesh && m.geometry.dispose());
      scene.remove(k.groep);
    }
}
