// Het missiebord: welke missies er hangen, hoe zwaar ze zijn en wanneer een wereld verder opengaat.

import { DOELEN, handlangerWeg, slotOpen } from '../inhoud/doelen.js';
import { volgendeBewoner } from '../inhoud/bewoners.js';
import { zaad } from '../basis.js';
import { S } from '../staat.js';
import { WERELDEN } from '../inhoud/werelden.js';
import { SCHIP } from '../inhoud/luchtschip.js';
import { EIGEN } from '../inhoud/eigenaardigheden.js';

// ------------------------------------------------------------------ missies
const BIJV = [
  'Vochtige',
  'Verdachte',
  'Tochtige',
  'Vergeten',
  'Kleverige',
  'Echoënde',
  'Scheve',
  'Onbetaalde',
  'Rammelende',
  'Halfvolle',
  'Dubieuze',
  'Gezellige',
  'Iets Te Stille',
  'Derdehands',
  'Onverzekerde',
];
const VAN = [
  'van Oom Knars',
  'zonder Nooduitgang',
  'met Uitzicht',
  'van de Buren',
  'waar het Tocht',
  'vol Regels',
  'van Tante Grom',
  'met Achterstallig Onderhoud',
  'die Niemand Wilde',
  'van Vroeger',
  'met de Rare Lucht',
  'onder de Wasmand',
];
const schipKlaar = () => (S.stad?.schip || 0) >= SCHIP.length;
export const BAAS_GEVAAR = 4;
const HANDLANGER_GEVAAR = 2;
// hoe vaak moet je een gevaar halen voor het volgende opengaat
export const nodigVoor = g => (g <= 1 ? 1 : 2);
export const levelVan = (wereld, gevaar) => WERELDEN[wereld].lvl + (gevaar - 1) * 2 + Math.max(0, gevaar - 5);
// ben je een gevaar ontgroeid (vier levels of meer erboven), dan gaat het volgende vanzelf open. Geeft terug hoeveel stappen erbij kwamen.
export function groeiGevaar() {
  S.vrij ||= { 0: 1 };
  let erbij = 0;
  for (const w of Object.keys(S.vrij).map(Number))
    while (S.vrij[w] < 9 && (S.level || 1) >= levelVan(w, S.vrij[w]) + 4) {
      S.vrij[w]++;
      erbij++;
    }
  return erbij;
}
// elk doel zit zo vaak in de trekking als zijn kans
const trekking = () => Object.entries(DOELEN).flatMap(([doel, { kans = 0 }]) => Array(kans).fill(doel)),
  dagdoelen = () => Object.keys(DOELEN).filter(doel => DOELEN[doel].dag);
export function maakMissies() {
  S.vrij ||= { 0: 1 };
  S.missieZaad ||= 1;
  const r = zaad(S.missieZaad * 7919 + 13),
    ri = (a, b) => a + Math.floor(r() * (b - a + 1)),
    rk = l => l[Math.floor(r() * l.length)],
    TREKKING = trekking(),
    DAGDOELEN = dagdoelen(),
    uit = [];
  const open = Object.keys(S.vrij).map(Number).sort();
  for (let i = 0; i < 3; i++) {
    const wereld = i === 0 ? open[open.length - 1] : rk(open),
      top = S.vrij[wereld],
      W = WERELDEN[wereld];
    const bevrijd = i === 1 && !!volgendeBewoner(); // zolang er bewoners vermist zijn hangt er altijd een bevrijdingsmissie
    const gevaar = i === 0 || bevrijd ? top : Math.max(1, top - ri(i === 1 ? 0 : 1, i === 1 ? 1 : 3)); // belangrijke missies zijn altijd op het hoogste gevaar, dus ze tellen mee voor het volgende
    // de baas van een wereld komt vrij zodra je daar gevaar 3 aankunt; wie hem verslaat opent de volgende wereld
    let doel = rk(TREKKING);
    if (i === 0 && top >= BAAS_GEVAAR && !S.vlaggen['baasweg_' + wereld]) doel = 'baas';
    // eerst de handlanger van deze wereld, halverwege op weg naar de baas. Heb je hem in een oude wereld gemist, dan hangt hij af en toe op de derde plek
    const baasWeg = S.vlaggen['baasweg_' + wereld];
    if (!handlangerWeg(wereld) && (i === 0 ? top >= HANDLANGER_GEVAAR && !baasWeg : i === 2 && baasWeg && r() < 0.6))
      doel = 'handlanger';
    if (bevrijd) doel = 'red';
    if (i === 0 && slotOpen()) doel = 'slot';
    const m = {
      wereld,
      gevaar,
      doel,
      zaad: S.missieZaad * 31 + i * 7 + 5,
      thema: ri(0, W.themas.length - 1),
      kamers: 5 + Math.min(6, gevaar),
    };
    DOELEN[doel].maak?.(m, { rk, zwak: W.themas[m.thema].zwak || W.zwak });
    if (gevaar >= 3 && r() < 0.35 + 0.1 * gevaar) m.eigen = rk(Object.keys(EIGEN));
    if (gevaar >= 6 && r() < 0.5) {
      let e2;
      do e2 = rk(Object.keys(EIGEN));
      while (e2 === m.eigen);
      m.eigen2 = e2;
    }
    if (DOELEN[doel].rij) m.eigen = m.eigen2 = undefined; // het laatste gevecht heeft geen rare regels nodig
    m.naam = DOELEN[doel].rij ? DOELEN[doel].thema.naam : `De ${rk(BIJV)} ${W.themas[m.thema].naam} ${rk(VAN)}`;
    m.lvl = levelVan(wereld, gevaar);
    // een belangrijke missie (een bewoner of een schildplaat) groeit met je mee: nooit meer dan één level onder jou. Gewone missies blijven op hun eigen level.
    if (doel === 'baas' || doel === 'handlanger' || doel === 'slot' || (doel === 'red' && bevrijd))
      m.lvl = Math.max(m.lvl, (S.level || 1) - 1);
    const ef = 1 + (m.eigen ? 0.5 : 0) + (m.eigen2 ? 0.5 : 0);
    m.goud = Math.round((30 + 22 * m.lvl) * (1 + 0.25 * gevaar) * (DOELEN[doel].goud || 1) * ef);
    m.stof = Math.round((6 + gevaar * 4) * ef);
    uit.push(m);
  }
  // de kerker van de dag: voor iedereen dezelfde, één keer per dag dubbel goud. Telt niet mee voor het vrijspelen
  {
    const dag = new Date().toISOString().slice(0, 10),
      dz = [...dag].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7),
      rd = zaad(dz),
      wereld = open[open.length - 1],
      W = WERELDEN[wereld],
      top = S.vrij[wereld];
    const m = {
      dag,
      wereld,
      gevaar: Math.max(1, top),
      doel: DAGDOELEN[Math.floor(rd() * DAGDOELEN.length)],
      zaad: dz,
      thema: Math.floor(rd() * W.themas.length),
      kamers: 6 + Math.min(6, top),
    };
    DOELEN[m.doel].maak?.(m, { rk: l => l[Math.floor(rd() * l.length)], zwak: W.zwak });
    m.naam = 'De Kerker van de Dag';
    m.lvl = W.lvl + (m.gevaar - 1) * 2 + Math.max(0, m.gevaar - 5);
    m.goud = Math.round((30 + 22 * m.lvl) * (1 + 0.25 * m.gevaar) * (S.dagKlaar === dag ? 1 : 2));
    m.stof = 8 + m.gevaar * 4;
    uit.push(m);
  }
  // de verre reis: pas met een luchtschip dat af is. De eilanden van de ene wereld, de monsters van een andere, en alles veel zwaarder
  if (schipKlaar()) {
    const wereld = rk(open),
      W = WERELDEN[wereld],
      gevaar = Math.max(...Object.values(S.vrij)) + 1,
      m = {
        verre: true,
        wereld,
        monsters: rk(open.filter(w => w !== wereld).concat(open.length > 1 ? [] : wereld)),
        gevaar,
        doel: rk(DAGDOELEN),
        zaad: S.missieZaad * 53 + 11,
        thema: ri(0, W.themas.length - 1),
        kamers: 11,
        lvl: Math.max(S.level || 1, levelVan(open.at(-1), S.vrij[open.at(-1)])) + 1,
      };
    DOELEN[m.doel].maak?.(m, { rk, zwak: WERELDEN[m.monsters].zwak });
    m.naam = 'De Verre Reis';
    m.goud = Math.round((30 + 22 * m.lvl) * (1 + 0.25 * gevaar) * 2.5);
    m.stof = Math.round((6 + gevaar * 4) * 3);
    uit.push(m);
  }
  return uit;
}
