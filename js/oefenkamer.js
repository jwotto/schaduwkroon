// De oefenkamer: alle bewegingen op een rij, met aan het eind een gevecht. Plus het in- en uitgaan van een kerker.
import { stuur } from './basis.js';
import { hoogte } from './wereld/land.js';
import { platform } from './wereld/bouwen.js';
import { bouw } from './wereld/stukken.js';
import { bouwKerker } from './wereld/plattegrond.js';
import { P } from './plekken.js';
import { G, S } from './staat.js';
import { plek, herstelKerker } from './vijanden/maken.js';
import { zetSpeler } from './spel/held.js';
import { wisGevaren } from './spel/gevaar.js';
import { wisProjectielen } from './spel/projectielen.js';
import { sfx } from './geluid.js';
import { ding, werkers, kist, MODEL as M } from './dingen.js';

// ------------------------------------------------------------------ de oefenkamer: alle bewegingen op een rij, met aan het eind een gevecht
const OEFEN_KAART = (() => {
  const rijen = [];
  for (let j = 0; j < 11; j++) {
    let s = '';
    for (let i = 0; i < 48; i++) {
      const merk = {
        '1,5': 'I',
        '6,3': 'p',
        '6,5': 'p',
        '6,7': 'p',
        '40,3': 'g',
        '42,6': 'g',
        '44,4': 'g',
        '45,2': 's',
        '45,8': 's',
        '41,8': 'z',
        '46,5': 'K',
      }[i + ',' + j];
      s +=
        j === 0 || j === 10 || i === 0 || i === 47
          ? '#'
          : i === 9 || i === 13 || i === 14 || (i >= 31 && i <= 36)
            ? ' '
            : merk || '.';
    }
    rijen.push(s);
  }
  return rijen;
})();
function bouwOefen(ox, oz, y) {
  const cx = i => ox + i * 4 + 2,
    cz = j => oz + j * 4 + 2,
    mid = cz(5),
    MINT = 0x7fd6b0,
    STEEN_ = 0x8f7fc0,
    ZON_ = 0xf2c14e,
    PAARS = 0x9a6bff;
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
  platform(cx(32), y, mid, 4, 4, PAARS, {
    h: 0.7,
    los: true,
    werk: (b, t) => b.zetPos(b.x0, b.y0, b.z0 + Math.sin(t * 0.9) * 7),
  });
  platform(cx(33.5), y + 0.6, mid, 3.4, 3.4, MINT, { h: 0.7, rand: true });
  platform(cx(35) + 1, y + 1.2, mid, 4, 4, PAARS, {
    h: 0.7,
    los: true,
    werk: (b, t) => b.zetPos(b.x0 + Math.sin(t * 0.8) * 2.6, b.y0 + Math.sin(t * 0.8 + 1) * 1.2, b.z0),
  });
  platform(cx(33.5), y, mid + 12, 3, 3, 0xf9b3d5, { h: 0.7, veer: 19 }); // een veer, voor wie valt en het nog eens wil
  ding({
    id: 'oefen_klasse',
    x: cx(3),
    z: cz(2),
    y,
    plaatje: 'hendel',
    maat: 1.9,
    scherp: 2,
    tekst: 'Probeer een andere klasse',
    r: 3,
    doe: () => stuur('trainer', 'klasse'),
  });
  // uitleg per stuk, met de knoppen die jij hebt ingesteld
  const UITLEG = [
    [1, 'OEFENKAMER', k => `Sla de poppen: ${k('vuur')} aanval, ${k('vuur2')} tweede aanval. ${k('vast')} zet een vijand vast.`],
    [8, 'SPRINGEN', k => `${k('spring')} springen, in de lucht nog een keer.`],
    [11, 'LANGE SPRONG', k => `Ren, houd ${k('buk')} vast en druk ${k('spring')}: laag en ver.`],
    [15, 'BUKKEN EN GLIJDEN', k => `Houd ${k('buk')} vast om te bukken. Tik ${k('buk')} tijdens het rennen om te glijden.`],
    [
      19,
      'RANDEN',
      k =>
        `Een lichte rand kun je vastpakken. ${k('spring')} of ertegenaan duwen is erop klimmen. In de lucht geeft ${k('rol')} een sprint.`,
    ],
    [25, 'MUURSPRONG', k => `Links in de schacht: spring tegen de muur en druk ${k('spring')}, steeds naar de andere muur.`],
    [
      30,
      'BEWEGENDE PLATFORMS',
      k => `Wacht op het goede moment. In de lucht is ${k('buk')} een grondstamp, meteen daarna springen gaat extra hoog.`,
    ],
    [
      37,
      'VECHTEN',
      k =>
        `${k('speciaal')} verdedigen, precies op tijd is een tegenstoot. ${k('rol')} met de stick opzij is een zijsprong, vooruit een rol.`,
    ],
  ];
  let stuk = -1;
  werkers.push(() => {
    if (G.kerker !== 'oefen') {
      stuk = -1;
      return;
    }
    const i = (G.speler.pos.x - ox) / 4;
    let nu = -1;
    UITLEG.forEach((u, n) => {
      if (i >= u[0]) nu = n;
    });
    if (nu !== stuk && nu >= 0) {
      stuk = nu;
      stuur('uitleg', UITLEG[nu][1], UITLEG[nu][2]);
    }
  });
}
const KERKERS = {
  oefen: {
    naam: 'De Oefenkamer',
    lvl: 1,
    baas: 'geen',
    baasBuit: [],
    lucht: 0x1c2233,
    muurHoog: 7,
    kleuren: { vloer: [0x4d5878, 0x465070], muur: 0x2c3350, rand: 0x7f8bb5 },
    legenda: { p: 'oefenpop', g: 'goblin', s: 'goblinboog', z: 'everzwijn' },
    mini: null,
    kaart: OEFEN_KAART,
    extra: bouwOefen,
  },
};
export const kerkers = KERKERS;
export function inKerker(naam) {
  const k = KERKERS[naam];
  if (!G.kerker) k.terug = G.speler.pos.clone();
  G.kerker = naam;
  G.vastDoel = null;
  wisGevaren();
  wisProjectielen();
  herstelKerker(naam);
  const p = k.start;
  zetSpeler(p[0] + 3.5, p[1] + 3.5, k.y);
  stuur('makkerBij', p[0] + 5, k.y, p[1] + 3.5);
  G.cam.yaw = 0.8;
  G.cam.pitch = 0.45;
  S.rustKerker = naam;
  stuur('kerkerIn', naam, k);
  sfx('deur');
}
export function uitKerker() {
  const naam = G.kerker;
  if (!naam) return;
  G.kerker = null;
  S.rustKerker = null;
  wisGevaren();
  wisProjectielen();
  const p = [KERKERS[naam].terug?.x ?? P.dorp[0] + 2, KERKERS[naam].terug?.z ?? P.dorp[1] + 6];
  G.vastDoel = null;
  zetSpeler(p[0], p[1]);
  stuur('makkerBij', p[0] + 1.5, hoogte(p[0], p[1]), p[1] + 1.5);
  stuur('kerkerUit', naam);
  sfx('teleport');
}
export function bouwOefenkamer() {
  let nr = 4; // de oefenkamer ligt ver van het eiland, op haar vaste plek
  for (const [naam, k] of Object.entries(KERKERS)) {
    const ox = 760 + nr * 300,
      oz = -60,
      K_ = bouwKerker({
        x: ox,
        z: oz,
        y: 10,
        kaart: k.kaart,
        kleuren: k.kleuren,
        lucht: k.lucht,
        naam: k.naam,
        muurHoog: k.muurHoog,
      });
    nr++;
    const m = K_.merken,
      y = K_.y;
    k.y = y;
    k.start = m.I[0];
    k.check = null;
    k.gebied = K_.gebied;
    for (const [c, lijst] of Object.entries(m))
      for (const [x, z] of lijst) {
        if (k.legenda[c])
          plek(k.legenda[c], x, z, k.lvl + (Math.random() < 0.4 ? 1 : 0), { kerker: naam, y: y + 1, extra: { kerkerVan: naam } });
        else if (c === 'K') kist(naam + x + '_' + z, x, z, y, k.lvl + 1);
        else if (c === 'I')
          ding({
            id: 'uit_' + naam,
            x,
            z,
            y,
            plaatje: 'portaal',
            maat: 4.4,
            scherp: 3,
            tekst: 'Verlaat de kerker',
            r: 2.6,
            doe: uitKerker,
          });
      }
    if (k.extra) k.extra(ox, oz, y);
    // fakkels langs de muren (alleen voor de sfeer)
    k.kaart.forEach((rij, j) => {
      for (let i = 0; i < rij.length; i++)
        if (rij[i] === '.' && (i * 7 + j * 13) % 11 === 0 && (rij[i - 1] === '#' || rij[i + 1] === '#'))
          bouw(900, 0, M.fakkel.clone().translate(ox + i * 4 + (rij[i - 1] === '#' ? 0.4 : 3.6), y, oz + j * 4 + 2));
    });
  }
}
