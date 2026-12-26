// De lopende expeditie (E) en de kleine dingen die elk onderdeel ervan nodig heeft: een voorwerp of vijand erbij zetten, grondstof geven, het doel halen.

import { THREE, scene, MAT } from '../render.js';
import { K, klem, stuur } from '../basis.js';
import { botst } from '../wereld/botsing.js';
import { G, krijgStof, som } from '../staat.js';
import { maakVijand } from '../vijanden/maken.js';
import { monsterStem } from '../vijanden/stem.js';
import { stoot, ring, getal, v3 } from '../spel/effecten.js';
import { ding } from '../dingen.js';
import { sfx } from '../geluid.js';
import { STOF } from '../inhoud/werelden.js';

// ------------------------------------------------------------------ bouwen
export let E = null; // de lopende expeditie: { m, kamers, dingen, meshes, gevaren, rapers, ... }
export const expeditie = () => E;
export const zetE = e => (E = e);
export function zetMesh(geo, x, y, z) {
  const mesh = new THREE.Mesh(geo, MAT);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  E.meshes.push(mesh);
  mesh.eigenGeo = false;
  return mesh;
}
export const hexKl = n => '#' + n.toString(16).padStart(6, '0');
export function voegDing(o) {
  const d = ding({ id: 'exp' + E.dingen.length, ...o });
  E.dingen.push(d);
  return d;
}
export function geefStof(naam, n, bij) {
  n = Math.max(1, Math.round(n * (1 + som('stof'))));
  krijgStof(naam, n);
  const p = bij ? v3(bij.x, (bij.y ?? G.speler.pos.y) + 1.6, bij.z) : G.speler.pos;
  getal(p, `+${n} ${STOF[naam][0].toLowerCase()}`, 'genees');
  stuur('stof', naam, n);
}
export function roep(k, soort, x, z, o = {}) {
  const v = maakVijand(soort, x, z, E.m.lvl + (o.baasLvl || 0) + (k.nr > E.kamers.length / 2 ? 1 : 0), {
    y: (o.y ?? k.y) + 1,
    kerkerVan: 'expeditie',
    kamer: k.nr,
    vloerY: k.y,
    ...o,
    hpF: (o.hpF || 1) * (E.c.regel('vijandLeven') || 1),
  });
  v.staat = 'jaag';
  v.t = 0;
  k.vijanden.push(v);
  stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 10, [0x9a6bff, K.CREAM], 3, 4);
  monsterStem(v, 0.4);
  return v;
}
// staat dit punt in een dichte deur? Dan schuift het de kamer in (nooit naar buiten) tot het vrij staat
export function uitDeur(k, p, r) {
  for (const b of k.deuren) {
    if (!(p.x > b.minX - r && p.x < b.maxX + r && p.z > b.minZ - r && p.z < b.maxZ + r && p.y < b.maxY && p.y + 1.8 > b.minY))
      continue;
    // langs de deur naar binnen schuiven tot je vrij staat
    let x = b.inX ? (b.inX > 0 ? b.maxX + r + 0.1 : b.minX - r - 0.1) : klem(p.x, b.minX + r, b.maxX - r),
      z = b.inZ ? (b.inZ > 0 ? b.maxZ + r + 0.1 : b.minZ - r - 0.1) : klem(p.z, b.minZ + r, b.maxZ - r);
    for (let i = 0; i < 8 && botst(x, z, p.y, r); i++) {
      x += b.inX * 0.5;
      z += b.inZ * 0.5;
    }
    p.x = x;
    p.z = z;
    return true;
  }
  return false;
}
// vangnet bij dichte deuren, bij het dichtvallen (nieuw) en daarna elk beeldje. Wie meeloopt zorgt voor zichzelf (deurenDicht)
export function sluitVrij(k, nieuw) {
  const sp = G.speler;
  if (uitDeur(k, sp.pos, 0.45)) {
    sp.vx = sp.vz = 0;
    sp.rolT = 0;
    sp.hang = null;
  }
  stuur('deurenDicht', k, nieuw);
}
// een kring op de grond waar zo een vijand verschijnt
export function meld(x, z, y) {
  ring(v3(x, y, z), 1.6, 0x9a6bff, 0.9, 0.12);
  stoot(v3(x, y + 0.3, z), 6, [0x9a6bff, K.CREAM], 2, 3, 0.7);
}
export function klaarDoel() {
  if (E.klaar) return;
  E.klaar = true;
  if (E.uitgang) E.uitgang.mesh.visible = true;
  sfx('questKlaar');
  stuur('banier', 'DOEL GEHAALD', 'Neem het portaal terug naar Bottopia', 4);
  stuur('missieTel');
}
