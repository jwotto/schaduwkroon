// De wereld: hoogtekaart, grond in stukken, bomen en rotsen, botsingen, platforms en kerkers (dungeons).
import { THREE, scene, MAT, MAT_GROND, verf, rand_, samen, vorm, doos, cil, kegel, bol, schaduw, uniforms, ZICHT, grof } from './render.js';
import { K, TAU, klem, lerp, glad, ruis, ruisF, hash2, zaad, tint } from './basis.js';
import { WERELD, ZONES, WEGEN, VLAKTES, VIJVERS } from './plekken.js';

export const CEL = 2, N = WERELD * 2 / CEL + 1, STUK = 24, STUKKEN = (N - 1) / STUK;   // stuk = 48 m
const H = new Float32Array(N * N);        // hoogte per roosterpunt
const MASK = new Uint8Array(N * N);       // 1 = weg, 2 = vlakte (geen bomen)
const KERKER_X = 600;                     // voorbij deze x liggen de kerkers (los van het eiland)
export const kerkerGebieden = [];         // { minX, maxX, minZ, maxZ, zone }

ZONES.forEach((z, i) => uniforms.uZone.value[i].set(z.c[0], z.c[1], z.R));

// ------------------------------------------------------------------ gebieden
export function zoneOp(x, z) {
  if (x > KERKER_X) { for (const k of kerkerGebieden) if (x >= k.minX && x <= k.maxX && z >= k.minZ && z <= k.maxZ) return k.zone; return 0; }
  let best = 9, nr = 0;
  for (let i = 0; i < ZONES.length; i++) { const zo = ZONES[i], d = Math.hypot(x - zo.c[0], z - zo.c[1]) / zo.R; if (d < best) { best = d; nr = i; } }
  return nr;
}
export function kust(x, z) { let best = 9; for (const zo of ZONES) best = Math.min(best, Math.hypot(x - zo.c[0], z - zo.c[1]) / zo.R); return best; }

const VORM = [
  (x, z) => 3.6 + (ruisF(x / 60, z / 60) - 0.5) * 9,
  (x, z) => 5 + (ruisF(x / 44 + 9, z / 44) - 0.5) * 13,
  (x, z) => { const r = 1 - Math.abs(2 * ruisF(x / 78 + 3, z / 78 + 7, 3) - 1); return 13 + Math.pow(r, 1.6) * 44 + ruisF(x / 17, z / 17, 2) * 5 + 16 * glad(115, 25, Math.hypot(x + 30, z + 120)); },
  (x, z) => 3.6 + (Math.sin(x / 13 + ruis(x / 40, z / 40) * 5) + 1) * 1.7 + (ruisF(x / 55 + 30, z / 55) - 0.5) * 9,
  (x, z) => 6.5 + (ruisF(x / 34 + 50, z / 34 + 20) - 0.5) * 15,
];
function ruweHoogte(x, z) {
  let som = 0, w = 0, dmin = 9;
  for (let i = 0; i < ZONES.length; i++) {
    const zo = ZONES[i], d = Math.hypot(x - zo.c[0], z - zo.c[1]) / zo.R; dmin = Math.min(dmin, d);
    const g = Math.max(0, 1.12 - d); if (g <= 0) continue;
    const gg = g * g * g * g; som += gg * VORM[i](x, z); w += gg;
  }
  const land = w > 0 ? som / w : 0;
  return lerp(-7, land, glad(1.07, 0.87, dmin + (ruis(x / 30, z / 30) - 0.5) * 0.07));
}

// ------------------------------------------------------------------ hoogtekaart bouwen (één keer bij de start)
const idx = (i, j) => j * N + i;
const naarRooster = v => (v + WERELD) / CEL;
export function bouwHoogte() {
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[idx(i, j)] = ruweHoogte(i * CEL - WERELD, j * CEL - WERELD);
  // wegen: punten om de 2 m, de hoogte langs de weg gladgestreken (zo slijt een weg ook een bergpas uit)
  for (const weg of WEGEN) {
    const pts = [];
    for (let s = 0; s < weg.length - 1; s++) {
      const [ax, az] = weg[s], [bx, bz] = weg[s + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2);
      for (let k = 0; k < n; k++) pts.push([lerp(ax, bx, k / n), lerp(az, bz, k / n)]);
    }
    pts.push(weg[weg.length - 1]);
    let hs = pts.map(([x, z]) => Math.max(2.4, ruweHoogte(x, z)));
    for (let ronde = 0; ronde < 3; ronde++) hs = hs.map((_, i) => { let s = 0, n = 0; for (let k = -9; k <= 9; k++) { const v = hs[i + k]; if (v !== undefined) { s += v; n++; } } return s / n; });
    pts.forEach(([x, z], k) => {
      const ci = Math.round(naarRooster(x)), cj = Math.round(naarRooster(z));
      for (let dj = -6; dj <= 6; dj++) for (let di = -6; di <= 6; di++) {
        const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= N || j >= N) continue;
        const d = Math.hypot(i * CEL - WERELD - x, j * CEL - WERELD - z), t = glad(11, 4, d);
        if (t <= 0) continue;
        const o = idx(i, j); H[o] = lerp(H[o], hs[k], Math.max(t, MASK[o] === 1 ? 0.5 : 0));
        if (d < 2.6) MASK[o] = 1; else if (d < 6 && !MASK[o]) MASK[o] = 3;
      }
    });
  }
  // vlaktes en vijvers
  const stempel = (p, straal, f) => {
    const ci = Math.round(naarRooster(p[0])), cj = Math.round(naarRooster(p[1])), n = Math.ceil(straal / CEL) + 1;
    for (let dj = -n; dj <= n; dj++) for (let di = -n; di <= n; di++) {
      const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= N || j >= N) continue;
      f(idx(i, j), Math.hypot(i * CEL - WERELD - p[0], j * CEL - WERELD - p[1]));
    }
  };
  for (const v of VLAKTES) {
    const basis = Math.max(2.6, H[idx(Math.round(naarRooster(v.p[0])), Math.round(naarRooster(v.p[1])))]);
    v.h = v.h ?? basis + (v.op || 0);
    stempel(v.p, v.r + v.rand, (o, d) => { const t = glad(v.r + v.rand, v.r, d); H[o] = lerp(H[o], v.h, t); if (d < v.r + 1 && MASK[o] !== 1) MASK[o] = 2; });
  }
  for (const v of VIJVERS) { const oever = H[idx(Math.round(naarRooster(v.p[0])), Math.round(naarRooster(v.p[1])))]; v.waterY = oever - 0.55;   // een ondiepe kom met eigen water, geen put tot zeeniveau
    stempel(v.p, v.r + 4, (o, d) => { H[o] = lerp(H[o], oever, glad(v.r + 4, v.r, d)); }); stempel(v.p, v.r, (o, d) => { H[o] = lerp(H[o], oever - 1.25, glad(v.r, v.r * 0.55, d)); MASK[o] = 2; }); }
}
// ------------------------------------------------------------------ het eiland van Bottopia: alles buiten een paar cirkels wordt zee, en het land kan later groeien
let H0 = null, M0 = null, eiland = null, zeeFilter = false;
export const zetZeeFilter = aan => { zeeFilter = aan; };   // tijdens het inrichten: wat in zee zou komen te staan wordt overgeslagen
export const inZee = (x, z) => !!eiland && x < KERKER_X && hoogte(x, z) < -1;
export function vormEiland(cirkels) {
  if (!H0) { H0 = H.slice(); M0 = MASK.slice(); } eiland = cirkels;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * CEL - WERELD, z = j * CEL - WERELD, o = idx(i, j); let d = 1e9;
    for (const [cx, cz, r] of cirkels) d = Math.min(d, Math.hypot(x - cx, z - cz) - r);
    d += (ruis(x / 11, z / 11) - 0.5) * 2.5;   // een grillig randje
    MASK[o] = d >= 0 ? 0 : M0[o];   // de oude wegen lopen niet door onder water
    if (d >= 0) { H[o] = -7; continue; }
    const s = glad(0, 1, Math.min(1, -d / 3.5)); H[o] = lerp(-7, Math.max(2.6, H0[o]), s); }
  for (const [sl, st] of stukken) if (st.klaar) { st.planten = null; bouwStuk(Math.floor(sl / 100), sl % 100); }
}
export const vlakteHoogte = p => VLAKTES.find(v => v.p === p)?.h;

// hoogte van de grond (zelfde driehoeken als het getekende land)
export function hoogte(x, z) {
  if (x > KERKER_X) return -80;
  const fx = klem(naarRooster(x), 0, N - 1.001), fz = klem(naarRooster(z), 0, N - 1.001);
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
  const a = H[idx(i, j)], b = H[idx(i + 1, j)], c = H[idx(i, j + 1)], d = H[idx(i + 1, j + 1)];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
export function masker(x, z) { if (x > KERKER_X) return 2; return MASK[idx(klem(Math.round(naarRooster(x)), 0, N - 1), klem(Math.round(naarRooster(z)), 0, N - 1))]; }
export function steilheid(x, z) { return Math.hypot(hoogte(x + 0.7, z) - hoogte(x - 0.7, z), hoogte(x, z + 0.7) - hoogte(x, z - 0.7)) / 1.4; }

// ------------------------------------------------------------------ botsingen: dozen (waar je op kunt staan) en rondjes (bomen, rotsen)
const VAK = 16, vakken = new Map();
const vakSleutel = (i, j) => i * 4096 + j;
function inVakken(minX, maxX, minZ, maxZ, ding) {
  for (let i = Math.floor(minX / VAK); i <= Math.floor(maxX / VAK); i++) for (let j = Math.floor(minZ / VAK); j <= Math.floor(maxZ / VAK); j++) {
    const s = vakSleutel(i, j); let l = vakken.get(s); if (!l) vakken.set(s, l = []); l.push(ding);
  }
}
export const bewegers = [];   // dozen die bewegen of aan/uit kunnen (deuren, liften)
// doos: { minX, maxX, minY, maxY, minZ, maxZ, veer?, schade?, aan? }
// een expeditie wordt elke keer opnieuw gebouwd: alles wat tijdens het bouwen bijkomt krijgt een merk en kan daarna in één keer weg
let vanger = null;
export const zetVanger = v => { vanger = v; };
export function ruimExpeditie(meshes) {
  for (const [s, l] of vakken) { const r = l.filter(d => !d.exp); if (r.length !== l.length) { if (r.length) vakken.set(s, r); else vakken.delete(s); } }
  for (let i = bewegers.length - 1; i >= 0; i--) if (bewegers[i].exp) { if (bewegers[i].mesh) scene.remove(bewegers[i].mesh); bewegers.splice(i, 1); }
  for (let i = kerkerGebieden.length - 1; i >= 0; i--) if (kerkerGebieden[i].exp) { scene.remove(kerkerGebieden[i].mesh); kerkerGebieden[i].mesh.geometry.dispose(); kerkerGebieden.splice(i, 1); }
  for (const m of meshes || []) { scene.remove(m); m.geometry.dispose(); }
}
export function doosToe(b) { b.aan = b.aan ?? true; if (zeeFilter && !b.los && inZee((b.minX + b.maxX) / 2, (b.minZ + b.maxZ) / 2)) return b; if (vanger) b.exp = true; if (b.los) bewegers.push(b); else inVakken(b.minX, b.maxX, b.minZ, b.maxZ, b); return b; }
export function rondToe(x, z, r, top, plat = true) { if (zeeFilter && inZee(x, z)) return; inVakken(x - r, x + r, z - r, z + r, { rond: true, aan: true, x, z, r, top, plat, exp: !!vanger }); }   // plat = je kunt erbovenop staan
const gezien = new Set();
function elkDing(x, z, r, f) {
  gezien.clear();
  for (let i = Math.floor((x - r) / VAK); i <= Math.floor((x + r) / VAK); i++) for (let j = Math.floor((z - r) / VAK); j <= Math.floor((z + r) / VAK); j++) {
    const l = vakken.get(vakSleutel(i, j)); if (!l) continue;
    for (const d of l) { if (gezien.has(d)) continue; gezien.add(d); if (f(d)) return true; }
  }
  for (const d of bewegers) if (d.aan && f(d)) return true;
  return false;
}
// hoogste vlak waar je op kunt staan, op of net boven je voeten (stap = hoe hoog je vanzelf opstapt)
export function grond(x, z, y, stap = 0.6, r = 0.3, opRond = false) {
  let g = hoogte(x, z), op = null;
  elkDing(x, z, r, d => {
    if (d.rond) { if (opRond && d.plat && d.top <= y + stap && d.top > g && Math.hypot(x - d.x, z - d.z) < d.r + r * 0.5) { g = d.top; op = d; } return; }   // de speler kan ook bovenop een rots, stronk of stam staan (en valt er dus niet doorheen)
    if (!d.aan || d.geest) return;
    if (!d.muur && x > d.minX - r && x < d.maxX + r && z > d.minZ - r && z < d.maxZ + r && d.maxY <= y + stap && d.maxY > g) { g = d.maxY; op = d; }
  });
  return { y: g, doos: op };
}
// botst een staande cilinder (voeten op y) met iets?
export function botst(x, z, y, r = 0.45, hoog = 1.8, stap = 0.6) {
  let raak = null;
  elkDing(x, z, r, d => {
    if (!d.aan || d.geest) return;
    if (d.rond) { if (y < d.top && Math.hypot(x - d.x, z - d.z) < r + d.r) { raak = d; return true; } return; }
    if (!d.muur && y + stap >= d.maxY || y + hoog <= d.minY) return;
    const nx = klem(x, d.minX, d.maxX), nz = klem(z, d.minZ, d.maxZ);
    if ((x - nx) ** 2 + (z - nz) ** 2 < r * r) { raak = d; return true; }
  });
  return raak;
}
// alleen muren en blokken (vijanden lopen wel tussen bomen door)
export function botstMuur(x, z, y, r = 0.45, hoog = 1.8, stap = 0.9) {
  let raak = null;
  elkDing(x, z, r, d => {
    if (!d.aan || d.geest || d.rond) return;
    if (!d.muur && y + stap >= d.maxY || y + hoog <= d.minY) return;
    const nx = klem(x, d.minX, d.maxX), nz = klem(z, d.minZ, d.maxZ);
    if ((x - nx) ** 2 + (z - nz) ** 2 < r * r) { raak = d; return true; }
  });
  return raak;
}
// kun je van a naar b kijken zonder dat er een muur tussen zit?
export function zichtlijn(ax, ay, az, bx, by, bz) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 1.5);
  for (let i = 1; i < n; i++) { const u = i / n; if (puntVast(ax + (bx - ax) * u, ay + (by - ay) * u, az + (bz - az) * u)) return false; }
  return true;
}
// hoofd stoten: laagste onderkant boven je
export function plafond(x, z, y, hoog = 1.9) {
  let p = Infinity;
  elkDing(x, z, 0.3, d => { if (d.rond || !d.aan) return; if (x > d.minX && x < d.maxX && z > d.minZ && z < d.maxZ && d.minY >= y + hoog - 0.4 && d.minY < p) p = d.minY; });
  return p;
}
// raakt een punt (pijl, toverbal) de grond of een muur?
export function puntVast(x, y, z) {
  if (y < hoogte(x, z)) return true;
  let raak = false;
  elkDing(x, z, 0.1, d => { if (d.rond) { if (y < d.top && Math.hypot(x - d.x, z - d.z) < d.r) return raak = true; return; }
    if (d.aan && !d.geest && x > d.minX && x < d.maxX && z > d.minZ && z < d.maxZ && y > d.minY && y < d.maxY) return raak = true; });
  return raak;
}

// ------------------------------------------------------------------ het land in stukken (worden gebouwd als je in de buurt komt)
const stukken = new Map();      // sleutel -> { grond, spul, x, z, klaar }
const bouwsels = new Map();     // sleutel -> lijst geometrieën (huizen, platforms…) die bij dat stuk horen
const stukSleutel = (ci, cj) => ci * 100 + cj;
const stukVan = (x, z) => [klem(Math.floor((x + WERELD) / (STUK * CEL)), 0, STUKKEN - 1), klem(Math.floor((z + WERELD) / (STUK * CEL)), 0, STUKKEN - 1)];
// een bouwsel (geometrie in wereldcoördinaten) bij het stuk land op die plek voegen
export function bouw(x, z, geo) {
  if (x > KERKER_X) { los.push(geo); return; }
  const [ci, cj] = stukVan(x, z), s = stukSleutel(ci, cj);
  let l = bouwsels.get(s); if (!l) bouwsels.set(s, l = []); l.push(geo);
  const st = stukken.get(s); if (st && st.klaar) { st.klaar = false; }   // opnieuw bouwen
}
const los = [];   // kerker-geometrie
export function bouwLos() { if (!los.length) return; const m = new THREE.Mesh(samen(los.splice(0)), MAT); m.matrixAutoUpdate = false; m.frustumCulled = false; scene.add(m); if (vanger) vanger.push(m); }
const gc = new THREE.Color();
function kleurVan(x, z, h, ny, mask, cel) {
  const dz = (ruis(x / 9, z / 9) - 0.5) * 0.09;
  let best = 9, nr = 0;
  for (let i = 0; i < ZONES.length; i++) { const zo = ZONES[i], d = Math.hypot(x - zo.c[0], z - zo.c[1]) / zo.R + (i % 2 ? dz : -dz); if (d < best) { best = d; nr = i; } }
  const zo = ZONES[nr];
  if (h < 0.9) return zo.strand;
  if (mask === 1) return zo.weg;
  if (ny < 0.62) return zo.rots;
  if (zo.sneeuw && h > zo.sneeuw + (ruis(x / 12, z / 12) - 0.5) * 10) return cel ? K.CREAM : 0xe6ecff;
  if (nr === 2 && h < 22) return cel ? 0x6fae8a : 0x68a582;   // dalen in de bergen zijn nog groen
  return zo.gras[cel];
}
function bouwStuk(ci, cj) {
  const s = stukSleutel(ci, cj); let st = stukken.get(s);
  if (!st) stukken.set(s, st = { x: (ci + 0.5) * STUK * CEL - WERELD, z: (cj + 0.5) * STUK * CEL - WERELD });
  if (st.grond) { scene.remove(st.grond); st.grond.geometry.dispose(); st.grond = null; }
  if (st.spul) { scene.remove(st.spul); st.spul.geometry.dispose(); st.spul = null; }
  st.klaar = true;
  const i0 = ci * STUK, j0 = cj * STUK;
  let hoogste = -99;
  for (let j = 0; j <= STUK; j++) for (let i = 0; i <= STUK; i++) hoogste = Math.max(hoogste, H[idx(i0 + i, j0 + j)]);
  if (hoogste > -2.5) {
    const pos = new Float32Array(STUK * STUK * 18), col = new Float32Array(STUK * STUK * 18); let o = 0;
    const P = (i, j) => [i * CEL - WERELD, H[idx(i, j)], j * CEL - WERELD];
    for (let j = j0; j < j0 + STUK; j++) for (let i = i0; i < i0 + STUK; i++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1), d = P(i + 1, j + 1);
      for (const [p, q, r] of [[a, c, b], [d, b, c]]) {
        const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
        const mx = (p[0] + q[0] + r[0]) / 3, mz = (p[2] + q[2] + r[2]) / 3, mh = (p[1] + q[1] + r[1]) / 3;
        const mask = MASK[idx(Math.round(naarRooster(mx)), Math.round(naarRooster(mz)))];
        gc.setHex(tint(kleurVan(mx, mz, mh, ny, mask, hash2(i * 3 + (p === d ? 1 : 0), j * 7) > 0.5 ? 1 : 0), schaduw(ny, nx, nz)));
        for (const v of [p, q, r]) { pos[o] = v[0]; pos[o + 1] = v[1]; pos[o + 2] = v[2]; col[o] = gc.r; col[o + 1] = gc.g; col[o + 2] = gc.b; o += 3; }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    st.grond = new THREE.Mesh(g, MAT_GROND); st.grond.matrixAutoUpdate = false; scene.add(st.grond);
  }
  const delen = [...(bouwsels.get(s) || []), ...(st.planten ||= plantStuk(ci, cj))];
  if (delen.length) { st.spul = new THREE.Mesh(samen(delen), MAT); st.spul.matrixAutoUpdate = false; scene.add(st.spul); }
}

// ------------------------------------------------------------------ bomen, rotsen en ander spul
const BRUIN = 0x8a5a3c, DONKERBRUIN = 0x5e3d2a;
const sjablonen = {};
function sjabloon(naam, variant, maak) { const k = naam + variant; return sjablonen[k] ||= maak(zaad(k.length * 131 + variant * 17 + naam.charCodeAt(0))); }
const SPUL = {
  boom: v => sjabloon('boom', v, r => vorm([[cil(0.32, 0.45, 2.4, 6), BRUIN], [bol(1.7 + r() * 0.5, 1, 0, 3.6, 0).scale(1, 0.9, 1), [0x2fae72, 0x38c789, 0x49cf93][v % 3]], [bol(1.0, 0, 0.9, 4.6, 0.3), [0x38c789, 0x49cf93, 0x2fae72][v % 3]]])),
  bloesem: v => sjabloon('bloesem', v, () => vorm([[cil(0.3, 0.42, 2.2, 6), BRUIN], [bol(1.8, 1, 0, 3.5, 0).scale(1, 0.85, 1), [K.BUBBLEGUM, 0xffd0e6, K.ZON][v % 3]]])),
  struik: v => sjabloon('struik', v, () => vorm([[bol(0.95, 0, 0, 0.55, 0).scale(1.2, 0.8, 1.1), [0x2fae72, 0x279a64, 0x49cf93][v % 3]]])),
  bloem: v => sjabloon('bloem', v, () => samen([verf(cil(0.05, 0.05, 0.5, 4), 0x279a64), verf(bol(0.2, 0, 0, 0.6, 0), [K.KORAAL, K.ZON, K.CREAM, K.BUBBLEGUM][v % 4])])),
  rots: v => sjabloon('rots', v, r => vorm([[bol(1, 0, 0, 0.45, 0).scale(1 + r() * 0.6, 0.7 + r() * 0.5, 1 + r() * 0.5).rotateY(r() * 6), 0x8f8a7a]])),
  den: v => sjabloon('den', v, () => vorm([[cil(0.3, 0.42, 1.8, 6), DONKERBRUIN], [kegel(2.1, 2.6, 7, 0, 1.4, 0), 0x176b52], [kegel(1.6, 2.4, 7, 0, 3.0, 0), 0x1b7a5e], [kegel(1.05, 2.2, 7, 0, 4.6, 0), 0x1f8a6a]])),
  grotezwam: v => sjabloon('grotezwam', v, () => vorm([[cil(0.35, 0.5, 2.0, 7), K.CREAM], [new THREE.SphereGeometry(1.5, 8, 4, 0, TAU, 0, Math.PI / 2).translate(0, 1.9, 0), [K.KORAAL, K.BUBBLEGUM, 0x9a6bff][v % 3]]])),
  stronk: v => sjabloon('stronk', v, () => vorm([[cil(0.6, 0.75, 0.8, 7), DONKERBRUIN], [cil(0.5, 0.5, 0.06, 7, 0, 0.8, 0), 0xd9b98a, 0]])),
  dodeboom: v => sjabloon('dodeboom', v, () => vorm([[cil(0.22, 0.4, 3.4, 5), 0x3a3550], [cil(0.1, 0.16, 1.6, 4).rotateZ(0.9).translate(0.5, 2.6, 0), 0x3a3550], [cil(0.08, 0.14, 1.3, 4).rotateZ(-0.8).translate(-0.45, 2.1, 0.1), 0x3a3550]])),
  kristal: v => sjabloon('kristal', v, () => vorm([[new THREE.OctahedronGeometry(0.7).scale(0.7, 1.9, 0.7).translate(0, 1.0, 0), [K.BLAUW, K.BUBBLEGUM, 0x7ad7ff][v % 3]], [new THREE.OctahedronGeometry(0.45).scale(0.7, 1.7, 0.7).rotateZ(0.5).translate(0.6, 0.6, 0.2), [0x7ad7ff, K.CREAM, K.BLAUW][v % 3]]])),
  bergrots: v => sjabloon('bergrots', v, r => vorm([[bol(1.4, 0, 0, 0.7, 0).scale(1 + r() * 0.8, 0.9 + r() * 0.9, 1 + r() * 0.6).rotateY(r() * 6), [0x666e9e, 0x7d86b8][v % 2]]])),
  cactus: v => sjabloon('cactus', v, () => vorm([[cil(0.4, 0.45, 2.6, 7), 0x2f9e6a], [cil(0.24, 0.24, 1.1, 6, 0.75, 1.3, 0), 0x2f9e6a], [cil(0.24, 0.24, 0.5, 6).rotateZ(Math.PI / 2).translate(0.5, 1.4, 0), 0x2f9e6a], ...(v % 2 ? [[cil(0.22, 0.22, 0.9, 6, -0.7, 0.9, 0), 0x2f9e6a], [bol(0.2, 0, 0, 2.75, 0), K.BUBBLEGUM]] : [])])),
  palm: v => sjabloon('palm', v, () => vorm([[cil(0.22, 0.34, 4.4, 6).rotateZ(0.12), 0xb07a48], ...[0, 1, 2, 3, 4].map(i => [kegel(0.5, 2.6, 4).rotateZ(1.25).rotateY(i * TAU / 5).translate(-0.3, 4.2, 0), 0x2fae72])])),
  zuil: v => sjabloon('zuil', v, r => vorm([[cil(0.55, 0.6, 1.6 + r() * 3, 8), 0xe6b877], [doos(1.5, 0.3, 1.5), 0xd9a55f]])),
  zandrots: v => sjabloon('zandrots', v, r => vorm([[bol(1.2, 0, 0, 0.6, 0).scale(1 + r(), 0.8 + r() * 1.2, 1 + r() * 0.5).rotateY(r() * 6), 0xd08a4e]])),
  ijspunt: v => sjabloon('ijspunt', v, r => vorm([[kegel(0.7, 2.4 + r() * 2.2, 5), 0x3a2f5a], [kegel(0.4, 1.4, 5, 0.6, 0, 0.3), 0x54407a]])),
  speaker: v => sjabloon('speaker', v, () => vorm([[doos(1.1, 1.5, 0.35).rotateZ(v % 2 ? 0.12 : -0.06).rotateY(v), 0x8d93a6], [cil(0.55, 0.55, 0.35, 8).rotateX(Math.PI / 2).translate(0, 1.5, 0).rotateZ(v % 2 ? 0.12 : -0.06).rotateY(v), 0x8d93a6]])),
  schuim: v => sjabloon('schuim', v, () => vorm([[bol(0.42, 0, 0, 0.35, 0), K.CREAM], [cil(0.1, 0.1, 1.3, 5).rotateZ(1.4).translate(0.5, 0.15, 0.4), K.CREAM], [cil(0.1, 0.1, 1.1, 5).rotateZ(1.5).rotateY(1.2).translate(-0.4, 0.12, 0.5), K.CREAM]])),
};
const BOTS = { boom: 0.5, bloesem: 0.5, den: 0.5, rots: 0.9, grotezwam: 0.5, stronk: 0.7, dodeboom: 0.4, kristal: 0.8, bergrots: 1.3, cactus: 0.5, palm: 0.4, zuil: 0.7, zandrots: 1.2, ijspunt: 0.7, speaker: 0.6 };
// per gebied: [soort, kans], dichtheid = afstand tussen kandidaten
const BEGROEIING = [
  { stap: 7, kans: 0.5, wat: [['boom', 5], ['bloesem', 1.2], ['struik', 3], ['bloem', 6], ['rots', 1]] },
  { stap: 5.5, kans: 0.72, wat: [['den', 8], ['grotezwam', 1.6], ['stronk', 1], ['struik', 2], ['rots', 1], ['boom', 1]] },
  { stap: 8, kans: 0.42, wat: [['bergrots', 5], ['kristal', 1], ['den', 2], ['dodeboom', 0.6], ['rots', 2]] },
  { stap: 9, kans: 0.36, wat: [['cactus', 4], ['zandrots', 3], ['zuil', 0.7], ['palm', 0.4], ['rots', 0.5]] },
  { stap: 8, kans: 0.42, wat: [['ijspunt', 4], ['dodeboom', 2], ['speaker', 1.2], ['schuim', 1.2], ['bergrots', 1]] },
];
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(), p4 = new THREE.Vector3(), OP = new THREE.Vector3(0, 1, 0);
export const leegtes = [];   // [x, z, r]: hier geen bomen (kampen, arena's, spawnplekken)
function plantStuk(ci, cj) {
  const uit = [], x0 = ci * STUK * CEL - WERELD, z0 = cj * STUK * CEL - WERELD, L = STUK * CEL;
  for (const stap of [5.5, 7, 8, 9]) {
    for (let gx = Math.ceil(x0 / stap); gx * stap < x0 + L; gx++) for (let gz = Math.ceil(z0 / stap); gz * stap < z0 + L; gz++) {
      const x = gx * stap + (hash2(gx * 3 + 1, gz) - 0.5) * stap * 0.8, z = gz * stap + (hash2(gx, gz * 5 + 2) - 0.5) * stap * 0.8;
      if (eiland && H[idx(klem(Math.round(naarRooster(x)), 0, N - 1), klem(Math.round(naarRooster(z)), 0, N - 1))] < 1.2) continue;   // geen bomen in zee of op het strand
      const nr = zoneOp(x, z), B = BEGROEIING[nr]; if (B.stap !== stap) continue;
      const dichtheid = B.kans * (0.45 + ruis(x / 38 + nr * 7, z / 38) * 1.1);
      if (hash2(gx * 7 + 3, gz * 11 + 5) > dichtheid) continue;
      const h = hoogte(x, z); if (h < 1.1 || masker(x, z) || steilheid(x, z) > 0.75) continue;
      if (leegtes.some(l => Math.hypot(x - l[0], z - l[1]) < l[2])) continue;
      let t = hash2(gx * 13, gz * 17) * B.wat.reduce((s, w) => s + w[1], 0), soort = B.wat[0][0];
      for (const [n, w] of B.wat) { if (t < w) { soort = n; break; } t -= w; }
      if (nr === 2 && h > 40 && (soort === 'den' || soort === 'rots')) soort = 'bergrots';
      const v = Math.floor(hash2(gx, gz) * 3), sch = 0.8 + hash2(gx * 2, gz * 3) * 0.6;
      q4.setFromAxisAngle(OP, hash2(gx * 5, gz * 7) * TAU); s4.setScalar(sch); p4.set(x, h - 0.08, z);
      uit.push(SPUL[soort](v).clone().applyMatrix4(m4.compose(p4, q4, s4)));
      if (BOTS[soort] && !st_bots.has(gx * 100003 + gz * 7 + stap)) { st_bots.add(gx * 100003 + gz * 7 + stap); rondToe(x, z, BOTS[soort] * sch, h + (soort === 'rots' || soort === 'stronk' ? 1 : 3)); }
    }
  }
  return uit;
}
const st_bots = new Set();

// ------------------------------------------------------------------ water en lucht
const water = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uA: { value: new THREE.Color(K.BLAUW) }, uB: { value: new THREE.Color(0x3f8cf0) } },
  vertexShader: 'varying vec2 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec2 vW; uniform float uT; uniform vec3 uA; uniform vec3 uB;
    void main() { float g = sin(vW.y * 0.55 + sin(vW.x * 0.16 + uT * 0.6) * 2.2 + uT * 0.9); gl_FragColor = vec4(g > 0.93 ? uB : uA, 1.0);
    #include <colorspace_fragment>
    }`,
}));
water.position.y = -0.35; scene.add(water);
export function maakVijvers() { for (const v of VIJVERS) { const m = new THREE.Mesh(new THREE.CircleGeometry(v.r * 0.93, 22).rotateX(-Math.PI / 2), water.material); m.position.set(v.p[0], v.waterY, v.p[1]); scene.add(m); } }
const wolken = new THREE.Group(); scene.add(wolken);
{
  const r = zaad(77), wolk = () => samen([0, 1, 2].map(i => verf(bol(7 + r() * 5, 1, i * 9 - 9, r() * 3, r() * 4).scale(1.3, 0.55, 1), K.CREAM, true)));
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(wolk(), new THREE.MeshBasicMaterial({ vertexColors: true })); m.position.set((r() - 0.5) * 700, 95 + r() * 40, (r() - 0.5) * 700); m.userData.v = 1 + r() * 2; wolken.add(m); }
}
const luchtDoel = new THREE.Color(), GRIJS = new THREE.Color(0x8d93a6);
export const grijs = [0, 0, 0, 0, 0];    // doelwaarde per gebied (1 = verstomd); de echte waarde schuift er rustig naartoe
export let zichtFactor = grof ? 0.72 : 1;

// elke beeldje: stukken land bouwen/tonen, lucht kleuren, platforms bewegen
let bouwBeurt = 0;
export function werkWereld(cam, speler, dt, tijd, kerkerLucht) {
  if (los.length) bouwLos();   // losse kerkeronderdelen (platforms, balken, stekelplaten, fakkels) in één keer tekenen
  const [ci, cj] = stukVan(cam.x, cam.z), bereik = Math.ceil(ZICHT.ver * zichtFactor / (STUK * CEL)) + 1;
  let gebouwd = 0;
  for (const st of stukken.values()) { const zicht = Math.hypot(st.x - cam.x, st.z - cam.z) < ZICHT.ver * zichtFactor + STUK * CEL * 0.75; if (st.grond) st.grond.visible = zicht; if (st.spul) st.spul.visible = zicht; }
  if (cam.x < KERKER_X) for (let ring = 0; ring <= bereik && gebouwd < (bouwBeurt ? 1 : 99); ring++) for (let a = -ring; a <= ring && gebouwd < (bouwBeurt ? 1 : 99); a++) for (const [di, dj] of ring ? [[a, -ring], [a, ring], [-ring, a], [ring, a]] : [[0, 0]]) {
    const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= STUKKEN || j >= STUKKEN) continue;
    const st = stukken.get(stukSleutel(i, j));
    if (!st || !st.klaar) { bouwStuk(i, j); gebouwd++; if (bouwBeurt && gebouwd) break; }
  }
  bouwBeurt = 1;
  uniforms.uVer.value.set(ZICHT.dichtbij * zichtFactor, ZICHT.ver * zichtFactor);
  water.material.uniforms.uT.value = tijd; water.position.x = Math.round(cam.x / 50) * 50; water.position.z = Math.round(cam.z / 50) * 50; water.visible = cam.x < KERKER_X;
  for (const w of wolken.children) { w.position.x += w.userData.v * dt; if (w.position.x > 400) w.position.x = -400; }
  wolken.visible = cam.x < KERKER_X;
  // lucht: kleur van het gebied, grijzer zolang het verstomd is
  const nr = zoneOp(speler.x, speler.z);
  for (let i = 0; i < 5; i++) uniforms.uGrijs.value[i] += klem(grijs[i] - uniforms.uGrijs.value[i], -dt * 0.4, dt * 0.4);
  luchtDoel.setHex(kerkerLucht ?? ZONES[nr].lucht); if (kerkerLucht == null) luchtDoel.lerp(GRIJS, uniforms.uGrijs.value[nr] * 0.6);
  scene.background.lerp(luchtDoel, Math.min(1, dt * 1.6));
  for (const b of bewegers) if (b.werk) b.werk(b, tijd, dt);
}
export function alleStukkenNu(x, z) { bouwBeurt = 0; }

// ------------------------------------------------------------------ bouwstenen voor de kaart
const plaats = (g, x, y, z, rot = 0, sch = 1) => g.clone().applyMatrix4(m4.compose(p4.set(x, y, z), q4.setFromAxisAngle(OP, rot), s4.setScalar(sch)));
export function zet(geo, x, z, rot = 0, sch = 1, y) { const h = y ?? hoogte(x, z); if (zeeFilter && y === undefined && inZee(x, z)) return h; bouw(x, z, plaats(geo, x, h, z, rot, sch)); return h; }
// een blok waar je op kunt staan (boven op y), met een rotspunt eronder als het zweeft
export function platform(x, y, z, w, d, kleur = K.MINT, o = {}) {
  const h = o.h ?? 0.8, delen = [[doos(w, h, d, 0, -h, 0), (t, m, n) => n.y > 0.5 ? kleur : tint(kleur, 0.8)]];
  if (o.rand) for (const [bw, bd, bx, bz] of [[w + 0.3, 0.15, 0, d / 2 + 0.075], [w + 0.3, 0.15, 0, -d / 2 - 0.075], [0.15, d, w / 2 + 0.075, 0], [0.15, d, -w / 2 - 0.075, 0]]) delen.push([doos(bw, 0.3, bd, bx, -0.3, bz), K.CREAM]);   // lichte bies: deze rand kun je vastpakken
  if (o.punt !== false && !o.los) delen.push([kegel(Math.min(w, d) * 0.42, Math.min(w, d) * 0.6, 4).rotateX(Math.PI).rotateY(Math.PI / 4).translate(0, -h - Math.min(w, d) * 0.3, 0), o.puntKleur ?? K.KORAAL]);
  const geo = vorm(delen), b = { minX: x - w / 2, maxX: x + w / 2, minY: y - h, maxY: y, minZ: z - d / 2, maxZ: z + d / 2, veer: o.veer, los: o.los, rand: o.rand, muur: o.muur, w, d, h };
  if (o.los) {   // beweegt: eigen mesh
    const mesh = new THREE.Mesh(geo, MAT); mesh.position.set(x, y, z); scene.add(mesh); b.mesh = mesh; b.x0 = x; b.y0 = y; b.z0 = z;
    b.zetPos = (nx, ny, nz) => { b.dx = nx - mesh.position.x; b.dy = ny - mesh.position.y; b.dz = nz - mesh.position.z; mesh.position.set(nx, ny, nz); b.minX = nx - w / 2; b.maxX = nx + w / 2; b.minY = ny - h; b.maxY = ny; b.minZ = nz - d / 2; b.maxZ = nz + d / 2; };
    b.werk = o.werk;
  } else bouw(x, z, plaats(geo, x, y, z));
  return doosToe(b);
}
// onzichtbaar botsblok rond een bouwsel
export const blok = (x, z, w, d, y0, y1, extra) => doosToe({ minX: x - w / 2, maxX: x + w / 2, minY: y0, maxY: y1, minZ: z - d / 2, maxZ: z + d / 2, ...extra });

// ------------------------------------------------------------------ kerkers uit een plattegrond van letters
// # muur, . vloer, spatie = afgrond, andere tekens = vloer met een merkteken (de aanroeper krijgt de plekken terug)
export function bouwKerker(def) {
  const T = def.tegel || 4, ox = def.x, oz = def.z, oy = def.y ?? 10, rijen = def.kaart, merken = {}, MH = def.muurHoog || 2.8;
  const vloer = [], muur = [];
  const kl = def.kleuren;   // { vloer: [a, b], muur, rand }
  rijen.forEach((rij, j) => {
    let start = -1, soort = null;
    const sluit = i => {
      if (start < 0) return;
      const x0 = ox + start * T, x1 = ox + i * T, z0 = oz + j * T, z1 = z0 + T;
      if (soort === '#') { muur.push(doos(x1 - x0, MH, T, (x0 + x1) / 2, oy, z0 + T / 2)); doosToe({ minX: x0, maxX: x1, minY: oy - 1, maxY: oy + MH, minZ: z0, maxZ: z1, muur: true }); }
      else if (soort === '^') doosToe({ minX: x0, maxX: x1, minY: oy - 1.2, maxY: oy - 0.2, minZ: z0, maxZ: z1, schade: 0.1 });
      else doosToe({ minX: x0, maxX: x1, minY: oy - 1.2, maxY: oy, minZ: z0, maxZ: z1 });
      start = -1;
    };
    for (let i = 0; i <= rij.length; i++) {
      const c = rij[i] ?? ' ', s = c === '#' ? '#' : c === ' ' ? null : c === '^' ? '^' : '.';
      if (s !== soort) { sluit(i); soort = s; if (s) start = i; }
      if (s === '^') vloer.push([ox + i * T + T / 2, oz + j * T + T / 2, 2]);
      if (s === '.') {
        vloer.push([ox + i * T + T / 2, oz + j * T + T / 2, (i + j) % 2]);
        if (c !== '.') (merken[c] ||= []).push([ox + i * T + T / 2, oz + j * T + T / 2]);
      }
    }
  });
  const delen = [];
  for (const [x, z, c] of vloer) delen.push(c === 2 ? verf(doos(T, 1, T, x, oy - 1.2, z), (t, m, n) => n.y > 0.5 ? (kl.lava || 0xff7a3c) : 0xc2452e, true)
    : verf(doos(T, 1.2, T, x, oy - 1.2, z), (t, m, n) => n.y > 0.5 ? kl.vloer[c] : tint(kl.vloer[c], 0.7), true));
  if (muur.length) { const m = samen(muur); delen.push(verf(m.clone(), (t, mm, n) => n.y > 0.5 ? kl.rand : kl.muur)); delen.push(rand_(m, 1.5)); }
  const mesh = new THREE.Mesh(samen(delen), MAT); mesh.matrixAutoUpdate = false; mesh.frustumCulled = false; scene.add(mesh);
  const gebied = { exp: !!vanger, minX: ox - 20, maxX: ox + rijen[0].length * T + 20, minZ: oz - 20, maxZ: oz + rijen.length * T + 20, zone: def.zone, lucht: def.lucht, y: oy, mesh, naam: def.naam };
  kerkerGebieden.push(gebied);
  return { merken, gebied, y: oy, T };
}
// een los blok dat aan en uit kan (deur, hek) of gevaarlijk is
export function losBlok(x, y, z, w, h, d, kleur, o = {}) {
  const mesh = new THREE.Mesh(vorm([[doos(w, h, d), kleur]]), MAT); mesh.position.set(x, y, z); scene.add(mesh);
  const b = doosToe({ minX: x - w / 2, maxX: x + w / 2, minY: y, maxY: y + h, minZ: z - d / 2, maxZ: z + d / 2, los: true, mesh, ...o });
  b.zet = aan => { b.aan = aan; mesh.visible = aan; };
  return b;
}
export { SPUL };
