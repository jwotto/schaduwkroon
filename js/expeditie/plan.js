// De plattegrond: welke kamers een kerker krijgt en waar ze komen te liggen.

import { EIGEN } from '../inhoud/eigenaardigheden.js';
import { DOELEN } from '../inhoud/doelen.js';
import { zaad, meng } from '../basis.js';
import { KAMERS, GANGEN } from '../inhoud/kamers/index.js';
import { zetNeer } from './tegels.js';
import { WERELDEN } from '../inhoud/werelden.js';

export const OX = 3000,
  OZ = 0,
  OY = 20;

export function maakContext(m) {
  const r = zaad(m.zaad),
    W0 = WERELDEN[m.wereld],
    th_ = W0.themas[m.thema] || {},
    W = {
      ...W0,
      zwak: th_.zwak || W0.zwak,
      schut: th_.schut || W0.schut,
      sterk: th_.sterk || W0.sterk,
      vlieg: th_.vlieg || W0.vlieg,
    }; // elk thema heeft zijn eigen monsters, zodat kerkers in dezelfde wereld echt verschillen
  return {
    m,
    r,
    W,
    // de lucht om de eilanden heen: van een binnenthema een stuk lichter, zodat het ruim voelt
    kl: { ...th_, lucht: th_.buiten ? th_.lucht : meng(th_.lucht, th_.rand, 0.42) },
    gevaar: m.gevaar,
    // een regel van de eigenaardigheden van deze missie, zoals 'extraVijanden' (of niets)
    regel: r => EIGEN[m.eigen]?.[r] ?? EIGEN[m.eigen2]?.[r],
    jacht: m.soort || null, // op dit monster wordt gejaagd: het komt vaker voor,
    ri: (a, b) => a + Math.floor(r() * (b - a + 1)),
    rr: (a, b) => a + r() * (b - a),
    rk: l => l[Math.floor(r() * l.length)],
  };
}
// elke kamer of gang zit zo vaak in de lijst als zijn kans
const trekking = (kamers, m) =>
  Object.keys(kamers).flatMap(naam => {
    const { kans = 0 } = kamers[naam];
    return Array(typeof kans === 'function' ? kans(m) : kans).fill(naam);
  });
// welke kamers, in welke volgorde: vechten en platformstukken wisselen elkaar af maar niet meer strikt om en om, met halverwege een rustplek en ergens een schatkamer
export function kiesRij(c, m) {
  const platforms = trekking(KAMERS, m);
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
      rij.push((m.naam.length * 7 + m.kamers * 3 + m.gevaar) % 3 === 0 ? 'splitsing' : 'schat');
      continue;
    } // één op de drie missies heeft een splitsing in plaats van een schatkamer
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
          const naam = c.rk(trekking(GANGEN, c.m)),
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
