// Het ballonnetje van Botto: wanneer hij uit zichzelf iets zegt.

import { K, rnd, kies, stuur, op } from '../basis.js';
import { G, T } from '../staat.js';
import { stoot, v3 } from '../spel/effecten.js';
import { sfx } from '../geluid.js';
import { I } from '../invoer.js';
import { LIJN } from './zinnen.js';

let stilT = 0,
  laatsteZin = -99;
const PADTAAL = [
  [/\(K\)/g, '(Start, dan Krachten)'],
  [/onder de K\b/g, 'bij Krachten in het menu'],
  [/\(Tab\)/g, '(Start, dan Tas)'],
  [/\(M\)/g, '(Start, dan Kaart)'],
  [/\(Enter\)/g, '(View-knop vasthouden)'],
  [/\(H\)/g, '(linkerstick indrukken)'],
  [/met shift/gi, 'met B'],
  [/\bshift\b/gi, 'B'],
];
let vorigeZin = '',
  vorigeZinT = -99;
export function zeg(tekst, lang) {
  const b = G.botto;
  if (!b) return;
  if (tekst === vorigeZin && G.tijd - vorigeZinT < 30) return;
  vorigeZin = tekst;
  vorigeZinT = G.tijd; // dezelfde zin niet twee keer achter elkaar
  if (I.soort === 'pad' && !lang) for (const [re, nieuw] of PADTAAL) tekst = tekst.replace(re, nieuw);
  b.praatT = 1.4 + tekst.length * 0.03;
  laatsteZin = G.tijd;
  stuur('bottoZegt', tekst, lang);
  sfx('botto', { vol: 0.5, toon: rnd(-3, 5) });
}
export function zegSoms(l, kans) {
  if (Math.random() < kans && G.tijd - laatsteZin > 7) zeg(kies(l));
}
let wasGevecht = false;
export function praatjes(dt, gevecht) {
  const b = G.botto;
  if (b.neer) return;
  if (gevecht && !wasGevecht) zegSoms(LIJN.gevecht, 0.3);
  wasGevecht = gevecht;
  stilT += dt;
  if (gevecht || G.speler.loopt) stilT = Math.min(stilT, 40);
  if (stilT > 75) {
    stilT = 0;
    const h = hintNu && hintNu();
    if (h && Math.random() < 0.6) zeg(gok(h));
    else zeg(kies(LIJN.stil));
  }
}
export let hintNu = null,
  staatNu = null;
// Botto speelt dat hij het ook niet weet: een hint klinkt als een vermoeden
export const gok = h =>
  kies(['Ik gok maar wat hoor. ', 'Volgens mij zit het zo. ', 'Als ik het goed begrepen heb... ', 'Wild idee. ']) + h;
export function koppelBotto(o) {
  hintNu = o.hint;
  staatNu = o.staat;
}
op('schatgoblin', () =>
  zeg(
    kies([
      'Die goblin heeft een zak goud! Pak hem voor hij weg is!',
      'Een schatgoblin! Schieten, schieten!',
      'Zag je dat? Die rent weg met een zak vol goud.',
    ]),
  ),
);
op('kampioen', v => {
  if (G.tijd - laatsteZin > 5)
    zeg(
      kies([
        'Die is groter dan de rest. En hij heeft een naam. Dat is nooit goed.',
        `Een ${v.naam}! Zou die betere spullen laten vallen?`,
        'Oei, een kampioen. Rustig aan, blijven bewegen.',
      ]),
    );
});
op('reeks', n => {
  if (n === 4) zegSoms(['Je bent op dreef!', 'Vier op een rij. Ik tel mee.', 'Niet stoppen nu!'], 0.8);
});
op('mijlpaal', () =>
  setTimeout(
    () =>
      zegSoms(
        [
          'Je wordt hier echt beter in. Dat zie ik zelfs.',
          'Hé, dat blijft voor altijd. Handig!',
          'Ik schrijf het op in mijn logboek.',
        ],
        0.7,
      ),
    2500,
  ),
);
op('kistOpen', () =>
  zegSoms(['Een kist! Ik hou van kisten.', 'Wat zit erin, wat zit erin?', 'Zie je wel dat rondkijken loont.'], 0.6),
);
op('scherf', n =>
  setTimeout(
    () =>
      zeg(
        kies([
          'Kijk dan! Het schild groeit dicht en het eiland wordt breder. Dat hebben WIJ gedaan.',
          'Hoor je dat? Dobber bromt. Volgens mij is hij blij.',
          'Dobber heeft weer een plaat terug. Volgens mij zijn we hier goed in.',
        ]),
      ),
    3500,
  ),
);
op('baasBegin', v => {
  setTimeout(() => zeg(kies(LIJN.baas)), 1800);
});
op('baasEind', (v, dood) => {
  if (dood)
    setTimeout(() => stuur('bottoOpmerking', `Jantje heeft zojuist de baas ${v.def.naam} verslagen.`, LIJN.baasDood), 1200);
});
op('level', L =>
  setTimeout(() => {
    if (G.tijd - laatsteZin > 4) zeg(kies(LIJN.level));
  }, 1500),
);
op('buit', o => {
  if (o.item && o.item.z >= 3) setTimeout(() => zeg(kies(LIJN.episch)), 600);
});
op('bottoZeg', t => zeg(t));
op('gedood', (soort, v) => {
  const b = G.botto;
  if (b && T('b_overuren') && !v.def.pop && !v.def.dier) {
    b.overTot = G.tijd + 4;
    stoot(v3(b.pos.x, b.pos.y + 2, b.pos.z), 6, K.ZON, 3, 3);
  }
});
op('gedood', (soort, v) => {
  if (
    !v.def.pop &&
    !v.def.dier &&
    !v.def.baas &&
    !G.vijanden.some(w => !w.dood && w !== v && (w.staat === 'jaag' || w.staat === 'aanval'))
  )
    zegSoms(LIJN.winst, 0.22);
});
