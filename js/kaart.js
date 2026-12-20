// De kaart inrichten: dorpen, kampen, klimtorens, dingen die je kunt gebruiken, en de kerkers.
import { THREE, scene, MAT, vorm, doos, cil, kegel, bol } from './render.js';
import { K, TAU, klem, lerp, rnd, zaad, stuur, op, tint, kies } from './basis.js';
import { hoogte, zet, platform, blok, rondToe, bouw, bouwKerker, losBlok, leegtes, vlakteHoogte, grond } from './wereld.js';
import { P } from './plekken.js';
import { G, S, inTas } from './staat.js';
import { maakItem, maakUniek } from './data.js';
import { plek, herstelKerker, laatVallen, maakVijand } from './vijanden.js';
import { stoot, v3, schadeSpeler, zetSpeler, wisGevaren, wisProjectielen } from './spel.js';
import { sfx } from './geluid.js';

const HOUT = 0x8a5a3c, DONKER = 0x5e3d2a, STEEN = 0x8d93a6, STRO = 0xe8c66a;
// ------------------------------------------------------------------ dingen die je kunt gebruiken (E)
// o: { id, x, z, y?, model (geometrie), tekst, r, als(), doe(ding), draai, zweef, schaal }
export function ding(o) {
  const d = { r: 3, ...o }; d.y = o.y ?? hoogte(o.x, o.z); d.pos = v3(d.x, d.y, d.z);
  if (o.model) { d.mesh = new THREE.Mesh(o.model, MAT); d.mesh.position.copy(d.pos); if (o.rot) d.mesh.rotation.y = o.rot; if (o.schaal) d.mesh.scale.setScalar(o.schaal); scene.add(d.mesh); }
  if (o.bots) rondToe(d.x, d.z, o.bots, d.y + (o.botsHoog || 1.2));
  G.dingen.push(d); return d;
}
export function dingWeg(d) { d.weg = true; if (d.mesh) scene.remove(d.mesh); const i = G.dingen.indexOf(d); if (i >= 0) G.dingen.splice(i, 1); }
export const werkers = [];   // functies die elke beeldje lopen (puzzels, races, vallen)

// ------------------------------------------------------------------ modellen
const M = {
  kist: vorm([[doos(1.5, 0.8, 1), HOUT], [cil(0.5, 0.5, 1.5, 8).rotateZ(Math.PI / 2).scale(1, 0.75, 1).translate(0.75, 0.42, 0), DONKER], [doos(0.3, 0.4, 0.12, 0, 0.55, 0.5), K.ZON, 1]]),
  kistOpen: vorm([[doos(1.5, 0.8, 1), HOUT], [doos(1.5, 0.15, 1, 0, 0.9, -0.55).rotateX(-0.2), DONKER], [doos(1.2, 0.2, 0.7, 0, 0.7, 0), K.ZON, 0]]),
  hendel: vorm([[doos(0.8, 0.3, 0.8), STEEN], [cil(0.08, 0.08, 1.3, 5).rotateZ(-0.5).translate(0.3, 0.2, 0), DONKER], [bol(0.2, 0, 0.62, 1.35, 0), K.KORAAL]]),
  hendelOm: vorm([[doos(0.8, 0.3, 0.8), STEEN], [cil(0.08, 0.08, 1.3, 5).rotateZ(0.5).translate(-0.3, 0.2, 0), DONKER], [bol(0.2, 0, -0.62, 1.35, 0), K.MINT]]),
  vuur: vorm([[cil(0.12, 0.12, 1.5, 5).rotateZ(Math.PI / 2).translate(0.75, 0.12, 0), DONKER], [cil(0.12, 0.12, 1.5, 5).rotateX(Math.PI / 2).translate(0, 0.12, -0.75), DONKER], [kegel(0.5, 1.2, 5, 0, 0.15, 0), K.KORAAL], [kegel(0.3, 0.8, 5, 0.1, 0.2, 0.1), K.ZON, 0], ...[0, 1, 2, 3, 4, 5].map(i => [bol(0.25, 0, Math.cos(i) * 0.9, 0.12, Math.sin(i) * 0.9), STEEN])]),
  kruid: vorm([[cil(0.05, 0.05, 0.6, 4), 0x279a64, 0], [bol(0.28, 0, 0, 0.75, 0), K.ZON], [bol(0.2, 0, 0.25, 0.55, 0.1), K.CREAM]]),
  zak: vorm([[bol(0.6, 0, 0, 0.5, 0).scale(1, 1.1, 0.9), 0xd9c08a], [cil(0.15, 0.25, 0.3, 6, 0, 1.05, 0), 0xb89a5e]]),
  vat: vorm([[cil(0.55, 0.5, 1.2, 8), HOUT], [cil(0.57, 0.57, 0.12, 8, 0, 0.3, 0), STEEN, 0], [cil(0.57, 0.57, 0.12, 8, 0, 0.85, 0), STEEN, 0]]),
  krat: vorm([[doos(1.2, 1.1, 1.2), 0xb07a48], [doos(1.3, 0.14, 1.3, 0, 0.5, 0), DONKER, 0]]),
  zwam: vorm([[cil(0.12, 0.16, 0.5, 5), K.CREAM], [new THREE.SphereGeometry(0.42, 7, 3, 0, TAU, 0, Math.PI / 2).translate(0, 0.45, 0), 0x7ad7ff]]),
  kip: vorm([[bol(0.4, 0, 0, 0.5, 0).scale(1, 0.9, 1.2), K.CREAM], [bol(0.22, 0, 0, 0.95, 0.35), K.CREAM], [kegel(0.08, 0.2, 4).rotateX(Math.PI / 2).translate(0, 0.9, 0.62), K.ZON, 0], [doos(0.08, 0.18, 0.2, 0, 1.1, 0.35), K.KORAAL, 0]]),
  cocon: vorm([[bol(1, 1, 0, 1.3, 0).scale(0.8, 1.4, 0.8), 0xf3f1ea]]),
  ketel: vorm([[bol(0.8, 1, 0, 0.75, 0).scale(1, 0.85, 1), 0x3a3550], [cil(0.75, 0.75, 0.1, 9, 0, 1.25, 0), 0x6fd13f, 0], [cil(0.08, 0.08, 0.7, 4, -0.7, 0, 0.4), DONKER], [cil(0.08, 0.08, 0.7, 4, 0.7, 0, 0.4), DONKER], [cil(0.08, 0.08, 0.7, 4, 0, 0, -0.75), DONKER]]),
  obelisk: vorm([[doos(1.4, 0.5, 1.4), 0xd9a55f], [cil(0.25, 0.6, 5.5, 4, 0, 0.5, 0).rotateY(Math.PI / 4), 0xe6b877], [kegel(0.36, 0.8, 4, 0, 6, 0).rotateY(Math.PI / 4), K.ZON]]),
  zegel: vorm([[cil(1.6, 1.9, 0.5, 8), 0x2f2b45], [new THREE.OctahedronGeometry(0.9).scale(0.8, 1.6, 0.8).translate(0, 2.4, 0), 0x9a6bff], [cil(0.12, 0.12, 1.2, 4, 1.1, 0.4, 0), 0x5a5470], [cil(0.12, 0.12, 1.2, 4, -1.1, 0.4, 0), 0x5a5470]]),
  runesteen: kl => vorm([[doos(1.3, 3, 0.7).rotateZ(0.04), 0x8f8a7a], [doos(0.7, 0.7, 0.1, 0, 1.6, 0.36), kl, 1]]),
  gong: vorm([[cil(0.1, 0.1, 3, 5, -1.3, 0, 0), DONKER], [cil(0.1, 0.1, 3, 5, 1.3, 0, 0), DONKER], [cil(0.1, 0.1, 2.9, 5).rotateZ(Math.PI / 2).translate(1.45, 2.9, 0), DONKER], [cil(1, 1, 0.12, 12).rotateX(Math.PI / 2).translate(0, 1.6, 0), K.ZON]]),
  ring: new THREE.TorusGeometry(1.6, 0.16, 5, 14),
  poort: vorm([[doos(1.2, 5, 1.6, -2.2, 0, 0), 0x5d6b7a], [doos(1.2, 5, 1.6, 2.2, 0, 0), 0x5d6b7a], [doos(5.8, 1.3, 1.8, 0, 5, 0), 0x6f7d8c], [doos(3.2, 5, 0.3, 0, 0, -0.3), K.INK, 0]]),
  lamp: vorm([[bol(0.35, 0, 0, 0.3, 0).scale(1.4, 0.7, 1), K.ZON], [kegel(0.12, 0.5, 4).rotateZ(-1.2).translate(0.6, 0.3, 0), K.ZON]]),
  ziel: vorm([[bol(0.4, 1, 0, 1.2, 0), 0xbfd4ff], [kegel(0.3, 0.7, 5).rotateX(Math.PI).translate(0, 0.9, 0), 0xbfd4ff, 0]]),
  rol: vorm([[cil(0.18, 0.18, 0.8, 6).rotateZ(Math.PI / 2).translate(0.4, 0.5, 0), K.CREAM], [cil(0.22, 0.22, 0.12, 6).rotateZ(Math.PI / 2).translate(0.42, 0.5, 0), K.KORAAL, 0], [cil(0.22, 0.22, 0.12, 6).rotateZ(Math.PI / 2).translate(-0.3, 0.5, 0), K.KORAAL, 0]]),
  hart: vorm([[new THREE.OctahedronGeometry(0.7).translate(0, 1.2, 0), K.MINT], [doos(0.8, 0.3, 0.8), DONKER]]),
  pop: vorm([[bol(0.3, 0, 0, 0.9, 0), 0xf2c3a4], [kegel(0.4, 0.8, 5), K.KORAAL], [doos(0.9, 0.12, 0.12, 0, 0.6, 0), 0xf2c3a4, 0]]),
  stekels: vorm([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [kegel(0.28, 1.3, 4, (i % 3 - 1) * 1.1, 0, (Math.floor(i / 3) - 1) * 1.1), 0xc9d2e3, 1])),
  stekelplaat: vorm([[doos(3.6, 0.12, 3.6), 0x4a4f7a, 0], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [cil(0.12, 0.12, 0.08, 5, (i % 3 - 1) * 1.1, 0.1, (Math.floor(i / 3) - 1) * 1.1), K.INK, 0])]),
  fakkel: vorm([[cil(0.1, 0.12, 2.2, 5), DONKER], [kegel(0.28, 0.7, 5, 0, 2.1, 0), 0xff9a3c, 1], [kegel(0.15, 0.45, 5, 0, 2.15, 0), K.ZON, 0]]),
  portaal: vorm([[new THREE.TorusGeometry(1.7, 0.25, 6, 14).translate(0, 2.2, 0), 0x9a6bff], [cil(1.5, 1.5, 0.08, 14).rotateX(Math.PI / 2).translate(0, 2.2, 0), K.ZON, 0]]),
  bord: vorm([[cil(0.1, 0.1, 2, 5), DONKER], [doos(1.6, 0.6, 0.12, 0, 1.6, 0), 0xd9b98a]]),
};
// gebouwen (vast in het landschap)
const huisGeo = (muur, dak) => vorm([[doos(6, 3.4, 5), muur], [new THREE.ConeGeometry(4.6, 2.6, 4).rotateY(Math.PI / 4).scale(1, 1, 0.86).translate(0, 4.7, 0), dak], [doos(1.2, 2.1, 0.2, 0, 0, 2.5), DONKER, 1], [doos(1, 1, 0.2, -1.9, 1.3, 2.5), 0x7ad7ff, 1], [doos(0.6, 1.6, 0.6, 1.8, 4.4, -0.8), STEEN]]);
function huis(x, z, rot = 0, muur = K.CREAM, dak = K.KORAAL, sch = 1) { const h = zet(huisGeo(muur, dak), x, z, rot, sch); const kwart = Math.round(rot / (Math.PI / 2)) % 2; blok(x, z, (kwart ? 5 : 6) * sch, (kwart ? 6 : 5) * sch, h - 1, h + 7 * sch); leegtes.push([x, z, 5 * sch]); return h; }
const tentGeo = kl => vorm([[new THREE.ConeGeometry(2.6, 3.2, 6).translate(0, 1.6, 0), kl], [doos(0.9, 1.6, 0.2, 0, 0, 2.15), K.INK, 0], [cil(0.07, 0.07, 0.9, 4, 0, 3.1, 0), DONKER]]);
function tent(x, z, kl = 0xd9c08a, rot = 0) { const h = zet(tentGeo(kl), x, z, rot); rondToe(x, z, 2.1, h + 3); leegtes.push([x, z, 4]); }
const kraamGeo = kl => vorm([[doos(3.4, 1, 1.4), HOUT], [cil(0.09, 0.09, 3, 4, -1.6, 0, -0.6), DONKER], [cil(0.09, 0.09, 3, 4, 1.6, 0, -0.6), DONKER], [cil(0.09, 0.09, 2.5, 4, -1.6, 0, 0.6), DONKER], [cil(0.09, 0.09, 2.5, 4, 1.6, 0, 0.6), DONKER],
  [doos(3.8, 0.18, 2.2, 0, 2.7, 0).rotateX(0.22), kl], [doos(0.5, 0.4, 0.5, -0.9, 1, 0), K.ZON], [doos(0.5, 0.5, 0.5, 0.2, 1, 0.1), K.KORAAL], [bol(0.25, 0, 1, 1.25, 0), K.MINT]]);
function kraam(x, z, kl, rot = 0) { const h = zet(kraamGeo(kl), x, z, rot); rondToe(x, z, 1.7, h + 2.5); leegtes.push([x, z, 4]); }
const paalGeo = vorm([[cil(0.42, 0.48, 4.2, 6), HOUT], [kegel(0.42, 0.9, 6, 0, 4.2, 0), DONKER]]);
function palissade(c, r, gaten, stap = 1.15) {   // een ring van palen met openingen (hoeken in radialen)
  const n = Math.floor(TAU * r / stap);
  for (let i = 0; i < n; i++) { const a = i / n * TAU; if (gaten.some(g => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < 5.5 / r)) continue; const x = c[0] + Math.sin(a) * r, z = c[1] + Math.cos(a) * r; const h = zet(paalGeo, x, z, a); rondToe(x, z, 0.62, h + 4.5); }
  leegtes.push([c[0], c[1], r + 2]);
}
const torenGeo = kl => vorm([[cil(2.6, 3, 9, 8), kl], [cil(3.2, 2.6, 1.2, 8, 0, 9, 0), tint(kl, 0.85)], [kegel(3.4, 3.4, 8, 0, 10.2, 0), K.KORAAL]]);
function toren(x, z, kl = STEEN) { const h = zet(torenGeo(kl), x, z); rondToe(x, z, 2.9, h + 12); leegtes.push([x, z, 5]); }
const putGeo = vorm([[cil(1.1, 1.2, 1, 8), STEEN], [cil(0.9, 0.9, 0.06, 8, 0, 0.98, 0), K.BLAUW, 0], [cil(0.08, 0.08, 2.4, 4, -1, 0, 0), DONKER], [cil(0.08, 0.08, 2.4, 4, 1, 0, 0), DONKER], [kegel(1.5, 0.9, 4, 0, 2.3, 0).rotateY(Math.PI / 4), K.KORAAL]]);
const hooiGeo = vorm([[cil(0.9, 0.9, 1.4, 8).rotateZ(Math.PI / 2).translate(0.7, 0.9, 0), STRO]]);
const grafGeo = vorm([[doos(1, 1.5, 0.3), STEEN], [cil(0.5, 0.5, 0.3, 8).rotateX(Math.PI / 2).translate(0, 1.5, 0), STEEN]]);
const vaandelGeo = kl => vorm([[cil(0.08, 0.08, 5, 5), DONKER], [doos(1.4, 1.8, 0.08, 0.75, 3.1, 0), kl], [kegel(0.14, 0.4, 4, 0, 5, 0), K.ZON]]);
const zuilGeo = kl => vorm([[cil(0.7, 0.8, 5, 8), kl], [doos(2, 0.5, 2, 0, 5, 0), tint(kl, 0.9)], [doos(2, 0.4, 2), tint(kl, 0.9)]]);
const molenGeo = vorm([[cil(2.2, 3, 8, 8), K.CREAM], [kegel(2.8, 2.6, 8, 0, 8, 0), K.KORAAL], ...[0, 1, 2, 3].map(i => [doos(0.5, 5.4, 0.12, 0, 0, 0).translate(0, 0.4, 0).rotateZ(i * Math.PI / 2 + 0.4).translate(0, 6.6, 2.9), 0xd9b98a]), [doos(1.1, 2, 0.2, 0, 0, 2.95), DONKER, 1]]);
const piramideDeel = (b, y, kl) => [doos(b, 2, b, 0, y, 0), kl];
const kampvuurLijst = [];
// een zigzag-ladder van zwevende platforms van A (op de grond) naar de rand van een hoge vlakte rond B (straal r)
function ladder(A, B, r, kl1, kl2, klBeweeg, bewegend = 2) {
  const top = vlakteHoogte(B) ?? hoogte(B[0], B[1]), h0 = hoogte(A[0], A[1]), dx = B[0] - A[0], dz = B[1] - A[1], len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len;
  const n = Math.max(3, Math.ceil((top - h0) / 1.35)), ver = Math.max(4, len - r - 1.5), pts = [];
  for (let i = 0; i < n; i++) {
    const u = (i + 1) / (n + 1), langs = 2 + u * (ver - 2), zij = (i % 2 ? 1 : -1) * Math.min(3.1, 1.6 + n * 0.1), px = A[0] + ux * langs - uz * zij, pz = A[1] + uz * langs + ux * zij, py = Math.max(hoogte(px, pz) + 1.1, h0 + 1.2 + (top - 0.4 - h0 - 1.2) * (i / Math.max(1, n - 1)));
    if (bewegend && i > 2 && i < n - 2 && i % Math.ceil(n / (bewegend + 1)) === 0) platform(px, py, pz, 3.4, 3.4, klBeweeg, { h: 0.6, los: true, werk: (b, t) => b.zetPos(b.x0 + ux * Math.sin(t * 1.1 + i) * 1.6, b.y0, b.z0 + uz * Math.sin(t * 1.1 + i) * 1.6) });
    else platform(px, py, pz, 3.4, 3.4, i % 2 ? kl1 : kl2, { h: 0.6 });
    pts.push([px, py, pz]);
  }
  leegtes.push([A[0], A[1], 6]);
  return pts;
}

// ------------------------------------------------------------------ de wereld inrichten
export function richtIn(Q) {   // Q: de quest-motor (om te vragen of iets nodig is)
  const r = zaad(99);
  const rust = (id, naam, p, dx = 0, dz = 0) => { const x = p[0] + dx, z = p[1] + dz; kampvuurLijst.push({ id, naam, x, z }); leegtes.push([x, z, 4]);
    ding({ id: 'vuur_' + id, x, z, model: M.vuur, bots: 0.8, botsHoog: 0.9, tekst: 'Rusten bij het kampvuur', r: 3.2, doe: () => stuur('rust', id) }); };
  // ---------------- Eikenrode
  const D = P.dorp;
  palissade(D, 35, [Math.PI, 1.25, -0.43, 2.27]);
  huis(D[0] - 15, D[1] - 14, 0, K.CREAM, K.KORAAL); huis(D[0] + 16, D[1] - 16, Math.PI / 2, 0xf6e7b0, K.BLAUW); huis(D[0] - 20, D[1] + 4, Math.PI / 2, K.CREAM, 0x2f6b4f);
  huis(D[0] + 21, D[1] + 6, 0, 0xf9d9c0, K.KORAAL, 1.15); huis(D[0] - 10, D[1] + 21, 0, 0xf6e7b0, K.BLAUW); huis(D[0] + 8, D[1] + 22, Math.PI / 2, K.CREAM, 0x7a4fc4);
  kraam(D[0] + 11, D[1] + 8, K.KORAAL, -0.6); kraam(D[0] - 12, D[1] + 6, K.MINT, 0.7); kraam(D[0] + 14, D[1] - 6, K.ZON, -1.2);
  { const h = zet(putGeo, D[0] - 2, D[1] + 2); rondToe(D[0] - 2, D[1] + 2, 1.3, h + 2); }
  rust('dorp', 'Eikenrode', D, 4, -4);
  for (let i = 0; i < 6; i++) zet(vaandelGeo(i % 2 ? K.BLAUW : K.KORAAL), D[0] + Math.sin(i * 1.05) * 30, D[1] + Math.cos(i * 1.05) * 30);
  for (let i = 0; i < 5; i++) zet(M.vat, D[0] + 18 + r() * 4, D[1] - 6 + i * 1.4, r() * 3);
  // oefenveld
  for (let i = 0; i < 3; i++) zet(hooiGeo, P.oefenveld[0] - 6 + i * 2, P.oefenveld[1] + 7, r() * 3);
  // boerderij
  huis(P.boerderij[0] - 5, P.boerderij[1] + 4, 0, 0xf6e7b0, 0x8a5a3c, 1.1); for (let i = 0; i < 5; i++) zet(hooiGeo, P.boerderij[0] + 5 + r() * 4, P.boerderij[1] - 4 + r() * 6, r() * 3);
  // molen
  { const h = zet(molenGeo, P.molen[0], P.molen[1], 0.6); rondToe(P.molen[0], P.molen[1], 2.8, h + 10); tent(P.molen[0] + 7, P.molen[1] + 3, 0x6b4a32, 1); tent(P.molen[0] - 6, P.molen[1] + 6, 0x6b4a32, 2); leegtes.push([...P.molen, 12]); }
  // runestenen: een kring van vijf
  leegtes.push([...P.runestenen, 12]);
  // wachttoren: een ruïne met een klimroute naar boven (platforms)
  {
    const [x, z] = P.wachttoren, h = hoogte(x, z); leegtes.push([x, z, 12]);
    const g = vorm([[cil(3.4, 3.8, 5, 8), STEEN], [cil(3.5, 3.4, 4, 8, 0, 5, 0), tint(STEEN, 0.9)]]); zet(g, x, z); rondToe(x, z, 3.7, h + 9);
    const stappen = [[5.4, 0, 1.4], [5.2, 2.6, 2.7], [2.2, 5.6, 4.0], [-2.4, 5.4, 5.3], [-5.6, 2.2, 6.6], [-5.4, -2.6, 7.9], [-2, -5.6, 9.0]];
    stappen.forEach(([dx, dz, dy], i) => platform(x + dx, h + dy, z + dz, 2.6, 2.6, i % 2 ? HOUT : 0xb07a48, { punt: false, h: 0.5 }));
    platform(x, h + 9.6, z, 6.4, 6.4, 0xb07a48, { punt: false, h: 0.6 });
  }
  // goblinkamp
  { const c = P.goblinkamp; palissade(c, 20, [Math.PI + 0.5], 1.5); for (let i = 0; i < 5; i++) tent(c[0] + Math.sin(i * 1.25 + 0.4) * 14, c[1] + Math.cos(i * 1.25 + 0.4) * 14, 0x6b8f3a, i);
    for (let i = 0; i < 4; i++) zet(vaandelGeo(0x6b8f3a), c[0] + Math.sin(i * 1.6) * 8, c[1] + Math.cos(i * 1.6) * 8); }
  rust('kruising', 'De Kruising', [-8, 150], 3, 3);

  // ---------------- Mosbrug
  const Mo = P.mosbrug;
  huis(Mo[0] - 10, Mo[1] - 8, 0, 0x8fa77a, 0x2f6b4f); huis(Mo[0] + 11, Mo[1] - 9, Math.PI / 2, 0xcfc9a0, 0x5e3d2a); huis(Mo[0] - 12, Mo[1] + 9, Math.PI / 2, 0x8fa77a, 0x5e3d2a, 1.1);
  tent(Mo[0] + 10, Mo[1] + 10, 0x2f6b4f, 1); kraam(Mo[0] + 2, Mo[1] + 12, K.MINT, 0.3); kraam(Mo[0] + 13, Mo[1] + 1, K.BUBBLEGUM, -1.3);
  rust('mosbrug', 'Mosbrug', Mo, 0, 0); leegtes.push([...Mo, 19]);
  for (let i = 0; i < 8; i++) zet(M.fakkel, Mo[0] + Math.sin(i * 0.8) * 17, Mo[1] + Math.cos(i * 0.8) * 17);
  // zwammenbos: reuzenzwammen waar je op kunt stuiteren
  { const c = P.zwammenbos, steel = (hh, rr) => vorm([[cil(rr * 0.35, rr * 0.45, hh, 7), K.CREAM]]);
    // roze zwammen zijn laag en veren (één sprong en je staat erop), de hoge haal je met zo'n lancering plus een tweede sprong
    const zw = (x, z, hh, rr, veer) => { const h = hoogte(x, z), top = h + hh + rr * 0.4; zet(steel(hh, rr), x, z);
      bouw(x, z, vorm([[new THREE.SphereGeometry(rr, 9, 4, 0, TAU, 0, Math.PI / 2).scale(1, 0.42, 1).translate(x, h + hh - 0.05, z), veer ? K.BUBBLEGUM : K.KORAAL], [cil(rr * 0.98, rr * 0.98, 0.1, 9, x, h + hh - 0.15, z), K.CREAM, 0]]));
      if (veer) blok(x, z, rr * 1.5, rr * 1.5, h - 1, top, { veer });
      else { rondToe(x, z, rr * 0.4, h + hh - 0.2, false); blok(x, z, rr * 1.5, rr * 1.5, h + hh - 0.2, top); }
      leegtes.push([x, z, rr + 1]); return top; };
    c.toppen = [zw(c[0], c[1], 0.9, 2.6, 19), zw(c[0] + 7, c[1] + 3, 5, 3, 0), zw(c[0] - 8, c[1] - 4, 0.9, 2.6, 20), zw(c[0] - 14, c[1] + 4, 6.5, 3.2, 0), zw(c[0] + 12, c[1] - 9, 0.9, 2.4, 21), zw(c[0] + 18, c[1] - 3, 7, 3, 0), zw(c[0] - 3, c[1] + 12, 0.9, 2.4, 18), zw(c[0] + 2, c[1] + 19, 4.5, 3, 0)]; }
  // de Oude Eik: een reusachtige boom met een trap van zwammen naar de kruin
  { const [x, z] = P.oudeboom, h = hoogte(x, z);
    zet(vorm([[cil(4, 5.2, 22, 9), 0x5e3d2a], [bol(11, 1, 0, 27, 0).scale(1, 0.6, 1), 0x176b52], [bol(7, 1, 6, 24, 4), 0x1f8a6a], [bol(7, 1, -6, 25, -3), 0x1b7a5e]]), x, z); rondToe(x, z, 4.6, h + 22); blok(x, z, 6.2, 6.2, h, h + 22);
    for (let i = 0; i < 13; i++) { const a = i * 0.74, rr = 6.6; platform(x + Math.sin(a) * rr, h + 1.6 + i * 1.5, z + Math.cos(a) * rr, 2.8, 2.8, i % 3 === 2 ? K.BUBBLEGUM : 0xd9b98a, { punt: false, h: 0.45, veer: 0 }); }
    platform(x + 6.2, h + 21.6, z + 1.5, 5, 5, 0x8a5a3c, { punt: false, h: 0.5 }); P.oudeboomTop = [x + 6.2, h + 21.6, z + 1.5]; leegtes.push([x, z, 13]); }
  // moeras: heksenhut
  huis(P.moeras[0] + 8, P.moeras[1] - 10, 0.0, 0x4a4560, 0x2a1f3d, 0.9);
  rust('woudrand', 'De Woudrand', [-120, 104], 3, 4);
  // ingang van de Spinnengrot
  ingang('spinnengrot', P.spinnengrot, 0x5d6b7a);

  // ---------------- Steenwacht (dwergenburcht in de bergen)
  const St = P.steenwacht;
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.5; toren(St[0] + Math.sin(a) * 19, St[1] + Math.cos(a) * 19, 0x666e9e); }
  huis(St[0] - 9, St[1] - 8, 0, STEEN, K.BLAUW, 1.15); huis(St[0] + 10, St[1] - 8, Math.PI / 2, STEEN, K.KORAAL); huis(St[0] - 10, St[1] + 9, Math.PI / 2, STEEN, 0x7a4fc4); huis(St[0] + 9, St[1] + 10, 0, STEEN, K.BLAUW);
  kraam(St[0], St[1] + 13, K.KORAAL, 0); kraam(St[0] + 13, St[1] + 1, K.ZON, -1.5); kraam(St[0] - 14, St[1], K.BLAUW, 1.5);
  rust('steenwacht', 'Steenwacht', St, 0, -2); leegtes.push([...St, 22]);
  for (let i = 0; i < 6; i++) zet(vaandelGeo(K.BLAUW), St[0] + Math.sin(i * 1.05 + 0.2) * 15, St[1] + Math.cos(i * 1.05 + 0.2) * 15);
  // orkenkamp
  { const c = P.orkenkamp; for (let i = 0; i < 5; i++) tent(c[0] + Math.sin(i * 1.3) * 9, c[1] + Math.cos(i * 1.3) * 9, 0x7a3b2e, i); for (let i = 0; i < 4; i++) zet(vaandelGeo(K.KORAAL), c[0] + Math.sin(i * 1.6 + 0.8) * 12, c[1] + Math.cos(i * 1.6 + 0.8) * 12); leegtes.push([...c, 14]); }
  // klimroute van Kai: platforms langs de rotswand
  { const [x, z] = P.klimroute, h = hoogte(x, z); const pts = [[4, 0, 1.6], [8, 2, 3.2], [12, 0, 4.8], [16, -3, 6.4], [20, -1, 8], [24, 3, 9.4], [28, 6, 10.8], [32, 3, 12.4], [36, 0, 14], [40, -3, 15.4]];
    P.klimPunten = pts.map(([dx, dz, dy], i) => { const px = x - dx, pz = z + dz, py = Math.max(h + dy, hoogte(px, pz) + 1.2); platform(px, py, pz, 3, 3, i % 2 ? K.BLAUW : 0x7ad7ff, { h: 0.6 }); return [px, py, pz]; }); }
  // de richel (schat) en de Trollenrots: opstapjes
  P.richelPunten = ladder([P.richel[0] + 14, P.richel[1] + 10], P.richel, 6, 0x7d86b8, 0x9aa3d0, K.KORAAL, 0);
  P.trolPunten = ladder([P.trollenrots[0] + 16, P.trollenrots[1] + 14], P.trollenrots, 9, 0x7d86b8, 0x9aa3d0, K.KORAAL, 0);
  // de top: een zigzag van zwevende rotsen vanaf het eind van het bergpad omhoog naar de rand, een paar bewegen
  P.topPunten = ladder([-24, -108], P.top, 19, 0x7ad7ff, K.CREAM, K.KORAAL);
  ingang('orkenmijn', P.mijn, 0x666e9e);
  rust('pas', 'De Bergpas', P.pas, 6, 8);

  // ---------------- Zandhaven (oase met bazaar)
  const Z = P.zandhaven, ZAND = 0xf0d9a0;
  huis(Z[0] - 12, Z[1] - 10, 0, ZAND, K.BLAUW, 1.1); huis(Z[0] + 13, Z[1] + 12, Math.PI / 2, ZAND, K.KORAAL); huis(Z[0] - 14, Z[1] + 10, Math.PI / 2, ZAND, 0xe8b84a); huis(Z[0] + 2, Z[1] + 18, 0, ZAND, K.BLAUW);
  for (const [dx, dz, kl, rot] of [[-4, 6, K.KORAAL, 0.3], [3, 8, K.ZON, -0.2], [-8, 0, K.BUBBLEGUM, 1.4], [6, 2, K.MINT, -1.3], [-1, -6, K.BLAUW, 3]]) kraam(Z[0] + dx, Z[1] + dz, kl, rot);
  rust('zandhaven', 'Zandhaven', Z, -1, 1); leegtes.push([...Z, 24]);
  for (let i = 0; i < 7; i++) { const x = Z[0] + Math.sin(i * 0.9 + 1) * 21, z = Z[1] + Math.cos(i * 0.9 + 1) * 21, h = zet(zuilGeo(0xe6b877), x, z); rondToe(x, z, 1, h + 6); }
  // arena
  { const c = P.arena; for (let i = 0; i < 12; i++) { const a = i * TAU / 12, x = c[0] + Math.sin(a) * 15.5, z = c[1] + Math.cos(a) * 15.5; if (i === 0 || i === 6) continue; const h = zet(zuilGeo(0xd9a55f), x, z); rondToe(x, z, 1, h + 6); } leegtes.push([...c, 17]); }
  // ruïnes
  { const c = P.ruines; for (let i = 0; i < 14; i++) { const x = c[0] + (r() - 0.5) * 40, z = c[1] + (r() - 0.5) * 40; const h = zet(zuilGeo(0xd9a55f), x, z, 0, 0.6 + r() * 0.5); rondToe(x, z, 0.8, h + 3); } }
  // de sfinx
  { const [x, z] = P.sfinx; zet(vorm([[doos(4, 2.2, 7), 0xe6b877], [doos(2.4, 2.6, 2.4, 0, 2.2, 2.6), 0xf0c98a], [doos(3.4, 3.4, 0.6, 0, 2, 3.3), K.BLAUW], [doos(1.6, 1.2, 3, 0, 0, 5), 0xe6b877]]), x, z, 2.4); rondToe(x, z, 3.6, hoogte(x, z) + 5); leegtes.push([x, z, 9]); }
  // de piramide: treden waar je op kunt staan
  { const [x, z] = P.piramide, h = hoogte(x, z); leegtes.push([x, z, 24]);
    for (let i = 0; i < 6; i++) { const b = 30 - i * 5; bouw(x, z, vorm([[doos(b, 2, b, x, h + i * 2, z), i % 2 ? 0xe6b877 : 0xf0c98a]])); blok(x, z, b, b, h + i * 2 - 1, h + i * 2 + 2); }
    bouw(x, z, vorm([[kegel(2.2, 2.4, 4, x, h + 12, z).translate(0, 0, 0), K.ZON]])); P.piramideTop = [x, h + 12, z]; }
  ingang('tombe', [P.piramide[0] - 19, P.piramide[1]], 0xd9a55f, Math.PI / 2);
  rust('duinen', 'De Hoge Duinen', P.karavaan, -6, -14);

  // ---------------- Laatste Licht
  const L = P.laatstelicht;
  for (let i = 0; i < 5; i++) tent(L[0] + Math.sin(i * 1.25 + 0.3) * 11, L[1] + Math.cos(i * 1.25 + 0.3) * 11, i % 2 ? K.CREAM : K.BLAUW, i);
  kraam(L[0] - 3, L[1] + 6, K.ZON, 0.2); rust('laatstelicht', 'Laatste Licht', L, 0, 0); leegtes.push([...L, 16]);
  for (let i = 0; i < 8; i++) zet(M.fakkel, L[0] + Math.sin(i * 0.8) * 14, L[1] + Math.cos(i * 0.8) * 14);
  { const c = P.kerkhof; for (let i = 0; i < 26; i++) { const x = c[0] + (r() - 0.5) * 36, z = c[1] + (r() - 0.5) * 36; zet(grafGeo, x, z, r() * 0.6 - 0.3); } }
  // de luchtbrug: zwevende rotsen omhoog naar de Schaduwburcht
  P.brugPunten = ladder(P.luchtbrug, P.burcht, 20, 0x5a5470, 0x7a7496, 0x9a6bff);
  // de Schaduwburcht: torens en een poort
  { const [x, z] = P.burcht; for (const [dx, dz] of [[-13, -8], [13, -8], [-13, 10], [13, 10]]) toren(x + dx, z + dz, 0x3a3550); for (let i = 0; i < 6; i++) zet(vaandelGeo(0x9a6bff), x - 10 + i * 4, z - 12); leegtes.push([x, z, 22]); }
  ingang('burcht', [P.burcht[0], P.burcht[1] - 6], 0x3a3550);

  // ---------------- schatkisten in de wereld (verstopt)
  const SCHATTEN = [[P.wachttoren[0] + 6, P.wachttoren[1] - 6, 3], [70, 250, 3], [-92, 172, 4], [P.richel[0], P.richel[1], 12, 3], [-246, 96, 7], [-160, -2, 8], [P.oudeboom[0] - 12, P.oudeboom[1] + 8, 8], [-14, -44, 10], [P.trollenrots[0], P.trollenrots[1] + 3, 12, 3], [296, 2, 15], [150, 96, 14], [P.sfinx[0] + 8, P.sfinx[1] + 6, 15], [30, -250, 18], [160, -236, 19], [P.piramideTop[0] + 1.5, P.piramideTop[2] + 1.5, 16, 3]];
  SCHATTEN.forEach(([x, z, lvl, zz], i) => kist('wereld' + i, x, z, null, lvl, zz));
  if (P.piramideTop) G.dingen.find(d => d.id === 'kist_wereld14').mesh.position.y = (G.dingen.find(d => d.id === 'kist_wereld14').pos.y = P.piramideTop[1] - 2);
  bouwKerkers();
}
export const kampvuren = kampvuurLijst;
// een schatkist: eenmalig open te maken
export function kist(id, x, z, y, lvl, zeldzaam, o = {}) {
  const sleutel = 'kist_' + id;
  const d = ding({ id: sleutel, x, z, y: y ?? undefined, model: S.kisten[sleutel] ? M.kistOpen : M.kist, rot: (x * 7 + z) % 6, bots: 0.85, botsHoog: 1, tekst: 'Open de schatkist', r: 2.8, als: () => !S.kisten[sleutel],
    doe: dd => { S.kisten[sleutel] = 1; dd.mesh.geometry = M.kistOpen; sfx('kist'); stoot(v3(dd.pos.x, dd.pos.y + 1, dd.pos.z), 18, [K.ZON, K.CREAM], 4, 6);
      const slots = ['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'ring', 'handen', 'voeten'], items = [maakItem(slots[(x * 3 + z * 5 | 0) % 8 & 7], lvl, zeldzaam ?? (Math.random() < 0.3 ? 3 : 2), S.klasse)];
      laatVallen(v3(dd.pos.x, dd.pos.y + 0.5, dd.pos.z + 1.3), { goud: Math.round(lvl * rnd(8, 14)), items, spul: o.spul || (Math.random() < 0.5 ? [['drank' + klem(Math.ceil(lvl / 7), 1, 3), 2]] : []) }); stuur('kistOpen', id); } });
  return d;
}

// ------------------------------------------------------------------ kerkers

// ------------------------------------------------------------------ de oefenkamer: alle bewegingen op een rij, met aan het eind een gevecht
const OEFEN_KAART = (() => { const rijen = [];
  for (let j = 0; j < 11; j++) { let s = ''; for (let i = 0; i < 48; i++) {
    const merk = { '1,5': 'I', '6,3': 'p', '6,5': 'p', '6,7': 'p', '40,3': 'g', '42,6': 'g', '44,4': 'g', '45,2': 's', '45,8': 's', '41,8': 'z', '46,5': 'K' }[i + ',' + j];
    s += j === 0 || j === 10 || i === 0 || i === 47 ? '#' : i === 9 || i === 13 || i === 14 || i >= 31 && i <= 36 ? ' ' : merk || '.'; }
    rijen.push(s); }
  return rijen; })();
function bouwOefen(ox, oz, y) {
  const cx = i => ox + i * 4 + 2, cz = j => oz + j * 4 + 2, mid = cz(5), MINT = 0x7fd6b0, STEEN_ = 0x6f7895, ZON_ = 0xf2c14e, PAARS = 0x9a6bff;
  // lage balken: eronderdoor bukken, of er met een glijpartij onderdoor
  platform(cx(16), y + 4.2, mid, 2.4, 36, STEEN_, { h: 3.05, punt: false, muur: true });
  platform(cx(18), y + 4.2, mid, 5, 36, STEEN_, { h: 3.05, punt: false, muur: true });
  // randen om vast te pakken: elke trede is te hoog voor een gewone sprong
  platform(cx(20), y + 2.9, mid, 4, 10, MINT, { h: 2.9, punt: false, rand: true });
  platform(cx(22), y + 6.3, mid, 4, 10, MINT, { h: 6.3, punt: false, rand: true });
  platform(cx(24), y + 9.6, mid, 4, 10, MINT, { h: 9.6, punt: false, rand: true });
  kist('oefen_rand', cx(24), mid, y + 9.6, 2, 2);
  // de schacht: van muur naar muur omhoog springen
  const sz = cz(2);
  platform(cx(27), y + 13, sz - 2.3, 12, 1.2, STEEN_, { h: 13, punt: false, muur: true });
  platform(cx(27), y + 13, sz + 2.3, 12, 1.2, STEEN_, { h: 13, punt: false, muur: true });
  platform(cx(27) - 6.6, y + 13, sz, 1.2, 5.8, STEEN_, { h: 13, punt: false, muur: true });
  platform(cx(29) + 2.2, y + 9, sz, 4.4, 5.8, ZON_, { h: 9, punt: false, rand: true });
  kist('oefen_schacht', cx(29) + 2.6, sz, y + 9, 2, 3);
  // bewegende platforms over de afgrond
  platform(cx(32), y, mid, 4, 4, PAARS, { h: 0.7, los: true, werk: (b, t) => b.zetPos(b.x0, b.y0, b.z0 + Math.sin(t * 0.9) * 7) });
  platform(cx(33.5), y + 0.6, mid, 3.4, 3.4, MINT, { h: 0.7, rand: true });
  platform(cx(35), y + 1.2, mid, 4, 4, PAARS, { h: 0.7, los: true, werk: (b, t) => b.zetPos(b.x0 + Math.sin(t * 0.8) * 3.4, b.y0 + Math.sin(t * 0.8 + 1) * 1.2, b.z0) });
  platform(cx(33.5), y, mid + 12, 3, 3, 0xf9b3d5, { h: 0.7, veer: 19 });   // een veer, voor wie valt en het nog eens wil
  ding({ id: 'oefen_klasse', x: cx(3), z: cz(2), y, model: M.hendel, tekst: 'Probeer een andere klasse', r: 3, doe: () => stuur('trainer', 'klasse') });
  // uitleg per stuk, met de knoppen die jij hebt ingesteld
  const UITLEG = [[1, 'OEFENKAMER', k => `Sla de poppen: ${k('vuur')} aanval, ${k('vuur2')} tweede aanval. ${k('vast')} zet een vijand vast.`], [8, 'SPRINGEN', k => `${k('spring')} springen, in de lucht nog een keer.`],
    [11, 'LANGE SPRONG', k => `Ren, houd ${k('buk')} vast en druk ${k('spring')}: laag en ver.`], [15, 'BUKKEN EN GLIJDEN', k => `Houd ${k('buk')} vast om te bukken. Tik ${k('buk')} tijdens het rennen om te glijden.`],
    [19, 'RANDEN', k => `Een lichte rand kun je vastpakken. ${k('spring')} of ertegenaan duwen is erop klimmen. In de lucht geeft ${k('rol')} een sprint.`], [25, 'MUURSPRONG', k => `Links in de schacht: spring tegen de muur en druk ${k('spring')}, steeds naar de andere muur.`],
    [30, 'BEWEGENDE PLATFORMS', k => `Wacht op het goede moment. In de lucht is ${k('buk')} een grondstamp, meteen daarna springen gaat extra hoog.`],
    [37, 'VECHTEN', k => `${k('speciaal')} verdedigen, precies op tijd is een tegenstoot. ${k('rol')} met de stick opzij is een zijsprong, vooruit een rol.`]];
  let stuk = -1;
  werkers.push(() => { if (G.kerker !== 'oefen') { stuk = -1; return; } const i = (G.speler.pos.x - ox) / 4; let nu = -1; UITLEG.forEach((u, n) => { if (i >= u[0]) nu = n; }); if (nu !== stuk && nu >= 0) { stuk = nu; stuur('uitleg', UITLEG[nu][1], UITLEG[nu][2]); } });
}
const KERKERS = {
  spinnengrot: { naam: 'De Spinnengrot', zone: 1, lvl: 7, baas: 'spinnenkoningin', baasBuit: ['zijdemantel'], lucht: 0x0e1620, kleuren: { vloer: [0x2a4a55, 0x24424d], muur: 0x1b2e3a, rand: 0x3a6a70, lava: 0x6fd13f },
    legenda: { s: 'spin', g: 'gifspin', b: 'vleermuis', e: 'slijm' }, mini: ['spin', { schaal: 1.7, hpF: 5, naam: 'Broedmoeder' }],
    kaart: [
      '##############################', '#I...........########........#', '#.....s...s..########...m....#', '#C...........D............K..#', '#.....g...s..########.....R..#', '#............########........#',
      '######.#######################', '     #.#                      ', '  ####.###############        ', '  #..T......b........#        ', '  #.......e.....T....#        ', '  #.b.........s......#        ',
      '  #....T.......b...L.#        ', '  #..................#        ', '  ##########.#########        ', '           #.#                ', '  ##########.###############  ', '  #K..  ..  ...  ..  ...  .#  ',
      '  #s..  ..  ...  ..  ...  .#  ', '  #...  ..  ...  ..  ...  .#  ', '  ########################.#  ', '                         #.#  ', '       ###################.###', '       #.....................#',
      '       #..........B..........#', '       #.....................#', '       #..........X..........#', '       #######################'] },
  orkenmijn: { naam: 'De Orkenmijn', zone: 2, lvl: 11, baas: 'orkbaas', baasBuit: ['gorrukhelm'], lucht: 0x1a1214, kleuren: { vloer: [0x6b5a52, 0x5f4f48], muur: 0x3d302c, rand: 0x8a7468 },
    legenda: { o: 'ork', j: 'orksjamaan', r: 'rat', g: 'steengolem' }, mini: ['trol', { naam: 'Mijnopzichter Knars' }],
    kaart: [
      '##############################', '#I.....#.........#...........#', '#......#..o...o..#..^^^^^^^..#', '#C...............D..^.....^..#', '#......#....j....#..^..K..^..#', '#......#..o......#..^.....^..#',
      '########.........#..^^^.^^^..#', '       #####.#####...........#', '           #.#   #....o.o..R.#', '           #.#   #############', '   #########.###########      ', '   #.....^^.....^^...K.#      ',
      '   #.r...^^..r..^^...r.#      ', '   #.....TT.....TT.....#      ', '   #..L..^^..T..^^.....#      ', '   #.....^^.....^^.....#      ', '   ###########.#########      ', '             #.#              ',
      '    ##########.############   ', '    #......T........T.....#   ', '    #..g.......m.......g..#   ', '    #......T........T....R#   ', '    ##########G############   ', '             #.#              ',
      '      ########.###########    ', '      #..................#    ', '      #........B.........#    ', '      #..................#    ', '      #........X.........#    ', '      ####################    '] },
  tombe: { naam: 'De Tombe van Khepra', zone: 3, lvl: 15, baas: 'farao', baasBuit: ['faraomasker'], lucht: 0x1f1608, kleuren: { vloer: [0xe6c27e, 0xdcb56e], muur: 0xb07a48, rand: 0xe6b877 },
    legenda: { k: 'skelet', u: 'mummie', j: 'djinn' }, mini: null,
    kaart: [
      '##############################', '#I....#.....T.......#........#', '#.....#..k.......k..#..K..M..#', '#C..................D........#', '#.....#..T...u...T..#....R...#', '#.....#.............#........#',
      '#########.####################', '        #.#                   ', '  #######.##################  ', '  #..  .....  ...  ..  ....#  ', '  #..  ..T..  .u.  ..  .j..#  ', '  #L.  .....  ...  ..  ....#  ',
      '  ########################.#  ', '                         #.#  ', '  ########################.#  ', '  #...T...T...T...T...T....#  ', '  #.k...k.......k...k......#  ', '  #...T...T...T...T...T....#  ',
      '  #.########################  ', '  #.#                         ', '  #.#######################   ', '  #.......................#   ', '  #...........B...........#   ', '  #.......................#   ',
      '  #...........X...........#   ', '  #########################   '] },
  burcht: { naam: 'De Schaduwburcht', zone: 4, lvl: 19, baas: 'lich', baasBuit: [], lucht: 0x120a1c, kleuren: { vloer: [0x4a4560, 0x423d57], muur: 0x2a2440, rand: 0x7a4fc4, lava: 0x9a6bff },
    legenda: { d: 'doodsridder', c: 'botmagier', h: 'schim', i: 'imp' }, mini: ['demon', { naam: 'Poortwachter Azgul' }],
    kaart: [
      '##############################', '#I.....#....d.....#..........#', '#......#..........#...^^^^...#', '#C................#...^K.^...#', '#......#..c....d..D...^..^...#', '#......#..........#...^..^...#',
      '########.##########....R.....#', '       #.#        ############', '   #####.################     ', '   #.h...  ..  ...  ..T.#     ', '   #.....  ..  .h.  ....#     ', '   #...i.  ..  ...  ..i.#     ',
      '   ###################.##     ', '                     #.#      ', '   ###################.####   ', '   #.T...^^...T....^^.....#   ', '   #...d.^^.c......^^..d..#   ', '   #.L...TT...T....TT.....#   ',
      '   #.....^^........^^..m..#   ', '   #.T...^^...T....^^.....#   ', '   ##########G#############   ', '            #.#               ', '    #########.############    ', '    #....................#    ',
      '    #....................#    ', '    #.........B..........#    ', '    #....................#    ', '    #.........X..........#    ', '    ######################    '] },
  oefen: { naam: 'De Oefenkamer', zone: 0, lvl: 1, baas: 'geen', baasBuit: [], lucht: 0x1c2233, muurHoog: 7, kleuren: { vloer: [0x4d5878, 0x465070], muur: 0x2c3350, rand: 0x7f8bb5 },
    legenda: { p: 'oefenpop', g: 'goblin', s: 'goblinboog', z: 'everzwijn' }, mini: null, kaart: OEFEN_KAART, extra: bouwOefen },
};
export const kerkers = KERKERS;
const ingangen = {};
function ingang(naam, p, kl, rot = 0) {
  const [x, z] = p; zet(vorm([[doos(1.4, 5.4, 2, -2.4, 0, 0), kl], [doos(1.4, 5.4, 2, 2.4, 0, 0), kl], [doos(6.6, 1.5, 2.2, 0, 5.2, 0), tint(kl, 1.15)], [doos(3.4, 5.2, 0.4, 0, 0, -0.5), K.INK, 0]]), x, z, rot); leegtes.push([x, z, 8]);
  { const h = hoogte(x, z), c = Math.cos(rot), s_ = Math.sin(rot); for (const k of [-2.4, 2.4, -1.2, 0, 1.2]) rondToe(x + c * k - s_ * (Math.abs(k) > 2 ? 0 : 0.7), z - s_ * k - c * (Math.abs(k) > 2 ? 0 : 0.7), Math.abs(k) > 2 ? 1 : 0.8, h + 6); }
  ingangen[naam] = [x + Math.sin(rot) * 4, z + Math.cos(rot) * 4];
  ding({ id: 'ingang_' + naam, x: x + Math.sin(rot) * 1.5, z: z + Math.cos(rot) * 1.5, tekst: () => 'Ga ' + KERKERS[naam].naam + ' binnen', r: 4, als: () => !G.kerker && (!KERKERS[naam].eis || KERKERS[naam].eis()), doe: () => inKerker(naam) });
}
export function inKerker(naam, bijCheckpoint) {
  const k = KERKERS[naam]; if (!G.kerker) k.terug = G.speler.pos.clone(); G.kerker = naam; G.vastDoel = null; wisGevaren(); wisProjectielen();
  S.kerkerT ||= {};
  if (!bijCheckpoint && (naam === 'oefen' || !(S.speeltijd - (S.kerkerT[naam] ?? -1e9) < 1200))) { herstelKerker(naam); S.kerkerT[naam] = S.speeltijd; }   // binnen 20 minuten terug: wat je versloeg blijft weg
  const p = k.start; zetSpeler(p[0] + 3.5, p[1] + 3.5, k.y); G.botto.pos.set(p[0] + 5, k.y, p[1] + 3.5); G.cam.yaw = 0.8; G.cam.pitch = 0.45; G.speler.paard = false;
  S.rustKerker = naam; stuur('kerkerIn', naam, k); sfx('deur');
}
export function uitKerker() {
  const naam = G.kerker; if (!naam) return; G.kerker = null; S.rustKerker = null; wisGevaren(); wisProjectielen();
  const p = ingangen[naam] || [KERKERS[naam].terug?.x ?? P.dorp[0] + 2, KERKERS[naam].terug?.z ?? P.dorp[1] + 6]; G.vastDoel = null; zetSpeler(p[0], p[1]); G.botto.pos.set(p[0] + 1.5, hoogte(p[0], p[1]), p[1] + 1.5); stuur('kerkerUit', naam); sfx('teleport');
}
function bouwKerkers() {
  let nr = 0;
  for (const [naam, k] of Object.entries(KERKERS)) {
    const ox = 760 + nr * 300, oz = -60, K_ = bouwKerker({ x: ox, z: oz, y: 10, kaart: k.kaart, kleuren: k.kleuren, zone: k.zone, lucht: k.lucht, naam: k.naam, muurHoog: k.muurHoog }); nr++;
    const m = K_.merken, y = K_.y; k.y = y; k.start = m.I[0]; k.check = null; k.gebied = K_.gebied;
    const deuren = [], poorten = [];
    for (const [c, lijst] of Object.entries(m)) for (const [x, z] of lijst) {
      if (k.legenda[c]) plek(k.legenda[c], x, z, k.lvl + (Math.random() < 0.4 ? 1 : 0), { kerker: naam, y: y + 1, extra: { kerkerVan: naam } });
      else if (c === 'm' && k.mini) plek(k.mini[0], x, z, k.lvl + 1, { kerker: naam, y: y + 1, blijftDood: 'mini_' + naam, uit: () => S.vlaggen['mini_' + naam], extra: { kerkerVan: naam, mini: naam, ...k.mini[1] } });
      else if (c === 'B') plek(k.baas, x, z, k.lvl + 1, { kerker: naam, y: y + 1, uit: () => S.vlaggen['baas_' + k.baas], extra: { kerkerVan: naam, extraBuit: k.baasBuit } });
      else if (c === 'K') kist(naam + x + '_' + z, x, z, y, k.lvl + 1);
      else if (c === 'M') { const d = ding({ id: 'mimic_' + naam, x, z, y, model: M.kist, tekst: 'Open de schatkist', r: 2.8, als: () => !d.weg && !S.kisten['mimic_' + naam], doe: () => { S.kisten['mimic_' + naam] = 1; d.mesh.visible = false; const v = maakVijand('mimic', x, z, k.lvl + 1, { y: y + 1, kerkerVan: naam }); v.staat = 'jaag'; sfx('baasBrul', { toon: 9 }); stuur('bottoZegt', 'Die kist heeft TANDEN!'); } }); }
      else if (c === 'R') { const sleutel = 'rol_' + naam + x; const d = ding({ id: sleutel, x, z, y, model: M.rol, tekst: 'Pak de Rol der Wijsheid', r: 2.6, als: () => !S.kisten[sleutel], doe: dd => { S.kisten[sleutel] = 1; dd.mesh.visible = false; S.punten++; stuur('rol'); sfx('vaardigheid'); stoot(v3(x, y + 1, z), 20, [K.BUBBLEGUM, K.ZON], 4, 6); } }); if (S.kisten[sleutel]) d.mesh.visible = false; }
      else if (c === 'L') { const d = ding({ id: 'hendel_' + naam, x, z, y, model: M.hendel, tekst: 'Haal de hendel over', r: 2.8, als: () => !d.om, doe: () => { d.om = true; d.mesh.geometry = M.hendelOm; sfx('hendel'); for (const b of deuren) { b.zet(false); stoot(v3(b.mesh.position.x, y + 2, b.mesh.position.z), 14, K.CREAM, 4, 4); } sfx('deur'); stuur('melding', 'Ergens gaat een deur open'); } }); k.hendel = d; }
      else if (c === 'D') deuren.push(losBlok(x, y, z, 4, 3.2, 4, 0x8a5a3c, { muur: true }));
      else if (c === 'G') poorten.push(losBlok(x, y, z, 4, 3.2, 4, 0x9a6bff, { muur: true }));
      else if (c === 'C') { k.checkPos = [x, z]; ding({ id: 'check_' + naam, x, z, y, model: M.vuur, tekst: 'Rustpunt', r: 0.1, als: () => false }); }
      else if (c === 'I') ding({ id: 'uit_' + naam, x, z, y, model: M.portaal, tekst: 'Verlaat de kerker', r: 2.6, doe: uitKerker });
      else if (c === 'X') { const d = ding({ id: 'eind_' + naam, x, z, y, model: M.portaal, tekst: 'Terug naar buiten', r: 3, als: () => S.vlaggen['baas_' + k.baas], doe: uitKerker }); k.eind = d; }
      else if (c === 'T') {   // stekelval: komt om de paar tellen omhoog
        bouw(900, 0, M.stekelplaat.clone().translate(x, y + 0.02, z)); const st = new THREE.Mesh(M.stekels, MAT); st.position.set(x, y - 1.4, z); scene.add(st);
        vallen.push({ x, z, y, mesh: st, fase: (x * 0.37 + z * 0.53) % 3, kerker: naam });
      } else if (c === 'F') zet(M.fakkel, x, z, 0, 1, y);
    }
    k.deuren = deuren; k.poorten = poorten; if (k.extra) k.extra(ox, oz, y);
    // fakkels langs de muren (alleen voor de sfeer)
    k.kaart.forEach((rij, j) => { for (let i = 0; i < rij.length; i++) if (rij[i] === '.' && (i * 7 + j * 13) % 11 === 0 && (rij[i - 1] === '#' || rij[i + 1] === '#')) bouw(900, 0, M.fakkel.clone().translate(ox + i * 4 + (rij[i - 1] === '#' ? 0.4 : 3.6), y, oz + j * 4 + 2)); });
  }
  werkers.push((dt) => {
    if (!G.kerker) return; const k = KERKERS[G.kerker], sp = G.speler;
    // rustpunt halverwege
    if (k.checkPos && !k.check && Math.hypot(sp.pos.x - k.checkPos[0], sp.pos.z - k.checkPos[1]) > 30) k.check = null;
    for (const v of vallen) { if (v.kerker !== G.kerker) continue; const t = (G.tijd + v.fase) % 3, op_ = t > 2 ? 1 : t > 1.7 ? (t - 1.7) / 0.3 : 0, uit = t > 2 && t < 2.85;
      v.mesh.position.y = v.y - 1.4 + (uit ? 1.4 : t > 2.85 ? (3 - t) / 0.15 * 1.4 : op_ * 0.35);
      if (uit && Math.abs(sp.pos.x - v.x) < 1.8 && Math.abs(sp.pos.z - v.z) < 1.8 && sp.pos.y < v.y + 1.2 && G.tijd > (v.raakT || 0)) { v.raakT = G.tijd + 1; schadeSpeler(sp.stats.maxLeven * 0.14, { puur: true }); sfx('val'); } }
    if (k.eind) k.eind.mesh.visible = !!S.vlaggen['baas_' + k.baas];
    if (k.poorten.length && k.poorten[0].aan && S.vlaggen['mini_' + G.kerker]) { for (const b of k.poorten) b.zet(false); sfx('deur'); stuur('melding', 'De poort gaat open'); }
  });
  op('kerkerIn', naam => { const k = KERKERS[naam]; for (const b of k.poorten) b.zet(!S.vlaggen['mini_' + naam]); if (k.hendel && !k.hendel.om) for (const b of k.deuren) b.zet(true); });
  op('gedood', (soort, v) => { if (v.mini) { S.vlaggen['mini_' + v.mini] = true; } if (v.def.baas) { S.vlaggen['baas_' + soort] = true; stuur('vlag', 'baas_' + soort); } });
}
const vallen = [];
export const kerkerNu = () => G.kerker ? KERKERS[G.kerker] : null;
export { M as MODEL };
