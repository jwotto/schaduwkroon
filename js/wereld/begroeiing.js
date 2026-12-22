// Bomen, struiken, bloemen en rotsen.

import { THREE, scene, verf, samen, vorm, cil, bol } from '../render.js';
import { K, klem, ruis, hash2, zaad } from '../basis.js';
import { WERELD } from '../plekken.js';
import { buitPlaatje } from '../buitplaatjes.js';
import { CEL, N, STUK, H, idx, naarRooster, eiland, hoogte, masker, steilheid } from './land.js';
import { rondToe } from './botsing.js';

// bomen, struiken, bloemen en rotsen zijn platte plaatjes in inktstijl (net als de poppetjes); [kleuren per variant, hoogte in meters]
const GROEN = {
  boom: [[0x2fae72, 0x38c789, 0x49cf93], 6.2],
  bloesem: [[K.BUBBLEGUM, 0xffd0e6, K.ZON], 5.6],
  struik: [[0x2fae72, 0x279a64, 0x49cf93], 2.4],
  bloem: [[K.KORAAL, K.ZON, K.CREAM, K.BUBBLEGUM], 1],
  rots: [[0x8f8a7a, 0x9a9588, 0x857f70], 2.4],
};
const groenMat = {};
export function plantPlat(groep, soort, v, x, y, z, sch = 1) {
  const [kls, maat] = GROEN[soort],
    kl = kls[v % kls.length],
    m = (groenMat[soort + kl] ||= new THREE.SpriteMaterial({
      map: buitPlaatje('groen_' + soort, '#' + kl.toString(16).padStart(6, '0'), undefined, null, soort === 'bloem' ? 1 : 4),
      alphaTest: 0.4,
    }));
  const sp = new THREE.Sprite(m);
  sp.center.set(0.5, 0.05);
  sp.scale.setScalar(maat * sch);
  sp.position.set(x, y, z);
  (groep || scene).add(sp);
  return sp;
}

const BRUIN = 0x8a5a3c;
const sjablonen = {};
function sjabloon(naam, variant, maak) {
  const k = naam + variant;
  return (sjablonen[k] ||= maak(zaad(k.length * 131 + variant * 17 + naam.charCodeAt(0))));
}
export const SPUL = {
  boom: v =>
    sjabloon('boom', v, r =>
      vorm([
        [cil(0.32, 0.45, 2.4, 6), BRUIN],
        [bol(1.7 + r() * 0.5, 1, 0, 3.6, 0).scale(1, 0.9, 1), [0x2fae72, 0x38c789, 0x49cf93][v % 3]],
        [bol(1.0, 0, 0.9, 4.6, 0.3), [0x38c789, 0x49cf93, 0x2fae72][v % 3]],
      ]),
    ),
  bloesem: v =>
    sjabloon('bloesem', v, () =>
      vorm([
        [cil(0.3, 0.42, 2.2, 6), BRUIN],
        [bol(1.8, 1, 0, 3.5, 0).scale(1, 0.85, 1), [K.BUBBLEGUM, 0xffd0e6, K.ZON][v % 3]],
      ]),
    ),
  struik: v =>
    sjabloon('struik', v, () => vorm([[bol(0.95, 0, 0, 0.55, 0).scale(1.2, 0.8, 1.1), [0x2fae72, 0x279a64, 0x49cf93][v % 3]]])),
  bloem: v =>
    sjabloon('bloem', v, () =>
      samen([
        verf(cil(0.05, 0.05, 0.5, 4), 0x279a64),
        verf(bol(0.2, 0, 0, 0.6, 0), [K.KORAAL, K.ZON, K.CREAM, K.BUBBLEGUM][v % 4]),
      ]),
    ),
  rots: v =>
    sjabloon('rots', v, r =>
      vorm([
        [
          bol(1, 0, 0, 0.45, 0)
            .scale(1 + r() * 0.6, 0.7 + r() * 0.5, 1 + r() * 0.5)
            .rotateY(r() * 6),
          0x8f8a7a,
        ],
      ]),
    ),
};
const BOTS = { boom: 0.5, bloesem: 0.5, rots: 0.9 };
// wat er groeit: [soort, kans]; stap = afstand tussen kandidaten
const BEGROEIING = {
  stap: 7,
  kans: 0.5,
  wat: [
    ['boom', 5],
    ['bloesem', 1.2],
    ['struik', 3],
    ['bloem', 6],
    ['rots', 1],
  ],
};
export const m4 = new THREE.Matrix4(),
  q4 = new THREE.Quaternion(),
  s4 = new THREE.Vector3(),
  p4 = new THREE.Vector3(),
  OP = new THREE.Vector3(0, 1, 0);
export const leegtes = []; // [x, z, r]: hier geen bomen (kampen, arena's, spawnplekken)
export function plantStuk(ci, cj) {
  const uit = Object.assign([], { plat: [] }),
    x0 = ci * STUK * CEL - WERELD,
    z0 = cj * STUK * CEL - WERELD,
    L = STUK * CEL;
  {
    const B = BEGROEIING,
      stap = B.stap;
    for (let gx = Math.ceil(x0 / stap); gx * stap < x0 + L; gx++)
      for (let gz = Math.ceil(z0 / stap); gz * stap < z0 + L; gz++) {
        const x = gx * stap + (hash2(gx * 3 + 1, gz) - 0.5) * stap * 0.8,
          z = gz * stap + (hash2(gx, gz * 5 + 2) - 0.5) * stap * 0.8;
        if (eiland && H[idx(klem(Math.round(naarRooster(x)), 0, N - 1), klem(Math.round(naarRooster(z)), 0, N - 1))] < 1.2)
          continue; // geen bomen in zee of op het strand
        const dichtheid = B.kans * (0.45 + ruis(x / 38, z / 38) * 1.1);
        if (hash2(gx * 7 + 3, gz * 11 + 5) > dichtheid) continue;
        const h = hoogte(x, z);
        if (h < 1.1 || masker(x, z) || steilheid(x, z) > 0.75) continue;
        if (leegtes.some(l => Math.hypot(x - l[0], z - l[1]) < l[2])) continue;
        let t = hash2(gx * 13, gz * 17) * B.wat.reduce((s, w) => s + w[1], 0),
          soort = B.wat[0][0];
        for (const [n, w] of B.wat) {
          if (t < w) {
            soort = n;
            break;
          }
          t -= w;
        }
        const v = Math.floor(hash2(gx, gz) * 3),
          sch = 0.8 + hash2(gx * 2, gz * 3) * 0.6;
        uit.plat.push([soort, v, x, h - 0.08, z, sch]);
        if (BOTS[soort] && !st_bots.has(gx * 100003 + gz * 7 + stap)) {
          st_bots.add(gx * 100003 + gz * 7 + stap);
          rondToe(x, z, BOTS[soort] * sch, h + (soort === 'rots' ? 1 : 3));
        }
      }
  }
  return uit;
}
const st_bots = new Set();
