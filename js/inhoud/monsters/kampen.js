// Welke dieren en oefenpoppen er op het eiland rondlopen.

import { P } from '../../plekken.js';

// ------------------------------------------------------------------ wat er op het eiland rondloopt (geen monsters: alleen dieren en oefenpoppen) [soort, plek, straal, aantal, level]
export const KAMPEN = [
  ['oefenpop', P.oefenveld, 5, 4, 1],
  ['kip', [-12, 229], 5, 3, 1],
  ['varken', [19, 224], 3.5, 2, 1],
  ['schaap', [23, 227], 3.5, 2, 1],
  ['koe', [21, 223], 3, 1, 1],
];
