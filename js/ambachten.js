// Boeren, mijnen, vissen, koken en smeden. De gewassen en recepten staan in js/inhoud/ambachten.js.

import { vorm, doos, kegel } from './render.js';
import { K, rnd, stuur, op, kies } from './basis.js';
import { hoogte } from './wereld/land.js';
import { G, S, bewaar, krijgStof, geb, krijgItem, inTas } from './staat.js';
import { vlotPlek } from './schildpad.js';
import { ding } from './dingen.js';
import { stoot, v3, getal } from './spel/effecten.js';
import { sfx } from './geluid.js';
import { willekeurigRelikwie } from './inhoud/uitrusting.js';
import { GEBOUWEN } from './inhoud/gebouwen.js';
import { AMBACHT, PERKS, VOEDSEL, RECEPTEN } from './inhoud/ambachten.js';

export const ambLvl = a => S.ambacht?.[a]?.lvl || 1;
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
export const eten = n => (S.eten && S.eten[n]) || 0;
export function krijgEten(n, a = 1) {
  S.eten ||= {};
  S.eten[n] = (S.eten[n] || 0) + a;
}

// ---- akkers
export const akkers = [],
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
export function zetAkkers() {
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
export const akkerPlek = i => {
  const v = vlotPlek('boerderij');
  return [v.x - 4.6 + (i % 4) * 3.1, v.y + 0.02, v.z - v.d / 2 + 6.5 + Math.floor(i / 4) * 3.2];
};
export const verplaats = (d, x, y, z) => {
  if (!d) return;
  d.x = x;
  d.y = y;
  d.z = z;
  d.pos.set(x, y, z);
  if (d.mesh) d.mesh.position.set(x, y, z);
};
export let visDing = null;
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
export function zetAders() {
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

export function richtAmbachtenIn() {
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
