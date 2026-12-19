// De kaart van Aldoria: gebieden, plekken, wegen, vlaktes en vijvers. Alleen getallen, geen tekenwerk.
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
export const P = {
  // De Groene Marken
  dorp: [0, 200], oefenveld: [38, 170], wolvenveld: [0, 138], zwijnenbos: [76, 186], bloemenwei: [-58, 195], molen: [-38, 142],
  vijver: [44, 238], boerderij: [-22, 240], runestenen: [-72, 128], wachttoren: [84, 222], goblinkamp: [62, 104], goblinveld: [34, 128],
  // Het Schemerwoud
  mosbrug: [-150, 85], spinnenbos: [-188, 114], zwammenbos: [-218, 72], wolvenbos: [-172, 22], cocon: [-238, 118],
  moeras: [-128, 38], oudeboom: [-204, -8], spinnengrot: [-256, 38], entenbos: [-232, 6],
  // De Donderbergen
  steenwacht: [-75, -75], orkenkamp: [-44, -50], harpijnest: [-4, -86], golemveld: [-100, -124], mijn: [-64, -158],
  klimroute: [-98, -50], richel: [8, -112], top: [-22, -136], trollenrots: [-120, -96], pas: [36, -92],
  // De Gloeiende Zanden
  zandhaven: [150, -20], schorpioenduin: [192, -58], karavaan: [204, 34], ruines: [232, -6], arena: [176, 64], sfinx: [238, 62],
  piramide: [262, -52], tempel: [274, -12], obelisk1: [128, 42], obelisk2: [252, 30], obelisk3: [214, -86], obelisk4: [158, 80], wormveld: [222, 84],
  // De Schaduwlanden
  laatstelicht: [56, -204], kerkhof: [98, -212], wachtpost: [124, -246], impveld: [50, -262], schimmenveld: [70, -296],
  zegel1: [134, -208], zegel2: [146, -272], zegel3: [42, -292], luchtbrug: [84, -250], burcht: [104, -292],
};

// wegen (worden vlak en zandkleurig; ze slijten ook bergpassen uit)
export const WEGEN = [
  [P.dorp, [0, 165], [-8, 148], [-50, 136], [-95, 124], [-128, 102], P.mosbrug],
  [[0, 165], [30, 140], [52, 118], P.goblinkamp],
  [P.dorp, [30, 210], [60, 220], P.wachttoren],
  [P.dorp, [-10, 222], P.boerderij],
  [[-50, 136], P.runestenen],
  [P.mosbrug, [-166, 50], [-150, 8], [-126, -24], [-104, -46], [-88, -62], P.steenwacht],
  [[-166, 50], [-190, 20], P.oudeboom],
  [P.mosbrug, [-190, 80], [-225, 60], P.spinnengrot],
  [P.steenwacht, [-52, -72], [-20, -66], [14, -66], [48, -62], [82, -56], [116, -40], P.zandhaven],
  [[-20, -66], [-22, -90], [-24, -108]],
  [P.steenwacht, [-80, -104], [-70, -136], P.mijn],
  [[14, -66], [34, -92], [48, -128], [54, -164], P.laatstelicht],
  [P.zandhaven, [190, -22], [232, -24], P.tempel],
  [[232, -24], [246, -40], P.piramide],
  [P.zandhaven, [160, 20], P.arena],
  [P.laatstelicht, [72, -228], P.luchtbrug],
];

// vlaktes: h = vaste hoogte, of op = zoveel boven het land eromheen; rand = breedte van de helling (klein = klif)
export const VLAKTES = [
  { p: P.dorp, r: 38, rand: 16 }, { p: P.oefenveld, r: 9, rand: 8 }, { p: P.runestenen, r: 13, rand: 10 }, { p: P.goblinkamp, r: 19, op: 6, rand: 22 },
  { p: P.boerderij, r: 12, rand: 10 }, { p: P.wachttoren, r: 9, rand: 9 }, { p: P.molen, r: 10, rand: 9 },
  { p: P.mosbrug, r: 19, rand: 12 }, { p: P.spinnengrot, r: 12, rand: 10 }, { p: P.oudeboom, r: 14, rand: 10 },
  { p: P.steenwacht, r: 19, rand: 12 }, { p: P.top, r: 19, op: 31, rand: 2.5 }, { p: P.richel, r: 6, op: 9, rand: 2 }, { p: P.mijn, r: 11, rand: 12 },
  { p: P.klimroute, r: 8, rand: 8 }, { p: P.trollenrots, r: 9, op: 7, rand: 3 }, { p: P.orkenkamp, r: 12, rand: 10 },
  { p: P.zandhaven, r: 24, rand: 12 }, { p: P.arena, r: 15, rand: 8 }, { p: P.tempel, r: 14, rand: 10 }, { p: P.sfinx, r: 8, rand: 8 }, { p: P.piramide, r: 22, rand: 8 },
  { p: P.laatstelicht, r: 15, rand: 10 }, { p: P.burcht, r: 20, op: 16, rand: 2.5 }, { p: P.luchtbrug, r: 8, rand: 8 },
  { p: P.zegel1, r: 7, rand: 8 }, { p: P.zegel2, r: 7, rand: 8 }, { p: P.zegel3, r: 7, rand: 8 },
];
export const VIJVERS = [{ p: P.vijver, r: 15 }, { p: [160, -34], r: 9 }, { p: [-122, 30], r: 10 }];
