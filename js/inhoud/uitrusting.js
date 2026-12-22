// Uitrusting: gewone stukken, unieke stukken, sets, gewicht, vloeken, mantels en amuletten.

import { WAPENS, wapenVormen } from './wapens.js';
import { rndInt, kies, klem } from '../basis.js';
import { KLASSEN } from './klassen.js';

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
const NAAM = {
  jager: {
    hoofd: 'Kap',
    schouders: 'Schouderlappen',
    borst: 'Wambuis',
    handen: 'Handschoenen',
    benen: 'Broek',
    voeten: 'Laarzen',
    ring: 'Ring',
  },
  krijger: {
    hoofd: 'Helm',
    schouders: 'Schouderplaten',
    borst: 'Kuras',
    handen: 'Handschoenen',
    benen: 'Beenplaten',
    voeten: 'Laarzen',
    ring: 'Ring',
  },
  magier: {
    hoofd: 'Punthoed',
    schouders: 'Mantelkraag',
    borst: 'Gewaad',
    handen: 'Handschoenen',
    benen: 'Rok',
    voeten: 'Sloffen',
    ring: 'Ring',
  },
};
// Grappen bij hoofddeksels en kleding (die van wapens staan in js/inhoud/wapens.js)
const HOEDGRAP = [
  ['emmer', 'Emmer'],
  ['pan', 'Steelpan'],
  ['theemuts', 'Theemuts'],
  ['vergiet', 'Vergiet'],
];
const KLEDINGGRAP = {
  borst: ['Kamerjas', 'Kersttrui', 'Regenton'],
  handen: ['Ovenwanten', 'Afwashandschoenen'],
  benen: ['Pyjamabroek', 'Zwembroek'],
  voeten: ['Badslippers', 'Klompen', 'Geitenwollen sokken'],
  schouders: ['Sierkussens', 'Epauletten van opa'],
};
const GRAPTEKST = [
  'Het werkt. Niemand weet waarom.',
  'Gevonden, dus van jou.',
  'Botto vindt dit een prima keuze.',
  'Iemand mist dit vast.',
  'Ruikt een beetje vreemd.',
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
      NAAM[klasse][slot].toLowerCase();
  }
  // de vorm: wapens wisselen van vorm, en soms valt er iets wat eigenlijk geen wapen of harnas is
  if (!o.naam && !o.stijl && slot !== 'ring') {
    const gr = Math.random() < 0.07;
    if (slot === 'wapen') {
      if (KLASSEN[klasse].wapenVormen !== false) {
        const [vorm, naam] = kies(wapenVormen(KLASSEN[klasse].wapen, gr));
        it.vorm = vorm;
        if (naam) {
          it.naam = naam;
          it.grap = kies(GRAPTEKST);
        }
      }
    } else if (slot === 'hoofd' && gr) {
      const [stijl, naam] = kies(HOEDGRAP);
      it.stijl = stijl;
      it.naam = naam;
      it.grap = kies(GRAPTEKST);
    } else if (gr && KLEDINGGRAP[slot]) {
      it.naam = kies(KLEDINGGRAP[slot]);
      it.grap = kies(GRAPTEKST);
    }
  }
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
  if (o.gloed) it.gloed = o.gloed;
  if (it.grap && !it.tekst) it.tekst = it.grap;
  return it;
}
// unieke voorwerpen (bazen en quests): [slot, ilvl, zeldzaamheid, opties]
export const UNIEK = {
  snaggaboog: [
    'wapen',
    5,
    2,
    {
      naam: { jager: "Snagga's Scheve Boog", krijger: "Snagga's Hakmes", magier: "Snagga's Stinkstok" },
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
    { naam: 'Springveerlaarzen', bonus: 'haast', kl: '#38c789', effect: 'driesprong', tekst: 'Je kunt drie keer springen.' },
  ],
  zijdemantel: [
    'borst',
    9,
    3,
    {
      naam: 'Mantel van Spinnenzijde',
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
      naam: { jager: 'Gifklier-boog', krijger: 'Gifklier-kling', magier: 'Gifklier-staf' },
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
      naam: { jager: 'Vuurtands Adem', krijger: 'Vuurtands Tand', magier: 'Vuurtands Oog' },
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
  schaduwmantel: ['borst', 19, 4, { naam: 'Mantel van de Laatste Nacht', bonus: 'leven', kl: '#2a1f3d', kl2: '#b98bff' }],
  kroonboog: [
    'wapen',
    20,
    4,
    {
      naam: { jager: 'Dageraad', krijger: 'Dageraad', magier: 'Dageraad' },
      bonus: 'krit',
      kl: '#fff069',
      kl2: '#fffefb',
      gloed: '#fff069',
      effect: 'licht',
      tekst: 'Elke vijfde treffer slaat in als een lichtflits op alle vijanden vlakbij.',
    },
  ],
  ruiterring: ['ring', 10, 2, { naam: 'Ring van de Bergpas', bonus: 'haast' }],
  arenagordel: ['handen', 15, 3, { naam: 'Vuisten van de Kampioen', bonus: 'aanval', kl: '#ff5757', kl2: '#fff069' }],
  imkerhoed: ['hoofd', 3, 1, { naam: 'Strohoed van boer Barend', bonus: 'leven', kl: '#e8c66a', kl2: '#ff5757', stijl: 'veer' }],
};
export function maakUniek(sleutel, klasse) {
  const [slot, ilvl, z, o] = UNIEK[sleutel];
  return maakItem(slot, ilvl, z, klasse, { ...o, naam: typeof o.naam === 'object' ? o.naam[klasse] : o.naam, uniek: sleutel });
}
// toevallige buit van een vijand
export function rolBuit(ilvl, klasse, geluk = 0) {
  const x = Math.random() - geluk * 0.02;
  const z = x < 0.015 ? 3 : x < 0.1 ? 2 : x < 0.42 ? 1 : 0;
  return maakItem(kies(SLOTS), Math.max(1, ilvl + rndInt(-1, 1)), z, klasse);
}
NAAM.avonturier = NAAM.krijger;

// ------------------------------------------------------------------ sets, gewicht en vloeken: uitrusting die je speelstijl verandert
// per wereld een set. Draag 2, 4 of 6 stukken voor de bonussen
export const SETS = {
  marken: ['Houthakkers', ['8% meer leven', '10% sneller lopen', 'Ontwijken kan 30% eerder opnieuw']],
  woud: ['Spinnenzijde', ['8% meer kans op kritiek', 'Je treffers vergiftigen', 'Je kunt drie keer springen']],
  berg: ['Orkenijzer', ['15% meer pantser', 'Wie je van dichtbij raakt krijgt een deel terug', '20% meer schade']],
  zand: ['Faraogoud', ['15% meer goud', 'Elke vijfde treffer slaat over', 'Je valt 15% sneller aan']],
  schaduw: ['Schaduwstaal', ['8% meer schade', 'Je geneest een beetje bij elke treffer', '25% meer schade']],
};
export const GEWICHT = {
  licht: ['Licht', 'minder pantser, je loopt sneller'],
  zwaar: ['Zwaar', 'meer pantser en verdediging, je loopt trager'],
};
export const VLOEK = {
  broos: 'Vervloekt: je krijgt 15% meer schade.',
  dorst: 'Vervloekt: een geneesdrankje minder op expeditie.',
  traag: 'Vervloekt: je loopt 6% trager.',
};
// een gevonden stuk bijzonder maken: het hoort bij de set van de wereld, is licht of zwaar, en heel soms vervloekt
const klein = n => (n.startsWith('IJ') ? 'ij' + n.slice(2) : n.charAt(0).toLowerCase() + n.slice(1));
export function verrijk(it, wereldId, o = {}) {
  if (!it || !it.slot) return it;
  const r = Math.random;
  if (it.slot !== 'wapen' && it.slot !== 'ring' && r() < 0.5) {
    it.gewicht = r() < 0.5 ? 'licht' : 'zwaar';
    if (it.st.pantser) it.st.pantser = Math.max(1, Math.round(it.st.pantser * (it.gewicht === 'licht' ? 0.7 : 1.35)));
    it.naam = (it.gewicht === 'licht' ? 'Lichte ' : 'Zware ') + klein(it.naam);
  }
  if (SETS[wereldId] && it.slot !== 'ring' && r() < (o.setKans ?? 0.55)) {
    it.set = wereldId;
    const L = SETLOOK[wereldId];
    it.kl = L[0];
    it.kl2 = L[1];
    if (it.slot === 'hoofd') it.stijl = L[2];
    if (it.slot === 'schouders') it.stijl = L[3];
  } // de set staat in de uitleg van het stuk, niet in de naam
  if (o.vloek && r() < o.vloek) {
    it.vloek = ['broos', 'dorst', 'traag'][Math.floor(r() * 3)];
    for (const k in it.st) it.st[k] = Math.round(it.st[k] * 1.5);
    it.naam = 'Vervloekte ' + klein(it.naam);
    it.tekst = VLOEK[it.vloek] + ' Daar staat tegenover dat het de helft sterker is.';
  }
  return it;
}

// hoe een set eruitziet: [kleur, tweede kleur, soort helm, soort schouders]
export const SETLOOK = {
  marken: ['#38c789', '#fff069', 'veer', 'rand'],
  woud: ['#f9b3d5', '#fffefb', 'kap', 'rand'],
  berg: ['#8d93a6', '#ff5757', 'hoorn', 'stekel'],
  zand: ['#fff069', '#0061e0', 'kroon', 'rand'],
  schaduw: ['#3a3550', '#ff5757', 'vleugel', 'stekel'],
};
// ------------------------------------------------------------------ mantels en amuletten: stukken die een regel van het spel veranderen
// [plek, naam, kleur, wat het doet, effect]
export const RELIKWIE = {
  zweef: ['mantel', 'Zweefmantel', '#9fd8ff', 'Houd springen ingedrukt in de lucht en je zweeft langzaam omlaag.'],
  wind: ['mantel', 'Windmantel', '#38c789', 'Je kunt twee keer sprinten in de lucht.'],
  schim: ['mantel', 'Schimmenmantel', '#3a3550', 'Na ontwijken ben je een hele tel langer onkwetsbaar.'],
  veren: ['mantel', 'Verenmantel', '#fffefb', 'Je dubbele sprong gaat een kwart hoger en vallen in een afgrond doet geen pijn.'],
  stekel: ['mantel', 'Stekelmantel', '#ff5757', 'Wie jou van dichtbij raakt, krijgt een flink deel terug.', 'doorn'],
  koning: ['mantel', 'Koningsmantel', '#f2c14e', 'Vijanden laten de helft meer goud en grondstoffen vallen.'],
  reus: ['amulet', 'Reuzenkiezel', '#ff8a5c', 'Je bent een kop groter en hebt 25% meer leven, maar loopt iets trager.'],
  krimp: ['amulet', 'Krimpsteen', '#f9b3d5', 'Je bent een stuk kleiner en loopt 12% sneller. Schoten vliegen over je heen.'],
  spiegel: ['amulet', 'Spiegelamulet', '#c9d2e3', 'Een tegenstoot verdooft alle vijanden om je heen.'],
  komeet: ['amulet', 'Komeetsteen', '#ff5757', 'Je grondstamp is de helft groter en laat een brandende plek achter.'],
  bloed: ['amulet', 'Bloedsteen', '#c2452e', 'Je geneest bij elke treffer, maar hebt 10% minder leven.', 'roof'],
  storm: ['amulet', 'Stormoog', '#fff069', 'Elke vijfde treffer slaat over op vijanden in de buurt.', 'licht'],
  hanger: ['amulet', 'Hanger van Botto', '#0061e0', 'Botto schiet 40% harder en staat twee keer zo snel weer op.'],
  klaver: ['amulet', 'Klavertje Vijf', '#38c789', 'Kisten geven vaker iets zeldzaams en je vindt een kwart meer goud.'],
};
export function maakRelikwie(id, ilvl) {
  const r = RELIKWIE[id];
  return {
    id: itemNr++,
    slot: r[0],
    ilvl,
    z: 3,
    tier: 4,
    relikwie: id,
    naam: r[1],
    kl: r[2],
    kl2: '#fff069',
    st: { leven: Math.round(4 * ilvl + 6) },
    effect: r[4] || 'r_' + id,
    tekst: r[3],
    prijs: 60 + ilvl * 12,
  };
}
export const willekeurigRelikwie = ilvl => {
  const l = Object.keys(RELIKWIE);
  return maakRelikwie(l[Math.floor(Math.random() * l.length)], ilvl);
};
