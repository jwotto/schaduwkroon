// Alles wat nu aan je werkt: talenten, sterren, bewegingen, uitrusting met effecten, mantels, runen, sets, gewicht, vloeken, zegens, meubels en de regel van de missie.
// Dit bestand kent geen enkel talent of voorwerp bij naam. Het verzamelt de blokken uit js/inhoud/, telt hun per op en roept hun momenten aan.
// De rest van het spel vraagt het via staat.js: som('snelheid'), factor('leven') en roep('raak', k).
import { TALENTEN } from './inhoud/klassen/index.js';
import { SLOTS } from './inhoud/uitrusting.js';
import { EFFECTEN } from './inhoud/effecten.js';
import { RELIKWIE } from './inhoud/relikwieen.js';
import { SETS, GEWICHT, VLOEK } from './inhoud/sets.js';
import { RUNEN } from './inhoud/runen.js';
import { ZEGENS } from './inhoud/zegens.js';
import { MEUBELS } from './inhoud/meubels.js';
import { EIGEN } from './inhoud/eigenaardigheden.js';
import { STERREN } from './inhoud/sterren.js';
import { SCHIP } from './inhoud/luchtschip.js';
import { MOVES } from './inhoud/bewegingen.js';

// hoeveel stukken van elke set je draagt
export function setsVan(S) {
  const uit = {};
  for (const s of SLOTS) if (S.aan[s]?.set) uit[S.aan[s].set] = (uit[S.aan[s].set] || 0) + 1;
  return uit;
}
const tel = lijst => lijst.reduce((uit, x) => ((uit[x] = (uit[x] || 0) + 1), uit), {});
// een onderdeel dat zelf iets toevoegt aan wat er nu werkt zet hier een functie (S, bij) => bij('groep', blok, n) neer
export const bronnen = [];
// een lijst van { groep, blok, n }. Binnen een groep telt alles bij elkaar op, tussen groepen gaat het keer elkaar.
export function werkzaam(S) {
  const uit = [],
    effecten = new Set(),
    bij = (groep, blok, n = 1) => {
      if (!blok || !n) return;
      if (blok.effect) effecten.add(blok.effect);
      if (blok.per || !blok.effect) uit.push({ groep, blok, n });
    };
  for (const [id, t] of Object.entries(TALENTEN)) if (S.talenten[id]) bij('talent', t, S.talenten[id]);
  for (const s in S.sterren) bij('ster', STERREN[s], S.sterren[s]);
  for (const m in S.moves) if (S.moves[m]) bij('beweging', MOVES[m]);
  const aan = SLOTS.map(s => S.aan[s]).filter(Boolean);
  for (const it of aan)
    if (it.relikwie) bij('mantel', RELIKWIE[it.relikwie]);
    else if (it.effect) effecten.add(it.effect);
  for (const [r, n] of Object.entries(tel(aan.flatMap(it => it.runen || [])))) bij('rune', RUNEN[r], n);
  for (const [s, n] of Object.entries(setsVan(S))) SETS[s]?.stappen.forEach((stap, i) => n >= 2 * (i + 1) && bij('set', stap));
  for (const [g, n] of Object.entries(tel(aan.map(it => it.gewicht).filter(Boolean)))) bij('gewicht', GEWICHT[g], n);
  for (const [v, n] of Object.entries(tel(aan.map(it => it.vloek).filter(Boolean)))) bij('vloek', VLOEK[v], n);
  for (const m in S.meubels) if (S.meubels[m]) bij('meubel', MEUBELS[m]);
  SCHIP.slice(0, S.stad?.schip || 0).forEach(stap => bij('schip', stap));
  if (S.run) {
    for (const [z, n] of Object.entries(S.run.zegens)) bij('zegen', ZEGENS[z], n);
    for (const e of [S.run.m?.eigen, S.run.m?.eigen2]) bij('missie', EIGEN[e]);
  }
  for (const bron of bronnen) bron(S, bij);
  for (const e of effecten) bij('effect', EFFECTEN[e]);
  uit.effecten = effecten;
  return uit;
}
const waarde = (S, { blok, n }, naam) => {
  const w = blok.per?.[naam];
  return w === undefined ? 0 : typeof w === 'function' ? w(S, n) : w * n; // een functie rekent zelf uit hoeveel het bij n is
};
// alles bij elkaar opgeteld
export const somVan = (S, lijst, naam) => lijst.reduce((s, w) => s + waarde(S, w, naam), 0);
// keer hoeveel: (1 + som) van elke groep, keer elkaar. plus telt iets extra's bij een groep op
export function factorVan(S, lijst, naam, plus = {}) {
  const groepen = { ...plus };
  for (const w of lijst) {
    const x = waarde(S, w, naam);
    if (x) groepen[w.groep] = (groepen[w.groep] || 0) + x;
  }
  return Object.values(groepen).reduce((f, x) => f * (1 + x), 1);
}
// roep een moment aan bij alles wat er iets mee doet. k.ja wordt waar als een van hen true teruggeeft
export function roepAan(lijst, moment, k) {
  for (const { blok, n } of lijst) if (blok[moment]?.(k, n) === true) k.ja = true;
  return k;
}
