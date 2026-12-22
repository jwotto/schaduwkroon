// Alle vormen die een gevonden stuk uitrusting kan hebben, per plek. Een nieuwe vorm is één blok in zwaarden.js, bogen.js, staven.js (of het -meer bestand ernaast), kleding.js,
// of in ../uiterlijk/ (helmen en schouders). Heeft hij een naam, dan kan hij vallen; met grap: true hoort hij bij de grappen.
// Het makkelijkst is een nieuw motief in motieven.js: dat geeft in één keer een helm, schouders, handschoenen, een broek, schoenen en een schild.
import { WAPENS } from '../wapens.js';
import { HELMEN } from '../uiterlijk/hoofddeksels.js';
import { SCHOUDERS } from '../uiterlijk/schouders.js';
import { BORST, HANDEN, BENEN, VOETEN } from './kleding.js';

export const VORMEN = { hoofd: HELMEN, schouders: SCHOUDERS, borst: BORST, handen: HANDEN, benen: BENEN, voeten: VOETEN };
const lijst = (blokken, grap) =>
  Object.entries(blokken)
    .filter(([, v]) => (grap ? v.grap : !v.grap))
    .map(([id, v]) => [id, v.naam, !!v.grap]);
// waar buit uit kiest: [id, naam, grap]. Gewone kleding zonder eigen vorm heeft er geen
export const vormenVoor = (slot, wapen, grap) =>
  slot === 'wapen' ? lijst(WAPENS[wapen].vormen, grap) : VORMEN[slot] ? lijst(VORMEN[slot], grap).filter(v => v[1]) : [];

// kleuren waar gevonden stukken in kunnen vallen: [hoofdkleur, tweede kleur]
export const KLEURSTELLINGEN = [
  ['#ff5757', '#fff069'],
  ['#0061e0', '#fffefb'],
  ['#38c789', '#fff069'],
  ['#fff069', '#ff5757'],
  ['#f9b3d5', '#0061e0'],
  ['#1a1a2e', '#ff5757'],
  ['#fffefb', '#0061e0'],
  ['#7a4fc4', '#fff069'],
  ['#ff9a3c', '#1a1a2e'],
  ['#9fd8ff', '#ff5757'],
  ['#2f6b4f', '#f9b3d5'],
  ['#e8b84a', '#5b3797'],
  ['#5b3797', '#38c789'],
  ['#c2612e', '#9fd8ff'],
  ['#4a4f7a', '#ff9a3c'],
  ['#a5c94a', '#7a4fc4'],
  ['#8d93a6', '#ff5757'],
  ['#d9b8ff', '#2f6b4f'],
  ['#6b4a32', '#38c789'],
  ['#ffb8a0', '#1f3570'],
];
