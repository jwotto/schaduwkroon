// Alle vormen die een gevonden stuk uitrusting kan hebben, per plek. Een nieuwe vorm is één blok in zwaarden.js, bogen.js, staven.js (of het -meer bestand ernaast), kleding.js,
// of in ../uiterlijk/ (helmen en schouders). Heeft hij een naam, dan kan hij vallen; met grap: true hoort hij bij de grappen.
// Het makkelijkst is een nieuw motief in motieven.js: dat geeft in één keer een helm, schouders, handschoenen, een broek, schoenen en een schild.
import { WAPENS } from '../wapens.js';
import { HELMEN } from '../uiterlijk/hoofddeksels.js';
import { SCHOUDERS } from '../uiterlijk/schouders.js';
import { BORST, HANDEN, BENEN, VOETEN, SCHILDEN } from './kleding.js';

export const VORMEN = { hoofd: HELMEN, schouders: SCHOUDERS, borst: BORST, handen: HANDEN, benen: BENEN, voeten: VOETEN };
// Hoe gek een vorm is: 0 het simpele stuk (geen naam), 1 rustig, 2 bijzonder, 3 een grap (grap: true).
// Een vorm met een naam is vanzelf bijzonder. Hoort hij bij de rustige stukken, zet hem dan ook hier.
export const RUSTIG = {
  zwaard: ['slager', 'bijl', 'hamer', 'katana', 'rapier', 'drietand', 'hellebaard', 'knots', 'piek'],
  boog: ['hoekig', 'golf', 'krul', 'kabel', 'dubbel', 'blad'],
  staf: ['ring', 'doorn', 'boom', 'drietand', 'zon'],
  hoofd: ['ridder', 'piraat', 'vos', 'lauwer'],
  schouders: ['vacht'],
  borst: ['kuras', 'schubben', 'gewatteerd', 'kruisband', 'platen', 'malien', 'gladiator', 'jager', 'veters'],
  handen: ['want', 'klauw'],
  benen: ['platen', 'gestreept', 'pof'],
  voeten: ['hoog', 'spijker', 'krul'],
  schild: ['toren', 'punt', 'ster'],
};
// Hoe zeldzamer, hoe gekker. Per zeldzaamheid (gewoon, bijzonder, zeldzaam, episch, legendarisch) de kans op gekte 0, 1, 2 en 3,
// en de kans op een eigen kleurstelling. Gewone spullen zijn dus altijd simpel, in de kleur van hun materiaal
export const GEKTE = [
  { kans: [1, 0, 0, 0], kleur: 0 },
  { kans: [0.4, 0.6, 0, 0], kleur: 0.35 },
  { kans: [0, 0.4, 0.55, 0.05], kleur: 0.6 },
  { kans: [0, 0, 0.55, 0.45], kleur: 0.85 },
  { kans: [0, 0, 0.3, 0.7], kleur: 1 },
];
const gekte = (soort, id, v) => (!v.naam ? 0 : v.grap ? 3 : RUSTIG[soort].includes(id) ? 1 : 2);
const blokkenVan = soort => WAPENS[soort]?.vormen || (soort === 'schild' ? SCHILDEN : VORMEN[soort]) || {};
// waar buit uit kiest: [id, naam, grap]. soort is een soort wapen, een plek of 'schild'. Kleding zonder vorm is het simpele stuk van je klasse
export const vormenVoor = (soort, g) =>
  Object.entries(blokkenVan(soort))
    .filter(([id, v]) => gekte(soort, id, v) === g && (g || WAPENS[soort] || soort === 'schild'))
    .map(([id, v]) => [id, v.naam, !!v.grap]);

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
