// Het land in stukken: grond en bouwsels, gebouwd als je in de buurt komt.

import { THREE, scene, MAT, MAT_GROND, samen, schaduw } from '../render.js';
import { klem, hash2, tint } from '../basis.js';
import { WERELD, LAND } from '../plekken.js';
import { plantPlat, plantStuk } from './begroeiing.js';
import { CEL, STUK, STUKKEN, H, MASK, KERKER_X, idx, naarRooster } from './land.js';
import { vanger } from './botsing.js';

// ------------------------------------------------------------------ het land in stukken (worden gebouwd als je in de buurt komt)
export const stukken = new Map(); // sleutel -> { grond, spul, x, z, klaar }
const bouwsels = new Map(); // sleutel -> lijst geometrieën (huizen, platforms…) die bij dat stuk horen
export const stukSleutel = (ci, cj) => ci * 100 + cj;
export const stukVan = (x, z) => [
  klem(Math.floor((x + WERELD) / (STUK * CEL)), 0, STUKKEN - 1),
  klem(Math.floor((z + WERELD) / (STUK * CEL)), 0, STUKKEN - 1),
];
// een bouwsel (geometrie in wereldcoördinaten) bij het stuk land op die plek voegen
export function bouw(x, z, geo) {
  if (x > KERKER_X) {
    los.push(geo);
    return;
  }
  const [ci, cj] = stukVan(x, z),
    s = stukSleutel(ci, cj);
  let l = bouwsels.get(s);
  if (!l) bouwsels.set(s, (l = []));
  l.push(geo);
  const st = stukken.get(s);
  if (st && st.klaar) {
    st.klaar = false;
  } // opnieuw bouwen
}
export const los = []; // kerker-geometrie
export function bouwLos() {
  if (!los.length) return;
  const m = new THREE.Mesh(samen(los.splice(0)), MAT);
  m.matrixAutoUpdate = false;
  m.frustumCulled = false;
  scene.add(m);
  if (vanger) vanger.push(m);
}
const gc = new THREE.Color();
function kleurVan(x, z, h, ny, mask, cel) {
  const zo = LAND;
  if (h < 0.9) return zo.strand;
  if (mask === 1) return zo.weg;
  if (ny < 0.62) return zo.rots;
  return zo.gras[cel];
}
export function bouwStuk(ci, cj) {
  const s = stukSleutel(ci, cj);
  let st = stukken.get(s);
  if (!st) stukken.set(s, (st = { x: (ci + 0.5) * STUK * CEL - WERELD, z: (cj + 0.5) * STUK * CEL - WERELD }));
  if (st.grond) {
    scene.remove(st.grond);
    st.grond.geometry.dispose();
    st.grond = null;
  }
  if (st.spul) {
    scene.remove(st.spul);
    st.spul.geometry.dispose();
    st.spul = null;
  }
  if (st.groen) {
    scene.remove(st.groen);
    st.groen = null;
  }
  st.klaar = true;
  const i0 = ci * STUK,
    j0 = cj * STUK;
  let hoogste = -99;
  for (let j = 0; j <= STUK; j++) for (let i = 0; i <= STUK; i++) hoogste = Math.max(hoogste, H[idx(i0 + i, j0 + j)]);
  if (hoogste > -2.5) {
    const pos = new Float32Array(STUK * STUK * 18),
      col = new Float32Array(STUK * STUK * 18);
    let o = 0;
    const P = (i, j) => [i * CEL - WERELD, H[idx(i, j)], j * CEL - WERELD];
    for (let j = j0; j < j0 + STUK; j++)
      for (let i = i0; i < i0 + STUK; i++) {
        const a = P(i, j),
          b = P(i + 1, j),
          c = P(i, j + 1),
          d = P(i + 1, j + 1);
        for (const [p, q, r] of [
          [a, c, b],
          [d, b, c],
        ]) {
          const ux = q[0] - p[0],
            uy = q[1] - p[1],
            uz = q[2] - p[2],
            vx = r[0] - p[0],
            vy = r[1] - p[1],
            vz = r[2] - p[2];
          let nx = uy * vz - uz * vy,
            ny = uz * vx - ux * vz,
            nz = ux * vy - uy * vx;
          const l = Math.hypot(nx, ny, nz);
          nx /= l;
          ny /= l;
          nz /= l;
          const mx = (p[0] + q[0] + r[0]) / 3,
            mz = (p[2] + q[2] + r[2]) / 3,
            mh = (p[1] + q[1] + r[1]) / 3;
          const mask = MASK[idx(Math.round(naarRooster(mx)), Math.round(naarRooster(mz)))];
          gc.setHex(
            tint(kleurVan(mx, mz, mh, ny, mask, hash2(i * 3 + (p === d ? 1 : 0), j * 7) > 0.5 ? 1 : 0), schaduw(ny, nx, nz)),
          );
          for (const v of [p, q, r]) {
            pos[o] = v[0];
            pos[o + 1] = v[1];
            pos[o + 2] = v[2];
            col[o] = gc.r;
            col[o + 1] = gc.g;
            col[o + 2] = gc.b;
            o += 3;
          }
        }
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    st.grond = new THREE.Mesh(g, MAT_GROND);
    st.grond.matrixAutoUpdate = false;
    scene.add(st.grond);
  }
  const delen = [...(bouwsels.get(s) || []), ...(st.planten ||= plantStuk(ci, cj))];
  if (delen.length) {
    st.spul = new THREE.Mesh(samen(delen), MAT);
    st.spul.matrixAutoUpdate = false;
    scene.add(st.spul);
  }
  if (st.planten.plat.length) {
    st.groen = new THREE.Group();
    for (const p of st.planten.plat) plantPlat(st.groen, ...p);
    scene.add(st.groen);
  }
}

// ------------------------------------------------------------------ bomen, rotsen en ander spul
// het land is van vorm veranderd: teken de stukken die er al staan opnieuw
export function herbouwStukken() {
  for (const [sl, st] of stukken)
    if (st.klaar) {
      st.planten = null;
      bouwStuk(Math.floor(sl / 100), sl % 100);
    }
}
