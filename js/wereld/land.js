// De vorm van het land: hoogtekaart, wegen, zee en hoe hoog de grond ergens is.

import { klem, lerp, glad, ruis, ruisF } from '../basis.js';
import { WERELD, LAND, WEGEN, VLAKTES, VIJVERS } from '../plekken.js';

export const CEL = 2,
  N = (WERELD * 2) / CEL + 1,
  STUK = 24,
  STUKKEN = (N - 1) / STUK; // stuk = 48 m
export const H = new Float32Array(N * N); // hoogte per roosterpunt
export const MASK = new Uint8Array(N * N); // 1 = weg, 2 = vlakte (geen bomen)
export const KERKER_X = 600; // voorbij deze x liggen de kerkers (los van het eiland)
export const kerkerGebieden = []; // { minX, maxX, minZ, maxZ, lucht, y }

// ------------------------------------------------------------------ de vorm van het land
// hoe ver van het midden van het land (1 = de rand)
export const kust = (x, z) => Math.hypot(x - LAND.c[0], z - LAND.c[1]) / LAND.R;
const landVorm = (x, z) => 3.6 + (ruisF(x / 60, z / 60) - 0.5) * 9;
function ruweHoogte(x, z) {
  const d = kust(x, z),
    land = d < 1.12 ? landVorm(x, z) : 0;
  return lerp(-7, land, glad(1.07, 0.87, d + (ruis(x / 30, z / 30) - 0.5) * 0.07));
}

// ------------------------------------------------------------------ hoogtekaart bouwen (één keer bij de start)
export const idx = (i, j) => j * N + i;
export const naarRooster = v => (v + WERELD) / CEL;
export function bouwHoogte() {
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[idx(i, j)] = ruweHoogte(i * CEL - WERELD, j * CEL - WERELD);
  // wegen: punten om de 2 m, de hoogte langs de weg gladgestreken (zo slijt een weg ook een bergpas uit)
  for (const weg of WEGEN) {
    const pts = [];
    for (let s = 0; s < weg.length - 1; s++) {
      const [ax, az] = weg[s],
        [bx, bz] = weg[s + 1],
        n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2);
      for (let k = 0; k < n; k++) pts.push([lerp(ax, bx, k / n), lerp(az, bz, k / n)]);
    }
    pts.push(weg[weg.length - 1]);
    let hs = pts.map(([x, z]) => Math.max(2.4, ruweHoogte(x, z)));
    for (let ronde = 0; ronde < 3; ronde++)
      hs = hs.map((_, i) => {
        let s = 0,
          n = 0;
        for (let k = -9; k <= 9; k++) {
          const v = hs[i + k];
          if (v !== undefined) {
            s += v;
            n++;
          }
        }
        return s / n;
      });
    pts.forEach(([x, z], k) => {
      const ci = Math.round(naarRooster(x)),
        cj = Math.round(naarRooster(z));
      for (let dj = -6; dj <= 6; dj++)
        for (let di = -6; di <= 6; di++) {
          const i = ci + di,
            j = cj + dj;
          if (i < 0 || j < 0 || i >= N || j >= N) continue;
          const d = Math.hypot(i * CEL - WERELD - x, j * CEL - WERELD - z),
            t = glad(11, 4, d);
          if (t <= 0) continue;
          const o = idx(i, j);
          H[o] = lerp(H[o], hs[k], Math.max(t, MASK[o] === 1 ? 0.5 : 0));
          if (d < 2.6) MASK[o] = 1;
          else if (d < 6 && !MASK[o]) MASK[o] = 3;
        }
    });
  }
  // vlaktes en vijvers
  const stempel = (p, straal, f) => {
    const ci = Math.round(naarRooster(p[0])),
      cj = Math.round(naarRooster(p[1])),
      n = Math.ceil(straal / CEL) + 1;
    for (let dj = -n; dj <= n; dj++)
      for (let di = -n; di <= n; di++) {
        const i = ci + di,
          j = cj + dj;
        if (i < 0 || j < 0 || i >= N || j >= N) continue;
        f(idx(i, j), Math.hypot(i * CEL - WERELD - p[0], j * CEL - WERELD - p[1]));
      }
  };
  for (const v of VLAKTES) {
    const basis = Math.max(2.6, H[idx(Math.round(naarRooster(v.p[0])), Math.round(naarRooster(v.p[1])))]);
    v.h = v.h ?? basis + (v.op || 0);
    stempel(v.p, v.r + v.rand, (o, d) => {
      const t = glad(v.r + v.rand, v.r, d);
      H[o] = lerp(H[o], v.h, t);
      if (d < v.r + 1 && MASK[o] !== 1) MASK[o] = 2;
    });
  }
  for (const v of VIJVERS) {
    const oever = H[idx(Math.round(naarRooster(v.p[0])), Math.round(naarRooster(v.p[1])))];
    v.waterY = oever - 0.55; // een ondiepe kom met eigen water, geen put tot zeeniveau
    stempel(v.p, v.r + 4, (o, d) => {
      H[o] = lerp(H[o], oever, glad(v.r + 4, v.r, d));
    });
    stempel(v.p, v.r, (o, d) => {
      H[o] = lerp(H[o], oever - 1.25, glad(v.r, v.r * 0.55, d));
      MASK[o] = 2;
    });
  }
}
// ------------------------------------------------------------------ het eiland van Bottopia: alles buiten een paar cirkels wordt zee, en het land kan later groeien
export let H0 = null,
  M0 = null,
  eiland = null,
  zeeFilter = false;
export const zetZeeFilter = aan => {
  zeeFilter = aan;
}; // tijdens het inrichten: wat in zee zou komen te staan wordt overgeslagen
export const inZee = (x, z) => !!eiland && x < KERKER_X && hoogte(x, z) < -1;
export function vormEiland(cirkels) {
  if (!H0) {
    H0 = H.slice();
    M0 = MASK.slice();
  }
  eiland = cirkels;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = i * CEL - WERELD,
        z = j * CEL - WERELD,
        o = idx(i, j);
      let d = 1e9;
      for (const [cx, cz, r] of cirkels) d = Math.min(d, Math.hypot(x - cx, z - cz) - r);
      d += (ruis(x / 11, z / 11) - 0.5) * 2.5; // een grillig randje
      MASK[o] = d >= 0 ? 0 : M0[o]; // de oude wegen lopen niet door onder water
      if (d >= 0) {
        H[o] = -7;
        continue;
      }
      const s = glad(0, 1, Math.min(1, -d / 3.5));
      H[o] = lerp(-7, Math.max(2.6, H0[o]), s);
    }
}

// hoogte van de grond (zelfde driehoeken als het getekende land)
// iets vasts dat boven het land of de zee uitsteekt en waar je op kunt lopen (het schild van de schildpad)
let extraGrond = null;
export const zetExtraGrond = f => {
  extraGrond = f;
};
export function hoogte(x, z) {
  const h = landHoogte(x, z);
  return extraGrond && x < KERKER_X ? Math.max(h, extraGrond(x, z)) : h;
}
function landHoogte(x, z) {
  if (x > KERKER_X) return -80;
  const fx = klem(naarRooster(x), 0, N - 1.001),
    fz = klem(naarRooster(z), 0, N - 1.001);
  const i = Math.floor(fx),
    j = Math.floor(fz),
    u = fx - i,
    v = fz - j;
  const a = H[idx(i, j)],
    b = H[idx(i + 1, j)],
    c = H[idx(i, j + 1)],
    d = H[idx(i + 1, j + 1)];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
export function masker(x, z) {
  if (x > KERKER_X) return 2;
  return MASK[idx(klem(Math.round(naarRooster(x)), 0, N - 1), klem(Math.round(naarRooster(z)), 0, N - 1))];
}
export function steilheid(x, z) {
  return Math.hypot(hoogte(x + 0.7, z) - hoogte(x - 0.7, z), hoogte(x, z + 0.7) - hoogte(x, z - 0.7)) / 1.4;
}
