// Uitrusting: gewone stukken, unieke stukken, sets, gewicht, vloeken, mantels en amuletten.

import { WAPENS } from './wapens.js';
import { vormenVoor, GEKTE, KLEURSTELLINGEN } from './vormen/index.js';
import { rndInt, kies, klem } from '../basis.js';
import { KLASSEN } from './klassen/index.js';
import { SETS, GEWICHT, VLOEK } from './sets.js';
import { RELIKWIE } from './relikwieen.js';

// ------------------------------------------------------------------ voorwerpen
export const SLOTS = ['wapen', 'hoofd', 'schouders', 'borst', 'handen', 'benen', 'voeten', 'ring', 'mantel', 'amulet'];
export const SLOT_NAAM = {
  mantel: 'Mantel',
  amulet: 'Amulet',
  wapen: 'Wapen',
  hoofd: 'Hoofd',
  schouders: 'Schouders',
  borst: 'Borst',
  handen: 'Handen',
  benen: 'Benen',
  voeten: 'Voeten',
  ring: 'Ring',
};
const SLOT_GEWICHT = { wapen: 0, hoofd: 0.8, schouders: 0.7, borst: 1, handen: 0.6, benen: 0.9, voeten: 0.6, ring: 0.6 };
export const ZELDZAAM = [
  { naam: 'Gewoon', kleur: '#fffefb', f: 1 },
  { naam: 'Bijzonder', kleur: '#38c789', f: 1.25 },
  { naam: 'Zeldzaam', kleur: '#3f8cf0', f: 1.55 },
  { naam: 'Episch', kleur: '#b98bff', f: 1.9 },
  { naam: 'Legendarisch', kleur: '#ff9a3c', f: 2.4 },
];
// per gebied een materiaal: [bijvoeglijk, kleur, tweede kleur]
const STOF = [
  ['Leren', '#8a5a3c', '#e8c66a'],
  ['Mosgroene', '#2f6b4f', '#e8c66a'],
  ['IJzeren', '#8d93a6', '#c9d2e3'],
  ['Zonnegouden', '#e8b84a', '#ff5757'],
  ['Schaduwstalen', '#5b3797', '#f9b3d5'],
];
const GRAPTEKST = [
  'Het werkt. Niemand weet waarom.',
  'Gevonden, dus van jou.',
  'Botto vindt dit een prima keuze.',
  'Iemand mist dit vast.',
  'Ruikt een beetje vreemd.',
  'De vorige eigenaar rende heel hard weg. Zonder.',
  'Handgemaakt. Je ziet welke hand.',
  'Volgens de verkoper was dit ooit van een koning. Of van Koning, zijn hond.',
  'Niet wassen boven de dertig graden.',
  'Beschermt tegen monsters en tegen complimenten.',
];
const ACHTER = [
  ['van de Beer', 'leven'],
  ['van de Valk', 'krit'],
  ['van de Wolf', 'aanval'],
  ['van de Haas', 'haast'],
  ['van de Schildpad', 'pantser'],
];
// eigen krachten per soort voorwerp: [effect, voorvoegsel, uitleg, gloed]
const KRACHTEN = {
  wapen: [
    ['brand', 'Vlammende', 'Je treffers zetten vijanden in brand: 30% extra schade over 4 seconden.', '#ff9a3c'],
    ['gif', 'Giftige', 'Je treffers vergiftigen: 20% extra schade over 4 seconden.', '#6fd13f'],
    ['licht', 'Stralende', 'Elke vijfde treffer slaat in als een lichtflits op alle vijanden vlakbij.', '#fff069'],
    ['roof', 'Dorstige', '4% van je schade geneest jou.', '#ff5757'],
  ],
  ring: [
    ['roof', 'Bloedrode', '4% van je schade geneest jou.'],
    ['goud', 'Gouden geluks-', 'Vijanden laten 30% meer goud vallen.'],
    ['snel', 'Rappe', 'Je loopt 8% sneller.'],
  ],
  voeten: [
    ['snel', 'Rappe', 'Je loopt 8% sneller.'],
    ['driesprong', 'Verende', 'Je kunt drie keer springen.'],
  ],
  borst: [
    ['web', 'Kleverige', 'Wie jou van dichtbij raakt, wordt trager.'],
    ['doorn', 'Stekelige', 'Wie jou van dichtbij raakt, krijgt een kwart van die schade terug.'],
  ],
  handen: [['krit', 'Trefzekere', 'Kritieke treffers doen nog eens 20% extra schade.']],
  hoofd: [['wijs', 'Wijze', 'Je krijgt 10% meer ervaring.']],
};
let itemNr = 1;
export const zetItemNr = n => {
  itemNr = Math.max(itemNr, n);
};
// kiest een vorm en een kleurstelling (vormen/index.js): hoe zeldzamer het stuk, hoe gekker
function kiesVorm(soort, { kans }) {
  let x = Math.random(),
    g = 0;
  while (g < 3 && (x -= kans[g]) >= 0) g++;
  const lijst = vormenVoor(soort, g);
  return lijst.length ? kies(lijst) : null;
}
function geefVorm(it, slot, klasse) {
  const { wapen, wapenVormen, schild } = KLASSEN[klasse],
    gek = GEKTE[it.z];
  if (slot === 'wapen' && wapenVormen === false) return; // een beginner krijgt een gewoon zwaard
  const keus = kiesVorm(slot === 'wapen' ? wapen : slot, gek);
  if (keus) {
    const [vorm, naam, grap] = keus;
    it[slot === 'hoofd' || slot === 'schouders' ? 'stijl' : 'vorm'] = vorm;
    if (naam) it.naam = naam;
    if (grap) it.grap = kies(GRAPTEKST);
  }
  if (slot === 'borst' && schild) it.schild = kiesVorm('schild', gek)?.[0]; // het schild hoort bij je harnas
  if (Math.random() < gek.kleur) {
    [it.kl, it.kl2] = kies(KLEURSTELLINGEN);
    it.tint = true; // een eigen kleur gaat voor de kleur van je speelstijl
  }
}
export function maakItem(slot, ilvl, zeldzaam, klasse, o = {}) {
  if (slot === 'mantel' || slot === 'amulet') slot = 'ring'; // mantels en amuletten zijn eigen stukken (maakRelikwie), geen gewone buit
  const r = ZELDZAAM[zeldzaam].f,
    tier = klem(o.tier ?? Math.floor((ilvl - 1) / 4), 0, 4),
    w = SLOT_GEWICHT[slot],
    stof = STOF[tier];
  const it = { id: itemNr++, slot, ilvl, z: zeldzaam, tier, st: {}, kl: stof[1], kl2: stof[2] };
  if (slot === 'wapen') {
    it.st.aanval = Math.round(3 * ilvl * r + 3);
    it.naam = WAPENS[KLASSEN[klasse].wapen].namen[tier];
  } else {
    if (slot !== 'ring') it.st.pantser = Math.round(0.9 * w * ilvl * r + 1);
    it.st.leven = Math.round(3.8 * w * ilvl * r + 2);
    it.naam =
      (slot === 'ring' ? ['Koperen', 'Zilveren', 'Stalen', 'Gouden', 'Obsidiaan'][tier] : stof[0]) +
      ' ' +
      (slot === 'ring' ? 'ring' : KLASSEN[klasse].kleding[slot].toLowerCase());
  }
  if (!o.naam && !o.stijl && slot !== 'ring') geefVorm(it, slot, klasse);
  // bijzonder of beter: een bonus
  if (zeldzaam >= 1 || slot === 'ring') {
    const [achter, stat] = o.bonus ? ACHTER.find(a => a[1] === o.bonus) : kies(ACHTER);
    const sterkte = (slot === 'wapen' ? 1 : Math.max(w, 0.6)) * ilvl * r;
    if (stat === 'leven') it.st.leven = (it.st.leven || 0) + Math.round(3 * sterkte);
    if (stat === 'aanval') it.st.aanval = (it.st.aanval || 0) + Math.round(0.45 * sterkte + 1);
    if (stat === 'pantser') it.st.pantser = (it.st.pantser || 0) + Math.round(0.9 * sterkte + 1);
    if (stat === 'krit') it.st.krit = Math.round((1 + sterkte * 0.09) * 10) / 10;
    if (stat === 'haast') it.st.haast = Math.round((1 + sterkte * 0.11) * 10) / 10;
    it.naam += ' ' + achter;
  }
  // zeldzaam of beter: kans op een eigen kracht (episch en legendarisch altijd)
  const kr = KRACHTEN[slot];
  if (kr && !o.effect && !o.naam && zeldzaam >= 2 && Math.random() < (zeldzaam >= 3 ? 1 : 0.4)) {
    const [eff, voor, tekst, gloed] = kies(kr);
    it.effect = eff;
    it.tekst = tekst;
    it.naam =
      voor + ' ' + (it.naam.startsWith('IJ') ? 'ij' + it.naam.slice(2) : it.naam.charAt(0).toLowerCase() + it.naam.slice(1));
    if (gloed) it.gloed = gloed;
  }
  it.prijs = Math.round((6 + ilvl * 5) * r * r * (slot === 'wapen' ? 1.5 : 0.7 + w) * (it.effect ? 1.5 : 1));
  if (o.naam) it.naam = o.naam;
  if (o.kl) it.kl = o.kl;
  if (o.kl2) it.kl2 = o.kl2;
  if (o.effect) it.effect = o.effect;
  if (o.tekst) it.tekst = o.tekst;
  if (o.stijl) it.stijl = o.stijl;
  if (o.vorm) it.vorm = o.vorm;
  if (o.gloed) it.gloed = o.gloed;
  if (it.grap && !it.tekst) it.tekst = it.grap;
  return it;
}
// unieke voorwerpen (bazen en quests): [slot, ilvl, zeldzaamheid, opties]. Een wapen heeft een naam en een vorm per soort wapen (WAPENS)
export const UNIEK = {
  snaggaboog: [
    'wapen',
    5,
    2,
    {
      naam: { boog: "Snagga's Scheve Boog", zwaard: "Snagga's Hakmes", staf: "Snagga's Stinkstok" },
      vorm: { boog: 'stekels', zwaard: 'slager', staf: 'doorn' },
      bonus: 'krit',
      kl: '#6b8f3a',
      kl2: '#e8c66a',
    },
  ],
  wolvenkap: ['hoofd', 4, 2, { naam: 'Kap van de Roedelleider', bonus: 'haast', kl: '#8d93a6', stijl: 'kap' }],
  springlaarzen: [
    'voeten',
    4,
    2,
    {
      naam: 'Springveerlaarzen',
      vorm: 'vleugels',
      bonus: 'haast',
      kl: '#38c789',
      effect: 'driesprong',
      tekst: 'Je kunt drie keer springen.',
    },
  ],
  zijdemantel: [
    'borst',
    9,
    3,
    {
      naam: 'Mantel van Spinnenzijde',
      vorm: 'spinnenweb',
      bonus: 'leven',
      kl: '#f3f1ea',
      kl2: '#b98bff',
      effect: 'web',
      tekst: 'Wie jou van dichtbij raakt, wordt 20% trager.',
    },
  ],
  gifboog: [
    'wapen',
    9,
    3,
    {
      naam: { boog: 'Gifklier-boog', zwaard: 'Gifklier-kling', staf: 'Gifklier-staf' },
      vorm: { boog: 'slang', zwaard: 'klauw', staf: 'slang' },
      bonus: 'aanval',
      kl: '#6fd13f',
      gloed: '#6fd13f',
      effect: 'gif',
      tekst: 'Je treffers vergiftigen: 20% extra schade over 4 seconden.',
    },
  ],
  gorrukhelm: ['hoofd', 12, 3, { naam: 'IJzerkaak', bonus: 'pantser', kl: '#8d93a6', kl2: '#ff5757', stijl: 'hoorn' }],
  drakenboog: [
    'wapen',
    13,
    4,
    {
      naam: { boog: 'Vuurtands Adem', zwaard: 'Vuurtands Tand', staf: 'Vuurtands Oog' },
      vorm: { boog: 'draak', zwaard: 'vlam', staf: 'oog' },
      bonus: 'krit',
      kl: '#ff5757',
      kl2: '#fff069',
      gloed: '#ff9a3c',
      effect: 'brand',
      tekst: 'Je treffers zetten vijanden in brand: 30% extra schade over 4 seconden.',
    },
  ],
  drakenschubben: [
    'schouders',
    13,
    3,
    { naam: 'Drakenschubben', bonus: 'leven', kl: '#ff5757', kl2: '#fff069', stijl: 'stekel' },
  ],
  faraomasker: ['hoofd', 16, 3, { naam: 'Masker van Khepra', bonus: 'krit', kl: '#e8b84a', kl2: '#0061e0', stijl: 'kroon' }],
  zonnering: [
    'ring',
    16,
    4,
    { naam: 'Ring van de Eeuwige Zon', bonus: 'aanval', effect: 'roof', tekst: '4% van je schade geneest jou.' },
  ],
  schaduwmantel: [
    'borst',
    19,
    4,
    { naam: 'Mantel van de Laatste Nacht', vorm: 'maan', bonus: 'leven', kl: '#2a1f3d', kl2: '#b98bff' },
  ],
  kroonboog: [
    'wapen',
    20,
    4,
    {
      naam: { boog: 'Dageraad', zwaard: 'Dageraad', staf: 'Dageraad' },
      vorm: { boog: 'zon', zwaard: 'zonnekling', staf: 'zon' },
      bonus: 'krit',
      kl: '#fff069',
      kl2: '#fffefb',
      gloed: '#fff069',
      effect: 'licht',
      tekst: 'Elke vijfde treffer slaat in als een lichtflits op alle vijanden vlakbij.',
    },
  ],
  ruiterring: ['ring', 10, 2, { naam: 'Ring van de Bergpas', bonus: 'haast' }],
  arenagordel: [
    'handen',
    15,
    3,
    { naam: 'Vuisten van de Kampioen', vorm: 'boks', bonus: 'aanval', kl: '#ff5757', kl2: '#fff069' },
  ],
  imkerhoed: ['hoofd', 3, 1, { naam: 'Strohoed van boer Barend', bonus: 'leven', kl: '#e8c66a', kl2: '#ff5757', stijl: 'veer' }],
};
export function maakUniek(sleutel, klasse) {
  const [slot, ilvl, z, o] = UNIEK[sleutel],
    perWapen = v => (typeof v === 'object' ? v[KLASSEN[klasse].wapen] : v);
  return maakItem(slot, ilvl, z, klasse, {
    ...o,
    naam: perWapen(o.naam),
    vorm: perWapen(o.vorm),
    uniek: sleutel,
  });
}
// toevallige buit van een vijand
export function rolBuit(ilvl, klasse, geluk = 0) {
  const x = Math.random() - geluk * 0.02;
  const z = x < 0.015 ? 3 : x < 0.1 ? 2 : x < 0.42 ? 1 : 0;
  return maakItem(kies(SLOTS), Math.max(1, ilvl + rndInt(-1, 1)), z, klasse);
}

// een gevonden stuk bijzonder maken: het hoort bij de set van de wereld, is licht of zwaar, en heel soms vervloekt
const klein = n => (n.startsWith('IJ') ? 'ij' + n.slice(2) : n.charAt(0).toLowerCase() + n.slice(1));
export function verrijk(it, wereldId, o = {}) {
  if (!it || !it.slot) return it;
  const r = Math.random;
  if (it.slot !== 'wapen' && it.slot !== 'ring' && r() < 0.5) {
    it.gewicht = kies(Object.keys(GEWICHT));
    if (it.st.pantser) it.st.pantser = Math.max(1, Math.round(it.st.pantser * GEWICHT[it.gewicht].pantser));
    it.naam = GEWICHT[it.gewicht].voor + klein(it.naam);
  }
  if (SETS[wereldId] && it.slot !== 'ring' && r() < (o.setKans ?? 0.55)) {
    it.set = wereldId;
    const L = SETS[wereldId];
    it.kl = L.kl;
    it.kl2 = L.kl2;
    it.tint = true;
    if (it.slot === 'hoofd') it.stijl = L.helm;
    if (it.slot === 'schouders') it.stijl = L.schouders;
  } // de set staat in de uitleg van het stuk, niet in de naam
  if (o.vloek && r() < o.vloek) {
    it.vloek = kies(Object.keys(VLOEK));
    for (const k in it.st) it.st[k] = Math.round(it.st[k] * 1.5);
    it.naam = 'Vervloekte ' + klein(it.naam);
    it.tekst = VLOEK[it.vloek].tekst + ' Daar staat tegenover dat het de helft sterker is.';
  }
  return it;
}

export function maakRelikwie(id, ilvl) {
  const r = RELIKWIE[id];
  return {
    id: itemNr++,
    slot: r.plek,
    ilvl,
    z: 3,
    tier: 4,
    relikwie: id,
    naam: r.naam,
    kl: r.kl,
    kl2: '#fff069',
    st: { leven: Math.round(4 * ilvl + 6) },
    effect: r.effect || 'r_' + id,
    tekst: r.tekst,
    prijs: 60 + ilvl * 12,
  };
}
export const willekeurigRelikwie = ilvl => {
  const l = Object.keys(RELIKWIE);
  return maakRelikwie(l[Math.floor(Math.random() * l.length)], ilvl);
};
