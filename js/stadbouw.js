// Bouwen en ambachten in Bottopia: gebouwen met niveaus, akkers, de mijn, vissen, koken en smeden.
import { THREE, scene, MAT, vorm, doos, cil, kegel, bol } from './render.js';
import { K, TAU, rnd, stuur, op, kies } from './basis.js';
import { P } from './plekken.js';
import { hoogte } from './wereld.js';
import { G, S, bewaar, stof, krijgStof, geb } from './staat.js';
import { ding, MODEL } from './kaart.js';
import { stoot, v3, getal } from './spel.js';
import { sfx } from './geluid.js';

const D = P.dorp, bij = (dx, dz) => [D[0] + dx, D[1] + dz];
// [naam, wie je daarvoor terug moet halen, plek, kleur, wat het per niveau doet, grondstof per niveau (index = niveau dat je bouwt)]
export const GEBOUWEN = {
  stadhuis: ['Stadhuis', null, bij(-9, -15), 0xff5757, 'Andere gebouwen mogen één niveau hoger dan het stadhuis. 5% meer goud per niveau.', ['hout', 'steen', 'ijzer', 'glas', 'schaduwsteen']],
  huis: ['Jouw huis', null, bij(-6, 17), 0x0061e0, 'Uitgerust op pad: 6% meer ervaring per niveau. Vanaf niveau 2 een trofeeënplank.', ['hout', 'hout', 'steen', 'glas', 'kristal']],
  werkplaats: ['Werkplaats van Botto', null, bij(-17, -22), 0xfff069, 'Botto kan één niveau hoger worden per niveau en schiet 10% harder.', ['hout', 'onderdeel', 'ijzer', 'onderdeel', 'kristal']],
  oefenveld: ['Oefenveld', null, [P.oefenveld[0] + 2, P.oefenveld[1] + 12], 0xf9b3d5, '4% meer schade per niveau.', ['hout', 'steen', 'ijzer', 'glas', 'schaduwsteen']],
  smederij: ['Smederij', 'smid', bij(13, 14), 0x8d93a6, 'Uitrusting versterken tot +1 per niveau.', ['steen', 'ijzer', 'ijzer', 'glas', 'schaduwsteen']],
  kruidentuin: ['Kruidentuin', 'oma', bij(-14, 10), 0x38c789, 'Drankjes genezen 6% meer per niveau. Op niveau 2 en 4 een veldfles erbij.', ['hout', 'zijde', 'zijde', 'glas', 'kristal']],
  boerderij: ['Boerderij', 'boer', [P.boerderij[0] + 9, P.boerderij[1] - 6], 0xe8b84a, 'Twee akkers erbij per niveau, en nieuwe gewassen.', ['hout', 'hout', 'steen', 'ijzer', 'glas']],
  keuken: ['Keuken', 'wilma', bij(-16, -9), 0xff8a5c, 'Nieuwe recepten per niveau. Een maaltijd werkt de hele volgende expeditie.', ['hout', 'steen', 'zijde', 'ijzer', 'glas']],
  mijn: ['Mijn', 'borin', bij(-22, -20), 0x6b5a52, 'Een ader erbij per niveau. IJzer vanaf niveau 2, kristal vanaf niveau 4.', ['hout', 'steen', 'ijzer', 'ijzer', 'schaduwsteen']],
  steiger: ['Vissteiger', null, [P.vijver[0] - 9, P.vijver[1]], 0x6aa8ff, 'Vissen in de vijver. Elk niveau maakt het groene vak groter en de vis beter.', ['hout', 'hout', 'zijde', 'ijzer', 'glas']],
  bibliotheek: ['Bibliotheek', 'pimpel', bij(22, -13), 0x7a4fc4, 'Niveau 1: vier zegens om uit te kiezen in plaats van drie. Daarna 4% meer ervaring per niveau.', ['hout', 'zijde', 'glas', 'glas', 'kristal']],
  markt: ['Markt', 'mo1', bij(15, -3), 0xf2c14e, 'Grondstoffen verkopen en kopen. Betere prijzen per niveau.', ['hout', 'steen', 'zijde', 'glas', 'schaduwsteen']],
};
export const MAX_GEBOUW = 5;
export const magBouwen = id => !GEBOUWEN[id][1] || !!S.stad.bewoners[GEBOUWEN[id][1]];
export function bouwKost(id) { const L = geb(id) + 1, g = GEBOUWEN[id], k = { goud: Math.round(40 * L * L * (id === 'stadhuis' ? 1.5 : 1)), [g[5][L - 1]]: 6 + 6 * L }; if (L >= 2 && g[5][L - 1] !== 'hout') k.hout = 8 * L; if (L >= 3 && g[5][L - 1] !== 'steen') k.steen = 6 * L; return k; }
export const bouwGrens = id => id === 'stadhuis' ? MAX_GEBOUW : Math.min(MAX_GEBOUW, geb('stadhuis') + 1);

// ------------------------------------------------------------------ het bouwwerk zelf: groeit per niveau
const bouwsels = {};
function tekenGebouw(id) {
  const g = GEBOUWEN[id], L = geb(id), [x, z] = g[2], y = hoogte(x, z); if (bouwsels[id]) { scene.remove(bouwsels[id]); bouwsels[id].geometry.dispose(); bouwsels[id] = null; }
  const delen = [[cil(0.09, 0.09, 2.2, 5), 0x6b4a32], [doos(1.5, 0.9, 0.12, 0, 1.5, 0), 0xfffefb], [doos(1.3, 0.2, 0.14, 0, 1.95, 0), g[3]]];   // een bord: hier komt iets
  if (L >= 1) { delen.length = 0; const b = 1.6 + L * 0.25;
    delen.push([doos(b, 1.2 + L * 0.5, b, 0, 0, 0), 0xf6e7b0], [kegel(b * 0.85, 1.1 + L * 0.15, 4, 0, 1.2 + L * 0.5, 0).rotateY(Math.PI / 4), g[3]], [doos(0.5, 0.9, 0.1, 0, 0, b / 2 + 0.02), 0x6b4a32]);
    if (L >= 2) delen.push([cil(0.06, 0.06, 1.6, 5, 0, 2.2 + L * 0.65, 0), 0x6b4a32], [doos(0.7, 0.4, 0.05, 0.38, 3.3 + L * 0.65, 0), g[3]]);
    if (L >= 3) delen.push([doos(0.9, 0.7 + L * 0.2, 0.9, b / 2 + 0.5, 0, 0), 0xeadfc4], [kegel(0.7, 0.6, 4, b / 2 + 0.5, 0.7 + L * 0.2, 0).rotateY(0), g[3]]);
    if (L >= 4) delen.push([doos(0.35, 0.35, 0.05, -b * 0.25, 0.9, b / 2 + 0.03), 0x9fd8ff], [doos(0.35, 0.35, 0.05, b * 0.25, 1.5, b / 2 + 0.03), 0x9fd8ff]);
    if (L >= 5) delen.push([bol(0.3, 0, 3.9 + L * 0.65, 0), K.ZON]); }
  const m = new THREE.Mesh(vorm(delen), MAT); m.position.set(x, y, z); scene.add(m); bouwsels[id] = m;
}
export function bouw(id) {
  S.stad.gebouwen[id] = geb(id) + 1; tekenGebouw(id); const [x, z] = GEBOUWEN[id][2], p = v3(x, hoogte(x, z) + 1.5, z);
  stoot(p, 40, [GEBOUWEN[id][3], K.CREAM, K.ZON], 7, 9, 1.3); sfx('levelOp'); stuur('schud', 0.25); zetAkkers(); zetAders(); stuur('stats'); bewaar();
  stuur('banier', GEBOUWEN[id][0].toUpperCase() + ' NIVEAU ' + geb(id), kies(['Jaimy heeft maar twee keer op zijn duim geslagen.', 'Het staat. Voorlopig.', 'Botto heeft geholpen. Daarom staat het een beetje scheef.', 'Berta knipt een lintje door.', 'De verf is nog nat. Nergens aankomen.']), 5);
}

// ------------------------------------------------------------------ ambachten: hoe vaker je iets doet, hoe beter je erin wordt
export const AMBACHT = { boeren: 'Boeren', mijnen: 'Mijnen', vissen: 'Vissen', koken: 'Koken', smeden: 'Smeden' };
export const ambLvl = a => (S.ambacht?.[a]?.lvl) || 1;
export function ambXp(a, n) { S.ambacht ||= {}; const o = S.ambacht[a] ||= { lvl: 1, xp: 0 }; o.xp += n; let op_ = false; while (o.xp >= 20 * o.lvl) { o.xp -= 20 * o.lvl; o.lvl++; op_ = true; } if (op_) { sfx('vaardigheid'); stuur('banier', AMBACHT[a].toUpperCase() + ' NIVEAU ' + o.lvl, '5% meer opbrengst. ' + kies(['Je moeder zou trots zijn.', 'Botto klapt. Met één hand.', 'Je handen ruiken er nu naar.']), 4); } }
const opbrengst = (a, n) => Math.max(1, Math.round(n * (1 + 0.05 * (ambLvl(a) - 1))));
// voedsel: gewassen en vis. [naam, kleur, groeit in zoveel expedities, vanaf boerderijniveau]
export const VOEDSEL = { tarwe: ['Tarwe', '#e8b84a', 1, 1], wortel: ['Wortels', '#ff8a5c', 1, 1], pompoen: ['Pompoenen', '#ff9a3c', 2, 2], banaan: ['Bananen', '#fff069', 2, 3], peper: ['Vuurpepers', '#ff5757', 3, 4], maanbes: ['Maanbessen', '#9a6bff', 3, 5],
  voorn: ['Voorn', '#c9d2e3'], snoek: ['Snoek', '#7fd6b0'], goudvis: ['Goudvis', '#f2c14e'], laars: ['Oude laars', '#6b4a32'] };
export const eten = n => (S.eten && S.eten[n]) || 0;
export function krijgEten(n, a = 1) { S.eten ||= {}; S.eten[n] = (S.eten[n] || 0) + a; }

// ---- akkers
const akkers = [], M_AKKER = vorm([[doos(2.4, 0.25, 2.4), 0x6b4a32], [doos(2.2, 0.08, 0.3, 0, 0.25, -0.7), 0x8a5a3c], [doos(2.2, 0.08, 0.3, 0, 0.25, 0), 0x8a5a3c], [doos(2.2, 0.08, 0.3, 0, 0.25, 0.7), 0x8a5a3c]]);
const plant = (kl, groot) => vorm([[doos(2.4, 0.25, 2.4), 0x6b4a32], ...[-0.7, 0, 0.7].flatMap(a => [-0.7, 0, 0.7].map(b => groot ? [kegel(0.28, 0.9, 5, a, 0.25, b), kl] : [kegel(0.12, 0.3, 4, a, 0.25, b), 0x38c789]))]);
function zetAkkers() {
  if (!S.stad.bewoners.boer) return; S.akkers ||= [];
  const n = 2 + 2 * geb('boerderij'), [bx, bz] = [P.boerderij[0] - 2, P.boerderij[1] + 11];
  for (let i = akkers.length; i < n; i++) { const x = bx + (i % 4) * 3.1, z = bz + Math.floor(i / 4) * 3.1, y = hoogte(x, z); S.akkers[i] ||= null;
    const d = ding({ id: 'akker' + i, x, z, y, model: M_AKKER, r: 2.2, tekst: () => { const a = S.akkers[i]; return !a ? 'Zaai iets op deze akker' : rijp(a) ? 'Oogst de ' + VOEDSEL[a.g][0].toLowerCase() : `${VOEDSEL[a.g][0]}: nog ${a.klaar - (S.expedities || 0)} expeditie${a.klaar - (S.expedities || 0) > 1 ? 's' : ''}`; }, als: () => !G.kerker,
      doe: () => { const a = S.akkers[i]; if (!a) return stuur('zaaiScherm', i); if (!rijp(a)) return stuur('melding', 'Gras groeit niet harder door eraan te trekken'); const n_ = opbrengst('boeren', rnd(3, 6)); krijgEten(a.g, n_); ambXp('boeren', 6); S.akkers[i] = null; werkAkker(i); sfx('buit'); stoot(v3(x, y + 0.8, z), 16, [parseInt(VOEDSEL[a.g][1].slice(1), 16), K.CREAM], 4, 5); getal(v3(x, y + 1.5, z), `+${n_} ${VOEDSEL[a.g][0].toLowerCase()}`, 'genees'); bewaar(); } });
    akkers.push(d); werkAkker(i); }
}
const rijp = a => (S.expedities || 0) >= a.klaar;
function werkAkker(i) { const d = akkers[i], a = S.akkers[i]; if (!d) return; d.mesh.geometry = !a ? M_AKKER : plant(parseInt(VOEDSEL[a.g][1].slice(1), 16), rijp(a)); }
export function zaai(i, g) { S.akkers[i] = { g, klaar: (S.expedities || 0) + VOEDSEL[g][2] }; werkAkker(i); ambXp('boeren', 2); sfx('klik'); bewaar(); }
// ---- de mijn: aders die na elke expeditie weer vol zitten
const aders = [], M_ADER = kl => vorm([[doos(1.6, 1.1, 1.3), 0x6b5a52], [doos(0.5, 0.5, 0.5, -0.4, 0.8, 0.3), kl], [doos(0.4, 0.4, 0.4, 0.4, 0.5, 0.5), kl], [doos(0.35, 0.35, 0.35, 0.1, 1.0, -0.2), kl]]), M_LEEG = vorm([[doos(1.6, 0.5, 1.3), 0x6b5a52]]);
function zetAders() {
  if (!S.stad.bewoners.borin) return; S.aders ||= {};
  const n = 2 + geb('mijn'), [mx, mz] = GEBOUWEN.mijn[2];
  for (let i = aders.length; i < n; i++) { const h = 0.9 + i * 0.95, x = mx - 4 + Math.cos(h) * (3.5 + (i % 2) * 1.6), z = mz - 2 + Math.sin(h) * (3.5 + (i % 2) * 1.6), y = hoogte(x, z);
    const soort = () => i >= 5 && geb('mijn') >= 4 ? 'kristal' : i >= 2 && geb('mijn') >= 2 ? 'ijzer' : 'steen', vol = () => (S.aders[i] ?? -1) < (S.expedities || 0);
    const d = ding({ id: 'ader' + i, x, z, y, model: M_LEEG, r: 2.2, bots: 0.7, tekst: () => vol() ? 'Hak ' + { steen: 'steen', ijzer: 'ijzererts', kristal: 'kristal' }[soort()] : 'Leeg. Na een expeditie zit hij weer vol', als: () => !G.kerker,
      doe: () => { if (!vol()) return stuur('melding', 'Hier zit niets meer in. Ga eerst op expeditie'); const s = soort(), n_ = opbrengst('mijnen', s === 'kristal' ? 1 : rnd(3, 6)); krijgStof(s, n_); S.aders[i] = S.expedities || 0; ambXp('mijnen', s === 'steen' ? 5 : 8); d.mesh.geometry = M_LEEG; sfx('zwaardRaak', { toon: -5 }); stuur('schud', 0.12); stoot(v3(x, y + 0.9, z), 16, [0x8d93a6, 0xc9d2e3, K.CREAM], 5, 5); getal(v3(x, y + 1.6, z), `+${n_} ${s}`, 'genees'); bewaar(); } });
    d.ververs = () => { d.mesh.geometry = vol() ? M_ADER({ steen: 0x8d93a6, ijzer: 0xc9d2e3, kristal: 0xf9b3d5 }[soort()]) : M_LEEG; }; aders.push(d); }
  for (const d of aders) d.ververs();
}
// ---- vissen
export function visVangst(goed) {   // goed: 0 mis, 1 raak, 2 precies in het midden
  if (!goed) { sfx('fout', { vol: 0.5 }); return null; }
  const L = geb('steiger'), x = Math.random() + (goed === 2 ? 0.25 : 0) + L * 0.03, soort = x > 1.05 ? 'goudvis' : x > 0.7 ? 'snoek' : x > 0.12 ? 'voorn' : 'laars', n = soort === 'laars' ? 1 : opbrengst('vissen', goed === 2 ? 2 : 1);
  krijgEten(soort, n); ambXp('vissen', soort === 'goudvis' ? 12 : soort === 'laars' ? 1 : 5); sfx(soort === 'goudvis' ? 'buitEpisch' : 'buit'); bewaar(); return [soort, n];
}
// ---- koken: [naam, wat erin gaat, wat het doet (zegens voor één expeditie), vanaf keukenniveau, grap]
export const RECEPTEN = {
  brood: ['Boerenbrood', { tarwe: 3 }, { leven: 1 }, 1, 'Vult. Meer kun je er niet van zeggen.'], stamppot: ['Wortelstamppot', { wortel: 3, tarwe: 1 }, { schade: 1 }, 1, 'Oma Griet zweert erbij.'],
  vissoep: ['Vissoep', { voorn: 2, wortel: 2 }, { haast: 1, snel: 1 }, 2, 'Met graten, voor de beleving.'], pompoensoep: ['Pompoensoep', { pompoen: 2, tarwe: 2 }, { leven: 2 }, 2, 'Oranje. Heel oranje.'],
  bananenbrood: ['Bananenbrood', { banaan: 2, tarwe: 2 }, { botto: 1, krit: 1 }, 3, 'Botto eet niet. Hij kijkt er wel graag naar.'], snoekbaars: ['Gebakken snoek', { snoek: 2, peper: 1 }, { schade: 2, brand: 1 }, 4, 'Pittig. Je zweet ervan en je zwaard ook.'],
  feestmaal: ['Feestmaal', { goudvis: 1, pompoen: 2, maanbes: 2 }, { leven: 2, schade: 2, krit: 1, snel: 1 }, 5, 'Hier krijg je een buikje van. Een machtig buikje.'], laarssoep: ['Laarzensoep', { laars: 2 }, { doorn: 1 }, 1, 'Smaakt naar spijt. Wie jou bijt krijgt er ook spijt van.'],
};
export function kook(id) { const r = RECEPTEN[id]; if (!Object.entries(r[1]).every(([n, a]) => eten(n) >= a)) return false; for (const [n, a] of Object.entries(r[1])) S.eten[n] -= a; S.maaltijd = id; ambXp('koken', 8); sfx('drankje'); bewaar(); return true; }
// ---- smeden: uitrusting versterken
export const versterkKost = it => { const p = (it.plus || 0) + 1; return { goud: Math.round(25 * p * p + it.ilvl * 6 * p), [p >= 4 ? 'kristal' : p >= 2 ? 'ijzer' : 'steen']: p >= 4 ? p - 2 : 4 * p }; };
export function versterk(it) { it.plus = (it.plus || 0) + 1; ambXp('smeden', 6 + 2 * it.plus); sfx('zwaardRaak'); stuur('stats'); stuur('uiterlijk'); bewaar(); }

export function richtBouwIn() {
  if (S.v < 2) return; S.stad.gebouwen ||= {}; S.eten ||= {}; S.ambacht ||= {};
  for (const id in GEBOUWEN) tekenGebouw(id);
  zetAkkers(); zetAders();
  const [sx, sz] = GEBOUWEN.steiger[2];
  ding({ id: 'vissen', x: sx + 3, z: sz, r: 4.5, tekst: () => geb('steiger') ? 'Ga vissen' : 'Hier kun je vissen als de steiger er staat (bouwen bij Jaimy)', als: () => !G.kerker, doe: () => geb('steiger') ? stuur('visScherm') : stuur('melding', 'Vraag Jaimy om een vissteiger') });
  ding({ id: 'werkbank', x: GEBOUWEN.werkplaats[2][0] + 2.4, z: GEBOUWEN.werkplaats[2][1] + 0.5, r: 2.6, tekst: 'Werkplaats: sleutel aan Botto', als: () => !G.kerker, doe: () => stuur('bottoScherm') });
  ding({ id: 'bed', x: GEBOUWEN.huis[2][0] + 2.2, z: GEBOUWEN.huis[2][1] + 1, r: 2.4, tekst: 'Jouw huis: bewaren en je voorraad bekijken', als: () => !G.kerker && geb('huis') >= 1, doe: () => { bewaar(); sfx('genees', { vol: 0.5 }); stuur('stadScherm'); } });
}
// na elke expeditie: akkers groeien, aders zitten weer vol
op('expeditieEinde', () => { akkers.forEach((d, i) => werkAkker(i)); for (const d of aders) d.ververs(); });
op('bewonerVrij', () => setTimeout(() => { zetAkkers(); zetAders(); }, 100));
op('maaltijdOp', id => { const r = RECEPTEN[id]; if (!r || !S.run) return; for (const [z, n] of Object.entries(r[2])) S.run.zegens[z] = (S.run.zegens[z] || 0) + n; stuur('stats'); setTimeout(() => stuur('melding', 'Je hebt goed gegeten: ' + r[0]), 3500); });
