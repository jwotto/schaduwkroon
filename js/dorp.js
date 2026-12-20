// Het dorp op het eiland: palissade, huizen, kramen, de put en het kampvuur.
import { THREE, vorm, doos, cil, kegel, bol } from './render.js';
import { K, TAU, zaad, stuur } from './basis.js';
import { zet, blok, rondToe, leegtes } from './wereld.js';
import { P } from './plekken.js';
import { ding, MODEL as M } from './dingen.js';

const HOUT = 0x8a5a3c, DONKER = 0x5e3d2a, STEEN = 0x8d93a6, STRO = 0xe8c66a;
// gebouwen (vast in het landschap)
const huisGeo = (muur, dak) => vorm([[doos(6, 3.4, 5), muur], [new THREE.ConeGeometry(4.6, 2.6, 4).rotateY(Math.PI / 4).scale(1, 1, 0.86).translate(0, 4.7, 0), dak], [doos(1.2, 2.1, 0.2, 0, 0, 2.5), DONKER, 1], [doos(1, 1, 0.2, -1.9, 1.3, 2.5), 0x7ad7ff, 1], [doos(0.6, 1.6, 0.6, 1.8, 4.4, -0.8), STEEN]]);
function huis(x, z, rot = 0, muur = K.CREAM, dak = K.KORAAL, sch = 1) { const h = zet(huisGeo(muur, dak), x, z, rot, sch); const kwart = Math.round(rot / (Math.PI / 2)) % 2; blok(x, z, (kwart ? 5 : 6) * sch, (kwart ? 6 : 5) * sch, h - 1, h + 7 * sch); leegtes.push([x, z, 5 * sch]); return h; }
const kraamGeo = kl => vorm([[doos(3.4, 1, 1.4), HOUT], [cil(0.09, 0.09, 3, 4, -1.6, 0, -0.6), DONKER], [cil(0.09, 0.09, 3, 4, 1.6, 0, -0.6), DONKER], [cil(0.09, 0.09, 2.5, 4, -1.6, 0, 0.6), DONKER], [cil(0.09, 0.09, 2.5, 4, 1.6, 0, 0.6), DONKER],
  [doos(3.8, 0.18, 2.2, 0, 2.7, 0).rotateX(0.22), kl], [doos(0.5, 0.4, 0.5, -0.9, 1, 0), K.ZON], [doos(0.5, 0.5, 0.5, 0.2, 1, 0.1), K.KORAAL], [bol(0.25, 0, 1, 1.25, 0), K.MINT]]);
function kraam(x, z, kl, rot = 0) { const h = zet(kraamGeo(kl), x, z, rot); rondToe(x, z, 1.7, h + 2.5); leegtes.push([x, z, 4]); }
const paalGeo = vorm([[cil(0.42, 0.48, 4.2, 6), HOUT], [kegel(0.42, 0.9, 6, 0, 4.2, 0), DONKER]]);
function palissade(c, r, gaten, stap = 1.15) {   // een ring van palen met openingen (hoeken in radialen)
  const n = Math.floor(TAU * r / stap);
  for (let i = 0; i < n; i++) { const a = i / n * TAU; if (gaten.some(g => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < 5.5 / r)) continue; const x = c[0] + Math.sin(a) * r, z = c[1] + Math.cos(a) * r; const h = zet(paalGeo, x, z, a); rondToe(x, z, 0.62, h + 4.5); }
  leegtes.push([c[0], c[1], r + 2]);
}
const putGeo = vorm([[cil(1.1, 1.2, 1, 8), STEEN], [cil(0.9, 0.9, 0.06, 8, 0, 0.98, 0), K.BLAUW, 0], [cil(0.08, 0.08, 2.4, 4, -1, 0, 0), DONKER], [cil(0.08, 0.08, 2.4, 4, 1, 0, 0), DONKER], [kegel(1.5, 0.9, 4, 0, 2.3, 0).rotateY(Math.PI / 4), K.KORAAL]]);
const hooiGeo = vorm([[cil(0.9, 0.9, 1.4, 8).rotateZ(Math.PI / 2).translate(0.7, 0.9, 0), STRO]]);
const vaandelGeo = kl => vorm([[cil(0.08, 0.08, 5, 5), DONKER], [doos(1.4, 1.8, 0.08, 0.75, 3.1, 0), kl], [kegel(0.14, 0.4, 4, 0, 5, 0), K.ZON]]);

// ------------------------------------------------------------------ het dorp inrichten
export function richtDorpIn() {
  const r = zaad(99);
  const D = P.dorp;
  palissade(D, 35, [Math.PI, 1.25, -0.43, 2.27]);
  huis(D[0] - 15, D[1] - 14, 0, K.CREAM, K.KORAAL); huis(D[0] + 16, D[1] - 16, Math.PI / 2, 0xf6e7b0, K.BLAUW); huis(D[0] - 20, D[1] + 4, Math.PI / 2, K.CREAM, 0x2f6b4f);
  huis(D[0] + 21, D[1] + 6, 0, 0xf9d9c0, K.KORAAL, 1.15); huis(D[0] - 10, D[1] + 21, 0, 0xf6e7b0, K.BLAUW); huis(D[0] + 8, D[1] + 22, Math.PI / 2, K.CREAM, 0x7a4fc4);
  kraam(D[0] + 11, D[1] + 8, K.KORAAL, -0.6); kraam(D[0] - 12, D[1] + 6, K.MINT, 0.7); kraam(D[0] + 14, D[1] - 6, K.ZON, -1.2);
  { const h = zet(putGeo, D[0] - 2, D[1] + 2); rondToe(D[0] - 2, D[1] + 2, 1.3, h + 2); }
  // het kampvuur: uitrusten en bewaren
  { const x = D[0] + 4, z = D[1] - 4; leegtes.push([x, z, 4]); ding({ id: 'vuur_dorp', x, z, model: M.vuur, bots: 0.8, botsHoog: 0.9, tekst: 'Rusten bij het kampvuur', r: 3.2, doe: () => stuur('rust') }); }
  for (let i = 0; i < 6; i++) zet(vaandelGeo(i % 2 ? K.BLAUW : K.KORAAL), D[0] + Math.sin(i * 1.05) * 30, D[1] + Math.cos(i * 1.05) * 30);
  for (let i = 0; i < 5; i++) zet(M.vat, D[0] + 18 + r() * 4, D[1] - 6 + i * 1.4, r() * 3);
  // oefenveld
  for (let i = 0; i < 3; i++) zet(hooiGeo, P.oefenveld[0] - 6 + i * 2, P.oefenveld[1] + 7, r() * 3);
}
