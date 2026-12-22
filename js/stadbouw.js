// Bouwen en ambachten in Bottopia: gebouwen met niveaus, akkers, de mijn, vissen, koken en smeden.
import { THREE, scene, vorm, doos, kegel } from './render.js';
import { K, rnd, stuur, op, kies } from './basis.js';
import { P } from './plekken.js';
import { hoogte } from './wereld/land.js';
import { G, S, bewaar, stof, krijgStof, geb, krijgItem } from './staat.js';
import { vlotPlek } from './schildpad.js';
import { ding } from './dingen.js';
import { stadPlaatje } from './stadplaatjes.js';
import { stoot, v3, getal } from './spel/effecten.js';
import { sfx } from './geluid.js';
import { willekeurigRelikwie } from './inhoud/uitrusting.js';
import { RUNEN } from './inhoud/runen.js';
import { inTas } from './staat.js';

const D = P.dorp,
  bij = (dx, dz) => [D[0] + dx, D[1] + dz];
// [naam, wie je daarvoor terug moet halen, plek, kleur, wat het per niveau doet, grondstof per niveau (index = niveau dat je bouwt)]
export const GEBOUWEN = {
  stadhuis: [
    'Stadhuis',
    null,
    bij(-9, -15),
    K.KORAAL,
    'Hoogste niveau voor alle gebouwen. 5% meer goud per niveau.',
    ['hout', 'steen', 'ijzer', 'glas', 'schaduwsteen'],
  ],
  huis: ['Jouw huis', null, bij(-6, 17), K.BLAUW, '6% meer ervaring per niveau.', ['hout', 'hout', 'steen', 'glas', 'kristal']],
  werkplaats: [
    'Werkplaats van Botto',
    null,
    bij(-17, -22),
    K.ZON,
    'Botto wordt sterker en schiet 10% harder.',
    ['hout', 'onderdeel', 'ijzer', 'onderdeel', 'kristal'],
  ],
  oefenveld: [
    'Oefenveld',
    null,
    [P.oefenveld[0] + 2, P.oefenveld[1] + 12],
    K.BUBBLEGUM,
    '4% meer schade per niveau.',
    ['hout', 'steen', 'ijzer', 'glas', 'schaduwsteen'],
  ],
  smederij: [
    'Smederij',
    'smid',
    bij(13, 14),
    K.BLAUW,
    'Versterken tot +1 per niveau.',
    ['steen', 'ijzer', 'ijzer', 'glas', 'schaduwsteen'],
  ],
  kruidentuin: [
    'Kruidentuin',
    'oma',
    bij(-14, 10),
    K.MINT,
    'Drankjes genezen 6% meer per niveau.',
    ['hout', 'zijde', 'zijde', 'glas', 'kristal'],
  ],
  boerderij: [
    'Boerderij',
    'boer',
    [P.dorp[0] - 13, P.dorp[1] + 34],
    K.ZON,
    'Twee akkers erbij per niveau en nieuwe gewassen.',
    ['hout', 'hout', 'steen', 'ijzer', 'glas'],
  ],
  keuken: ['Keuken', 'wilma', bij(-16, -9), K.KORAAL, 'Nieuwe recepten per niveau.', ['hout', 'steen', 'zijde', 'ijzer', 'glas']],
  mijn: [
    'Mijn',
    'borin',
    bij(-22, -20),
    K.INK,
    'Een ader erbij per niveau.',
    ['hout', 'steen', 'ijzer', 'ijzer', 'schaduwsteen'],
  ],
  steiger: [
    'Visvlot',
    null,
    [P.vijver[0] - 9, P.vijver[1]],
    K.MINT,
    'Makkelijker vissen en betere vis per niveau.',
    ['hout', 'hout', 'zijde', 'ijzer', 'glas'],
  ],
  bibliotheek: [
    'Bibliotheek',
    'pimpel',
    bij(22, -13),
    K.BUBBLEGUM,
    'Vier zegens om uit te kiezen. 4% meer ervaring per niveau.',
    ['hout', 'zijde', 'glas', 'glas', 'kristal'],
  ],
  markt: ['Markt', 'mo1', bij(15, -3), K.ZON, 'Betere prijzen per niveau.', ['hout', 'steen', 'zijde', 'glas', 'schaduwsteen']],
};
export const MAX_GEBOUW = 5;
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

// ------------------------------------------------------------------ ambachten: hoe vaker je iets doet, hoe beter je erin wordt
export const AMBACHT = { boeren: 'Boeren', mijnen: 'Mijnen', vissen: 'Vissen', koken: 'Koken', smeden: 'Smeden' };
export const ambLvl = a => S.ambacht?.[a]?.lvl || 1;
// op deze niveaus krijg je er echt iets bij
export const PERKS = {
  boeren: [
    [3, 'Gouden oogst: één op de vijf keer oogst je drie keer zoveel.'],
    [5, 'Groene vingers: alles groeit één expeditie sneller.'],
    [8, 'Reuzengroente: elke oogst geeft ook grondstoffen voor de markt.'],
  ],
  mijnen: [
    [3, 'Scherp oog: kans op een kristal in elke ader.'],
    [5, 'Dubbele slag: elke ader geeft twee keer.'],
    [8, 'Schatgraver: soms zit er een mantel of amulet in de rots.'],
  ],
  vissen: [
    [3, 'Dubbele haak: kans op twee vissen tegelijk.'],
    [5, 'Meer aas: vier worpen erbij per expeditie.'],
    [8, 'Schatvisser: soms haal je een kistje goud of een amulet boven.'],
  ],
  koken: [
    [3, 'Grote pan: een maaltijd geeft een zegen extra (Dikke huid).'],
    [5, 'Lunchpakket: je mag twee maaltijden klaarzetten.'],
    [8, 'Sterrenkok: maaltijden werken dubbel zo sterk op leven en schade.'],
  ],
  smeden: [
    [3, 'Vaste klant: versterken kost een kwart minder.'],
    [5, 'Gelukkige slag: één op de vier keer krijg je er twee plusjes bij.'],
    [8, 'Meestersmid: versterken kan één hoger dan de smederij toelaat.'],
  ],
};
export const perk = (a, lvl) => ambLvl(a) >= lvl;
export function ambXp(a, n) {
  S.ambacht ||= {};
  const o = (S.ambacht[a] ||= { lvl: 1, xp: 0 });
  o.xp += n;
  let op_ = false;
  while (o.xp >= 20 * o.lvl) {
    o.xp -= 20 * o.lvl;
    o.lvl++;
    op_ = true;
  }
  if (op_) {
    sfx('vaardigheid');
    const p = PERKS[a].find(x => x[0] === o.lvl);
    stuur(
      'banier',
      AMBACHT[a].toUpperCase() + ' NIVEAU ' + o.lvl,
      p
        ? 'Nieuw! ' + p[1]
        : '5% meer opbrengst. ' +
            kies(['Je moeder zou trots zijn.', 'Botto klapt. Met één hand.', 'Je handen ruiken er nu naar.']),
      p ? 6 : 4,
    );
  }
}
const opbrengst = (a, n) => Math.max(1, Math.round(n * (1 + 0.05 * (ambLvl(a) - 1))));
// voedsel: gewassen en vis. [naam, kleur, groeit in zoveel expedities, vanaf boerderijniveau]
export const VOEDSEL = {
  tarwe: ['Tarwe', '#e8b84a', 1, 1],
  wortel: ['Wortels', '#ff8a5c', 1, 1],
  pompoen: ['Pompoenen', '#ff9a3c', 2, 2],
  banaan: ['Bananen', '#fff069', 2, 3],
  peper: ['Vuurpepers', '#ff5757', 3, 4],
  maanbes: ['Maanbessen', '#9a6bff', 3, 5],
  voorn: ['Voorn', '#c9d2e3'],
  snoek: ['Snoek', '#7fd6b0'],
  goudvis: ['Goudvis', '#f2c14e'],
  laars: ['Oude laars', '#6b4a32'],
};
export const eten = n => (S.eten && S.eten[n]) || 0;
export function krijgEten(n, a = 1) {
  S.eten ||= {};
  S.eten[n] = (S.eten[n] || 0) + a;
}

// ---- akkers
const akkers = [],
  M_AKKER = vorm([
    [doos(2.4, 0.25, 2.4), 0x6b4a32],
    [doos(2.2, 0.08, 0.3, 0, 0.25, -0.7), 0x8a5a3c],
    [doos(2.2, 0.08, 0.3, 0, 0.25, 0), 0x8a5a3c],
    [doos(2.2, 0.08, 0.3, 0, 0.25, 0.7), 0x8a5a3c],
  ]);
const plant = (kl, groot) =>
  vorm([
    [doos(2.4, 0.25, 2.4), 0x6b4a32],
    ...[-0.7, 0, 0.7].flatMap(a =>
      [-0.7, 0, 0.7].map(b => (groot ? [kegel(0.28, 0.9, 5, a, 0.25, b), kl] : [kegel(0.12, 0.3, 4, a, 0.25, b), 0x38c789])),
    ),
  ]);
function zetAkkers() {
  if (!S.stad.bewoners.boer) return;
  S.akkers ||= [];
  const n = 2 + 2 * geb('boerderij');
  for (let i = akkers.length; i < n; i++) {
    const [x, y, z] = akkerPlek(i);
    S.akkers[i] ||= null;
    const d = ding({
      id: 'akker' + i,
      x,
      z,
      y,
      model: M_AKKER,
      r: 2.2,
      tekst: () => {
        const a = S.akkers[i];
        return !a
          ? 'Zaai iets op deze akker'
          : rijp(a)
            ? 'Oogst de ' + VOEDSEL[a.g][0].toLowerCase()
            : `${VOEDSEL[a.g][0]}: nog ${a.klaar - (S.expedities || 0)} expeditie${a.klaar - (S.expedities || 0) > 1 ? 's' : ''}`;
      },
      als: () => !G.kerker,
      doe: () => {
        const a = S.akkers[i];
        if (!a) return stuur('zaaiScherm', i);
        if (!rijp(a)) return stuur('melding', 'Gras groeit niet harder door eraan te trekken');
        const goud_ = perk('boeren', 3) && Math.random() < 0.2,
          n_ = opbrengst('boeren', rnd(3, 6)) * (goud_ ? 3 : 1);
        krijgEten(a.g, n_);
        ambXp('boeren', 6);
        if (goud_) stuur('melding', 'Gouden oogst!');
        if (perk('boeren', 8)) krijgStof('hout', 2);
        S.akkers[i] = null;
        werkAkker(i);
        sfx('oogst');
        stoot(v3(d.x, d.y + 0.8, d.z), 16, [parseInt(VOEDSEL[a.g][1].slice(1), 16), K.CREAM], 4, 5);
        getal(v3(d.x, d.y + 1.5, d.z), `+${n_} ${VOEDSEL[a.g][0].toLowerCase()}`, 'genees');
        bewaar();
      },
    });
    akkers.push(d);
    werkAkker(i);
  }
}
// de akkers liggen op het boerderijvlot: vier naast elkaar, drie rijen
const akkerPlek = i => {
  const v = vlotPlek('boerderij');
  return [v.x - 4.6 + (i % 4) * 3.1, v.y + 0.02, v.z - v.d / 2 + 6.5 + Math.floor(i / 4) * 3.2];
};
const verplaats = (d, x, y, z) => {
  if (!d) return;
  d.x = x;
  d.y = y;
  d.z = z;
  d.pos.set(x, y, z);
  if (d.mesh) d.mesh.position.set(x, y, z);
};
op('eilandGroeit', () => {
  akkers.forEach((d, i) => verplaats(d, ...akkerPlek(i)));
  if (visDing) {
    const v = vlotPlek('steiger');
    verplaats(visDing, v.x + 2, v.y, v.z + 1);
  }
  for (const id of ['boerderij', 'steiger']) if (bouwsels[id]) tekenGebouw(id);
});
let visDing = null;
const rijp = a => (S.expedities || 0) >= a.klaar;
function werkAkker(i) {
  const d = akkers[i],
    a = S.akkers[i];
  if (!d) return;
  d.mesh.geometry = !a ? M_AKKER : plant(parseInt(VOEDSEL[a.g][1].slice(1), 16), rijp(a));
}
export function zaai(i, g) {
  sfx('oogst', { toon: -5 });
  S.akkers[i] = { g, klaar: (S.expedities || 0) + Math.max(1, VOEDSEL[g][2] - (perk('boeren', 5) ? 1 : 0)) };
  werkAkker(i);
  ambXp('boeren', 2);
  sfx('klik');
  bewaar();
}
// ---- de mijn: aders die na elke expeditie weer vol zitten
const aders = [],
  M_ADER = kl =>
    vorm([
      [doos(1.6, 1.1, 1.3), 0x6b5a52],
      [doos(0.5, 0.5, 0.5, -0.4, 0.8, 0.3), kl],
      [doos(0.4, 0.4, 0.4, 0.4, 0.5, 0.5), kl],
      [doos(0.35, 0.35, 0.35, 0.1, 1.0, -0.2), kl],
    ]),
  M_LEEG = vorm([[doos(1.6, 0.5, 1.3), 0x6b5a52]]);
function zetAders() {
  if (!S.stad.bewoners.borin) return;
  S.aders ||= {};
  const n = 2 + geb('mijn'),
    [mx, mz] = GEBOUWEN.mijn[2];
  for (let i = aders.length; i < n; i++) {
    const h = 0.9 + i * 0.95,
      x = mx - 4 + Math.cos(h) * (3.5 + (i % 2) * 1.6),
      z = mz - 2 + Math.sin(h) * (3.5 + (i % 2) * 1.6),
      y = hoogte(x, z);
    const soort = () => (i >= 5 && geb('mijn') >= 4 ? 'kristal' : i >= 2 && geb('mijn') >= 2 ? 'ijzer' : 'steen'),
      vol = () => (S.aders[i] ?? -1) < (S.expedities || 0);
    const d = ding({
      id: 'ader' + i,
      x,
      z,
      y,
      model: M_LEEG,
      r: 2.2,
      bots: 0.7,
      tekst: () =>
        vol()
          ? 'Hak ' + { steen: 'steen', ijzer: 'ijzererts', kristal: 'kristal' }[soort()]
          : 'Leeg. Na een expeditie zit hij weer vol',
      als: () => !G.kerker,
      doe: () => {
        if (!vol()) return stuur('melding', 'Hier zit niets meer in. Ga eerst op expeditie');
        const s = soort(),
          n_ = opbrengst('mijnen', s === 'kristal' ? 1 : rnd(3, 6)) * (perk('mijnen', 5) ? 2 : 1);
        krijgStof(s, n_);
        if (perk('mijnen', 3) && Math.random() < 0.15) {
          krijgStof('kristal', 1);
          stuur('melding', 'Er zat een kristal in!');
        }
        if (perk('mijnen', 8) && Math.random() < 0.06) {
          const rl = willekeurigRelikwie(S.level);
          if (inTas(rl)) stuur('banier', 'SCHAT IN DE ROTS', rl.naam + ': ' + rl.tekst, 6);
        }
        S.aders[i] = S.expedities || 0;
        ambXp('mijnen', s === 'steen' ? 5 : 8);
        d.mesh.geometry = M_LEEG;
        sfx('hak');
        stuur('schud', 0.12);
        stoot(v3(x, y + 0.9, z), 16, [0x8d93a6, 0xc9d2e3, K.CREAM], 5, 5);
        getal(v3(x, y + 1.6, z), `+${n_} ${s}`, 'genees');
        bewaar();
      },
    });
    d.ververs = () => {
      d.mesh.geometry = vol() ? M_ADER({ steen: 0x8d93a6, ijzer: 0xc9d2e3, kristal: 0xf9b3d5 }[soort()]) : M_LEEG;
    };
    aders.push(d);
  }
  for (const d of aders) d.ververs();
}
// ---- vissen
// aas: zoveel worpen heb je tot je volgende expeditie
export const aasMax = () => 6 + 2 * geb('steiger') + (perk('vissen', 5) ? 4 : 0);
export const aas = () => (S.aasOp === (S.expedities || 0) ? (S.aas ?? aasMax()) : aasMax());
export function visVangst(goed) {
  // goed: 0 mis, 1 raak, 2 precies in het midden
  if (aas() <= 0) return null;
  S.aas = aas() - 1;
  S.aasOp = S.expedities || 0;
  if (!goed) {
    sfx('visMis');
    return null;
  }
  const L = geb('steiger'),
    x = Math.random() + (goed === 2 ? 0.25 : 0) + L * 0.03,
    soort = x > 1.05 ? 'goudvis' : x > 0.7 ? 'snoek' : x > 0.12 ? 'voorn' : 'laars',
    n = soort === 'laars' ? 1 : opbrengst('vissen', goed === 2 ? 2 : 1) * (perk('vissen', 3) && Math.random() < 0.3 ? 2 : 1);
  if (perk('vissen', 8) && goed === 2 && Math.random() < 0.12) {
    if (Math.random() < 0.3) {
      const rl = willekeurigRelikwie(S.level);
      if (krijgItem(rl)) {
        ambXp('vissen', 15);
        sfx('buitEpisch');
        bewaar();
        return ['schat', rl.naam];
      }
    }
    const g = 40 + S.level * 12;
    S.goud += g;
    ambXp('vissen', 10);
    sfx('buitEpisch');
    bewaar();
    return ['kistje', g];
  }
  krijgEten(soort, n);
  ambXp('vissen', soort === 'goudvis' ? 12 : soort === 'laars' ? 1 : 5);
  sfx(soort === 'goudvis' ? 'buitEpisch' : 'visBeet');
  bewaar();
  return [soort, n];
}
// ---- koken: [naam, wat erin gaat, wat het doet (zegens voor één expeditie), vanaf keukenniveau, grap]
export const RECEPTEN = {
  brood: ['Boerenbrood', { tarwe: 3 }, { leven: 1 }, 1, 'Vult. Meer kun je er niet van zeggen.'],
  stamppot: ['Wortelstamppot', { wortel: 3, tarwe: 1 }, { schade: 1 }, 1, 'Oma Griet zweert erbij.'],
  vissoep: ['Vissoep', { voorn: 2, wortel: 2 }, { haast: 1, snel: 1 }, 2, 'Met graten, voor de beleving.'],
  pompoensoep: ['Pompoensoep', { pompoen: 2, tarwe: 2 }, { leven: 2 }, 2, 'Oranje. Heel oranje.'],
  bananenbrood: [
    'Bananenbrood',
    { banaan: 2, tarwe: 2 },
    { botto: 1, krit: 1 },
    3,
    'Botto eet niet. Hij kijkt er wel graag naar.',
  ],
  snoekbaars: ['Gebakken snoek', { snoek: 2, peper: 1 }, { schade: 2, brand: 1 }, 4, 'Pittig. Je zweet ervan en je zwaard ook.'],
  feestmaal: [
    'Feestmaal',
    { goudvis: 1, pompoen: 2, maanbes: 2 },
    { leven: 2, schade: 2, krit: 1, snel: 1 },
    5,
    'Hier krijg je een buikje van. Een machtig buikje.',
  ],
  laarssoep: ['Laarzensoep', { laars: 2 }, { doorn: 1 }, 1, 'Smaakt naar spijt. Wie jou bijt krijgt er ook spijt van.'],
};
export function kook(id) {
  const r = RECEPTEN[id];
  if (!Object.entries(r[1]).every(([n, a]) => eten(n) >= a)) return false;
  for (const [n, a] of Object.entries(r[1])) S.eten[n] -= a;
  if (perk('koken', 5) && S.maaltijd && S.maaltijd !== id) S.maaltijd2 = S.maaltijd;
  S.maaltijd = id;
  ambXp('koken', 8);
  sfx('drankje');
  bewaar();
  return true;
}
// ---- smeden: uitrusting versterken
export const versterkMax = () => geb('smederij') + (perk('smeden', 8) ? 1 : 0);
export const versterkKost = it => {
  const p = (it.plus || 0) + 1;
  return {
    goud: Math.round((25 * p * p + it.ilvl * 6 * p) * (perk('smeden', 3) ? 0.75 : 1)),
    [p >= 4 ? 'kristal' : p >= 2 ? 'ijzer' : 'steen']: p >= 4 ? p - 2 : 4 * p,
  };
};
export function versterk(it) {
  it.plus = Math.min(versterkMax(), (it.plus || 0) + (perk('smeden', 5) && Math.random() < 0.25 ? 2 : 1));
  ambXp('smeden', 6 + 2 * it.plus);
  sfx('zwaardRaak');
  stuur('stats');
  stuur('uiterlijk');
  bewaar();
}

export function richtBouwIn() {
  if (S.v < 2) return;
  S.stad.gebouwen ||= {};
  S.eten ||= {};
  S.ambacht ||= {};
  for (const id in GEBOUWEN) tekenGebouw(id);
  zetAkkers();
  zetAders();
  const sv = vlotPlek('steiger');
  visDing = ding({
    id: 'vissen',
    x: sv.x + 2,
    z: sv.z + 1,
    y: sv.y,
    r: 4.5,
    tekst: () => (geb('steiger') ? 'Ga vissen' : 'Hier kun je vissen als je een hengelhut hebt (bouwen bij Jaimy)'),
    als: () => !G.kerker,
    doe: () => (geb('steiger') ? stuur('visScherm') : stuur('melding', 'Vraag Jaimy om het visvlot in te richten')),
  });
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
    getal(v3(pos.x, pos.y + 2.2, pos.z), RUNEN[t][0] + '!', 'krit');
    sfx('rune');
    stoot(v3(pos.x, pos.y + 1, pos.z), 16, [K.BUBBLEGUM, K.ZON, K.CREAM], 5, 7);
  });
}
// na elke expeditie: akkers groeien, aders zitten weer vol
op('expeditieEinde', () => {
  akkers.forEach((d, i) => werkAkker(i));
  for (const d of aders) d.ververs();
});
op('bewonerVrij', () =>
  setTimeout(() => {
    zetAkkers();
    zetAders();
  }, 100),
);
op('maaltijdOp', id => {
  const r = RECEPTEN[id];
  if (!r || !S.run) return;
  const eet = rr => {
    for (const [z, n] of Object.entries(rr[2]))
      S.run.zegens[z] = (S.run.zegens[z] || 0) + n * (perk('koken', 8) && (z === 'leven' || z === 'schade') ? 2 : 1);
  };
  eet(r);
  if (perk('koken', 3)) S.run.zegens.leven = (S.run.zegens.leven || 0) + 1;
  if (S.maaltijd2 && RECEPTEN[S.maaltijd2]) {
    eet(RECEPTEN[S.maaltijd2]);
    S.maaltijd2 = null;
  }
  stuur('stats');
  setTimeout(() => stuur('melding', 'Je hebt goed gegeten: ' + r[0]), 3500);
});
