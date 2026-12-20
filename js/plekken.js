// Het land onder Bottopia: gebieden (voor de vorm en kleur van het land), plekken, wegen, vlaktes en de vijver. Alleen getallen, geen tekenwerk.
import { K } from './basis.js';

export const WERELD = 360;          // de wereld loopt van -360 tot 360
export const ZEE = 0;

// gebieden: c = midden, R = straal, lvl = niveau van de vijanden
export const ZONES = [
  { id: 'marken', naam: 'De Groene Marken', c: [0, 190], R: 125, lvl: [1, 4], lucht: K.BLAUW, scherf: 'Scherf van de Dageraad', stad: 'Eikenrode',
    gras: [0x38c789, 0x33b97f], rots: 0x8f8a7a, weg: 0xead9a2, strand: 0xf6e7b0 },
  { id: 'woud', naam: 'Het Schemerwoud', c: [-190, 60], R: 125, lvl: [5, 8], lucht: 0x1f3a6e, scherf: 'Scherf van het Woud', stad: 'Mosbrug',
    gras: [0x1f8f6a, 0x1b8160], rots: 0x5d6b7a, weg: 0xb9a77c, strand: 0xcfc9a0 },
  { id: 'berg', naam: 'De Donderbergen', c: [-30, -120], R: 125, lvl: [9, 12], lucht: 0x9fc4ff, scherf: 'Scherf van de Storm', stad: 'Steenwacht',
    gras: [0x7d86b8, 0x727bad], rots: 0x666e9e, weg: 0xd6cbb0, strand: 0xb9bfd6, sneeuw: 46 },
  { id: 'zand', naam: 'De Gloeiende Zanden', c: [180, 0], R: 125, lvl: [13, 16], lucht: 0xff8a5c, scherf: 'Scherf van de Zon', stad: 'Zandhaven',
    gras: [0xf5cf6e, 0xf0c562], rots: 0xd08a4e, weg: 0xfbe8b0, strand: 0xf8dc8c },
  { id: 'schaduw', naam: 'De Schaduwlanden', c: [90, -228], R: 98, lvl: [17, 20], lucht: 0x2a1f3d, scherf: 'Scherf van de Nacht', stad: 'Laatste Licht',
    gras: [0x5a5470, 0x504a66], rots: 0x2f2b45, weg: 0x8a84a6, strand: 0x6d6788 },
];
export const ZONE_NR = Object.fromEntries(ZONES.map((z, i) => [z.id, i]));

// vaste plekken [x, z]
export const P = { dorp: [0, 200], oefenveld: [38, 170], vijver: [44, 238] };

// wegen op het eiland (worden vlak en zandkleurig). Ze lopen van het dorp naar de poorten; wat in zee valt verdwijnt vanzelf.
export const WEGEN = [
  [P.dorp, [0, 165], [-8, 148], [-50, 136], [-95, 124]],
  [[0, 165], [30, 140], [52, 118], [62, 104]],
  [P.dorp, [30, 210], [60, 220], [84, 222]],
  [P.dorp, [-10, 222], [-22, 240]],
  [[-50, 136], [-72, 128]],
];

// vlaktes: stukken land die vlak zijn gemaakt; rand = breedte van de helling
export const VLAKTES = [
  { p: P.dorp, r: 38, rand: 16 }, { p: P.oefenveld, r: 9, rand: 8 }, { p: [-72, 128], r: 13, rand: 10 }, { p: [62, 104], r: 19, op: 6, rand: 22 },
  { p: [-22, 240], r: 12, rand: 10 }, { p: [84, 222], r: 9, rand: 9 }, { p: [-38, 142], r: 10, rand: 9 },
];
export const VIJVERS = [{ p: P.vijver, r: 15 }];
