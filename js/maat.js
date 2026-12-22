// Botto groeit mee: eigen level, een klasse, onderdelen, gedrag dat je instelt, jullie band, zijn wensen, zijn geheugen en zijn logboek.

import { BOTTO_KLASSEN } from './inhoud/bottoklassen.js';
import { stuur, op, kies } from './basis.js';
import { G, S, bewaar, geb, Z, krijgStof, kanTalent, kiesTalent } from './staat.js';
import { xpVijand } from './inhoud/niveaus.js';
import { BOOM } from './inhoud/talenten.js';
import { sfx } from './geluid.js';
import { DELEN } from './inhoud/bottodelen.js';
import { WENSEN } from './inhoud/bottowensen.js';
import { KAMERZIN, GEHEUGEN, LOG } from './inhoud/bottozinnen.js';

export const B = () => {
  const b = (S.botto ||= {});
  b.lvl ||= 1;
  b.xp ||= 0;
  b.deel ||= {};
  b.gedrag ||= { houding: 'aanval', doel: 'mijn', kracht: 'altijd' };
  b.band ||= { lvl: 1, xp: 0 };
  b.geheugen ||= 0;
  b.log ||= [];
  return b;
};
export const bottoGrens = () => 5 + 5 * geb('werkplaats');
export const bottoXpNodig = L => 60 + 45 * L + 6 * L * L;
// Botto geeft zijn eigen punten uit: hij kiest zelf iets dat hij kan leren en vertelt wat het geworden is
export function bottoKiest() {
  const b = B(),
    gekozen = [];
  for (let i = 0; i < 30 && (b.punten || 0) > 0; i++) {
    const kan = (BOOM[S.klasse] || []).filter(t => t.id.startsWith('b_') && kanTalent(t));
    if (!kan.length) break;
    const t = kies(kan);
    if (kiesTalent(t)) gekozen.push(t.naam);
  }
  if (gekozen.length) {
    bewaar();
    sfx('vaardigheid', { toon: 7 });
    stuur(
      'bottoZegt',
      kies(['Ik heb gekozen', 'Na lang nadenken (drie tellen) werd het', 'Ik nam']) +
        ' ' +
        gekozen.join(' en ') +
        '. ' +
        kies(['Geen idee wat het doet, maar het klonk goed.', 'Ik voel me nu al slimmer.', 'Goede keuze van mij, vind ik zelf.']),
    );
  }
  return gekozen;
}
export function bottoXp(n) {
  const b = B();
  if (b.lvl >= bottoGrens()) return;
  b.xp += Math.round(n);
  while (b.lvl < bottoGrens() && b.xp >= bottoXpNodig(b.lvl)) {
    b.xp -= bottoXpNodig(b.lvl);
    b.lvl++;
    b.punten = (b.punten || 0) + 1;
    sfx('vaardigheid', { toon: 5 });
    setTimeout(() => {
      if (b.zelfKiezen) bottoKiest();
      else
        stuur(
          'bottoZegt',
          kies([
            'Ik heb een punt gekregen! Mag ik zelf kiezen wat ik ermee doe? Dat kan in mijn scherm.',
            'Een eigen punt. Van mij. Mag ik hem zelf uitgeven? Zeg het in mijn scherm.',
          ]),
        );
    }, 4200);
    stuur(
      'bottoZegt',
      b.lvl === 10
        ? 'Level 10! In de werkplaats mag ik kiezen wat ik word. Ik twijfel tussen alles.'
        : kies([
            'Ik ben een level gestegen. Ik voel me precies hetzelfde.',
            'Level erbij! Mijn schroeven zitten ineens strakker.',
            'Kijk mij. Groeien. Als een plant, maar dan van blik.',
          ]),
    );
    stuur(
      'banier',
      'BOTTO LEVEL ' + b.lvl,
      b.lvl >= bottoGrens() ? 'Verder kan pas met een betere werkplaats.' : '6% meer schade.',
      3.5,
    );
  }
}
export const deel = id => B().deel[id] || 0;
export const bottoSchade = () => {
  const b = B();
  return (
    (1 + 0.06 * (b.lvl - 1)) *
    (1 + 0.12 * deel('kern')) *
    (1 + 0.1 * geb('werkplaats')) *
    (BOTTO_KLASSEN[b.klasse]?.schade || 1) *
    (1 + 0.6 * Z('botto')) *
    (G.speler?.stats.effecten.r_hanger ? 1.4 : 1) *
    (1 + 0.02 * (b.band.lvl - 1))
  );
};
export const deelKost = id => {
  const L = deel(id);
  return { goud: 40 * (L + 1) * (L + 1), onderdeel: 2 + 2 * L, [DELEN[id][2][L]]: 5 + 5 * L };
};
export function bandXp(n) {
  const b = B().band;
  b.xp += n;
  while (b.xp >= 30 * b.lvl) {
    b.xp -= 30 * b.lvl;
    b.lvl++;
    sfx('levelOp', { toon: 4 });
    stuur(
      'banier',
      'JULLIE BAND: ' + b.lvl,
      b.lvl === 3 ? 'Nieuw: spring vlak bij Botto en hij gooit je extra hoog.' : 'Botto en jij doen samen 2% meer schade.',
      4.5,
    );
  }
}
op('expeditieStart', m => {
  const id = kies(Object.keys(WENSEN)),
    w = WENSEN[id];
  S.run.wens = { id, n: 0, doel: id === 'snel' ? 4 + m.kamers : w[1], klaar: false };
  setTimeout(() => {
    if (S.run) stuur('bottoZegt', `Mijn wens: ${w[0](S.run.wens.doel).toLowerCase()}. ${w[2]}`);
  }, 6000); /* alleen in zijn ballon: de wens staat al rechts bij het doel */
});
function telWens(id, n = 1) {
  const w = S.run && S.run.wens;
  if (!w || w.klaar || w.id !== id) return;
  w.n += n;
  if (w.n >= w.doel) wensKlaar();
}
function wensKlaar() {
  const w = S.run.wens;
  w.klaar = true;
  krijgStof('onderdeel', 2);
  bandXp(12);
  sfx('questKlaar', { toon: 5 });
  stuur('banier', 'BOTTO IS BLIJ', 'Wens vervuld: 2 onderdelen en jullie band groeit.', 4);
  stuur(
    'bottoZegt',
    kies([
      'Ja! Precies zoals ik het wilde.',
      'Mijn dag kan niet meer stuk. Mijn antenne wel.',
      'Dank je. Dit schrijf ik in mijn logboek.',
    ]),
  );
}
export const wensTekst = () => {
  const w = S.run && S.run.wens;
  if (!w) return '';
  return w.klaar
    ? 'Botto: wens vervuld'
    : 'Botto: ' + WENSEN[w.id][0](w.doel).toLowerCase() + (w.doel > 1 && w.id !== 'snel' ? ` (${w.n}/${w.doel})` : '');
};
let vorigeZin = '';
op('kamer', k => {
  const l = KAMERZIN[k.type];
  if (!l || Math.random() > 0.4) return;
  const z = l.filter(x => x !== vorigeZin);
  vorigeZin = kies(z);
  setTimeout(() => {
    if (S.run) stuur('bottoZegt', vorigeZin);
  }, 2600);
});
op('kratOpen', () => telWens('krat'));
op('salto', () => telWens('salto'));
op('kamerSchoon', k => {
  if (k.soort === 'gevecht' && !k.pijn) telWens('heel');
});
op('gedood', (soort, v) => {
  if (S.run && !v.hulpje && !v.def.pop) bottoXp(xpVijand(v.lvl) * (v.def.baas ? 5 : 0.5));
});
export function vindGeheugen() {
  const b = B();
  if (b.geheugen >= GEHEUGEN.length) return false;
  b.geheugen++;
  bandXp(8);
  sfx('geheugen');
  stuur('banier', `GEHEUGENKAART ${b.geheugen} VAN ${GEHEUGEN.length}`, GEHEUGEN[b.geheugen - 1], 9);
  stuur('bottoZegt', 'Wacht. Dat is van mij. Dat weet ik weer!');
  return true;
}
op('expeditieEinde', u => {
  if (!u.m || !LOG[u.soort]) return;
  const b = B();
  b.log.unshift(`Expeditie ${S.expedities}: ${u.m.naam}. ${kies(LOG[u.soort])}`);
  b.log.length = Math.min(b.log.length, 10);
  if (u.soort === 'klaar') bandXp(6);
  if (S.run === null && u.wens && u.wens.id === 'snel' && !u.wens.klaar && u.soort === 'klaar' && u.minuten <= u.wens.doel) {
    krijgStof('onderdeel', 2);
    bandXp(12);
    setTimeout(() => stuur('melding', 'Botto: op tijd thuis! 2 onderdelen erbij.'), 2500);
  }
  bewaar();
});
op('geheugenkaart', () => {
  if (!vindGeheugen()) krijgStof('onderdeel', 1);
});
