// Alle iconen (svg) en welk icoon bij een voorwerp of kracht hoort.

import { WAPENS } from '../inhoud/wapens.js';
import { HEX } from '../basis.js';
import { S } from '../staat.js';
import { KLASSEN } from '../inhoud/klassen.js';
import { SPUL } from '../inhoud/spullen.js';

// icoontjes (24 x 24): L is een lijntekening, V een dichte vorm
export const L = d =>
    `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  V = d => `<path d="${d}" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`;
export const ICOON = {
  pijl: L('M4 20 L19 5 M12 5 H19 V12 M4 20 l1 -5 M4 20 l5 -1'),
  boog: L('M6 3 Q18 12 6 21 M6 3 V21 M3 12 H19 M16 9 l3 3 l-3 3'),
  oog: L('M2 12 Q12 3 22 12 Q12 21 2 12 Z') + V('M12 9 a3 3 0 1 0 0.01 0 Z'),
  waaier: L('M12 21 L4 5 M12 21 L12 3 M12 21 L20 5 M4 5 l0 4 M4 5 l4 1 M12 3 l-2 3 M12 3 l2 3 M20 5 l-4 1 M20 5 l0 4'),
  regen: L('M6 3 L4 9 M12 3 L10 9 M18 3 L16 9 M9 11 L7 17 M15 11 L13 17 M5 21 H19'),
  bom: V('M11 9 a6.5 6.5 0 1 0 0.01 0 Z') + L('M13 8 Q14 4 18 4 M19 2 l1 2 M21 5 l-2 0.5'),
  ijs: L('M12 2 V22 M3.5 7 L20.5 17 M20.5 7 L3.5 17 M9 3.5 l3 2.5 l3 -2.5 M9 20.5 l3 -2.5 l3 2.5'),
  storm: L('M12 12 m-2 0 a2 2 0 1 1 4 0 a4 4 0 1 1 -8 0 a6.5 6.5 0 1 1 13 0 a9 9 0 0 1 -9 9'),
  zwaard: L('M5 19 L17 7 L20 4 L19 8 L7 20 M4 16 l4 4 M3 21 l2.5 -2.5'),
  schild: L('M12 3 L20 6 V12 Q20 18 12 21 Q4 18 4 12 V6 Z M12 7 V17 M8 11 H16'),
  draai: L('M20 12 a8 8 0 1 1 -3 -6.2 M20 3 V7 H16'),
  roep: L('M4 10 V14 H8 L14 19 V5 L8 10 Z M17 9 Q19 12 17 15 M19.5 6.5 Q23 12 19.5 17.5'),
  kroon: L('M3 18 L5 7 L9 12 L12 5 L15 12 L19 7 L21 18 Z M3 21 H21'),
  vuur: L('M12 2 Q17 8 17 13 a5 5 0 0 1 -10 0 Q7 10 9 8 Q10 11 12 10 Q11 6 12 2 Z'),
  flits: L('M5 12 H19 M14 7 l5 5 l-5 5 M3 6 v12'),
  bliksem: V('M13 2 L5 13 H11 L9 22 L19 9 H13 Z'),
  drank:
    L('M9 2 H15 M10 2 V8 L5 18 Q4 21 7 21 H17 Q20 21 19 18 L14 8 V2') +
    V('M7.5 15 H16.5 L18 18.5 Q18.5 20 17 20 H7 Q5.5 20 6 18.5 Z'),
  fles: L('M10 2 H14 V7 Q18 9 18 14 V19 Q18 21 16 21 H8 Q6 21 6 19 V14 Q6 9 10 7 Z M6 14 H18'),
  tas: L('M5 8 H19 L20 20 Q20 21 19 21 H5 Q4 21 4 20 Z M9 8 V6 a3 3 0 0 1 6 0 V8 M9 13 H15'),
  quest: L('M6 3 H16 L19 6 V21 H6 Z M9 9 H15 M9 13 H15 M9 17 H13'),
  boom:
    L('M12 21 V13 M12 13 L6 8 M12 13 L18 8 M6 8 V4 M18 8 V4') +
    V('M12 11 a2 2 0 1 0 0.01 0 Z M6 2 a2 2 0 1 0 0.01 0 Z M18 2 a2 2 0 1 0 0.01 0 Z'),
  kaart: L('M3 6 L9 4 L15 6 L21 4 V18 L15 20 L9 18 L3 20 Z M9 4 V18 M15 6 V20'),
  tandwiel: L(
    'M12 8.5 a3.5 3.5 0 1 0 0.01 0 Z M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M5 5 L7 7 M17 17 L19 19 M19 5 L17 7 M7 17 L5 19',
  ),
  praat: L('M4 5 H20 V16 H12 L7 20 V16 H4 Z M8 9 H16 M8 12 H13'),
  hoofd: L('M5 14 Q5 4 12 4 Q19 4 19 14 V17 H15 V13 H9 V17 H5 Z M12 4 V10'),
  schouders: L('M3 16 Q3 9 9 8 L12 11 L15 8 Q21 9 21 16 Z M9 8 Q12 5 15 8'),
  borst: L('M7 3 L4 6 L6 10 L7 9 V21 H17 V9 L18 10 L20 6 L17 3 Q12 7 7 3 Z'),
  handen: L(
    'M7 21 V12 L5 8 Q5 6 7 7 L8.5 10 V4 Q10 3 10.5 5 V10 V3.5 Q12 2.5 12.5 4.5 V10 V4.5 Q14 3.5 14.5 5.5 V11 V7 Q16 6 16.5 8 V15 Q16.5 19 15 21 Z',
  ),
  benen: L('M6 3 H18 L19 21 H13.5 L12 10 L10.5 21 H5 Z M6 7 H18'),
  voeten: L('M7 3 H13 V13 L20 16 Q21 20 19 20 H7 Z M7 16 H14'),
  ring: L('M12 9 a6 6 0 1 0 0.01 0 Z M9 9 L10 4 H14 L15 9'),
  staf: L('M6 21 L16 7 M14 4 a3 3 0 1 0 5 3 a3 3 0 0 0 -5 -3'),
  munt: L('M12 4 a8 8 0 1 0 0.01 0 Z M12 8 V16 M9.5 10 Q12 8 14.5 10 M9.5 14 Q12 16 14.5 14'),
  banaan: L('M5 5 Q6 18 19 19 Q21 19 20 17 Q11 15 8 4 Q6 3 5 5 Z'),
  rol: L('M6 5 H18 V19 H6 Z M4 5 H8 M4 19 H8 M16 5 H20 M16 19 H20 M9 9 H15 M9 13 H15'),
  spring: L('M12 20 V5 M5 12 L12 5 L19 12'),
  rolI: L('M19 12 a7 7 0 1 1 -7 -7 M12 2 l3 3 l-3 3 M5 20 H19'),
  hand: L('M12 21 V9 M12 9 L8 13 M12 9 L16 13 M5 5 H19'),
  ster: V('M12 2 L15 9 L22 9.5 L16.5 14 L18.5 21.5 L12 17.5 L5.5 21.5 L7.5 14 L2 9.5 L9 9 Z'),
  hart: V('M12 21 Q2 13 4 7 Q6 3 9.5 4.5 Q11.5 5.5 12 7.5 Q12.5 5.5 14.5 4.5 Q18 3 20 7 Q22 13 12 21 Z'),
  vol: L('M4 9 V4 H9 M20 9 V4 H15 M4 15 V20 H9 M20 15 V20 H15'),
  rommel: L('M5 9 L12 4 L19 9 L17 20 H7 Z M9 12 L15 16 M15 12 L9 16'),
  robot: L('M6 8 H18 V17 H6 Z M12 8 V4 M9 12 h1.5 M13.5 12 h1.5 M9 15 H15') + V('M12 2 a1.6 1.6 0 1 0 0.01 0 Z'),
};
export const svg = (naam, kleur) =>
  `<svg viewBox="0 0 24 24" style="color:${kleur || 'var(--ink)'}">${ICOON[naam] || ICOON.ster}</svg>`;
export const itemIcoon = it =>
  it.relikwie
    ? it.slot === 'mantel'
      ? 'schild'
      : 'ster'
    : it.spul
      ? SPUL[it.spul].icoon
      : it.rommel
        ? 'rommel'
        : it.slot === 'wapen'
          ? WAPENS[KLASSEN[S.klasse].wapen].icoon
          : it.slot;
export const itemKleur = it => (it.spul ? SPUL[it.spul].kl : it.rommel ? '#6b6880' : it.kl || HEX.INK);
const TALENT_ICOON = {
  geladen: 'boog',
  zoom: 'oog',
  executie: 'pijl',
  snel: 'flits',
  dubbel: 'waaier',
  adem: 'hart',
  schaduw: 'rolI',
  combo: 'zwaard',
  bloed: 'drank',
  bereik: 'zwaard',
  kaats: 'schild',
  doorn: 'schild',
  laatste: 'hart',
  woede: 'vuur',
  groot: 'bom',
  fenix: 'vuur',
  traag: 'ijs',
  breek: 'ijs',
  spoor: 'ijs',
  mana: 'fles',
  echo: 'vuur',
  krit: 'oog',
  leven: 'hart',
  voet: 'voeten',
  schade: 'zwaard',
  genees: 'hart',
  schild: 'schild',
  merk: 'oog',
  opwek: 'robot',
  rol: 'rolI',
  kop: 'oog',
  door: 'pijl',
  waaier: 'waaier',
  wolk: 'regen',
  brand: 'vuur',
  salvo: 'storm',
  vuur: 'vuur',
  nova: 'ijs',
  ketting: 'bliksem',
  storm: 'storm',
  meteoor: 'bom',
  flits: 'flits',
  blok: 'schild',
  pantser: 'borst',
  wervel: 'draai',
  roof: 'hart',
  titaan: 'kroon',
  klem: 'rommel',
  schil: 'bliksem',
};
export const talentIcoon = id => TALENT_ICOON[id.split('_')[1]] || 'ster';
