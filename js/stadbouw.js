// Bouwen en ambachten in Bottopia: gebouwen met niveaus, akkers, de mijn, vissen, koken en smeden.

import { THREE, scene } from './render.js';
import { K, stuur, op, kies } from './basis.js';
import { hoogte } from './wereld/land.js';
import { G, S, bewaar, stof, geb } from './staat.js';
import { vlotPlek } from './schildpad.js';
import { ding } from './dingen.js';
import { stadPlaatje } from './stadplaatjes.js';
import { stoot, v3, getal } from './spel/effecten.js';
import { sfx } from './geluid.js';
import { RUNEN } from './inhoud/runen.js';
import { GEBOUWEN, MAX_GEBOUW } from './inhoud/gebouwen.js';
import { akkers, zetAkkers, akkerPlek, verplaats, visDing, zetAders, richtAmbachtenIn } from './ambachten.js';

// Het altaar van de schildpad: je offert goud en grondstoffen en krijgt er gunst voor terug. Zonder einde, steeds iets duurder.
// Elke gunst: 1% meer leven en schade. Elke vijfde gunst groeit het eiland (tot tien keer). Zo heeft alles wat je vindt altijd nut.
const OFFER = ['hout', 'steen', 'zijde', 'ijzer', 'glas', 'schaduwsteen'];
export const gunst = () => (S && S.gunst) || 0;
// de schildpad eet waar je het meest van hebt, zodat een offer nooit vastloopt op iets wat je net niet hebt
export const offerKost = () => {
  const L = gunst(),
    n = OFFER.reduce((a, c) => (stof(c) > stof(a) ? c : a), 'hout');
  return { goud: Math.round(150 * Math.pow(1.13, L)), [n]: Math.round(20 * Math.pow(1.09, L)) };
};
export function offer() {
  S.gunst = gunst() + 1;
  sfx('zegen');
  stuur('stats');
  bewaar();
  stuur(
    'banier',
    'GUNST VAN DE SCHILDPAD: ' + S.gunst,
    S.gunst % 5 === 0 && S.gunst <= 50
      ? 'De schildpad rekt zich uit. Het eiland groeit.'
      : kies([
          'De schildpad knippert tevreden.',
          'Ergens diep onder je bromt iets goedkeurends.',
          'Eén procent sterker. De schildpad vond het lekker.',
          'De schildpad laat een boertje. Dat is een compliment.',
        ]),
    4,
  );
}
export const magBouwen = id => !GEBOUWEN[id][1] || !!S.stad.bewoners[GEBOUWEN[id][1]];
export function bouwKost(id) {
  const L = geb(id) + 1,
    g = GEBOUWEN[id],
    k = {
      goud: Math.round(60 * L * L * L * (id === 'stadhuis' ? 1.5 : 1)),
      [g[5][L - 1]]: g[5][L - 1] === 'onderdeel' ? 3 + 2 * L : g[5][L - 1] === 'kristal' ? 2 + L : 6 + 6 * L,
    };
  if (L >= 2 && g[5][L - 1] !== 'hout') k.hout = 8 * L;
  if (L >= 3 && g[5][L - 1] !== 'steen') k.steen = 4 * L;
  return k;
}
export const bouwGrens = id => (id === 'stadhuis' ? MAX_GEBOUW : Math.min(MAX_GEBOUW, geb('stadhuis') + 1));

// ------------------------------------------------------------------ het bouwwerk zelf: groeit per niveau
const bouwsels = {};
// een naambord boven elk gebouw: een plat plaatje dat altijd naar je toe gekeerd staat, zodat je ziet wat wat is
const naamborden = {};
function naambord(id, x, y, z, L) {
  const g = GEBOUWEN[id],
    tekst = g[0] + (L ? '' : ' (nog bouwen)'),
    kleur = '#' + g[3].toString(16).padStart(6, '0');
  let n = naamborden[id];
  if (!n) {
    const cv = document.createElement('canvas');
    cv.height = 128;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    n = naamborden[id] = { cv, tex, sp: new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, alphaTest: 0.4 })) };
    n.sp.center.set(0.5, 0);
    scene.add(n.sp);
  }
  const c = n.cv.getContext('2d'),
    font = '700 64px Fredoka, sans-serif';
  c.font = font;
  const breed = Math.ceil(c.measureText(tekst).width) + 96;
  if (n.cv.width !== breed) {
    n.cv.width = breed;
    n.tex.dispose();
  }
  c.clearRect(0, 0, breed, 128);
  c.beginPath();
  c.roundRect(6, 14, breed - 12, 100, 26);
  c.fillStyle = L ? '#fffefb' : '#e2dfd2';
  c.fill();
  c.lineWidth = 10;
  c.strokeStyle = '#1a1a2e';
  c.stroke();
  c.beginPath();
  c.roundRect(20, 28, 22, 72, 10);
  c.fillStyle = kleur;
  c.fill();
  c.lineWidth = 5;
  c.stroke();
  c.font = font;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillStyle = '#1a1a2e';
  c.fillText(tekst, 58, 67);
  n.tex.needsUpdate = true;
  n.sp.scale.set((breed / 128) * 0.9, 0.9, 1);
  n.sp.position.set(x, y + (L ? 5.2 + L * 0.95 : 3.4) * 0.96 + 0.15, z);
}
function tekenGebouw(id) {
  const g = GEBOUWEN[id],
    L = geb(id),
    vl = id === 'boerderij' || id === 'steiger' ? vlotPlek(id) : null,
    [x, z] = vl ? [vl.x + (id === 'boerderij' ? 5 : -2.5), vl.z + (id === 'boerderij' ? -vl.d / 2 + 2.4 : -2.5)] : g[2],
    y = vl ? vl.y : hoogte(x, z);
  if (bouwsels[id]) {
    scene.remove(bouwsels[id]);
    bouwsels[id].material.dispose();
    bouwsels[id] = null;
  }
  bouwsels[id] = stadPlaatje('gebouw_' + id + '_' + L, x, y, z, L ? 5.2 + L * 0.95 : 3.4, g[3]); // plat getekend, groeit per niveau
  naambord(id, x, y, z, L);
}
export function bouw(id) {
  S.stad.gebouwen[id] = geb(id) + 1;
  tekenGebouw(id);
  const [x, z] = GEBOUWEN[id][2],
    p = v3(x, hoogte(x, z) + 1.5, z);
  stoot(p, 40, [GEBOUWEN[id][3], K.CREAM, K.ZON], 7, 9, 1.3);
  sfx('bouw');
  stuur('schud', 0.25);
  zetAkkers();
  zetAders();
  stuur('stats');
  bewaar();
  stuur(
    'banier',
    GEBOUWEN[id][0].toUpperCase() + ' NIVEAU ' + geb(id),
    kies([
      'Jaimy heeft maar twee keer op zijn duim geslagen.',
      'Het staat. Voorlopig.',
      'Botto heeft geholpen. Daarom staat het een beetje scheef.',
      'Berta knipt een lintje door.',
      'De verf is nog nat. Nergens aankomen.',
    ]),
    5,
  );
}
op('eilandGroeit', () => {
  akkers.forEach((d, i) => verplaats(d, ...akkerPlek(i)));
  if (visDing) {
    const v = vlotPlek('steiger');
    verplaats(visDing, v.x + 2, v.y, v.z + 1);
  }
  for (const id of ['boerderij', 'steiger']) if (bouwsels[id]) tekenGebouw(id);
});
export function richtBouwIn() {
  if (S.v < 2) return;
  S.stad.gebouwen ||= {};
  S.eten ||= {};
  S.ambacht ||= {};
  for (const id in GEBOUWEN) tekenGebouw(id);
  richtAmbachtenIn();
  ding({
    id: 'werkbank',
    x: GEBOUWEN.werkplaats[2][0] + 2.4,
    z: GEBOUWEN.werkplaats[2][1] + 0.5,
    r: 2.6,
    tekst: 'Werkplaats: sleutel aan Botto',
    als: () => !G.kerker,
    doe: () => stuur('bottoScherm'),
  });
  ding({
    id: 'bed',
    x: GEBOUWEN.huis[2][0] + 2.2,
    z: GEBOUWEN.huis[2][1] + 1,
    r: 2.4,
    tekst: 'Jouw huis',
    als: () => !G.kerker && geb('huis') >= 1,
    doe: () => {
      bewaar();
      sfx('genees', { vol: 0.5 });
      stuur('huisScherm');
    },
  });
  op('runeGevonden', pos => {
    const t = kies(Object.keys(RUNEN));
    S.runen ||= {};
    S.runen[t] = (S.runen[t] || 0) + 1;
    getal(v3(pos.x, pos.y + 2.2, pos.z), RUNEN[t].naam + '!', 'krit');
    sfx('rune');
    stoot(v3(pos.x, pos.y + 1, pos.z), 16, [K.BUBBLEGUM, K.ZON, K.CREAM], 5, 7);
  });
}
