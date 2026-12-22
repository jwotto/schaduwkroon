// Alle geluidjes. Eén blok per geluidje: naam: [duur in s, vlaggen, bouwfunctie, sterkte]
//   vlaggen   e = met een korte echo (magische dingen), v = elke keer een fractie anders (zodat herhalen niet ratelt)
//   sterkte   mag weg (dan 1). Hoeveel harder of zachter het moet dan het gebouwd is, zodat alles in zijn soort ongeveer even luid is
// De bouwfunctie zet klanken neer met de bouwstenen uit js/geluid/klank.js (toon, ruis, arp, bel, marimba, akkoord). Afspelen: sfx('naam').
import { STEMMEN } from './stemmen.js';
import { AVONTUUR } from './avontuur.js';
import { STRIJD } from './strijd.js';
import { BELONINGEN } from './beloningen.js';
import { WERELD } from './wereld.js';

export const SFX = { ...STEMMEN, ...AVONTUUR, ...STRIJD, ...BELONINGEN, ...WERELD };
