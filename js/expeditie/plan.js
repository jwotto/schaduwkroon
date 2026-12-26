// De plattegrond: welke kamers een kerker krijgt en waar ze komen te liggen.

import { EIGEN } from '../inhoud/eigenaardigheden.js';
import { DOELEN } from '../inhoud/doelen.js';
import { zaad, meng } from '../basis.js';
import { S } from '../staat.js';
import { KAMERS, GANGEN } from '../inhoud/kamers/index.js';
import { zetNeer } from './tegels.js';
import { KEUZES } from '../inhoud/keuzes.js';
import { WERELDEN } from '../inhoud/werelden.js';

export const OX = 3000,
  OZ = 0,
  OY = 20;

// alleen de monsterlijsten van een thema, voor zover hij ze heeft
const pak = th => Object.fromEntries(['zwak', 'schut', 'sterk', 'vlieg'].filter(n => th[n]).map(n => [n, th[n]]));
// Het recept van een kerker: alles wat bepaalt hoe hij eruitziet. Uit hetzelfde recept komt altijd en bij iedereen precies dezelfde kerker,
// dus het bouwen zelf kijkt nooit in jouw spelstand (S) en gebruikt geen los toeval (Math.random), alleen c.r
export const maakRecept = m => ({
  m,
  moves: { ...S.moves }, // welke bewegingen je kent maakt de kamers lastiger
  licht: (S.expedities || 0) < 3, // je eerste drie expedities zijn een stap lichter
});
export function maakContext(recept) {
  const { m } = recept;
  const r = zaad(m.zaad),
    rk = l => l[Math.floor(r() * l.length)],
    W0 = WERELDEN[m.wereld],
    th_ = DOELEN[m.doel].thema || W0.themas[m.thema] || {},
    // op een verre reis komen de monsters uit een andere wereld
    M = m.monsters === undefined ? { ...W0, ...pak(th_) } : WERELDEN[m.monsters],
    W = {
      ...W0,
      zwak: M.zwak,
      schut: M.schut,
      sterk: M.sterk,
      vlieg: M.vlieg,
    }; // elk thema heeft zijn eigen monsters, zodat kerkers in dezelfde wereld echt verschillen
  return {
    m,
    r,
    W,
    // de lucht om de eilanden heen: van een binnenthema een stuk lichter, zodat het ruim voelt
    kl: { ...th_, lucht: th_.buiten ? th_.lucht : meng(th_.lucht, W0.hemel, 0.72) },
    gevaar: m.gevaar,
    licht: recept.licht,
    kan: naam => !!recept.moves[naam], // kent de gastheer deze beweging?
    // een regel van de eigenaardigheden van deze missie, zoals 'extraVijanden' (of niets)
    regel: r => EIGEN[m.eigen]?.[r] ?? EIGEN[m.eigen2]?.[r],
    jacht: m.soort || null, // op dit monster wordt gejaagd: het komt vaker voor,
    ri: (a, b) => a + Math.floor(r() * (b - a + 1)),
    rr: (a, b) => a + r() * (b - a),
    rk,
    keuzes: tweeUit(Object.keys(KEUZES), zaad(m.zaad + 5)), // waar je op het kruispunt uit kiest
  };
}
const tweeUit = (l, r) => {
  const a = l.splice(Math.floor(r() * l.length), 1)[0];
  return [a, l[Math.floor(r() * l.length)]];
};
// elke kamer of gang zit zo vaak in de lijst als zijn kans
const trekking = (kamers, c) =>
  Object.keys(kamers).flatMap(naam => {
    const { kans = 0 } = kamers[naam];
    return Array(typeof kans === 'function' ? kans(c) : kans).fill(naam);
  });
// welke kamers, in welke volgorde: vechten en platformstukken wisselen elkaar af maar niet meer strikt om en om, met halverwege een rustplek en ergens een schatkamer
export function kiesRij(c, m) {
  if (DOELEN[m.doel].rij) return [...DOELEN[m.doel].rij];
  const platforms = trekking(KAMERS, c);
  const rij = ['start'],
    n = m.kamers,
    rustOp = DOELEN[m.doel].vuur ? n - 1 : Math.round(n * 0.55),
    schatOp = c.ri(2, n - 2);
  let vorige = '',
    reeks = 0; // voor een baas is er altijd een kampvuur vlak voor de laatste kamer
  for (let i = 1; i < n; i++) {
    if (i === rustOp) {
      rij.push('rust');
      continue;
    }
    if (i === schatOp && i !== n - 1) {
      // op de helft van de missies een kruispunt waar je zelf kiest, anders een schatkamer of een splitsing met twee deuren
      const x = (m.naam.length * 7 + m.kamers * 3 + m.gevaar + (m.zaad % 5)) % 6;
      if (x < 3) rij.push('kruispunt', 'keuze');
      else rij.push(x === 3 ? 'splitsing' : 'schat');
      continue;
    }
    const wasGevecht = vorige === 'arena',
      gevecht = i === 1 ? c.r() < 0.5 : reeks >= 2 ? !wasGevecht : c.r() < (wasGevecht ? 0.3 : 0.7); // nooit meer dan twee van hetzelfde achter elkaar
    let soort;
    do {
      soort = gevecht ? 'arena' : c.rk(platforms);
    } while (soort === vorige && soort !== 'arena');
    reeks = (soort === 'arena') === wasGevecht && vorige ? reeks + 1 : 1;
    rij.push(soort);
    vorige = soort;
  }
  rij.push('eind');
  return rij;
}
// de plattegrond van de hele kerker: elke kamer krijgt haar plek en richting, met gangen, bochten, trappen en bruggen ertussen.
// De route loopt naar het oosten met uitstapjes naar het noorden en zuiden, en kruist zichzelf nooit (elke plek wordt nagekeken)
export function planKerker(c, rij) {
  for (let poging = 0; poging < 6; poging++) {
    const uit = [];
    let C = [OX, OZ],
      q = 0,
      y = OY,
      opzij = 0,
      mis = false;
    const raakt = fr =>
      uit.some(o => fr.minX < o.fr.maxX - 1 && fr.maxX > o.fr.minX + 1 && fr.minZ < o.fr.maxZ - 1 && fr.maxZ > o.fr.minZ + 1);
    const zet = (soort, def) => {
      const fr = zetNeer(def, C, q);
      if (raakt(fr)) mis = true;
      uit.push({ soort, def, fr, y });
      if (fr.uit) {
        C = fr.uit.C;
        q = fr.uit.q;
      }
      y += (def.uitY || 0) + (def.inY || 0);
    };
    const past = (g, def) => {
      const fr = zetNeer(g, C, q);
      if (raakt(fr)) return false;
      const fr2 = zetNeer(def, fr.uit.C, fr.uit.q);
      return (
        !raakt(fr2) && !(fr2.minX < fr.maxX - 1 && fr2.maxX > fr.minX + 1 && fr2.minZ < fr.maxZ - 1 && fr2.maxZ > fr.minZ + 1)
      );
    };
    rij.forEach((soort, nr) => {
      const def = KAMERS[soort].maak(c);
      if (nr > 0 && poging < 5) {
        let gedaan = false;
        const wilBocht = poging < 4 && (q === 0 ? c.r() < 0.45 && nr < rij.length - 1 : opzij >= 2 || c.r() < 0.6);
        if (wilBocht) {
          const kant = q === 0 ? (c.r() < 0.5 ? 'rechts' : 'links') : q === 1 ? 'links' : 'rechts';
          zoek: for (let tot = 2; tot <= 12; tot++)
            for (let a = 1; a < tot; a++) {
              const b = tot - a;
              if (a > 8 || b > 8) continue;
              const g = GANGEN.bocht.maak(c, kant, a, b);
              if (past(g, def)) {
                zet('bocht', g);
                gedaan = true;
                break zoek;
              }
            }
        }
        if (!gedaan && c.r() < 0.5) {
          const naam = c.rk(trekking(GANGEN, c)),
            g = GANGEN[naam].maak(c);
          if (past(g, def)) zet(naam, g);
        }
        opzij = q === 0 ? 0 : opzij + 1;
      }
      zet(soort, def);
    });
    if (!mis) return uit;
  }
  throw new Error('geen plattegrond gevonden');
}
