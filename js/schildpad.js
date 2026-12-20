// Bottopia ligt op de rug van een reuzenschildpad. Het eiland groeit met elke bewoner en elk niveau van het stadhuis.
import { THREE, scene, MAT, vorm, doos, cil, kegel, bol } from './render.js';
import { K, TAU, klem, stuur, op, kies } from './basis.js';
import { P } from './plekken.js';
import { vormEiland, grijs } from './wereld.js';
import { G, S, geb } from './staat.js';
import { sfx } from './geluid.js';

const D = P.dorp, HUID_ = 0x38c789, HUID2 = 0x2f9e6e, SCHILD = 0x8a6f4d, SCHILD2 = 0xb8935f;
let delen = [], kernR = 0, groeiNu = -1;
export const groei = () => S.v >= 2 ? geb('stadhuis') + Math.floor(Object.keys(S.stad.bewoners || {}).length / 3) : 0;
const cirkels = g => [[D[0], D[1], 42 + 3 * g], [P.oefenveld[0], P.oefenveld[1] + 2, 16 + g], [P.boerderij[0] + 1, P.boerderij[1] + 6, 19 + g], [P.vijver[0], P.vijver[1], 17 + g]];
function bouwSchildpad(R) {
  for (const m of delen) { scene.remove(m); m.geometry.dispose(); } delen = []; kernR = R;
  const maak = (geo, x, y, z, o = {}) => { const m = new THREE.Mesh(geo, MAT); m.position.set(D[0] + x, y, D[1] + z); Object.assign(m, o); scene.add(m); delen.push(m); return m; };
  // de rand van het schild: platen rondom, om en om van kleur
  const platen = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, b = R * TAU / 22 * 1.08; platen.push([doos(b, 5.2, 4.5).rotateX(0.22).translate(0, -4.6, R + 4).rotateY(a), i % 2 ? SCHILD : SCHILD2]); platen.push([doos(b * 0.5, 0.6, 3).translate(0, 0.25, R + 3.4).rotateY(a), i % 2 ? SCHILD2 : SCHILD]); }
  maak(vorm(platen), 0, 0, 0);
  // kop met nek, vooraan (naar het noorden)
  const kop = maak(vorm([[doos(8, 6, 13).translate(0, -4, 0), HUID2], [doos(11, 8.5, 12).translate(0, -3.2, -11), HUID_], [doos(11.4, 2, 5).translate(0, -3.4, -15.5), HUID2],
    [bol(1.9, 1, -4.2, 4.2, -12.5), K.CREAM], [bol(1.9, 1, 4.2, 4.2, -12.5), K.CREAM], [bol(0.95, 1, -4.5, 4.6, -14), K.INK], [bol(0.95, 1, 4.5, 4.6, -14), K.INK], [doos(1, 0.5, 0.6, -1.6, 2.6, -17.1), K.INK], [doos(1, 0.5, 0.6, 1.6, 2.6, -17.1), K.INK]]), 0, 0, -(R + 6), { deel: 'kop' });
  // vier poten en een staart
  const poot = vorm([[doos(9, 2.2, 17).translate(0, -1.6, 0), HUID_], [doos(7, 2.4, 6).translate(0, -1.5, 9.5), HUID2]]);
  for (const [a, nr] of [[0.72, 0], [-0.72, 1], [Math.PI - 0.85, 2], [Math.PI + 0.85, 3]]) { const m = maak(poot.clone().rotateY(Math.PI), Math.sin(a + Math.PI) * (R + 9), -0.6, Math.cos(a + Math.PI) * (R + 9), { deel: 'poot', nr }); m.rotation.y = a; m.basisRot = a; }
  maak(vorm([[kegel(3.2, 12, 5).rotateX(Math.PI / 2).translate(0, -1.5, 8), HUID_]]), 0, 0, R + 3, { deel: 'staart' });
}
// na een verandering (start, nieuwe bewoner, stadhuis hoger): land en schildpad opnieuw op maat
export function zetSchildpad(meld) {
  if (S.v < 2) return false; const g = groei(), was = groeiNu; if (g === groeiNu) return false; groeiNu = g;
  vormEiland(cirkels(g)); bouwSchildpad(42 + 3 * g);
  if (meld && was >= 0 && g > was) { sfx('levelOp', { toon: -5 }); stuur('schud', 0.5); stuur('banier', 'HET EILAND GROEIT', kies(['De schildpad zucht en maakt zich wat breder.', 'Er is weer een stukje schild bij. Ruimte!', 'De schildpad heeft goed gegeten. Jullie hebben meer grond.']), 5); }
  return true;
}
// de stad krijgt haar kleur terug naarmate ze groeit
export const stadKleur = () => { if (S.v >= 2) grijs[0] = klem(0.75 - 0.045 * (Object.keys(S.stad.bewoners || {}).length + Object.values(S.stad.gebouwen || {}).reduce((a, b) => a + b, 0)), 0, 0.75); };
export function werkSchildpad(t) {
  for (const m of delen) {
    if (m.deel === 'kop') { m.position.y = Math.sin(t * 0.6) * 0.6; m.rotation.y = Math.sin(t * 0.23) * 0.22; m.rotation.x = Math.sin(t * 0.6 + 1) * 0.05; }
    else if (m.deel === 'poot') { const f = t * 0.7 + (m.nr % 2 ? Math.PI : 0) + (m.nr > 1 ? 1.2 : 0); m.rotation.y = m.basisRot + Math.sin(f) * 0.32; m.position.y = -0.6 + Math.sin(f + 1.2) * 0.5; }
    else if (m.deel === 'staart') m.rotation.y = Math.sin(t * 1.1) * 0.35;
  }
}
