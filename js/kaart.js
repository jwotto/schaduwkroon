// Bottopia inrichten: het dorp op het eiland, dingen die je kunt gebruiken, en de oefenkamer.
import { THREE, scene, MAT, vorm, doos, cil, kegel, bol } from './render.js';
import { K, TAU, klem, rnd, zaad, stuur } from './basis.js';
import { hoogte, zet, platform, blok, rondToe, bouw, bouwKerker, leegtes } from './wereld.js';
import { P } from './plekken.js';
import { G, S } from './staat.js';
import { maakItem } from './data.js';
import { plek, herstelKerker, laatVallen } from './vijanden.js';
import { stoot, v3, zetSpeler, wisGevaren, wisProjectielen } from './spel.js';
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
  vuur: vorm([[cil(0.12, 0.12, 1.5, 5).rotateZ(Math.PI / 2).translate(0.75, 0.12, 0), DONKER], [cil(0.12, 0.12, 1.5, 5).rotateX(Math.PI / 2).translate(0, 0.12, -0.75), DONKER], [kegel(0.5, 1.2, 5, 0, 0.15, 0), K.KORAAL], [kegel(0.3, 0.8, 5, 0.1, 0.2, 0.1), K.ZON, 0], ...[0, 1, 2, 3, 4, 5].map(i => [bol(0.25, 0, Math.cos(i) * 0.9, 0.12, Math.sin(i) * 0.9), STEEN])]),
  vat: vorm([[cil(0.55, 0.5, 1.2, 8), HOUT], [cil(0.57, 0.57, 0.12, 8, 0, 0.3, 0), STEEN, 0], [cil(0.57, 0.57, 0.12, 8, 0, 0.85, 0), STEEN, 0]]),
  zegel: vorm([[cil(1.6, 1.9, 0.5, 8), 0x2f2b45], [new THREE.OctahedronGeometry(0.9).scale(0.8, 1.6, 0.8).translate(0, 2.4, 0), 0x9a6bff], [cil(0.12, 0.12, 1.2, 4, 1.1, 0.4, 0), 0x5a5470], [cil(0.12, 0.12, 1.2, 4, -1.1, 0.4, 0), 0x5a5470]]),
  stekels: vorm([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [kegel(0.28, 1.3, 4, (i % 3 - 1) * 1.1, 0, (Math.floor(i / 3) - 1) * 1.1), 0xc9d2e3, 1])),
  stekelplaat: vorm([[doos(3.6, 0.12, 3.6), 0x4a4f7a, 0], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [cil(0.12, 0.12, 0.08, 5, (i % 3 - 1) * 1.1, 0.1, (Math.floor(i / 3) - 1) * 1.1), K.INK, 0])]),
  fakkel: vorm([[cil(0.1, 0.12, 2.2, 5), DONKER], [kegel(0.28, 0.7, 5, 0, 2.1, 0), 0xff9a3c, 1], [kegel(0.15, 0.45, 5, 0, 2.15, 0), K.ZON, 0]]),
  portaal: vorm([[new THREE.TorusGeometry(1.7, 0.25, 6, 14).translate(0, 2.2, 0), 0x9a6bff], [cil(1.5, 1.5, 0.08, 14).rotateX(Math.PI / 2).translate(0, 2.2, 0), K.ZON, 0]]),
  bord: vorm([[cil(0.1, 0.1, 2, 5), DONKER], [doos(1.6, 0.6, 0.12, 0, 1.6, 0), 0xd9b98a]]),
};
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
export function richtIn() {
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
  bouwKerkers();
}
// een schatkist: eenmalig open te maken
export function kist(id, x, z, y, lvl, zeldzaam, o = {}) {
  const sleutel = 'kist_' + id;
  const d = ding({ id: sleutel, x, z, y: (y ?? hoogte(x, z)) + 0.05, model: S.kisten[sleutel] ? M.kistOpen : M.kist, rot: (x * 7 + z) % 6, bots: 0.85, botsHoog: 1, tekst: 'Open de schatkist', r: 2.8, als: () => !S.kisten[sleutel],
    doe: dd => { S.kisten[sleutel] = 1; dd.mesh.geometry = M.kistOpen; sfx('kist'); stoot(v3(dd.pos.x, dd.pos.y + 1, dd.pos.z), 18, [K.ZON, K.CREAM], 4, 6);
      const slots = ['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'ring', 'handen', 'voeten'], items = [maakItem(slots[(x * 3 + z * 5 | 0) % 8 & 7], lvl, zeldzaam ?? (Math.random() < 0.3 ? 3 : 2), S.klasse)];
      laatVallen(v3(dd.pos.x, dd.pos.y + 0.5, dd.pos.z + 1.3), { goud: Math.round(lvl * rnd(8, 14)), items, spul: o.spul || (Math.random() < 0.5 ? [['drank' + klem(Math.ceil(lvl / 7), 1, 3), 2]] : []) }); stuur('kistOpen', id); } });
  return d;
}

// ------------------------------------------------------------------ de oefenkamer: alle bewegingen op een rij, met aan het eind een gevecht
const OEFEN_KAART = (() => { const rijen = [];
  for (let j = 0; j < 11; j++) { let s = ''; for (let i = 0; i < 48; i++) {
    const merk = { '1,5': 'I', '6,3': 'p', '6,5': 'p', '6,7': 'p', '40,3': 'g', '42,6': 'g', '44,4': 'g', '45,2': 's', '45,8': 's', '41,8': 'z', '46,5': 'K' }[i + ',' + j];
    s += j === 0 || j === 10 || i === 0 || i === 47 ? '#' : i === 9 || i === 13 || i === 14 || i >= 31 && i <= 36 ? ' ' : merk || '.'; }
    rijen.push(s); }
  return rijen; })();
function bouwOefen(ox, oz, y) {
  const cx = i => ox + i * 4 + 2, cz = j => oz + j * 4 + 2, mid = cz(5), MINT = 0x7fd6b0, STEEN_ = 0x8f7fc0, ZON_ = 0xf2c14e, PAARS = 0x9a6bff;
  // lage balken: eronderdoor bukken, of er met een glijpartij onderdoor
  platform(cx(16), y + 4.2, mid, 2.4, 36, STEEN_, { h: 3.05, punt: false });
  platform(cx(18), y + 4.2, mid, 5, 36, STEEN_, { h: 3.05, punt: false });
  // randen om vast te pakken: elke trede is te hoog voor een gewone sprong
  platform(cx(20), y + 2.9, mid, 4, 10, MINT, { h: 2.9, punt: false, rand: true });
  platform(cx(22), y + 6.3, mid, 4, 10, MINT, { h: 6.3, punt: false, rand: true });
  platform(cx(24), y + 9.6, mid, 4, 10, MINT, { h: 9.6, punt: false, rand: true });
  kist('oefen_rand', cx(24), mid, y + 9.6, 2, 2);
  // de schacht: van muur naar muur omhoog springen
  const sz = cz(2);
  platform(cx(27), y + 13, sz - 2.3, 12, 1.2, STEEN_, { h: 13, punt: false });
  platform(cx(27), y + 13, sz + 2.3, 12, 1.2, STEEN_, { h: 13, punt: false });
  platform(cx(27) - 6.6, y + 13, sz, 1.2, 5.8, STEEN_, { h: 13, punt: false });
  platform(cx(29) + 2.2, y + 9, sz, 4.4, 5.8, ZON_, { h: 9, punt: false, rand: true });
  kist('oefen_schacht', cx(29) + 2.6, sz, y + 9, 2, 3);
  // bewegende platforms over de afgrond
  platform(cx(32), y, mid, 4, 4, PAARS, { h: 0.7, los: true, werk: (b, t) => b.zetPos(b.x0, b.y0, b.z0 + Math.sin(t * 0.9) * 7) });
  platform(cx(33.5), y + 0.6, mid, 3.4, 3.4, MINT, { h: 0.7, rand: true });
  platform(cx(35) + 1, y + 1.2, mid, 4, 4, PAARS, { h: 0.7, los: true, werk: (b, t) => b.zetPos(b.x0 + Math.sin(t * 0.8) * 2.6, b.y0 + Math.sin(t * 0.8 + 1) * 1.2, b.z0) });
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
  oefen: { naam: 'De Oefenkamer', zone: 0, lvl: 1, baas: 'geen', baasBuit: [], lucht: 0x1c2233, muurHoog: 7, kleuren: { vloer: [0x4d5878, 0x465070], muur: 0x2c3350, rand: 0x7f8bb5 },
    legenda: { p: 'oefenpop', g: 'goblin', s: 'goblinboog', z: 'everzwijn' }, mini: null, kaart: OEFEN_KAART, extra: bouwOefen },
};
export const kerkers = KERKERS;
export function inKerker(naam) {
  const k = KERKERS[naam]; if (!G.kerker) k.terug = G.speler.pos.clone(); G.kerker = naam; G.vastDoel = null; wisGevaren(); wisProjectielen();
  herstelKerker(naam);
  const p = k.start; zetSpeler(p[0] + 3.5, p[1] + 3.5, k.y); G.botto.pos.set(p[0] + 5, k.y, p[1] + 3.5); G.cam.yaw = 0.8; G.cam.pitch = 0.45; G.speler.paard = false;
  S.rustKerker = naam; stuur('kerkerIn', naam, k); sfx('deur');
}
export function uitKerker() {
  const naam = G.kerker; if (!naam) return; G.kerker = null; S.rustKerker = null; wisGevaren(); wisProjectielen();
  const p = [KERKERS[naam].terug?.x ?? P.dorp[0] + 2, KERKERS[naam].terug?.z ?? P.dorp[1] + 6]; G.vastDoel = null; zetSpeler(p[0], p[1]); G.botto.pos.set(p[0] + 1.5, hoogte(p[0], p[1]), p[1] + 1.5); stuur('kerkerUit', naam); sfx('teleport');
}
function bouwKerkers() {
  let nr = 4;   // de oefenkamer ligt ver van het eiland, op haar vaste plek
  for (const [naam, k] of Object.entries(KERKERS)) {
    const ox = 760 + nr * 300, oz = -60, K_ = bouwKerker({ x: ox, z: oz, y: 10, kaart: k.kaart, kleuren: k.kleuren, zone: k.zone, lucht: k.lucht, naam: k.naam, muurHoog: k.muurHoog }); nr++;
    const m = K_.merken, y = K_.y; k.y = y; k.start = m.I[0]; k.check = null; k.gebied = K_.gebied;
    for (const [c, lijst] of Object.entries(m)) for (const [x, z] of lijst) {
      if (k.legenda[c]) plek(k.legenda[c], x, z, k.lvl + (Math.random() < 0.4 ? 1 : 0), { kerker: naam, y: y + 1, extra: { kerkerVan: naam } });
      else if (c === 'K') kist(naam + x + '_' + z, x, z, y, k.lvl + 1);
      else if (c === 'I') ding({ id: 'uit_' + naam, x, z, y, model: M.portaal, tekst: 'Verlaat de kerker', r: 2.6, doe: uitKerker });
    }
    if (k.extra) k.extra(ox, oz, y);
    // fakkels langs de muren (alleen voor de sfeer)
    k.kaart.forEach((rij, j) => { for (let i = 0; i < rij.length; i++) if (rij[i] === '.' && (i * 7 + j * 13) % 11 === 0 && (rij[i - 1] === '#' || rij[i + 1] === '#')) bouw(900, 0, M.fakkel.clone().translate(ox + i * 4 + (rij[i - 1] === '#' ? 0.4 : 3.6), y, oz + j * 4 + 2)); });
  }
}
export { M as MODEL };
