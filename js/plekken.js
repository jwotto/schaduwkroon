// Het land onder Bottopia: vorm en kleur, plekken, wegen, vlaktes en de vijver. Alleen getallen, geen tekenwerk.
import { K } from './basis.js';

export const WERELD = 360; // de wereld loopt van -360 tot 360
// het land waar het eiland uit gesneden is: c = midden, R = straal, en de kleuren
export const LAND = {
  c: [0, 190],
  R: 125,
  lucht: K.BLAUW,
  gras: [0x38c789, 0x33b97f],
  rots: 0x8f8a7a,
  weg: 0xead9a2,
  strand: 0xf6e7b0,
};

// vaste plekken [x, z]
export const P = { dorp: [0, 200], oefenveld: [38, 170], vijver: [44, 238] };

// wegen op het eiland (worden vlak en zandkleurig). Ze lopen van het plein naar de rand van het eiland; wat in zee valt verdwijnt vanzelf.
export const WEGEN = [
  [P.dorp, [0, 165], [-8, 148], [-50, 136], [-95, 124]],
  [
    [0, 165],
    [30, 140],
    [52, 118],
    [62, 104],
  ],
  [P.dorp, [30, 210], [60, 220], [84, 222]],
  [P.dorp, [-10, 222], [-22, 240]],
  [
    [-50, 136],
    [-72, 128],
  ],
];

// vlaktes: stukken land die vlak zijn gemaakt; rand = breedte van de helling
export const VLAKTES = [
  { p: P.dorp, r: 38, rand: 16 },
  { p: P.oefenveld, r: 9, rand: 8 },
  { p: [-72, 128], r: 13, rand: 10 },
  { p: [62, 104], r: 19, op: 6, rand: 22 },
  { p: [-22, 240], r: 12, rand: 10 },
  { p: [84, 222], r: 9, rand: 9 },
  { p: [-38, 142], r: 10, rand: 9 },
];
export const VIJVERS = [{ p: P.vijver, r: 15 }];
