// Botto groeit mee: eigen level, een skilltree, gedrag dat je instelt, jullie band, zijn wensen, zijn geheugen en zijn logboek.

import { K, stuur, op, kies } from '../basis.js';
import { G, S, T, bewaar, geb, kanTalent, kiesTalent, boomVan, sterksteTak, factor } from '../staat.js';
import { xpVijand } from '../inhoud/niveaus.js';
import { BOMEN, meldBoom } from '../inhoud/klassen/index.js';
import { bronnen } from '../werking.js';
import { sfx } from '../geluid.js';
import { stoot } from '../spel/effecten.js';
import { BOTTO_TAKKEN } from './takken.js';
import { WENSEN } from './wensen.js';
import { KAMERZIN, GEHEUGEN, LOG } from './verhaal.js';

export const B = () => {
  const b = (S.botto ||= {});
  b.lvl ||= 1;
  b.xp ||= 0;
  b.punten ??= b.lvl; // een punt per level, ook het eerste
  b.gedrag ||= { houding: 'aanval', doel: 'mijn', kracht: 'altijd' };
  b.band ||= { lvl: 1, xp: 0 };
  b.geheugen ||= 0;
  b.log ||= [];
  return b;
};
// zijn skilltree: de punten en het level zijn van hem, en zijn klappers gaan wat eerder open
meldBoom('botto', {
  takken: BOTTO_TAKKEN,
  talenten: BOTTO_TAKKEN.flatMap(t => t.talenten),
  pot: {
    klapper: [10, 16, 22],
    van: ' van Botto',
    get level() {
      return B().lvl;
    },
    get punten() {
      return B().punten;
    },
    set punten(n) {
      B().punten = n;
    },
  },
});
// waar de meeste punten zitten, dat is hij: tank, healer of schade
export const bottoRol = () => sterksteTak('botto', 1);
// een oude spelstand (voor 22 december 2026): zijn punten terug, en zijn onderdelen worden ervaring
op('oudeBoom', S => {
  const b = (S.botto ||= {});
  b.lvl ||= 1;
  b.punten = b.lvl;
  b.xp = (b.xp || 0) + 20 * (S.voorraad.onderdeel || 0);
  delete b.deel;
  delete b.klasse;
  delete S.voorraad.onderdeel;
});
// jullie band: samen 2% meer schade per niveau, en vanaf 3 gooit hij je omhoog als je vlak bij hem springt
bronnen.push((S, bij) => {
  const { lvl } = B().band;
  bij('band', {
    per: { schade: 0.02 * (lvl - 1) },
    afzet(k) {
      const b = G.makker;
      if (lvl < 3 || !b || b.neer || b.pos.distanceTo(k.sp.pos) >= 2.2) return;
      k.f = 1.38;
      b.wijs = 0.6;
      stoot(b.pos, 8, K.ZON, 3, 4, 0.8);
    },
  });
});
export const bottoXpNodig = L => 60 + 45 * L + 6 * L * L;
// Botto geeft zijn eigen punten uit: hij kiest zelf iets dat hij kan leren, het liefst in de tak waar hij al goed in is
export function bottoKiest() {
  const b = B(),
    gekozen = [];
  while (b.punten > 0) {
    const kan = boomVan('botto').filter(kanTalent);
    if (!kan.length) break;
    const rol = bottoRol(),
      eigen = kan.filter(t => BOMEN.botto.takken[t.tak] === rol),
      t = kies(eigen.length && Math.random() < 0.7 ? eigen : kan);
    kiesTalent(t);
    gekozen.push(t.naam);
  }
  if (gekozen.length) {
    bewaar();
    sfx('vaardigheid', { toon: 7 });
    stuur(
      'makkerZegt',
      kies(['Ik heb gekozen', 'Na lang nadenken (drie tellen) werd het', 'Ik nam']) + ' ' + gekozen.join(' en ') + '.',
    );
  }
  return gekozen;
}
export function bottoXp(n) {
  const b = B();
  b.xp += Math.round(n);
  while (b.xp >= bottoXpNodig(b.lvl)) {
    b.xp -= bottoXpNodig(b.lvl);
    b.lvl++;
    const vol = boomVan('botto').every(t => T(t.id) >= t.max);
    if (!vol) b.punten++;
    sfx('vaardigheid', { toon: 5 });
    if (b.zelfKiezen) setTimeout(bottoKiest, 4200);
    stuur(
      'makkerZegt',
      kies([
        'Ik ben een level gestegen. Ik voel me precies hetzelfde.',
        'Level erbij! Mijn schroeven zitten ineens strakker.',
        'Kijk mij. Groeien. Als een plant, maar dan van blik.',
        'Een eigen punt. Van mij. Mag ik hem zelf uitgeven? Zeg het in mijn scherm.',
      ]),
    );
    stuur('banier', 'BOTTO LEVEL ' + b.lvl, vol ? 'Hij wordt steeds sterker.' : 'Een punt voor zijn skilltree.', 3.5);
  }
}
// een schroefje, een beloning of een vervulde wens: Botto wordt er wijzer van. n is ongeveer hoeveel vijanden het waard is
export const bottoLekkers = n => bottoXp(n * xpVijand(S.level) * 0.5);
op('kratLeeg', () => Math.random() < 0.15 && bottoLekkers(2));
// hij groeit vanzelf mee met zijn level: harder, taaier en sneller
export const bottoGroei = () => {
  const L = B().lvl - 1;
  return { schade: 1 + 0.08 * L, leven: 1 + 0.04 * L, tempo: 1 + Math.min(0.4, 0.014 * L) };
};
export const bottoSchade = () =>
  bottoGroei().schade * (1 + 0.1 * geb('werkplaats')) * factor('bottoSchade') * (1 + 0.02 * (B().band.lvl - 1));
export function bandXp(n) {
  const b = B().band;
  b.xp += n;
  while (b.xp >= 30 * b.lvl) {
    b.xp -= 30 * b.lvl;
    b.lvl++;
    stuur('stats');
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
    if (S.run) stuur('makkerZegt', `Mijn wens: ${w[0](S.run.wens.doel).toLowerCase()}. ${w[2]}`);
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
  bottoLekkers(6);
  bandXp(12);
  sfx('questKlaar', { toon: 5 });
  stuur('banier', 'BOTTO IS BLIJ', 'Wens vervuld. Hij leert ervan en jullie band groeit.', 4);
  stuur(
    'makkerZegt',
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
    if (S.run) stuur('makkerZegt', vorigeZin);
  }, 2600);
});
op('kratOpen', () => telWens('krat'));
op('salto', () => telWens('salto'));
op('kamerSchoon', k => {
  if (k.soort === 'gevecht' && !k.pijn) telWens('heel');
});
op('gedood', (soort, v) => {
  if (!S.run) return;
  if (!v.hulpje && !v.def.pop) bottoXp(xpVijand(v.lvl) * (v.def.baas ? 5 : 0.5));
  if (v.kampioen && !v.eind) bottoLekkers(4);
});
export function vindGeheugen() {
  const b = B();
  if (b.geheugen >= GEHEUGEN.length) {
    bottoLekkers(4);
    return false;
  }
  b.geheugen++;
  bandXp(8);
  sfx('geheugen');
  stuur('banier', `GEHEUGENKAART ${b.geheugen} VAN ${GEHEUGEN.length}`, GEHEUGEN[b.geheugen - 1], 9);
  stuur('makkerZegt', 'Wacht. Dat is van mij. Dat weet ik weer!');
  return true;
}
op('expeditieEinde', u => {
  if (!u.m || !LOG[u.soort]) return;
  if (u.soort === 'klaar') bottoLekkers(6 + 3 * u.m.gevaar);
  const b = B();
  b.log.unshift(`Expeditie ${S.expedities}: ${u.m.naam}. ${kies(LOG[u.soort])}`);
  b.log.length = Math.min(b.log.length, 10);
  if (u.soort === 'klaar') bandXp(6);
  if (S.run === null && u.wens && u.wens.id === 'snel' && !u.wens.klaar && u.soort === 'klaar' && u.minuten <= u.wens.doel) {
    bottoLekkers(6);
    bandXp(12);
    setTimeout(() => stuur('melding', 'Botto: op tijd thuis! Daar word ik wijzer van.'), 2500);
  }
  bewaar();
});
