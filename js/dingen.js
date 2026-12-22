// Dingen die je kunt gebruiken (praten, pakken, openen), hun modellen, en schatkisten.
import { THREE, scene, MAT, vorm, doos, cil, kegel, bol } from './render.js';
import { plaatjeIn, buitPlaatje } from './buitplaatjes.js';
import { K, klem, rnd, stuur } from './basis.js';
import { hoogte } from './wereld/land.js';
import { rondToe } from './wereld/botsing.js';
import { G, S } from './staat.js';
import { maakItem } from './inhoud/uitrusting.js';
import { laatVallen } from './vijanden/buit.js';
import { stoot, v3 } from './spel/effecten.js';
import { sfx } from './geluid.js';

const HOUT = 0x8a5a3c,
  DONKER = 0x5e3d2a,
  STEEN = 0x8d93a6;
// ------------------------------------------------------------------ dingen die je kunt gebruiken (E)
// o: { id, x, z, y?, model (geometrie) of plaatje (soort uit buitplaatjes, met maat), tekst, r, als(), doe(ding), schaal }
export function ding(o) {
  const d = { r: 3, ...o };
  d.y = o.y ?? hoogte(o.x, o.z);
  d.pos = v3(d.x, d.y, d.z);
  if (o.plaatje)
    d.mesh = plaatjeIn(
      scene,
      o.plaatje,
      d.x,
      d.y,
      d.z,
      o.maat || 1.2,
      o.scherp || 1,
      o.kl !== undefined ? '#' + o.kl.toString(16).padStart(6, '0') : undefined,
    ); // een plat plaatje dat altijd naar je toe staat
  else if (o.model) {
    d.mesh = new THREE.Mesh(o.model, MAT);
    d.mesh.position.copy(d.pos);
    if (o.rot) d.mesh.rotation.y = o.rot;
    if (o.schaal) d.mesh.scale.setScalar(o.schaal);
    scene.add(d.mesh);
  }
  if (o.bots) rondToe(d.x, d.z, o.bots, d.y + (o.botsHoog || 1.2));
  G.dingen.push(d);
  return d;
}
export function dingWeg(d) {
  d.weg = true;
  if (d.mesh) scene.remove(d.mesh);
  const i = G.dingen.indexOf(d);
  if (i >= 0) G.dingen.splice(i, 1);
}
export const werkers = []; // functies die elke beeldje lopen (puzzels, races, vallen)

// ------------------------------------------------------------------ modellen
const M = {
  kist: vorm([
    [doos(1.5, 0.8, 1), HOUT],
    [
      cil(0.5, 0.5, 1.5, 8)
        .rotateZ(Math.PI / 2)
        .scale(1, 0.75, 1)
        .translate(0.75, 0.42, 0),
      DONKER,
    ],
    [doos(0.3, 0.4, 0.12, 0, 0.55, 0.5), K.ZON, 1],
  ]),
  kistOpen: vorm([
    [doos(1.5, 0.8, 1), HOUT],
    [doos(1.5, 0.15, 1, 0, 0.9, -0.55).rotateX(-0.2), DONKER],
    [doos(1.2, 0.2, 0.7, 0, 0.7, 0), K.ZON, 0],
  ]),
  kraam: vorm([
    [doos(2, 0.9, 1), 0x8a5a3c],
    [doos(2.4, 0.15, 1.4, 0, 2.2, 0), 0xff5757],
    [doos(0.12, 1.4, 0.12, -0.9, 0.9, 0.4), 0x5a4632],
    [doos(0.12, 1.4, 0.12, 0.9, 0.9, 0.4), 0x5a4632],
    [doos(0.3, 0.45, 0.3, -0.4, 1.1, 0), 0xff5757],
    [doos(0.3, 0.45, 0.3, 0.4, 1.1, 0), 0x38c789],
  ]),
  altaar: vorm([
    [doos(1.7, 0.9, 1.1), STEEN],
    [doos(2.1, 0.2, 1.4, 0, 0.95, 0), 0x9a6bff],
    [new THREE.OctahedronGeometry(0.32).translate(0, 1.55, 0), 0xfff069],
  ]),
  gokkist: vorm([
    [doos(1.5, 0.8, 1), 0x9a6bff],
    [doos(1.6, 0.2, 1.1, 0, 0.85, 0), 0xfff069],
    [doos(0.38, 0.38, 0.38, -0.35, 1.2, 0).rotateY(0.4), 0xfffefb],
    [doos(0.38, 0.38, 0.38, 0.35, 1.2, 0.1).rotateY(-0.3), 0xfffefb],
  ]),
  hendel: vorm([
    [doos(0.8, 0.3, 0.8), STEEN],
    [cil(0.08, 0.08, 1.3, 5).rotateZ(-0.5).translate(0.3, 0.2, 0), DONKER],
    [bol(0.2, 0, 0.62, 1.35, 0), K.KORAAL],
  ]),
  vuur: vorm([
    [
      cil(0.12, 0.12, 1.5, 5)
        .rotateZ(Math.PI / 2)
        .translate(0.75, 0.12, 0),
      DONKER,
    ],
    [
      cil(0.12, 0.12, 1.5, 5)
        .rotateX(Math.PI / 2)
        .translate(0, 0.12, -0.75),
      DONKER,
    ],
    [kegel(0.5, 1.2, 5, 0, 0.15, 0), K.KORAAL],
    [kegel(0.3, 0.8, 5, 0.1, 0.2, 0.1), K.ZON, 0],
    ...[0, 1, 2, 3, 4, 5].map(i => [bol(0.25, 0, Math.cos(i) * 0.9, 0.12, Math.sin(i) * 0.9), STEEN]),
  ]),
  vat: vorm([
    [cil(0.55, 0.5, 1.2, 8), HOUT],
    [cil(0.57, 0.57, 0.12, 8, 0, 0.3, 0), STEEN, 0],
    [cil(0.57, 0.57, 0.12, 8, 0, 0.85, 0), STEEN, 0],
  ]),
  zegel: vorm([
    [cil(1.6, 1.9, 0.5, 8), 0x2f2b45],
    [new THREE.OctahedronGeometry(0.9).scale(0.8, 1.6, 0.8).translate(0, 2.4, 0), 0x9a6bff],
    [cil(0.12, 0.12, 1.2, 4, 1.1, 0.4, 0), 0x5a5470],
    [cil(0.12, 0.12, 1.2, 4, -1.1, 0.4, 0), 0x5a5470],
  ]),
  stekels: vorm(
    [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [
      kegel(0.28, 1.3, 4, ((i % 3) - 1) * 1.1, 0, (Math.floor(i / 3) - 1) * 1.1),
      0xc9d2e3,
      1,
    ]),
  ),
  stekelplaat: vorm([
    [doos(3.6, 0.12, 3.6), 0x4a4f7a, 0],
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [
      cil(0.12, 0.12, 0.08, 5, ((i % 3) - 1) * 1.1, 0.1, (Math.floor(i / 3) - 1) * 1.1),
      K.INK,
      0,
    ]),
  ]),
  fakkel: vorm([
    [cil(0.1, 0.12, 2.2, 5), DONKER],
    [kegel(0.28, 0.7, 5, 0, 2.1, 0), 0xff9a3c, 1],
    [kegel(0.15, 0.45, 5, 0, 2.15, 0), K.ZON, 0],
  ]),
  bord: vorm([
    [cil(0.1, 0.1, 2, 5), DONKER],
    [doos(1.6, 0.6, 0.12, 0, 1.6, 0), 0xd9b98a],
  ]),
};
// een schatkist: eenmalig open te maken
export function kist(id, x, z, y, lvl, zeldzaam, o = {}) {
  const sleutel = 'kist_' + id;
  const d = ding({
    id: sleutel,
    x,
    z,
    y: (y ?? hoogte(x, z)) + 0.05,
    plaatje: S.kisten[sleutel] ? 'kistOpen' : 'kist',
    maat: 2.3,
    scherp: 2,
    bots: 0.85,
    botsHoog: 1,
    tekst: 'Open de schatkist',
    r: 2.8,
    als: () => !S.kisten[sleutel],
    doe: dd => {
      S.kisten[sleutel] = 1;
      dd.mesh.material.map = buitPlaatje('kistOpen', undefined, undefined, null, 2);
      sfx('kist');
      stoot(v3(dd.pos.x, dd.pos.y + 1, dd.pos.z), 18, [K.ZON, K.CREAM], 4, 6);
      const slots = ['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'ring', 'handen', 'voeten'],
        items = [maakItem(slots[(((x * 3 + z * 5) | 0) % 8) & 7], lvl, zeldzaam ?? (Math.random() < 0.3 ? 3 : 2), S.klasse)];
      laatVallen(v3(dd.pos.x, dd.pos.y + 0.5, dd.pos.z + 1.3), {
        goud: Math.round(lvl * rnd(8, 14)),
        items,
        spul: o.spul || (Math.random() < 0.5 ? [['drank' + klem(Math.ceil(lvl / 7), 1, 3), 2]] : []),
      });
      stuur('kistOpen', id);
    },
  });
  return d;
}
export { M as MODEL };
