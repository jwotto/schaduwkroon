// Expedities: een kerker die elke keer anders wordt opgebouwd uit losse kamers (vechten, platformstukken, rust, schat, eind),
// met een eigen doel per missie, zegens onderweg en een einde als je neergaat.
import { THREE, scene, MAT, vorm, doos, cil, kegel } from './render.js';
import { K, TAU, klem, rnd, kies, zaad, stuur, op, tint } from './basis.js';
import {
  platform,
  bouw,
  bouwKerker,
  bouwLos,
  losBlok,
  blok,
  zetVanger,
  ruimExpeditie,
  botst,
  grond,
  puntVast,
  vrijePlek,
  zitVast,
} from './wereld.js';
import { G, S, T, bewaar, krijgStof, krijgXp, Z, geb, krijgItem } from './staat.js';
import { maakItem, maakUniek, xpQuest, VIJAND, verrijk, BAASBUIT, KLASSEN, willekeurigRelikwie } from './data.js';
import { maakVijand, wisVijanden, laatVallen, monsterStem } from './vijanden.js';
import { schadeVijand, duw } from './spel.js';
import {
  stoot,
  ring,
  flits,
  getal,
  v3,
  schadeSpeler,
  zetSpeler,
  wisGevaren,
  wisProjectielen,
  genees,
  herreken,
  kan,
  cameraNu,
  projectielen,
} from './spel.js';
import { ding, dingWeg, werkers, MODEL } from './dingen.js';
import { plaatjeIn, buitPlaatje } from './buitplaatjes.js';
import { kerkers } from './oefenkamer.js';
import { TG, KAMERS, GANGEN, zetNeer, plattegrond, draaiKaart, schuineTegels, draai } from './kamers.js';
import { sfx } from './geluid.js';
import { themaBouw, themaWerk } from './themas.js';
import { maakMaatje, maatjeSoort, laatVrij, wisMaatjes } from './maatje.js';
import { wensTekst } from './maat.js';

const OX = 3000,
  OZ = 0,
  OY = 20;

// ------------------------------------------------------------------ werelden en hun thema's
// elk thema: eigen monsters (zwak, schut, sterk, vlieg) en kleuren van vloer, muur en platforms. Per expeditie wordt er één gekozen, zodat dezelfde wereld er steeds anders uitziet
export const WERELDEN = [
  {
    id: 'marken',
    kleur: K.MINT,
    naam: 'De Groene Marken',
    lvl: 1,
    stof: 'hout',
    baas: 'goblinbaas',
    zwak: ['goblin', 'wolf', 'everzwijn'],
    schut: ['goblinboog'],
    sterk: ['bandiet'],
    vlieg: ['vleermuis'],
    elite: 'trol',
    themas: [
      {
        naam: 'Mosgroeve',
        mech: ['paddenstoel'],
        patroon: 'keien',
        zwak: ['goblin', 'wolf', 'slijm'],
        schut: ['goblinboog'],
        sterk: ['boomgeest'],
        vlieg: ['vleermuis'],
        lucht: 0x16302a,
        vloer: [0x4f8a5f, 0x477e56],
        muur: 0x2d4a3a,
        rand: 0x7fc08a,
        plat: 0x8fd49a,
        beweeg: 0xf2c14e,
      },
      {
        naam: 'Rovershol',
        mech: ['struikeldraad', 'wijnvat'],
        patroon: 'planken',
        zwak: ['rat', 'goblin', 'rat'],
        schut: ['goblinboog'],
        sterk: ['bandiet'],
        vlieg: ['vleermuis'],
        lucht: 0x2a2018,
        vloer: [0x8a6f4d, 0x7d6444],
        muur: 0x4a3a28,
        rand: 0xb8935f,
        plat: 0xd9a866,
        beweeg: 0xff8a5c,
      },
      {
        naam: 'Oude Kelder',
        mech: ['wijnvat', 'drukplaat'],
        patroon: 'ruit',
        zwak: ['rat', 'spin', 'rat'],
        schut: ['goblinboog'],
        sterk: ['skelet'],
        vlieg: ['vleermuis'],
        lucht: 0x1c2233,
        vloer: [0x5d688a, 0x545e7e],
        muur: 0x2f3654,
        rand: 0x8c98c4,
        plat: 0x7fd6b0,
        beweeg: 0x9a6bff,
      },
      {
        naam: 'Boomtoppen',
        buiten: true,
        mech: ['paddenstoel', 'windvlaag'],
        patroon: 'planken',
        lucht: 0x7ec8e3,
        vloer: [0xb8935f, 0xa9854f],
        muur: 0x3f7a4a,
        rand: 0x6fd13f,
        plat: 0xd9a866,
        beweeg: 0xf2c14e,
      },
    ],
  },
  {
    id: 'woud',
    kleur: K.BUBBLEGUM,
    naam: 'Het Schemerwoud',
    lvl: 7,
    stof: 'zijde',
    baas: 'spinnenkoningin',
    zwak: ['spin', 'gifspin', 'schemerwolf', 'slijm'],
    schut: ['heks'],
    sterk: ['boomgeest'],
    vlieg: ['vleermuis'],
    elite: 'trol',
    themas: [
      {
        naam: 'Spinnengrot',
        mech: ['web'],
        patroon: 'keien',
        zwak: ['spin', 'gifspin', 'gifspin'],
        schut: ['heks'],
        sterk: ['boomgeest'],
        vlieg: ['vleermuis'],
        lucht: 0x0e1620,
        vloer: [0x2a4a55, 0x24424d],
        muur: 0x1b2e3a,
        rand: 0x3a6a70,
        plat: 0x58a39a,
        beweeg: 0x6fd13f,
        lava: 0x6fd13f,
      },
      {
        naam: 'Zwammenkelder',
        mech: ['sporen', 'zwam'],
        patroon: 'effen',
        zwak: ['slijm', 'gifspin', 'rat'],
        schut: ['heks', 'imp'],
        sterk: ['boomgeest'],
        vlieg: ['schim'],
        lucht: 0x1a1030,
        vloer: [0x4a3a6a, 0x423360],
        muur: 0x2a1f44,
        rand: 0x9a6bff,
        plat: 0xf9b3d5,
        beweeg: 0x6fd13f,
        lava: 0x6fd13f,
      },
      {
        naam: 'Wortelgangen',
        mech: ['wortel', 'modder'],
        patroon: 'banen',
        zwak: ['schemerwolf', 'everzwijn', 'wolf'],
        schut: ['goblinboog', 'heks'],
        sterk: ['steengolem'],
        vlieg: ['vleermuis'],
        lucht: 0x12180e,
        vloer: [0x55603a, 0x4c5633],
        muur: 0x2e3420,
        rand: 0x8a9a55,
        plat: 0xb8c46a,
        beweeg: 0xf2c14e,
      },
      {
        naam: 'Moeras',
        buiten: true,
        mech: ['modder', 'sporen'],
        patroon: 'keien',
        lucht: 0x5a7a6a,
        vloer: [0x5f7a4a, 0x556e42],
        muur: 0x33442a,
        rand: 0x8a9a55,
        plat: 0xb8c46a,
        beweeg: 0x6fd13f,
        lava: 0x6fd13f,
      },
    ],
  },
  {
    id: 'berg',
    kleur: K.BLAUW,
    naam: 'De Donderbergen',
    lvl: 13,
    stof: 'ijzer',
    baas: 'orkbaas',
    zwak: ['ork', 'rat', 'ork'],
    schut: ['orksjamaan', 'harpij'],
    sterk: ['steengolem'],
    vlieg: ['harpij'],
    elite: 'trol',
    themas: [
      {
        naam: 'Orkenmijn',
        mech: ['mijnkar', 'geiser'],
        patroon: 'planken',
        zwak: ['ork', 'rat', 'ork'],
        schut: ['orksjamaan'],
        sterk: ['steengolem'],
        vlieg: ['vleermuis'],
        lucht: 0x1a1214,
        vloer: [0x6b5a52, 0x5f4f48],
        muur: 0x3d302c,
        rand: 0x8a7468,
        plat: 0xc98a5a,
        beweeg: 0xff9a3c,
        lava: 0xff7a3c,
      },
      {
        naam: 'IJsgrot',
        mech: ['glad', 'ijspegel'],
        patroon: 'effen',
        zwak: ['schemerwolf', 'ork', 'slijm'],
        schut: ['harpij'],
        sterk: ['steengolem'],
        vlieg: ['harpij'],
        lucht: 0x10203a,
        vloer: [0x7f9fc4, 0x7494b8],
        muur: 0x3d5a80,
        rand: 0xbfe0ff,
        plat: 0xdff0ff,
        beweeg: 0x6aa8ff,
      },
      {
        naam: 'Dwergenhal',
        mech: ['hamer'],
        patroon: 'kruis',
        zwak: ['skelet', 'ork', 'bandiet'],
        schut: ['orksjamaan', 'botmagier'],
        sterk: ['doodsridder'],
        vlieg: ['schim'],
        lucht: 0x161420,
        vloer: [0x5a5870, 0x514f66],
        muur: 0x33313f,
        rand: 0xe8b84a,
        plat: 0xe8b84a,
        beweeg: 0xff5757,
        lava: 0xff7a3c,
      },
      {
        naam: 'Bergpas',
        buiten: true,
        mech: ['sneeuwbal', 'windvlaag', 'glad'],
        patroon: 'effen',
        lucht: 0xa9cdf0,
        vloer: [0xe6eef8, 0xd6e2f0],
        muur: 0x6a7a94,
        rand: 0xfffefb,
        plat: 0xbfe0ff,
        beweeg: 0x9a6bff,
      },
    ],
  },
  {
    id: 'zand',
    kleur: K.ZON,
    naam: 'De Gloeiende Zanden',
    lvl: 19,
    stof: 'glas',
    baas: 'farao',
    zwak: ['skelet', 'schorpioen', 'skelet'],
    schut: ['djinn'],
    sterk: ['mummie'],
    vlieg: ['djinn'],
    elite: 'trol',
    themas: [
      {
        naam: 'Tombe',
        mech: ['drukplaat'],
        patroon: 'ruit',
        zwak: ['skelet', 'schorpioen', 'rat'],
        schut: ['botmagier'],
        sterk: ['mummie'],
        vlieg: ['schim'],
        lucht: 0x1f1608,
        vloer: [0xe6c27e, 0xdcb56e],
        muur: 0xb07a48,
        rand: 0xe6b877,
        plat: 0xfff069,
        beweeg: 0x38c789,
      },
      {
        naam: 'Verzonken Tempel',
        mech: ['water'],
        patroon: 'kruis',
        zwak: ['schorpioen', 'slijm', 'spin'],
        schut: ['djinn'],
        sterk: ['steengolem'],
        vlieg: ['djinn'],
        lucht: 0x0e2a30,
        vloer: [0x6fb0a0, 0x65a394],
        muur: 0x2f6a66,
        rand: 0xa8e0c8,
        plat: 0xe6c27e,
        beweeg: 0xff8a5c,
      },
      {
        naam: 'Glasgrot',
        mech: ['kristal'],
        patroon: 'effen',
        zwak: ['schorpioen', 'gifspin', 'skelet'],
        schut: ['djinn', 'zandworm'],
        sterk: ['mummie'],
        vlieg: ['imp'],
        lucht: 0x2a1020,
        vloer: [0xd98aa0, 0xcc7f95],
        muur: 0x7a3a55,
        rand: 0xffc4d6,
        plat: 0xfff069,
        beweeg: 0x9fd8ff,
      },
      {
        naam: 'Oase',
        buiten: true,
        mech: ['water', 'palm'],
        patroon: 'effen',
        lucht: 0xf2c98a,
        vloer: [0xe6c27e, 0xdcb56e],
        muur: 0xb07a48,
        rand: 0x6fd13f,
        plat: 0xfff069,
        beweeg: 0x4fb3d9,
      },
    ],
  },
  {
    id: 'schaduw',
    kleur: K.KORAAL,
    naam: 'De Schaduwlanden',
    lvl: 25,
    stof: 'schaduwsteen',
    baas: 'lich',
    zwak: ['doodsridder', 'imp', 'skelet'],
    schut: ['botmagier', 'imp'],
    sterk: ['schim'],
    vlieg: ['imp'],
    elite: 'demon',
    themas: [
      {
        naam: 'Schaduwburcht',
        mech: ['schaduwvuur'],
        patroon: 'kruis',
        lucht: 0x120a1c,
        vloer: [0x4a4560, 0x423d57],
        muur: 0x2a2440,
        rand: 0x7a4fc4,
        plat: 0x9a6bff,
        beweeg: 0xff5757,
        lava: 0x9a6bff,
      },
      {
        naam: 'Beenderkelder',
        mech: ['botten'],
        patroon: 'keien',
        zwak: ['skelet', 'rat', 'skelet'],
        schut: ['botmagier'],
        sterk: ['mummie', 'doodsridder'],
        vlieg: ['schim'],
        lucht: 0x14141c,
        vloer: [0x8a8a98, 0x7e7e8c],
        muur: 0x44444f,
        rand: 0xdcdce6,
        plat: 0xfffefb,
        beweeg: 0x9a6bff,
        lava: 0x9a6bff,
      },
      {
        naam: 'Niemandsland',
        mech: ['geiser'],
        patroon: 'effen',
        lucht: 0x200a10,
        vloer: [0x6a3a44, 0x60333d],
        muur: 0x3a1a22,
        rand: 0xff5757,
        plat: 0xff8a5c,
        beweeg: 0xfff069,
        lava: 0xff5757,
      },
      {
        naam: 'Zwevende Ruïnes',
        buiten: true,
        mech: ['kristal', 'schaduwvuur', 'windvlaag'],
        patroon: 'ruit',
        lucht: 0x3a2a5c,
        vloer: [0x8a8aa8, 0x7c7c9a],
        muur: 0x4a4560,
        rand: 0xdcdce6,
        plat: 0x9a6bff,
        beweeg: 0xff5757,
        lava: 0x9a6bff,
      },
    ],
  },
];
export const STOF = {
  hout: ['Hout', '#38c789'],
  steen: ['Steen', '#fffefb'],
  zijde: ['Zijde', '#f9b3d5'],
  ijzer: ['IJzer', '#0061e0'],
  glas: ['Glas', '#fff069'],
  schaduwsteen: ['Schaduwsteen', '#1a1a2e'],
  kristal: ['Kristal', '#ff5757'],
  onderdeel: ['Onderdelen', '#fff069'],
};

// ------------------------------------------------------------------ zegens
export const ZEGENS = {
  schade: ['Scherp gemaakt', '15% meer schade.', 'zwaard'],
  leven: ['Dikke huid', '20% meer leven.', 'hart'],
  snel: ['Lichte voeten', '8% sneller lopen.', 'spring'],
  krit: ['Gelukje', '10% meer kans op een kritieke treffer.', 'ster'],
  haast: ['Koffie', 'Je valt 12% sneller aan.', 'bliksem'],
  brand: ['Lucifer', 'Je treffers zetten vijanden in brand.', 'vuur', 1],
  gif: ['Gifbeker', 'Je treffers vergiftigen.', 'drank', 1],
  roof: ['Vampiertje', 'Je geneest een beetje bij elke treffer.', 'hart', 1],
  licht: ['Statisch', 'Elke vijfde treffer slaat over op vijanden in de buurt.', 'bliksem', 1],
  doorn: ['Stekelvarken', 'Wie jou van dichtbij raakt, krijgt een deel terug.', 'schild', 1],
  driesprong: ['Derde sprong', 'Je kunt drie keer springen.', 'spring', 1],
  fles: ['Extra fles', 'Je krijgt er nu een geneesdrankje bij.', 'drank'],
  goud: ['Gouden neus', '40% meer goud.', 'munt'],
  stof: ['Grote zakken', '40% meer grondstoffen.', 'tas'],
  stamp: ['Loden schoenen', 'Je grondstamp raakt een groter gebied en doet 50% meer schade.', 'spring'],
  kruit: ['Kort lontje', 'Vaten en potten ontploffen twee keer zo hard.', 'vuur', 1],
  val: ['Zwaartekracht', 'Een monster dat in de afgrond valt geneest je en laat goud achter.', 'munt', 1],
  zolen: ['Hete zolen', 'Als je glijdt laat je een spoor van vuur achter.', 'vuur', 1],
  tegen: ['Kaatsbal', 'Een tegenstoot verdooft alle vijanden om je heen.', 'schild', 1],
  botto: ['Botto op dreef', 'Botto schiet veel harder.', 'robot'],
};

// ------------------------------------------------------------------ missies
const BIJV = [
  'Vochtige',
  'Verdachte',
  'Tochtige',
  'Vergeten',
  'Kleverige',
  'Echoënde',
  'Scheve',
  'Onbetaalde',
  'Rammelende',
  'Halfvolle',
  'Dubieuze',
  'Gezellige',
  'Iets Te Stille',
  'Derdehands',
  'Onverzekerde',
];
const VAN = [
  'van Oom Knars',
  'zonder Nooduitgang',
  'met Uitzicht',
  'van de Buren',
  'waar het Tocht',
  'vol Regels',
  'van Tante Grom',
  'met Achterstallig Onderhoud',
  'die Niemand Wilde',
  'van Vroeger',
  'met de Rare Lucht',
  'onder de Wasmand',
];
export const DOELEN = {
  baas: { naam: 'Versla de baas', tekst: m => `Aan het eind zit ${VIJAND[WERELDEN[m.wereld].baas].naam}. Die moet weg.` },
  red: {
    naam: 'Bevrijd een bewoner',
    tekst: () => 'Iemand zit opgesloten in de laatste kamer. Versla de bewakers en maak de kooi open.',
  },
  kristal: {
    naam: 'Zoek de kristallen',
    tekst: m => `Er liggen ${m.n} kristallen verstopt, meestal op vervelende plekken. Vind ze allemaal en ga naar de uitgang.`,
  },
  jacht: {
    naam: 'Grote schoonmaak',
    tekst: m => `Versla ${m.n} keer een ${VIJAND[m.soort].naam.toLowerCase()} en daarna hun aanvoerder.`,
  },
  sleutel: {
    naam: 'De zware sleutel',
    tekst: () =>
      'In de laatste kamer ligt een sleutel zo groot als jijzelf. Sjouw hem naar het slot. Met je handen vol kun je niet slaan, wel gooien.',
  },
  ontsnap: {
    naam: 'Grijp en ren',
    tekst: () =>
      'In de laatste kamer staat een gouden beeld. Zodra je het pakt loopt de kamer vol lava. Klim naar het portaal bovenin voor je voeten warm worden.',
  },
  bewaak: {
    naam: 'Bewaak Botto',
    tekst: () =>
      'In de laatste kamer zit een kluis op slot. Botto kan hem kraken, maar dat duurt even. Houd de monsters bij hem weg. Ligt Botto neer, dan staat de klok stil.',
  },
  lift: {
    naam: 'Houd stand',
    tekst: () =>
      'In de laatste kamer hangt een oude lift. Roep hem en houd stand tot hij er is. Je hoeft niet alles te verslaan, alleen te blijven staan.',
  },
  zegel: {
    naam: 'Breek de zegels',
    tekst: () => 'In de laatste kamer staan drie zegels. Elk zegel dat je breekt roept bewakers op.',
  },
};
// eigenaardigheden: op hoger gevaar heeft een missie een extra regel, met meer beloning
export const EIGEN = {
  taai: ['Taaie rakkers', 'Vijanden hebben 40% meer leven.'],
  droog: ['Droogte', 'Je hebt maar één geneesdrankje.'],
  druk: ['Druk bezocht', 'Twee vijanden extra in elke gevechtskamer.'],
  kaal: ['Geen zegens', 'Onderweg krijg je geen zegens.'],
  broos: ['Glazen botten', 'Je krijgt 25% meer schade.'],
};
export const BAAS_GEVAAR = 4;
// hoe vaak moet je een gevaar halen voor het volgende opengaat
export const nodigVoor = g => (g <= 1 ? 1 : 2);
// het level van de vijanden bij een wereld en een gevaar; voorbij gevaar 5 loopt het sneller op
// welk soort platform bij welk thema hoort (de vormen staan in wereld.js)
const PLATSTIJL_VAN = {
  Mosgroeve: 'stam',
  Boomtoppen: 'stam',
  Wortelgangen: 'stam',
  Rovershol: 'stam',
  Moeras: 'stam',
  Spinnengrot: 'stip',
  Zwammenkelder: 'stip',
  Orkenmijn: 'rails',
  IJsgrot: 'ijs',
  Bergpas: 'ijs',
  Beenderkelder: 'bot',
  Oase: 'zand',
  Glasgrot: 'zand',
  Niemandsland: 'zand',
};
export const levelVan = (wereld, gevaar) => WERELDEN[wereld].lvl + (gevaar - 1) * 2 + Math.max(0, gevaar - 5);
// ben je een gevaar ontgroeid (vier levels of meer erboven), dan gaat het volgende vanzelf open. Geeft terug hoeveel stappen erbij kwamen.
export function groeiGevaar() {
  S.vrij ||= { 0: 1 };
  let erbij = 0;
  for (const w of Object.keys(S.vrij).map(Number))
    while (S.vrij[w] < 9 && (S.level || 1) >= levelVan(w, S.vrij[w]) + 4) {
      S.vrij[w]++;
      erbij++;
    }
  return erbij;
}
export function maakMissies() {
  S.vrij ||= { 0: 1 };
  S.missieZaad ||= 1;
  const r = zaad(S.missieZaad * 7919 + 13),
    ri = (a, b) => a + Math.floor(r() * (b - a + 1)),
    rk = l => l[Math.floor(r() * l.length)],
    uit = [];
  const open = Object.keys(S.vrij).map(Number).sort();
  for (let i = 0; i < 3; i++) {
    const wereld = i === 0 ? open[open.length - 1] : rk(open),
      top = S.vrij[wereld],
      W = WERELDEN[wereld];
    const bevrijd = i === 1 && Object.keys(S.stad?.bewoners || {}).length < 21; // zolang er bewoners vermist zijn hangt er altijd een bevrijdingsmissie
    const gevaar = i === 0 || bevrijd ? top : Math.max(1, top - ri(i === 1 ? 0 : 1, i === 1 ? 1 : 3)); // belangrijke missies zijn altijd op het hoogste gevaar, dus ze tellen mee voor het volgende
    // de baas van een wereld komt vrij zodra je daar gevaar 3 aankunt; wie hem verslaat opent de volgende wereld
    let doel = rk(['kristal', 'jacht', 'zegel', 'red', 'kristal', 'jacht', 'lift']);
    if (doel === 'lift' && (wereld + gevaar + i) % 2) doel = 'bewaak';
    if (doel === 'zegel' && (wereld + gevaar + i) % 2) doel = 'ontsnap';
    if (doel === 'jacht' && (wereld + gevaar + i) % 3 === 0) doel = 'sleutel';
    if (i === 0 && top >= BAAS_GEVAAR && !S.vlaggen['baasweg_' + wereld]) doel = 'baas';
    if (bevrijd) doel = 'red';
    const m = {
      wereld,
      gevaar,
      doel,
      zaad: S.missieZaad * 31 + i * 7 + 5,
      thema: ri(0, W.themas.length - 1),
      kamers: 5 + Math.min(6, gevaar),
    };
    if (doel === 'kristal') m.n = 3 + Math.min(2, Math.floor(gevaar / 2));
    if (doel === 'jacht') {
      m.soort = rk(W.themas[m.thema].zwak || W.zwak);
      m.n = 5 + gevaar * 2;
    }
    if (gevaar >= 3 && r() < 0.35 + 0.1 * gevaar) m.eigen = rk(Object.keys(EIGEN));
    if (gevaar >= 6 && r() < 0.5) {
      let e2;
      do e2 = rk(Object.keys(EIGEN));
      while (e2 === m.eigen);
      m.eigen2 = e2;
    }
    m.naam = `De ${rk(BIJV)} ${W.themas[m.thema].naam} ${rk(VAN)}`;
    m.lvl = levelVan(wereld, gevaar);
    // een belangrijke missie (een bewoner of een schildplaat) groeit met je mee: nooit meer dan één level onder jou. Gewone missies blijven op hun eigen level.
    if (doel === 'baas' || (doel === 'red' && bevrijd)) m.lvl = Math.max(m.lvl, (S.level || 1) - 1);
    const ef = 1 + (m.eigen ? 0.5 : 0) + (m.eigen2 ? 0.5 : 0);
    m.goud = Math.round((30 + 22 * m.lvl) * (1 + 0.25 * gevaar) * (doel === 'baas' ? 2 : 1) * ef);
    m.stof = Math.round((6 + gevaar * 4) * ef);
    uit.push(m);
  }
  // de kerker van de dag: voor iedereen dezelfde, één keer per dag dubbel goud. Telt niet mee voor het vrijspelen
  {
    const dag = new Date().toISOString().slice(0, 10),
      dz = [...dag].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7),
      rd = zaad(dz),
      wereld = open[open.length - 1],
      W = WERELDEN[wereld],
      top = S.vrij[wereld];
    const m = {
      dag,
      wereld,
      gevaar: Math.max(1, top),
      doel: ['kristal', 'jacht', 'zegel'][Math.floor(rd() * 3)],
      zaad: dz,
      thema: Math.floor(rd() * W.themas.length),
      kamers: 6 + Math.min(6, top),
    };
    if (m.doel === 'kristal') m.n = 4;
    if (m.doel === 'jacht') {
      m.soort = W.zwak[Math.floor(rd() * W.zwak.length)];
      m.n = 8 + top;
    }
    m.naam = 'De Kerker van de Dag';
    m.lvl = W.lvl + (m.gevaar - 1) * 2 + Math.max(0, m.gevaar - 5);
    m.goud = Math.round((30 + 22 * m.lvl) * (1 + 0.25 * m.gevaar) * (S.dagKlaar === dag ? 1 : 2));
    m.stof = 8 + m.gevaar * 4;
    uit.push(m);
  }
  return uit;
}

// ------------------------------------------------------------------ bouwen
let E = null; // de lopende expeditie: { m, kamers, dingen, meshes, gevaren, rapers, ... }
export const expeditie = () => E;
// wat je opraapt is een plat plaatje: een hartje, een kristal of een kratje grondstof
const zetRaper = (wat, x, y, z) => {
  const sp = plaatjeIn(
    scene,
    wat === 'hart' ? 'hart' : wat === 'kristal' ? 'kristal' : 'krat',
    x,
    y,
    z,
    wat === 'kristal' ? 1.3 : 0.9,
    2,
  );
  sp.eigenGeo = false;
  E.meshes.push(sp);
  return sp;
};
const M_ZAAG = vorm([
  [cil(1.3, 1.3, 0.12, 12), 0xc9d2e3],
  [cil(0.3, 0.3, 0.2, 8), 0x4a4f7a],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [
    kegel(0.22, 0.5, 3)
      .rotateZ(-Math.PI / 2)
      .translate(1.45, 0, 0)
      .rotateY((i * TAU) / 8),
    0xc9d2e3,
  ]),
]);

function maakContext(m) {
  const r = zaad(m.zaad),
    W0 = WERELDEN[m.wereld],
    th_ = W0.themas[m.thema] || {},
    W = {
      ...W0,
      zwak: th_.zwak || W0.zwak,
      schut: th_.schut || W0.schut,
      sterk: th_.sterk || W0.sterk,
      vlieg: th_.vlieg || W0.vlieg,
    }; // elk thema heeft zijn eigen monsters, zodat kerkers in dezelfde wereld echt verschillen
  return {
    m,
    r,
    W,
    kl: W.themas[m.thema],
    gevaar: m.gevaar,
    eigen: e => m.eigen === e || m.eigen2 === e,
    jacht: m.doel === 'jacht' ? m.soort : null,
    ri: (a, b) => a + Math.floor(r() * (b - a + 1)),
    rr: (a, b) => a + r() * (b - a),
    rk: l => l[Math.floor(r() * l.length)],
  };
}
// welke kamers, in welke volgorde: vechten en platformstukken wisselen elkaar af maar niet meer strikt om en om, met halverwege een rustplek en ergens een schatkamer
function kiesRij(c, m) {
  const platform_ = [
    'eilanden',
    'klim',
    'tunnel',
    'knipper',
    'eilanden',
    'tunnel',
    'valbrug',
    'rolsteen',
    'schakel',
    'afdaling',
    'rit',
    'draaitoren',
  ];
  if (kan('muur')) platform_.push('schacht', 'schacht');
  if (m.gevaar >= 2) platform_.push('knipper');
  if (m.gevaar >= 2 && kan('dubbel')) platform_.push('toren', 'toren'); // de toren vraagt om de dubbele sprong
  const rij = ['start'],
    n = m.kamers,
    rustOp = m.doel === 'baas' ? n - 1 : Math.round(n * 0.55),
    schatOp = c.ri(2, n - 2);
  let vorige = '',
    reeks = 0; // voor een baas is er altijd een kampvuur vlak voor de laatste kamer
  for (let i = 1; i < n; i++) {
    if (i === rustOp) {
      rij.push('rust');
      continue;
    }
    if (i === schatOp && i !== n - 1) {
      rij.push((m.naam.length * 7 + m.kamers * 3 + m.gevaar) % 3 === 0 ? 'splitsing' : 'schat');
      continue;
    } // één op de drie missies heeft een splitsing in plaats van een schatkamer
    const wasGevecht = vorige === 'arena',
      gevecht = i === 1 ? c.r() < 0.5 : reeks >= 2 ? !wasGevecht : c.r() < (wasGevecht ? 0.3 : 0.7); // nooit meer dan twee van hetzelfde achter elkaar
    let soort;
    do {
      soort = gevecht ? 'arena' : c.rk(platform_);
    } while (soort === vorige && soort !== 'arena');
    reeks = (soort === 'arena') === wasGevecht && vorige ? reeks + 1 : 1;
    rij.push(soort);
    vorige = soort;
  }
  rij.push('eind');
  return rij;
}
// de plattegrond van de hele kerker: elke kamer krijgt haar plek en richting, met gangen, bochten, trappen en bruggen ertussen.
// De route loopt naar het oosten met uitstapjes naar het noorden en zuiden, en kruist zichzelf nooit (elke plek wordt nagekeken)
function planKerker(c, rij) {
  for (let poging = 0; poging < 6; poging++) {
    const uit = [];
    let C = [OX, OZ],
      q = 0,
      y = OY,
      opzij = 0,
      mis = false;
    const raakt = fr =>
      uit.some(o => fr.minX < o.fr.maxX - 1 && fr.maxX > o.fr.minX + 1 && fr.minZ < o.fr.maxZ - 1 && fr.maxZ > o.fr.minZ + 1);
    const zet = (soort, def) => {
      const fr = zetNeer(def, C, q);
      if (raakt(fr)) mis = true;
      uit.push({ soort, def, fr, y });
      if (fr.uit) {
        C = fr.uit.C;
        q = fr.uit.q;
      }
      y += (def.uitY || 0) + (def.inY || 0);
    };
    const past = (g, def) => {
      const fr = zetNeer(g, C, q);
      if (raakt(fr)) return false;
      const fr2 = zetNeer(def, fr.uit.C, fr.uit.q);
      return (
        !raakt(fr2) && !(fr2.minX < fr.maxX - 1 && fr2.maxX > fr.minX + 1 && fr2.minZ < fr.maxZ - 1 && fr2.maxZ > fr.minZ + 1)
      );
    };
    rij.forEach((soort, nr) => {
      const def = KAMERS[soort](c);
      if (nr > 0 && poging < 5) {
        let gedaan = false;
        const wilBocht = poging < 4 && (q === 0 ? c.r() < 0.45 && nr < rij.length - 1 : opzij >= 2 || c.r() < 0.6);
        if (wilBocht) {
          const kant = q === 0 ? (c.r() < 0.5 ? 'rechts' : 'links') : q === 1 ? 'links' : 'rechts';
          zoek: for (let tot = 2; tot <= 12; tot++)
            for (let a = 1; a < tot; a++) {
              const b = tot - a;
              if (a > 8 || b > 8) continue;
              const g = GANGEN.bocht(c, kant, a, b);
              if (past(g, def)) {
                zet('bocht', g);
                gedaan = true;
                break zoek;
              }
            }
        }
        if (!gedaan && c.r() < 0.5) {
          const naam = c.rk(['gang', 'gang', 'zuilengang', 'trapOp', 'trapAf', 'brug', 'geheim']),
            g = GANGEN[naam](c);
          if (past(g, def)) zet(naam, g);
        }
        opzij = q === 0 ? 0 : opzij + 1;
      }
      zet(soort, def);
    });
    if (!mis) return uit;
  }
  throw new Error('geen plattegrond gevonden');
}
// een recht prisma (een veelhoek van [x, z]-punten, van y0 tot y1), voor schuine muren
function prisma(pt, y0, y1) {
  const n = pt.length,
    pos = [],
    cx = pt.reduce((a, p) => a + p[0], 0) / n,
    cz = pt.reduce((a, p) => a + p[1], 0) / n,
    cy = (y0 + y1) / 2;
  const drie = (a, b, c_) => {
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = c_[0] - a[0],
      vy = c_[1] - a[1],
      vz = c_[2] - a[2],
      nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    const naarBuiten =
      nx * ((a[0] + b[0] + c_[0]) / 3 - cx) + ny * ((a[1] + b[1] + c_[1]) / 3 - cy) + nz * ((a[2] + b[2] + c_[2]) / 3 - cz) > 0;
    pos.push(...a, ...(naarBuiten ? b : c_), ...(naarBuiten ? c_ : b));
  };
  for (let i = 1; i < n - 1; i++) {
    drie([pt[0][0], y1, pt[0][1]], [pt[i][0], y1, pt[i][1]], [pt[i + 1][0], y1, pt[i + 1][1]]);
    drie([pt[0][0], y0, pt[0][1]], [pt[i][0], y0, pt[i][1]], [pt[i + 1][0], y0, pt[i + 1][1]]);
  }
  for (let i = 0; i < n; i++) {
    const a = pt[i],
      b = pt[(i + 1) % n];
    drie([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]]);
    drie([a[0], y0, a[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  return g;
}
export function startExpeditie(m) {
  if (E) sluitExpeditie();
  const c = maakContext(m),
    sp = G.speler,
    meshes = [];
  E = {
    m,
    c,
    kamers: [],
    dingen: [],
    meshes,
    stekels: [],
    zagen: [],
    lava: [],
    potten: [],
    zuilen: [],
    rapers: [],
    kamerNu: -1,
    klaar: false,
    kristal: 0,
    jacht: 0,
    zegels: 0,
    terug: sp.pos.clone(),
    start: G.tijd,
  };
  S.run = {
    m,
    zegens: {},
    buit: {},
    goud: 0,
    drank: Math.max(
      1,
      3 +
        T('a_fles') +
        Math.floor(geb('kruidentuin') / 2) +
        (S.meubels?.kroonluchter ? 1 : 0) -
        (sp.stats.effecten.vloek?.dorst || 0),
    ),
    begon: S.speeltijd,
    tweede: !!T('a_tweede'),
  };
  if (c.eigen('droog')) S.run.drank = 1;
  if (c.eigen('broos')) S.run.broos = true;
  if (S.maaltijd) {
    stuur('maaltijdOp', S.maaltijd);
    S.maaltijd = null;
  } // wat je gegeten hebt werkt deze hele expeditie
  zetVanger(meshes);
  const plan = planKerker(c, kiesRij(c, m));
  // kristallen verdelen over de kamers ertussen
  const kristalKamers = new Set();
  if (m.doel === 'kristal') {
    const kan_ = plan.map((s, i) => i).filter(i => ['eilanden', 'klim', 'tunnel', 'schacht', 'arena'].includes(plan[i].soort));
    while (kristalKamers.size < Math.min(m.n, kan_.length)) kristalKamers.add(c.rk(kan_));
    m.n = kristalKamers.size;
  }
  let minX = OX,
    maxX = OX,
    minZ = OZ,
    maxZ = OZ;
  plan.forEach(({ soort, def, fr, y: yIn }, nr) => {
    const { w, h } = def,
      Y0 = yIn + (def.inY || 0),
      MH = c.kl.buiten && def.soort !== 'platform' ? 2.4 : (def.muurHoog || 7) - (def.inY || 0),
      /* een buitenthema heeft lage muren: je kijkt over de rand de kerker in */ q = fr.q,
      U = i => i * TG + TG / 2;
    bouwKerker({
      x: fr.minX,
      z: fr.minZ,
      y: Y0,
      kaart: draaiKaart(plattegrond(def), q),
      kleuren: c.kl,
      lucht: c.kl.lucht,
      naam: m.naam,
      muurHoog: MH,
    });
    const schuin = new Set(schuineTegels(def).map(([i, j]) => i + ',' + j));
    const k = {
      nr,
      kl: c.kl,
      soort: def.soort,
      type: soort,
      def,
      fr,
      q,
      y: Y0,
      w,
      h,
      vijanden: [],
      wacht: [],
      actief: false,
      schoon: !def.slot,
      deuren: [],
      minX: fr.minX,
      maxX: fr.maxX,
      minZ: fr.minZ,
      maxZ: fr.maxZ,
      // van de maten van de kamer naar de wereld: m(u, w) in meters, p(i, j) het midden van een tegel
      m: fr.m,
      p: (i, j) => fr.m(U(i), U(j)),
      // sta je (met je hele lijf) in deze kamer? De deurtegels horen er niet bij
      binnen(x, z, marge = 1.25 * TG) {
        return x > fr.minX + marge && x < fr.maxX - marge && z > fr.minZ + marge && z < fr.maxZ - marge;
      },
      vloer: (i, j) => !schuin.has(Math.round(i) + ',' + Math.round(j)),
      // een blok van tegel tot tegel, bovenkant op hoogte hh
      plat(i, j, hh, bi = 1, bj = 1, o = {}) {
        return k.blok(U(i), U(j), hh, bi * TG * (o.dun ? 0.6 : 1), bj * TG * (o.dun ? 0.6 : 1), o.kleur || c.kl.plat, {
          h: o.dun ? 0.7 : hh,
          punt: !!o.dun,
          rand: o.rand,
        });
      },
      // een platform op (u, w) meter, bovenkant op hh, lu lang (in de looprichting) en lw breed. Beweegt het (los), dan verplaatst zetLok het in de maten van de kamer
      blok(u, ww, hh, lu, lw, kleur, o = {}) {
        if (!o.muur && o.stijl === undefined && (kleur === c.kl.plat || kleur === c.kl.beweeg))
          o = { ...o, stijl: PLATSTIJL_VAN[c.kl.naam] || 'tegel' }; // elk thema zijn eigen platforms
        const [x, z] = fr.m(u, ww),
          b = platform(x, Y0 + hh, z, q % 2 ? lw : lu, q % 2 ? lu : lw, kleur, o);
        if (o.los)
          b.zetLok = (du, dy, dw) => {
            const [dx, dz] = draai(q, du, dw);
            b.zetPos(b.x0 + dx, b.y0 + dy, b.z0 + dz);
          };
        return b;
      },
      // een trap van één tegel diep: drie treden omhoog in de looprichting (ri = 1) of ertegenin (ri = -1), bj tegels breed
      trap(i, j, ri, hh, bj = 1) {
        for (let s_ = 0; s_ < 3; s_++) {
          const t_ = (hh * (s_ + 1)) / 4;
          k.blok(i * TG + ((ri > 0 ? s_ + 0.5 : 2 - s_ + 0.5) * TG) / 3, U(j), t_, TG / 3, bj * TG, c.kl.rand, {
            h: t_,
            punt: false,
          });
        }
      },
      vijand(soort_, i, j, o = {}) {
        const [x, z] = k.p(i, j);
        k.wacht.push([soort_, x, z, o]);
      },
      portaal(i, j) {
        const [x, z] = k.p(i, j);
        voegDing({
          x,
          z,
          y: Y0,
          plaatje: 'portaal',
          maat: 4.4,
          scherp: 3,
          tekst: () => (E.klaar ? 'Terug naar Bottopia' : 'Veilig terug naar Bottopia (je houdt wat je hebt)'),
          r: 2.8,
          doe: () => stuur('expeditieVraag', E.klaar),
        });
      },
      uitgang(i, j, hh = 0) {
        const [x, z] = k.p(i, j),
          d = voegDing({
            x,
            z,
            y: Y0 + hh,
            plaatje: 'portaal',
            maat: 4.4,
            scherp: 3,
            tekst: 'Missie geslaagd: terug naar Bottopia',
            r: 3,
            als: () => E.klaar,
            doe: () => eindeExpeditie('klaar'),
          });
        E.uitgang = d;
        d.mesh.visible = false;
      },
      // een splitsing: twee deuren, je kiest er één. De andere gaat op slot
      deur(i, j, wat) {
        const [x, z] = k.p(i, j),
          W_ = DEUREN[wat],
          d = voegDing({
            x,
            z,
            y: Y0,
            plaatje: 'deur',
            maat: 3.4,
            scherp: 3,
            kl: W_[1],
            tekst: W_[0],
            r: 3,
            als: () => !d.op,
            doe: () => {
              for (const o of k.keuzes) {
                o.op = true;
                o.mesh.material = o.mesh.material.clone();
                o.mesh.material.map = buitPlaatje(
                  o === d ? 'deurOpen' : 'deurDicht',
                  hexKl(DEUREN[o.wat][1]),
                  undefined,
                  null,
                  3,
                );
              }
              sfx('deur');
              stoot(v3(x, Y0 + 1.6, z), 20, [W_[1], K.CREAM], 5, 6);
              const sp = G.speler;
              if (wat === 'bron') {
                genees(sp.stats.maxLeven);
                S.run.drank = Math.max(S.run.drank, 3);
                sfx('genees');
                stuur('melding', 'Je leven en je drankjes zijn weer vol');
              } else if (wat === 'zegen') stuur('zegenKeuze');
              else {
                const [bx, bz] = k.p(i, j + (j < k.h / 2 ? 1 : -1));
                laatVallen(v3(bx, Y0, bz), {
                  goud: Math.round(m.lvl * rnd(14, 22)),
                  items: [
                    verrijk(
                      maakItem(
                        c.rk(['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'ring', 'handen', 'voeten']),
                        m.lvl + 1,
                        m.gevaar >= 3 ? 3 : 2,
                        S.klasse,
                      ),
                      c.W.id,
                      {},
                    ),
                  ],
                });
                geefStof(c.W.stof, 4 + m.gevaar, d);
              }
              stuur(
                'bottoZeg',
                kies([
                  'Goede keus. Denk ik. De andere deur kijkt wel boos.',
                  'En wat zat er achter de andere? Dat weten we nu nooit.',
                  'Kiezen is verliezen. Maar ook een beetje winnen.',
                ]),
              );
            },
          });
        d.wat = wat;
        (k.keuzes ||= []).push(d);
      },
      kampvuur(i, j) {
        const [x, z] = k.p(i, j),
          d = voegDing({
            x,
            z,
            y: Y0,
            plaatje: 'vuur',
            maat: 2.4,
            scherp: 2,
            tekst: 'Rust uit bij het vuur',
            r: 3,
            als: () => !d.op,
            doe: () => stuur('rustKeuze', d),
          });
      },
      // een altaar: een kwart van je leven voor een zegen
      altaar(i, j) {
        const [x, z] = k.p(i, j),
          d = voegDing({
            x,
            z,
            y: Y0,
            plaatje: 'altaar',
            maat: 2.5,
            scherp: 2,
            tekst: 'Offer een kwart van je leven voor een zegen',
            r: 2.8,
            als: () => !d.op,
            doe: () => {
              const sp = G.speler;
              if (sp.hp <= sp.stats.maxLeven * 0.3) {
                stuur('melding', 'Daar ben je nu te zwak voor');
                sfx('fout');
                return;
              }
              d.op = true;
              sp.hp -= sp.stats.maxLeven * 0.25;
              getal(v3(sp.pos.x, sp.pos.y + 2.2, sp.pos.z), 'offer', 'mis');
              sfx('altaar');
              stoot(v3(d.x, d.y + 1.6, d.z), 24, [0x9a6bff, K.ZON], 5, 7);
              stuur('zegenKeuze');
            },
          });
      },
      // een rondreizende koopman: een geneesdrankje voor goud, twee per kraam, elke keer duurder
      kraam(i, j) {
        const [x, z] = k.p(i, j),
          prijs = () => Math.round((20 + 12 * m.lvl) * (1 + (d.n || 0))),
          d = voegDing({
            x,
            z,
            y: Y0,
            plaatje: 'kraam',
            maat: 3.6,
            scherp: 2,
            tekst: () => `Koop een geneesdrankje (${prijs()} goud)`,
            r: 3,
            als: () => (d.n || 0) < 2,
            doe: () => {
              if (S.goud < prijs()) {
                stuur('melding', kies(['Zonder goud geen drankje. Zo werkt handel.', 'Je komt goud tekort.']));
                sfx('fout');
                return;
              }
              S.goud -= prijs();
              d.n = (d.n || 0) + 1;
              S.run.drank++;
              sfx('munt');
              getal(v3(G.speler.pos.x, G.speler.pos.y + 2.2, G.speler.pos.z), '+1 drankje', 'genees');
              stuur('melding', kies(['Vers gebrouwen. Gisteren.', 'Niet schudden. Of juist wel.', 'Bedankt. Geen geld terug.']));
            },
          });
      },
      // een gokkist: betaal goud en kijk wat eruit komt. Drie keer per kist
      gokkist(i, j) {
        const [x, z] = k.p(i, j),
          prijs = 10 + 15 * m.lvl,
          d = voegDing({
            x,
            z,
            y: Y0,
            plaatje: 'gokkist',
            maat: 2.3,
            scherp: 2,
            tekst: `Gok ${prijs} goud`,
            r: 2.8,
            als: () => (d.n || 0) < 3,
            doe: () => {
              if (S.goud < prijs) {
                stuur('melding', 'Te weinig goud om te gokken');
                sfx('fout');
                return;
              }
              S.goud -= prijs;
              d.n = (d.n || 0) + 1;
              const r_ = Math.random(),
                p = v3(d.x, d.y + 0.2, d.z + 1.2),
                zeg_ = t => getal(v3(d.x, d.y + 2.4, d.z), t, 'krit');
              sfx('gok');
              stoot(v3(d.x, d.y + 1.2, d.z), 14, [0x9a6bff, K.ZON], 4, 5);
              if (r_ < 0.34) {
                zeg_('PRIJS!');
                laatVallen(p, {
                  items: [
                    maakItem(
                      kies(['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'handen', 'voeten']),
                      m.lvl + 1,
                      r_ < 0.06 ? 3 : r_ < 0.18 ? 2 : 1,
                      S.klasse,
                    ),
                  ],
                });
                sfx('kist');
              } else if (r_ < 0.6) {
                zeg_('DUBBEL!');
                laatVallen(p, { goud: Math.round(prijs * 2.5) });
              } else if (r_ < 0.85)
                stuur(
                  'melding',
                  kies(['Een sok. Eén sok.', 'Lucht. Dure lucht.', 'Een briefje. Volgende keer beter.', 'Een halve boterham.']),
                );
              else {
                zeg_('HAP!');
                schadeSpeler(G.speler.stats.maxLeven * 0.1, { vast: true });
                sfx('bonk');
                laatVallen(p, { goud: prijs * 4 });
                stuur('melding', 'De kist bijt. En spuugt goud.');
              }
            },
          });
      },
      kist(i, j, hh, z_, bijt) {
        const [x, z] = k.p(i, j),
          d = voegDing({
            x,
            z,
            y: Y0 + hh + 0.05,
            plaatje: 'kist',
            maat: 2.3,
            scherp: 2,
            tekst: 'Open de schatkist',
            r: 2.8,
            als: () => !d.op && k.schoon,
            doe: () => {
              d.op = true;
              if (bijt) {
                schadeSpeler(G.speler.stats.maxLeven * 0.15, { vast: true });
                getal(v3(d.x, d.y + 2.2, d.z), 'HAP!', 'krit');
                sfx('bonk');
                stuur('melding', 'Deze kist bijt terug. Hij zat wel voller.');
              }
              d.mesh.material.map = buitPlaatje('kistOpen', undefined, undefined, null, 2);
              sfx('kist');
              stuur('kratOpen');
              stoot(v3(d.x, d.y + 1, d.z), 18, [K.ZON, K.CREAM], 4, 6);
              const [bx, bz] = k.p(i - 0.4, j);
              laatVallen(v3(bx, d.y, bz), {
                goud: Math.round(m.lvl * rnd(10, 16) * (bijt ? 2.5 : 1)),
                items: [
                  ...(Math.random() < 0.3 + 0.1 * T('a_geluk') + (G.speler.stats.effecten.r_klaver ? 0.2 : 0)
                    ? [willekeurigRelikwie(m.lvl + 1)]
                    : []),
                  verrijk(
                    maakItem(
                      c.rk(['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'ring', 'handen', 'voeten']),
                      m.lvl + 1,
                      Math.min(4, Math.random() < 0.25 + 0.15 * T('a_geluk') ? z_ + 1 : z_),
                      S.klasse,
                    ),
                    c.W.id,
                    { vloek: m.gevaar >= 3 ? 0.12 : 0 },
                  ),
                ],
              });
              geefStof(c.W.stof, 3 + m.gevaar, d);
            },
          });
      },
      stofKrat(i, j, hh = 0) {
        const [x, z] = k.p(i, j),
          d = voegDing({
            x,
            z,
            y: Y0 + hh,
            plaatje: 'krat',
            maat: 1.9,
            scherp: 2,
            tekst: 'Breek de krat open',
            r: 2.4,
            als: () => !d.op,
            doe: () => {
              d.op = true;
              d.mesh.visible = false;
              sfx('kist', { toon: -4 });
              stuur('kratOpen');
              stoot(v3(d.x, d.y + 0.7, d.z), 14, [0xb8935f, 0x6b4a32], 5, 5);
              geefStof('steen', 2 + Math.ceil(m.gevaar / 2), d);
              geefStof('hout', 1 + Math.ceil(m.gevaar / 2), d);
              if (Math.random() < 0.4) geefStof(c.W.stof, 1 + Math.ceil(m.gevaar / 3), d);
              if (Math.random() < 0.15) geefStof('onderdeel', 1, d);
            },
          });
      },
      // wat je opraapt ligt nooit in een blok of platform: zit er iets op die plek, dan komt het erbovenop te liggen. (u, w) in meters, hh boven de vloer
      raap(wat, u, ww, hh) {
        const [x, z] = fr.m(u, ww);
        k.raapW(wat, x, z, Y0 + hh);
      },
      raapW(wat, x, z, yy) {
        E.rapers.push({ wat, x, z, y: yy, mesh: zetRaper(wat, x, yy, z) });
      }, // of de plek vrij is wordt nagekeken als de hele kamer staat (zetVrij)
      bonus(u, ww, hh) {
        if (kristalKamers.has(nr) && !k.heeftKristal) {
          k.heeftKristal = true;
          k.raap('kristal', u, ww, hh);
        } else
          k.raap(
            c.r() < 0.14 && (S.botto?.geheugen || 0) < 12 && !E.geheugen
              ? (E.geheugen = 'geheugen')
              : c.r() < 0.25
                ? 'onderdeel'
                : c.r() < 0.5
                  ? 'goud'
                  : 'stof',
            u,
            ww,
            hh,
          );
      },
      // een punt op de route voor de klimbot: tegel (i, j) op hoogte hh
      routeP(i, hh, j) {
        const [x, z] = k.p(i, j);
        (k.route ||= []).push([x, Y0 + hh, z]);
      },
      stekel(i, j, fase) {
        const [x, z] = k.p(i, j);
        bouw(x, z, MODEL.stekelplaat.clone().translate(x, Y0 + 0.02, z));
        E.stekels.push({ x, z, y: Y0, fase, mesh: zetMesh(MODEL.stekels, x, Y0 - 1.4, z) });
      },
      // het gouden beeld van Grijp en ren: wie het pakt zet de lava in gang en moet naar het portaal bovenin klimmen
      // de zware sleutel: je draagt hem als een pot, maar hij breekt niet. Valt hij in de afgrond, dan ligt hij weer waar hij lag
      sleutel(i, j) {
        const [x, z] = k.p(i, j),
          p = { x, z, y: Y0, sleutel: true, lont: 0, thuis: [x, Y0, z], maat: 2.1 };
        p.ding = voegDing({
          x,
          z,
          y: Y0,
          plaatje: 'sleutel',
          maat: 2.1,
          scherp: 3,
          tekst: 'Til de sleutel op',
          r: 2.2,
          als: () => !p.vlucht && !G.speler.draagt,
          doe: () => {
            G.speler.draagt = p;
            E.sleutelVast = true;
            sfx('pak');
          },
        });
        p.mesh = p.ding.mesh;
        E.potten.push(p);
        E.sleutel = p;
      },
      slot(i, j) {
        const [x, z] = k.p(i, j),
          d = voegDing({
            x,
            z,
            y: Y0,
            plaatje: 'slot',
            maat: 3.4,
            scherp: 3,
            tekst: 'Steek de sleutel in het slot',
            r: 3.2,
            als: () => !d.op && G.speler.draagt === E.sleutel,
            doe: () => {
              d.op = true;
              potWeg(E.sleutel);
              d.mesh.material.map = buitPlaatje('slotOpen', undefined, undefined, false, 3);
              sfx('ontgrendel');
              stoot(v3(x, Y0 + 1.5, z), 30, [K.ZON, K.CREAM], 6, 8);
              klaarDoel();
            },
          });
      },
      idool(i, j) {
        const [x, z] = k.p(i, j),
          d = voegDing({
            x,
            z,
            y: Y0,
            plaatje: 'idool',
            maat: 2.2,
            scherp: 3,
            tekst: 'Grijp het gouden beeld',
            r: 2.8,
            als: () => !d.op,
            doe: () => {
              d.op = true;
              d.mesh.visible = false;
              for (const l of E.lava)
                if (l.k === k) {
                  l.wacht = false;
                  l.startT = G.tijd + 2.5;
                }
              E.klaar = true;
              E.gegrepen = true;
              /* de grond rommelt eerst even: genoeg tijd om bij de eerste tree te komen */ if (E.uitgang)
                E.uitgang.mesh.visible = true;
              sfx('buit');
              sfx('alarm');
              stuur('schud', 0.35);
              stoot(v3(x, Y0 + 1.2, z), 30, [K.ZON, K.CREAM], 7, 8);
              stuur('banier', 'RENNEN!', 'De kamer loopt vol. Klim naar het portaal bovenin.', 3.5);
              stuur(
                'bottoZeg',
                kies([
                  'Dat beeld stond op een knop. Natuurlijk stond het op een knop.',
                  'Rennen! Ik bedoel klimmen! Allebei!',
                  'Volgende keer lezen we eerst het bordje.',
                ]),
              );
              stuur('missieTel');
              S.goud += Math.round(m.lvl * 25);
            },
          });
      },
      lava(tot, wacht) {
        const lu = (w - 2) * TG,
          lw = (h - 2) * TG,
          mesh = new THREE.Mesh(
            new THREE.BoxGeometry(q % 2 ? lw : lu, 0.5, q % 2 ? lu : lw),
            new THREE.MeshBasicMaterial({ color: c.kl.lava || 0xff7a3c }),
          );
        mesh.position.set((fr.minX + fr.maxX) / 2, Y0 - 0.6, (fr.minZ + fr.maxZ) / 2);
        mesh.visible = false;
        scene.add(mesh);
        E.meshes.push(mesh);
        E.lava.push({ k, mesh, y: Y0 - 0.6, y0: Y0 - 0.6, top: Y0 + tot, wacht: !!wacht });
      },
      pot(i, j, knal, hh = 0) {
        if (!k.vloer(i, j)) {
          i += i < w / 2 ? 1 : -1;
        }
        const [x0, z0] = k.p(i, j),
          x = x0 + c.rr(-1.2, 1.2),
          z = z0 + c.rr(-1.2, 1.2),
          p = { x, z, y: Y0 + hh, knal, lont: 0 };
        p.ding = voegDing({
          x,
          z,
          y: Y0 + hh,
          plaatje: knal ? 'vat' : 'kruik',
          maat: knal ? 1.9 : 1.6,
          scherp: 2,
          tekst: knal ? 'Til het vat op' : 'Til de pot op',
          r: 1.9,
          als: () => !p.lont && !p.vlucht && !p.rol && !G.speler.draagt,
          doe: () => {
            G.speler.draagt = p;
            sfx('pak');
          },
        });
        p.mesh = p.ding.mesh;
        p.maat = knal ? 1.9 : 1.6;
        E.potten.push(p);
      },
      // een losse zuil: dekking tegen schutters, en hij gaat kapot. Wie eronder staat als hij valt, heeft pech
      // een gebarsten stuk muur: sla of schiet erop en het stort in. Erachter ligt iets
      barst(i, j) {
        const [x, z] = k.p(i, j),
          lang = q % 2 === 0,
          b = losBlok(x, Y0, z, lang ? TG : TG + 0.16, MH - 0.12, lang ? TG + 0.16 : TG, tint(c.kl.muur, 1.18), { muur: true });
        /* steekt een handbreed uit de muur, maar zit er niet doorheen */ E.zuilen.push({
          b,
          x,
          z,
          y: Y0,
          hp: 2,
          k,
          barst: true,
        });
      },
      zuil(i, j) {
        const [x, z] = k.p(i, j),
          b = losBlok(x, Y0, z, 2.7, MH - 0.4, 2.7, c.kl.muur, { muur: true });
        b.mesh.geometry.dispose();
        b.mesh.geometry = (c.zuilGeo ||= {})[MH] ||= vorm([
          [doos(2.3, MH - 1.6, 2.3, 0, 0.6, 0), c.kl.muur],
          [doos(3, 0.6, 3), c.kl.rand],
          [doos(3, 0.6, 3, 0, MH - 1, 0), c.kl.rand],
        ]);
        E.zuilen.push({ b, x, z, y: Y0, hp: 3, k });
      },
      // een zaagblad dat dwars op de looprichting heen en weer gaat
      zaag(i, j, snel, fase) {
        const [x, z] = k.p(i, j),
          [dx, dz] = draai(q, 0, 1);
        E.zagen.push({ x, z, dx, dz, y: Y0 + 1.35, snel, fase, amp: 4.3, mesh: zetMesh(M_ZAAG, x, Y0 + 1.35, z) });
      },
      kooi(i, j) {
        const [x, z] = k.p(i, j);
        const d = voegDing({
          x,
          z,
          y: Y0,
          plaatje: 'kooi',
          maat: 3.6,
          scherp: 2,
          tekst: 'Maak de kooi open',
          r: 3.2,
          als: () => !d.op && k.schoon,
          doe: () => {
            d.op = true;
            d.mesh.visible = false;
            sfx('ontgrendel');
            stoot(v3(x, Y0 + 1.5, z), 30, [K.ZON, K.CREAM, K.MINT], 6, 8);
            stuur('bewonerVrij', m);
            klaarDoel();
          },
        });
      },
      // een plek waar Botto op wacht gaat staan als je het vraagt (de drukplaat van de schakelkamer)
      post(i, j, na) {
        const [x, z] = k.p(i, j),
          d = voegDing({
            x: x - 2.2 * k.voor[0],
            z: z - 2.2 * k.voor[1],
            y: Y0,
            plaatje: 'bord',
            maat: 2.4,
            scherp: 2,
            tekst: 'Vraag Botto om op de plaat te gaan staan',
            r: 3.2,
            als: () => !G.botto?.postPos && !k.schakel?.vast,
            doe: () => {
              const b = G.botto;
              if (b && !b.neer) b.postPos = v3(x, Y0, z);
              sfx('klik');
              na?.();
            },
          });
      },
      // de lift: een hendel. Wie hem overhaalt moet standhouden tot de lift er is (werkLift)
      // de kluis: Botto gaat ervoor staan en kraakt het slot terwijl jij hem beschermt (werkLift met bewaak)
      kluis(i, j) {
        const [x, z] = k.p(i, j),
          d = voegDing({
            x,
            z,
            y: Y0,
            plaatje: 'kluis',
            maat: 3,
            scherp: 3,
            tekst: 'Laat Botto de kluis kraken',
            r: 3.4,
            als: () => !d.op,
            doe: () => {
              d.op = true;
              const b = G.botto;
              if (b) {
                b.postPos = v3(x - 2 * k.voor[0], Y0, z - 2 * k.voor[1]);
              }
              E.lift = { k, tot: 28 + 4 * Math.min(6, m.gevaar), t: 0, golf: 0, x, z, bewaak: true, kluis: d };
              sfx('hendel');
              sfx('alarm');
              stuur('banier', 'BEWAAK BOTTO', 'Hij kraakt het slot. Houd ze bij hem weg.', 3);
              stuur('bottoZeg', 'Even stil. Ik moet me concentreren. Nee, dat lukt nooit met al dat lawaai.');
              stuur('missieTel');
            },
          });
      },
      lift(i, j) {
        const [x, z] = k.p(i, j),
          d = voegDing({
            x,
            z,
            y: Y0,
            plaatje: 'hendel',
            maat: 1.9,
            scherp: 2,
            tekst: 'Roep de lift',
            r: 3,
            als: () => !d.op,
            doe: () => {
              d.op = true;
              E.lift = { k, tot: 30 + 4 * Math.min(6, m.gevaar), t: 0, golf: 0, x, z };
              sfx('hendel');
              sfx('alarm');
              stuur('banier', 'HOUD STAND', 'De lift komt eraan. Dat hoort iedereen.', 3);
              stuur('missieTel');
            },
          });
      },
      zegel(i, j) {
        const [x, z] = k.p(i, j);
        const d = voegDing({
          x,
          z,
          y: Y0,
          plaatje: 'zegel',
          maat: 2.8,
          scherp: 2,
          tekst: 'Breek het zegel',
          r: 3,
          als: () => !d.op && !k.vijanden.some(v => !v.dood && !v.weg),
          doe: () => {
            d.op = true;
            d.mesh.visible = false;
            E.zegels++;
            sfx('explosie', { vol: 0.5 });
            stoot(v3(x, Y0 + 1.5, z), 26, [0x9a6bff, K.CREAM], 6, 8);
            stuur('schud', 0.3);
            if (E.zegels >= 3) klaarDoel();
            else {
              const [mx, mz] = k.p((w - 1) / 2, (h - 1) / 2);
              for (let a = 2 + m.gevaar; a > 0; a--) {
                const h_ = Math.random() * TAU,
                  r_ = 3 + Math.random() * 4;
                roep(k, Math.random() < 0.7 ? c.rk(c.W.zwak) : c.rk(c.W.schut), mx + Math.cos(h_) * r_, mz + Math.sin(h_) * r_);
              }
              stuur('missieTel');
            }
          },
        });
      },
    };
    k.voor = draai(q, 1, 0);
    k.yaw = Math.atan2(k.voor[0], k.voor[1]); // de looprichting van de kamer in de wereld
    k.midden = k.p((w - 1) / 2, (h - 1) / 2);
    k.begin = k.p(def.rIn < 0 ? 3 : 2, def.rIn < 0 ? def.rOut : def.rIn); // het midden van de kamer, en waar je staat als je net binnen bent
    // afgeschuinde hoeken: een halve muur over de schuine lijn (te zien als één schuin vlak, te voelen als een trapje van smalle blokken)
    for (const [i, j, si, sj] of schuineTegels(def)) {
      const pt = (a, b) => fr.m((i + 0.5 + a * 0.5) * TG, (j + 0.5 + b * 0.5) * TG);
      bouw(
        ...k.p(i, j),
        vorm([
          [
            prisma([pt(si, sj), pt(-si, sj), pt(si, -sj)], Y0 - 0.2, Y0 + MH),
            (t, mm, n) => (n.y > 0.5 ? c.kl.rand : c.kl.muur),
            1.5,
          ],
        ]),
      );
      for (let s_ = 0; s_ < 5; s_++) {
        const lang = ((5 - s_) / 5) * TG,
          [x, z] = fr.m((i + 0.5) * TG + si * (TG / 2 - lang / 2), (j + 0.5) * TG + sj * (TG / 2 - ((s_ + 0.5) * TG) / 5));
        blok(x, z, q % 2 ? TG / 5 : lang, q % 2 ? lang : TG / 5, Y0 - 1, Y0 + MH, { muur: true });
      }
    }
    const r0 = E.rapers.length,
      p0 = E.potten.length,
      d0 = E.dingen.length;
    def.bouw(k);
    themaBouw(E, k, c);
    if (k.soort === 'gevecht' && !E.maatje && (nr * 5 + m.naam.length + m.gevaar) % 7 === 0) {
      // soms staat er een kooi met een monster dat wil meevechten
      const [cx, cz] = k.p((w - 1) / 2 - 1.2, (h - 1) / 2 + 1.2),
        p = vrijePlek(cx, cz, k.y, 1.3, 1.8, 7),
        soort = maatjeSoort(c.W.zwak, nr + m.naam.length);
      if (p && soort && Math.abs(grond(p[0], p[1], k.y + 1, 1.5).y - k.y) < 0.3) {
        const v = (E.maatje = maakMaatje(soort, p[0], p[1], m.lvl, { y: k.y + 1 }));
        const d = voegDing({
          x: p[0],
          z: p[1],
          y: k.y,
          plaatje: 'kooi',
          maat: 3.2,
          scherp: 2,
          tekst: 'Laat hem vrij',
          r: 3.2,
          als: () => !d.op,
          doe: () => {
            d.op = true;
            d.mesh.visible = false;
            sfx('ontgrendel');
            laatVrij(v);
          },
        });
      }
    }
    if (kristalKamers.has(nr) && !k.heeftKristal) {
      k.heeftKristal = true;
      k.raap('kristal', (w - 3 + 0.5) * TG, 1.5 * TG, 0.1);
    }
    zetVrij(k, E.rapers.slice(r0), E.potten.slice(p0), E.dingen.slice(d0));
    // deuren: dicht zolang er in een gevechtskamer nog iemand leeft. Elke deur weet welke kant de kamer in is
    const deurIn = def.rIn >= 0 ? [0, def.rIn, 1, 0] : null,
      deurUit =
        def.uit === 'rechts'
          ? [def.cOut, h - 1, 0, -1]
          : def.uit === 'links'
            ? [def.cOut, 0, 0, 1]
            : def.rOut >= 0
              ? [w - 1, def.rOut, -1, 0]
              : null;
    if (def.slot)
      for (const d of [deurIn, deurUit]) {
        if (!d) continue;
        const [x, z] = k.p(d[0], d[1]),
          b = losBlok(x, Y0 + (d === deurUit ? def.uitY || 0 : 0), z, TG, 6.5, TG, c.kl.rand, { muur: true });
        [b.inX, b.inZ] = draai(q, d[2], d[3]);
        b.zet(false);
        k.deuren.push(b);
      }
    // ligt de uitgang hoger, dan staat er een drempel in de deuropening
    if (def.uitY > 0 && deurUit) {
      const [x, z] = k.p(deurUit[0], deurUit[1]);
      platform(x, Y0 + def.uitY, z, TG, TG, c.kl.vloer[0], { h: def.uitY + 1.2, punt: false });
    }
    if (deurUit) {
      const [x, z] = k.p(deurUit[0] - deurUit[2] * 1.5, deurUit[1] - deurUit[3] * 1.5);
      k.uitPunt = [x, Y0 + (def.uitY || 0), z];
    } // net voorbij de uitgang (voor de testbots)
    E.kamers.push(k);
    minX = Math.min(minX, fr.minX);
    maxX = Math.max(maxX, fr.maxX);
    minZ = Math.min(minZ, fr.minZ);
    maxZ = Math.max(maxZ, fr.maxZ);
  });
  bouwLos();
  zetVanger(null);
  ontklem();
  const eerste = E.kamers[0];
  kerkers.expeditie = {
    naam: m.naam,
    lucht: c.kl.lucht,
    kaart: [],
    gebied: { minX: minX - 20, maxX: maxX + 20, minZ: minZ - 20, maxZ: maxZ + 20 },
    y: OY,
    start: eerste.p(1, 3),
    deuren: [],
    poorten: [],
    zone: m.wereld,
    lvl: m.lvl,
    baas: 'geen',
  };
  // het kaartje: elke kamer als vlak, met een kleur per soort. Waar je al was is licht, wat nog komt donker
  kerkers.expeditie.tekenKaart = (g, sp_, sch) => {
    const KL = {
      start: '#fffefb',
      gevecht: '#ff5757',
      platform: '#38c789',
      rust: '#fff069',
      schat: '#f9b3d5',
      keuze: '#f9b3d5',
      eind: '#0061e0',
      gang: '#c9d2e3',
    };
    for (const k of E.kamers) {
      g.globalAlpha = k.actief ? 1 : 0.35;
      g.fillStyle = KL[k.soort] || '#fffefb';
      const gang = k.soort === 'gang',
        r_ = gang ? TG * 0.5 : TG,
        x = (k.minX + r_ - sp_.pos.x) * sch,
        z = (k.minZ + r_ - sp_.pos.z) * sch,
        w = (k.maxX - k.minX - 2 * r_) * sch,
        h = (k.maxZ - k.minZ - 2 * r_) * sch;
      if (k.def.bocht) {
        const [ax, az] = k.p(0, k.def.rIn),
          [bx, bz] = k.p(k.def.cOut, k.def.rIn),
          [cx_, cz_] = k.p(k.def.cOut, k.def.uit === 'rechts' ? k.h - 1 : 0);
        g.lineWidth = 3.2 * sch;
        g.strokeStyle = KL.gang;
        g.beginPath();
        g.moveTo((ax - sp_.pos.x) * sch, (az - sp_.pos.z) * sch);
        g.lineTo((bx - sp_.pos.x) * sch, (bz - sp_.pos.z) * sch);
        g.lineTo((cx_ - sp_.pos.x) * sch, (cz_ - sp_.pos.z) * sch);
        g.stroke();
        continue;
      }
      g.fillRect(x, z, w, h);
      if (k.nr === E.kamerNu) {
        g.globalAlpha = 1;
        g.lineWidth = 3;
        g.strokeStyle = '#fffefb';
        g.strokeRect(x, z, w, h);
      }
    }
    g.globalAlpha = 1;
  };
  G.kerker = 'expeditie';
  G.vastDoel = null;
  G.baas = null;
  wisGevaren();
  wisProjectielen();
  wisVijanden();
  zetSpeler(...eerste.p(3, 3), OY);
  G.botto.pos.set(eerste.p(3, 3)[0] - 1.5, OY, eerste.p(3, 3)[1] + 1.5);
  G.cam.yaw = Math.PI / 2;
  G.cam.pitch = 0.3;
  sp.hp = sp.stats.maxLeven;
  if (G.botto.neer) {
    G.botto.neer = false;
    G.botto.hp = G.botto.maxHp;
  }
  herreken();
  sp.hp = sp.stats.maxLeven;
  sfx('portaal');
  stuur('kerkerIn', 'expeditie', kerkers.expeditie);
  stuur('expeditieStart', m);
  bewaar();
  cameraNu();
  if (T('a_zegen')) setTimeout(() => stuur('zegenKeuze'), 1200);
}
function zetMesh(geo, x, y, z) {
  const mesh = new THREE.Mesh(geo, MAT);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  E.meshes.push(mesh);
  mesh.eigenGeo = false;
  return mesh;
}
// zit dit punt in een blok of platform? (ronde botsvormen tellen niet mee: een kist heeft er zelf een)
const inBlok = (x, z, y) =>
  [
    [0, 0],
    [0.3, 0],
    [-0.3, 0],
    [0, 0.3],
    [0, -0.3],
  ].some(([dx, dz]) => puntVast(x + dx, y + 0.3, z + dz, 99) || puntVast(x + dx, y + 0.9, z + dz, 99));
// als de hele kerker staat: alles wat in een blok of platform terecht is gekomen (pot, kist, kristal, kampvuur) komt erbovenop te staan
function ontklem() {
  const omhoog = (x, z, y) => {
    if (!inBlok(x, z, y)) return y;
    for (let h = y + 0.25; h < y + 14; h += 0.25) if (!inBlok(x, z, h)) return h + 0.05;
    return y;
  };
  for (const r of E.rapers) {
    const y = omhoog(r.x, r.z, r.y);
    if (y !== r.y) {
      r.y = y;
      r.mesh.position.y = y;
    }
  }
  for (const p of E.potten) {
    const y = omhoog(p.x, p.z, p.y);
    if (y !== p.y) {
      p.y = y;
      p.mesh.position.y = y;
    }
  }
  for (const d of E.dingen) {
    const y = omhoog(d.x, d.z, d.y);
    if (y !== d.y) {
      d.y = y;
      d.pos.y = y;
      if (d.mesh) d.mesh.position.y = y;
    }
  }
}
// Als de hele kamer staat: alles wat je kunt pakken of gebruiken moet vrij liggen. Zit iets in een muur, zuil of blok, of ligt een
// kristal boven een afgrond, dan verhuist het naar de dichtstbijzijnde vrije plek op dezelfde hoogte (of anders naar het begin van de kamer)
function zetVrij(k, rapers, potten, dingen) {
  E.verzet ||= {};
  const zet = (o, r, hoog, moetVloer, soort) => {
    const y = o.y - (o.wat ? 0.1 : 0);
    let p = null;
    const zweeft = moetVloer && grond(o.x, o.z, y + 1.2, 1.5).y < y - 1.5;
    if (!zweeft && !zitVast(o.x, o.z, y, r, hoog)) return;
    p = zweeft ? null : vrijePlek(o.x, o.z, y, r, hoog);
    let ny = o.y;
    if (!p) {
      const [bx, bz] = k.begin;
      p = vrijePlek(bx + 2 * k.voor[0], bz + 2 * k.voor[1], k.y, r, hoog) || [bx, bz];
      ny = k.y + (o.wat ? 0.1 : 0);
    }
    E.verzet[soort] = (E.verzet[soort] || 0) + 1;
    o.x = p[0];
    o.z = p[1];
    o.y = ny;
    if (o.ding) {
      o.ding.x = o.x;
      o.ding.z = o.z;
      o.ding.y = ny;
    }
    if (o.mesh) o.mesh.position.set(o.x, o.mesh.position.y + (ny - (o.mesh.userData.y0 ?? ny)), o.z);
  };
  for (const r_ of rapers) {
    r_.mesh.userData.y0 = r_.y;
    zet(r_, 0.5, 1.4, r_.wat === 'kristal', r_.wat === 'kristal' ? 'kristal' : 'raper');
  }
  for (const p of potten) {
    if (p.mesh) p.mesh.userData.y0 = p.y;
    zet(p, 0.6, 1.2, false, 'pot');
  }
}
// de twee deuren van een splitsing: [tekst, kleur]
const DEUREN = {
  schat: ['Kies de schatkamer: goud en een voorwerp', K.ZON],
  bron: ['Kies de bron: leven en drankjes helemaal vol', K.MINT],
  zegen: ['Kies het heiligdom: een nieuwe zegen', 0x9a6bff],
};
const hexKl = n => '#' + n.toString(16).padStart(6, '0');
function voegDing(o) {
  const d = ding({ id: 'exp' + E.dingen.length, ...o });
  E.dingen.push(d);
  return d;
}
function geefStof(naam, n, bij) {
  n = Math.max(
    1,
    Math.round(
      n *
        (1 +
          0.4 * Z('stof') +
          0.08 * T('a_stof') +
          (S.botto?.klasse === 'knutselaar' ? 0.25 : 0) +
          (G.speler?.stats.effecten.r_koning ? 0.5 : 0) +
          (S.meubels?.plant ? 0.05 : 0)),
    ),
  );
  krijgStof(naam, n);
  const p = bij ? v3(bij.x, (bij.y ?? G.speler.pos.y) + 1.6, bij.z) : G.speler.pos;
  getal(p, `+${n} ${STOF[naam][0].toLowerCase()}`, 'genees');
  stuur('stof', naam, n);
}
// doel Houd stand: elke paar tellen een golf, tot de lift er is. Daarna druipen de monsters af
function werkLift(dt) {
  const L = E.lift;
  if (!L || L.klaar || G.speler.dood) return;
  const k = L.k,
    c = E.c,
    vorige = Math.ceil(L.tot - L.t),
    plat = L.bewaak && G.botto?.neer;
  if (!plat) L.t += dt;
  if (plat && G.tijd > (L.roepT || 0)) {
    L.roepT = G.tijd + 6;
    stuur('melding', 'Botto ligt neer. De klok staat stil tot hij weer opstaat');
    sfx('fout', { vol: 0.5 });
  }
  if (Math.ceil(L.tot - L.t) !== vorige) {
    stuur('missieTel');
    if (L.tot - L.t < 5.5) sfx('tik', { vol: 0.5 });
  }
  if (L.t >= L.golf * 6.5 && L.t < L.tot - 3) {
    L.golf++;
    const [mx, mz] = k.midden,
      leeft = k.vijanden.filter(v => !v.dood && !v.weg).length;
    for (let a = Math.max(0, Math.min(2 + Math.ceil(E.m.gevaar / 2), 9 + E.m.gevaar - leeft)); a > 0; a--) {
      let x,
        z,
        n = 0;
      do {
        const h_ = Math.random() * TAU,
          r_ = 5 + Math.random() * 6;
        x = mx + Math.cos(h_) * r_;
        z = mz + Math.sin(h_) * r_;
      } while (n++ < 12 && (!k.binnen(x, z) || botst(x, z, k.y + 0.5) || Math.hypot(x - G.speler.pos.x, z - G.speler.pos.z) < 5));
      if (n <= 12) {
        const v = roep(k, Math.random() < 0.7 ? c.rk(c.W.zwak) : c.rk(c.W.schut), x, z);
        if (v && L.bewaak && Math.random() < 0.6) v.doelBotto = true;
      }
    }
    sfx('alarm', { vol: 0.4 });
  }
  if (L.t >= L.tot) {
    L.klaar = true;
    sfx('lift');
    if (L.bewaak) {
      if (G.botto) G.botto.postPos = null;
      L.kluis.mesh.material = L.kluis.mesh.material.clone();
      L.kluis.mesh.material.map = buitPlaatje('kluisOpen', undefined, undefined, null, 3);
      laatVallen(v3(L.x - 2.5 * k.voor[0], k.y, L.z - 2.5 * k.voor[1]), {
        goud: Math.round(E.m.lvl * rnd(20, 30)),
        items: [verrijk(maakItem(c.rk(['wapen', 'borst', 'hoofd', 'ring']), E.m.lvl + 1, 3, S.klasse), c.W.id, {})],
      });
      stuur('bottoZeg', 'Open! Het was gewoon 1234. Dat had ik eerder moeten proberen.');
    }
    stuur('schud', 0.3);
    stoot(v3(L.x, k.y + 2, L.z), 40, [K.ZON, K.CREAM], 8, 10);
    for (const v of k.vijanden)
      if (!v.dood && !v.weg && !v.def.baas) {
        stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 10, [0x9a6bff, K.CREAM], 4, 4);
        schadeVijand(v, v.maxHp * 10, { vast: true });
      } // wie er nog staat slaat op de vlucht (en laat zijn spullen vallen)
    klaarDoel();
  }
}
function roep(k, soort, x, z, o = {}) {
  const v = maakVijand(soort, x, z, E.m.lvl + (o.baasLvl || 0) + (k.nr > E.kamers.length / 2 ? 1 : 0), {
    y: (o.y ?? k.y) + 1,
    kerkerVan: 'expeditie',
    kamer: k.nr,
    vloerY: k.y,
    ...o,
    hpF: (o.hpF || 1) * (E.c.eigen('taai') ? 1.4 : 1),
  });
  v.staat = 'jaag';
  v.t = 0;
  k.vijanden.push(v);
  stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 10, [0x9a6bff, K.CREAM], 3, 4);
  monsterStem(v, 0.4);
  return v;
}
// een kring op de grond waar zo een vijand verschijnt
// vangnet bij dichte deuren (bij het dichtvallen en daarna elk beeldje): wie toch in een deur staat schuift de kamer in (nooit naar buiten) tot hij vrij staat. Bij het dichtvallen (nieuw) blijft Botto ook niet achter de deur
function sluitVrij(k, nieuw) {
  const sp = G.speler,
    bo = G.botto;
  const duw_ = (p, r) => {
    for (const b of k.deuren) {
      if (!(p.x > b.minX - r && p.x < b.maxX + r && p.z > b.minZ - r && p.z < b.maxZ + r && p.y < b.maxY && p.y + 1.8 > b.minY))
        continue;
      // langs de deur naar binnen schuiven tot je vrij staat
      let x = b.inX ? (b.inX > 0 ? b.maxX + r + 0.1 : b.minX - r - 0.1) : klem(p.x, b.minX + r, b.maxX - r),
        z = b.inZ ? (b.inZ > 0 ? b.maxZ + r + 0.1 : b.minZ - r - 0.1) : klem(p.z, b.minZ + r, b.maxZ - r);
      for (let i = 0; i < 8 && botst(x, z, p.y, r); i++) {
        x += b.inX * 0.5;
        z += b.inZ * 0.5;
      }
      p.x = x;
      p.z = z;
      return true;
    }
    return false;
  };
  if (duw_(sp.pos, 0.45)) {
    sp.vx = sp.vz = 0;
    sp.rolT = 0;
    sp.hang = null;
  }
  if (!bo) return;
  if (nieuw && S.bottoVolg && !k.binnen(bo.pos.x, bo.pos.z, TG + 0.4)) {
    // Botto liep achter je aan en staat nog buiten: hij komt naast je staan
    const [mx, mz] = k.midden,
      d = Math.hypot(mx - sp.pos.x, mz - sp.pos.z) || 1,
      tx = sp.pos.x + ((mx - sp.pos.x) / d) * 1.5,
      tz = sp.pos.z + ((mz - sp.pos.z) / d) * 1.5,
      vrij = !botst(tx, tz, sp.pos.y, 0.4),
      x = vrij ? tx : sp.pos.x,
      z = vrij ? tz : sp.pos.z;
    stoot(v3(bo.pos.x, bo.pos.y + 1, bo.pos.z), 10, K.ZON, 3, 4);
    bo.pos.set(x, sp.pos.y, z);
    bo.plek = [x, z];
    bo.vastT = 0;
    stoot(v3(x, sp.pos.y + 1, z), 10, K.ZON, 3, 4);
  } else if (duw_(bo.pos, 0.4)) {
    bo.plek = [bo.pos.x, bo.pos.z];
    bo.vastT = 0;
  }
}
function meld(x, z, y) {
  ring(v3(x, y, z), 1.6, 0x9a6bff, 0.9, 0.12);
  stoot(v3(x, y + 0.3, z), 6, [0x9a6bff, K.CREAM], 2, 3, 0.7);
}
function klaarDoel() {
  if (E.klaar) return;
  E.klaar = true;
  if (E.uitgang) E.uitgang.mesh.visible = true;
  sfx('questKlaar');
  stuur('banier', 'DOEL GEHAALD', 'Neem het portaal terug naar Bottopia', 4);
  stuur('missieTel');
}
export function doelTekst() {
  if (!E) return '';
  const m = E.m;
  const w = wensTekst(),
    met = t => (w ? t + '\n' + w : t); // het doel op de eerste regel, de wens van Botto eronder
  if (E.klaar) return 'Doel gehaald, zoek het portaal';
  if (m.doel === 'kristal') return met(`Kristallen ${E.kristal} van ${m.n}`);
  if (m.doel === 'jacht') return met(E.jacht < m.n ? `${VIJAND[m.soort].naam} ${E.jacht} van ${m.n}` : 'Versla de aanvoerder');
  if (m.doel === 'zegel') return met(`Zegels ${E.zegels} van 3`);
  if (m.doel === 'sleutel')
    return met(E.sleutelVast ? 'Breng de sleutel naar het slot' : 'Haal de zware sleutel in de laatste kamer');
  if (m.doel === 'ontsnap') return met(E.gegrepen ? 'Klim naar het portaal' : 'Grijp het gouden beeld in de laatste kamer');
  if (m.doel === 'bewaak')
    return met(
      E.lift
        ? G.botto?.neer
          ? 'Botto ligt neer. Help hem overeind'
          : `Bewaak Botto: nog ${Math.max(0, Math.ceil(E.lift.tot - E.lift.t))} tellen`
        : 'Laat Botto de kluis kraken in de laatste kamer',
    );
  if (m.doel === 'lift')
    return met(
      E.lift ? `Houd stand: nog ${Math.max(0, Math.ceil(E.lift.tot - E.lift.t))} tellen` : 'Roep de lift in de laatste kamer',
    );
  if (m.doel === 'red') return met('Bevrijd de gevangene');
  return met('Versla ' + VIJAND[WERELDEN[m.wereld].baas].naam);
}
op('spelerPijn', () => {
  if (E && E.kamers[E.kamerNu]) E.kamers[E.kamerNu].pijn = true;
  if (S.run) {
    if (S.run.reeks >= 5) stuur('melding', 'Reeks van ' + S.run.reeks + ' voorbij');
    S.run.reeks = 0;
  }
});
op('gedood', (soort, v) => {
  if (!E || v.kerkerVan !== 'expeditie') return;
  const m = E.m,
    W = WERELDEN[m.wereld],
    run = S.run;
  // de stijlmeter: elke vijand zonder zelf geraakt te worden telt op. Hoe langer de reeks, hoe meer buit
  if (!v.hulpje && !v.def.pop) {
    run.reeks = (run.reeks || 0) + 1;
    run.besteReeks = Math.max(run.besteReeks || 0, run.reeks);
    if (run.reeks % 5 === 0) {
      getal(v3(G.speler.pos.x, G.speler.pos.y + 2.6, G.speler.pos.z), 'REEKS ' + run.reeks + '!', 'krit');
      sfx('reeks', { toon: Math.min(12, run.reeks / 5) });
    }
  }
  const reeksF = 1 + Math.min(1, (run.reeks || 0) * 0.05);
  // af en toe een hartje: weinig, maar net genoeg om een krap gevecht spannend te houden
  if (!v.hulpje && Math.random() < (v.kampioen || v.def.elite ? 1 : 0.06))
    E.rapers.push({
      wat: 'hart',
      x: v.pos.x,
      z: v.pos.z,
      y: v.pos.y - (v.def.vlieg || 0) + 0.1,
      mesh: zetRaper('hart', v.pos.x, v.pos.y + 0.2, v.pos.z),
    });
  if (!v.hulpje && Math.random() < (v.def.baas ? 1 : v.def.elite ? 0.5 : v.kampioen ? 0.35 : 0.012)) stuur('runeGevonden', v.pos);
  if (v.kampioen) sfx('kampioen');
  if ((v.kampioen || v.def.elite) && Math.random() < 0.3) geefStof('kristal', 1, { x: v.pos.x, y: v.pos.y, z: v.pos.z });
  if (v.kampioen && !v.eind) {
    geefStof('onderdeel', 1, { x: v.pos.x, y: v.pos.y, z: v.pos.z });
    const g_ = Math.round(m.lvl * 14 * reeksF);
    S.goud += g_;
    run.goud += g_;
    getal(v3(v.pos.x, v.pos.y + 2, v.pos.z), '+' + g_ + ' goud', 'genees');
  }
  if (!v.hulpje && Math.random() / reeksF < (v.def.baas || v.def.elite ? 1 : 0.4))
    geefStof(
      Math.random() < 0.3 ? (Math.random() < 0.5 ? 'steen' : 'hout') : W.stof,
      v.def.baas ? 10 + m.gevaar * 3 : v.def.elite ? 4 : 1 + (Math.random() < 0.3 ? 1 : 0),
      { x: v.pos.x, y: v.pos.y, z: v.pos.z },
    );
  if (m.doel === 'jacht' && soort === m.soort && !v.kampioen && !v.hulpje) {
    E.jacht = Math.min(m.n, E.jacht + 1);
    stuur('missieTel');
  }
  const eindK = E.kamers[E.kamers.length - 1],
    eindDood = () => !eindK.vijanden.some(w => w.eind && !w.dood && !w.weg);
  if (v.eind && eindDood()) {
    if (m.doel === 'baas') {
      S.vlaggen['baasweg_' + m.wereld] = true;
      klaarDoel();
    } else if (m.doel === 'jacht' && E.jacht >= m.n) klaarDoel();
    else if (m.doel === 'jacht') {
      E.jacht = m.n;
      klaarDoel();
    } // de aanvoerder verslagen telt altijd
    else if (m.doel === 'kristal' && E.kristal >= m.n) klaarDoel();
  }
});

// ------------------------------------------------------------------ de kamer doet mee
// een val (stekels, zaagblad) raakt ook elk monster dat erin staat. f = deel van het leven; bazen voelen er weinig van
function raakMonsters(bron, x, z, r, y, hoog, f, wacht, kleur, duwWeg) {
  for (const v of G.vijanden) {
    if (v.dood || v.weg || v.onder || v.def.vlieg || v.kerkerVan !== 'expeditie') continue;
    if (Math.abs(v.pos.x - x) > r + v.def.r || Math.abs(v.pos.z - z) > r + v.def.r || v.pos.y > y + hoog || v.pos.y < y - 1)
      continue;
    const m = (bron.geraakt ||= new Map());
    if (G.tijd < (m.get(v) || 0)) continue;
    m.set(v, G.tijd + wacht);
    schadeVijand(v, v.maxHp * (v.def.baas ? f * 0.15 : v.def.elite || v.kampioen ? f * 0.5 : f), { vast: true, dot: true });
    sfx('val', { vol: 0.5, toon: 3 });
    stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 8, kleur, 4, 3);
    if (duwWeg && !v.def.baas) duw(v, { x, z }, 1.2);
  }
}
function potWeg(p, i = E.potten.indexOf(p)) {
  dingWeg(p.ding);
  if (i >= 0) E.potten.splice(i, 1);
  if (G.speler.draagt === p) G.speler.draagt = null;
}
function breekPot(p, i) {
  potWeg(p, i);
  stoot(v3(p.x, p.y + 0.5, p.z), 12, [0xc98a5a, 0xa86f45, K.CREAM], 5, 5, 0.9);
  sfx('pot');
  const x = Math.random();
  if (x < 0.65)
    laatVallen(v3(p.x, p.y + 0.4, p.z), { goud: Math.max(1, Math.round(E.m.lvl * rnd(1.5, 4) * (1 + 0.4 * Z('goud')))) });
  else if (x < 0.75) E.rapers.push({ wat: 'hart', x: p.x, z: p.z, y: p.y + 0.1, mesh: zetRaper('hart', p.x, p.y + 0.2, p.z) });
  else if (x < 0.85) {
    const wat = Math.random() < 0.5 ? 'hout' : 'steen';
    E.rapers.push({ wat, x: p.x, z: p.z, y: p.y + 0.1, mesh: zetRaper(wat, p.x, p.y + 0.1, p.z) });
  }
}
const zetPot = (p, x, y, z) => {
  p.x = x;
  p.y = y;
  p.z = z;
  p.mesh.position.set(x, y, z);
  p.ding.x = x;
  p.ding.z = z;
  p.ding.y = y;
  p.ding.pos.set(x, y, z);
};
// een pot of vat dat gedragen wordt, door de lucht vliegt of over de grond rolt. Geeft true als de gewone pottenregels dit beeldje niet gelden
function werkPot(p, i, dt, t) {
  const sp = G.speler;
  if (sp.draagt === p) {
    if (sp.dood) {
      sp.draagt = null;
      zetPot(p, sp.pos.x, sp.pos.y, sp.pos.z);
      return true;
    }
    zetPot(p, sp.pos.x, sp.pos.y + 2.25, sp.pos.z);
    return true;
  }
  if (p.vlucht) {
    const f = p.vlucht;
    f.vy -= 30 * dt;
    const nx = p.x + f.vx * dt,
      ny = p.y + f.vy * dt,
      nz = p.z + f.vz * dt;
    p.mesh.material.rotation += dt * 9;
    let raak = null;
    for (const v of G.vijanden)
      if (
        !v.dood &&
        !v.weg &&
        !v.onder &&
        Math.hypot(v.pos.x - nx, v.pos.z - nz) < v.def.r * (v.schaal || 1) + 0.6 &&
        ny < v.pos.y + (v.zichtH || 2) &&
        ny > v.pos.y - 1.2
      ) {
        raak = v;
        break;
      }
    const g = grond(nx, nz, p.y + 0.6, 0.6).y,
      muur = botst(nx, nz, ny, 0.4, 0.8);
    if (raak || muur || ny <= g) {
      p.vlucht = null;
      p.mesh.material.rotation = 0;
      zetPot(p, muur ? p.x : nx, Math.max(g, muur ? p.y : ny), muur ? p.z : nz);
      if (p.sleutel) {
        if (raak) {
          schadeVijand(raak, sp.stats.aanval * 2.2);
          if (!raak.def.baas) {
            raak.verdoofd = Math.max(raak.verdoofd || 0, 1.4);
            duw(raak, { x: p.x - f.vx, z: p.z - f.vz }, 3);
          }
        }
        sfx('sleutelval');
        if (g < p.y - 6) zetPot(p, ...p.thuis);
        return false;
      }
      if (p.knal)
        p.lont = 0.02; // een vat knalt waar het neerkomt
      else {
        if (raak) {
          schadeVijand(raak, sp.stats.aanval * 1.6);
          if (!raak.def.baas) {
            raak.verdoofd = Math.max(raak.verdoofd || 0, 0.8);
            duw(raak, { x: p.x - f.vx, z: p.z - f.vz }, 2.2);
          }
        }
        if (g < p.y - 6 && !raak) potWeg(p, i);
        else breekPot(p, i);
        return true;
      }
      return false;
    }
    zetPot(p, nx, ny, nz);
    return true;
  }
  if (p.rol) {
    const f = p.rol,
      nx = p.x + f.vx * dt,
      nz = p.z + f.vz * dt;
    p.mesh.material.rotation -= dt * 8;
    if (botst(nx, nz, p.y, 0.5, 1) || grond(nx, nz, p.y + 0.6, 0.6).y < p.y - 0.8) p.rol = null;
    else zetPot(p, nx, p.y, nz);
  }
  return false;
}
// iets beukt op deze plek (een ontploffing, een grondstamp, een trol, een zwijn dat tegen de muur rent): zuilen in de buurt krijgen een tik en vallen om als ze op zijn
function beuk(x, z, r, kracht = 1) {
  if (!E) return;
  for (const q of E.zuilen) {
    if (q.weg || Math.hypot(q.x - x, q.z - z) > r + 1.6 || G.tijd < (q.raakT || 0)) continue;
    q.raakT = G.tijd + 0.35;
    q.hp -= kracht;
    if (q.hp > 0) {
      sfx('barst');
      stoot(v3(q.x, q.y + 2.5, q.z), 8, [E.c.kl.muur, K.CREAM], 4, 4);
      if (!q.barst) q.b.mesh.rotation.z = (q.hp === 1 ? 0.05 : 0.02) * (Math.random() < 0.5 ? 1 : -1);
      continue;
    } // een gebarsten muur zit vast tussen andere muren en kan niet scheef staan
    q.weg = true;
    q.b.zet(false);
    sfx('puin');
    stuur('schud', 0.3);
    stoot(v3(q.x, q.y + 2, q.z), 30, [E.c.kl.muur, E.c.kl.rand, K.CREAM], 8, 8, 1.3);
    ring(v3(q.x, q.y, q.z), 3.4, K.CREAM, 0.4);
    let n = 0;
    for (const v of G.vijanden)
      if (!v.dood && !v.weg && Math.hypot(v.pos.x - q.x, v.pos.z - q.z) < 3.4 + v.def.r && Math.abs(v.pos.y - q.y) < 4) {
        schadeVijand(v, Math.max(G.speler.stats.aanval * 3, v.maxHp * (v.def.baas ? 0.05 : 0.3)), { vast: true });
        if (!v.def.baas) v.verdoofd = Math.max(v.verdoofd || 0, 1.2);
        n++;
      }
    if (n >= 2) getal(v3(q.x, q.y + 3, q.z), 'PUIN! ' + n + ' eronder', 'krit');
    const sp = G.speler;
    if (Math.hypot(sp.pos.x - q.x, sp.pos.z - q.z) < 2.6 && Math.abs(sp.pos.y - q.y) < 4 && sp.onkwetsbaar <= 0)
      schadeSpeler(sp.stats.maxLeven * 0.14, { puur: true });
  }
}
op('beuk', beuk);
op('gooi', () => {
  const sp = G.speler,
    p = sp.draagt;
  if (!E || !p) return;
  sp.draagt = null;
  sp.vuurCd = Math.max(sp.vuurCd || 0, 0.35);
  // mik op het monster waar je naar kijkt, anders recht vooruit
  let h = G.cam.yaw,
    ver = 9,
    best = 0.5,
    dy = 0;
  for (const v of G.vijanden) {
    if (v.dood || v.weg || v.def.pop) continue;
    const d = Math.hypot(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z),
      a = Math.atan2(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z),
      da = Math.abs(Math.atan2(Math.sin(a - G.cam.yaw), Math.cos(a - G.cam.yaw)));
    if (d < 20 && d > 1.5 && da < best) {
      best = da;
      h = a;
      ver = d;
      dy = v.pos.y - sp.pos.y;
    }
  }
  const snel = 17,
    tt = ver / snel;
  p.vlucht = { vx: Math.sin(h) * snel, vz: Math.cos(h) * snel, vy: 15 * tt + (dy - 2.25) / tt };
  sfx('gooi');
});
// monsters gebruiken de rode vaten: een goblin, bandiet, ork of imp die naast een vat staat schopt het jouw kant op, met de lont al aan
const SCHOPPERS = new Set(['goblin', 'goblinboog', 'goblinbaas', 'bandiet', 'ork', 'imp', 'skelet']);
let schopT = 0;
function werkSchoppers(t) {
  if (t < schopT) return;
  schopT = t + 0.5;
  const sp = G.speler;
  for (const p of E.potten) {
    if (!p.knal || p.lont > 0 || p.rol || p.vlucht || sp.draagt === p) continue;
    const ds = Math.hypot(sp.pos.x - p.x, sp.pos.z - p.z);
    if (ds < 5 || ds > 17 || Math.abs(sp.pos.y - p.y) > 2) continue;
    const v = G.vijanden.find(
      v =>
        !v.dood &&
        !v.weg &&
        SCHOPPERS.has(v.soort) &&
        v.staat === 'jaag' &&
        !(v.verdoofd > 0) &&
        !(v.bevroren > 0) &&
        Math.hypot(v.pos.x - p.x, v.pos.z - p.z) < 2.4 &&
        Math.abs(v.pos.y - p.y) < 1.5,
    );
    if (!v || Math.random() > 0.45) continue;
    p.rol = { vx: ((sp.pos.x - p.x) / ds) * 9.5, vz: ((sp.pos.z - p.z) / ds) * 9.5 };
    p.lont = 0.5 + (ds / 9.5) * 0.85;
    sfx('schop');
    sfx('lont');
    monsterStem(v, 0.4, 3);
    v.popT = 0.16;
    getal(v3(v.pos.x, v.pos.y + (v.zichtH || 2) + 0.4, v.pos.z), 'schop!', 'mis');
    return;
  }
}

// ------------------------------------------------------------------ elke beeldje
werkers.push(dt => {
  if (!E || G.kerker !== 'expeditie') return;
  const sp = G.speler,
    t = G.tijd;
  // in welke kamer sta je? Een nieuwe kamer wordt wakker: vijanden verschijnen, de deuren gaan dicht tot ze verslagen zijn
  // de deurtegels horen er niet bij: je bent pas binnen als je met je hele lijf voorbij de deur bent, anders valt die om je heen dicht en zit je klem
  const nr = E.kamers.findIndex(
    k => k.binnen(sp.pos.x, sp.pos.z, k.soort === 'gang' ? TG * 0.4 : 1.25 * TG) && sp.pos.y > k.y - 3,
  );
  if (nr >= 0 && nr !== E.kamerNu) {
    // een platformkamer krijgt ook een cijfer: S als je de overkant haalt zonder te vallen of geraakt te worden
    const vorige = E.kamers[E.kamerNu];
    if (vorige && vorige.soort === 'platform' && nr > vorige.nr && !vorige.beoordeeld) {
      vorige.beoordeeld = true;
      const cijfer = vorige.pijn ? 'B' : 'S';
      S.run.cijfers = (S.run.cijfers || '') + cijfer;
      if (cijfer === 'S') {
        const bonus = Math.round(E.m.lvl * 8 * (1 + 0.4 * Z('goud')));
        S.goud += bonus;
        S.run.goud += bonus;
        stuur('banier', 'OVERKANT: S', 'Niet gevallen en niet geraakt! +' + bonus + ' goud', 2.6);
        sfx('levelOp', { toon: 5, vol: 0.5 });
      }
    }
    E.kamerNu = nr;
    const k = E.kamers[nr];
    if (!k.actief) {
      k.actief = true;
      k.komt = [];
      k.t0 = t;
      // de helft komt meteen (na een korte waarschuwing op de grond), de rest als de eerste groep is uitgedund. Bazen en schutters op een verhoging staan er direct
      const lijst = k.wacht.splice(0),
        nu = lijst.filter(w => w[3].eind || w[3].meteen || VIJAND[w[0]].baas),
        rest = lijst.filter(w => !nu.includes(w)),
        eerst = Math.ceil(rest.length * (rest.length > 3 ? 0.55 : 1));
      for (const w of nu) roep(k, ...w);
      rest.forEach((w, i) => {
        const laat = i >= eerst;
        k.komt.push({ w, t: laat ? -1 : G.tijd + 0.9 + i * 0.12, laat });
        if (!laat) meld(w[1], w[2], k.y);
      });
      if (k.def.slot && (k.vijanden.length || k.komt.length)) {
        for (const b of k.deuren) b.zet(true);
        sluitVrij(k, true);
        sfx('deur', { toon: -4 });
        stuur('melding', k.soort === 'eind' ? 'Geen weg terug' : 'De deuren vallen dicht');
      }
      if (k.soort === 'eind') {
        const b = k.vijanden.find(v => v.def.baas);
        if (b) {
          G.baas = b;
          sfx('baasBrul');
        }
      }
      stuur('kamer', k);
    }
  }
  for (const k of E.kamers)
    if (k.actief && k.komt && k.komt.length) {
      const levend = k.vijanden.filter(v => !v.dood && !v.weg && !v.eind).length;
      const tweedeGolf = levend <= 2 && !k.komt.some(x => !x.laat) && k.vijanden.some(v => !v.eind); // de hele tweede groep komt tegelijk, zodra de eerste is uitgedund
      for (let i = k.komt.length - 1; i >= 0; i--) {
        const o = k.komt[i];
        if (o.laat && tweedeGolf) {
          o.laat = false;
          o.t = t + 1.0 + Math.random() * 0.4;
          meld(o.w[1], o.w[2], k.y);
          if (!k.golfGemeld) {
            k.golfGemeld = true;
            stuur('melding', 'Er komen er nog meer');
            sfx('golf');
          }
        } else if (!o.laat && t >= o.t) {
          roep(k, ...o.w);
          k.komt.splice(i, 1);
        }
      }
    }
  for (const k of E.kamers)
    if (
      k.actief &&
      !k.schoon &&
      !(k.komt && k.komt.length) &&
      !k.vijanden.some(v => !v.dood && !v.weg) &&
      !(k.soort === 'eind' && E.m.doel === 'zegel' && E.zegels < 3) &&
      !(k.soort === 'eind' && (E.m.doel === 'lift' || E.m.doel === 'bewaak') && !E.lift?.klaar)
    ) {
      k.schoon = true;
      stuur('kamerSchoon', k);
      if (k.soort === 'gevecht' && k.t0) {
        const duur = t - k.t0,
          cijfer = !k.pijn ? 'S' : duur < 22 + 3 * k.vijanden.length ? 'A' : 'B',
          bonus = Math.round(E.m.lvl * { S: 12, A: 5, B: 2 }[cijfer] * (1 + 0.4 * Z('goud')));
        S.goud += bonus;
        S.run.goud += bonus;
        S.run.cijfers = (S.run.cijfers || '') + cijfer;
        stuur(
          'banier',
          'KAMER SCHOON: ' + cijfer,
          (cijfer === 'S' ? 'Niet één keer geraakt! ' : cijfer === 'A' ? 'Vlot gedaan. ' : 'Gehaald. ') + '+' + bonus + ' goud',
          2.6,
        );
        sfx('kamer' + cijfer);
        if (cijfer === 'S') stoot(v3(sp.pos.x, sp.pos.y + 1, sp.pos.z), 30, [K.ZON, K.CREAM, K.BUBBLEGUM], 7, 9);
      }
      for (const b of k.deuren) {
        b.zet(false);
        stoot(v3(b.mesh.position.x, b.mesh.position.y + 2, b.mesh.position.z), 12, K.CREAM, 4, 4);
      }
      if (k.deuren.length) {
        sfx('deur');
        stuur('melding', 'De weg is vrij');
      }
      if (k.soort === 'gevecht' && !E.c.eigen('kaal') && E.kamers.filter(x => x.soort === 'gevecht' && x.schoon).length % 2 === 0)
        setTimeout(() => {
          if (E && !G.speler.dood) stuur('zegenKeuze');
        }, 900);
      if (k.soort === 'eind' && E.m.doel === 'kristal' && E.kristal >= E.m.n) klaarDoel();
      // nog kristallen gemist? Dan liggen de laatste hier, zodat je nooit vastloopt zonder portaal
      else if (k.soort === 'eind' && E.m.doel === 'kristal') {
        const mist = E.m.n - E.kristal;
        for (const r of [...E.rapers])
          if (r.wat === 'kristal') {
            scene.remove(r.mesh);
            E.rapers.splice(E.rapers.indexOf(r), 1);
          }
        for (let i = 0; i < mist; i++)
          k.raapW('kristal', sp.pos.x + Math.sin(i * 2.1) * 3, sp.pos.z + Math.cos(i * 2.1) * 3, sp.pos.y + 0.1);
        stuur('bottoZegt', 'Kijk nou. De kristallen die we misten liggen gewoon hier. Pak ze, dan gaat het portaal open.');
        stuur('banier', 'NOG ' + mist + (mist === 1 ? ' KRISTAL' : ' KRISTALLEN'), 'Ze liggen hier in de laatste kamer.', 3.5);
      }
    }
  for (const k of E.kamers) if (k.actief && !k.schoon && k.deuren.length && k.deuren[0].aan) sluitVrij(k);
  // stekels komen om de paar tellen omhoog
  for (const s of E.stekels) {
    const f = (t + s.fase) % 3,
      uit = f > 2 && f < 2.85;
    s.mesh.position.y = s.y - 1.4 + (uit ? 1.4 : f > 2.85 ? ((3 - f) / 0.15) * 1.4 : f > 1.7 ? ((f - 1.7) / 0.3) * 0.35 : 0);
    if (uit) raakMonsters(s, s.x, s.z, 1.9, s.y, 1.5, 0.14, 1, [0xc9d2e3, K.CREAM]);
    if (
      uit &&
      Math.abs(sp.pos.x - s.x) < 1.8 &&
      Math.abs(sp.pos.z - s.z) < 1.8 &&
      sp.pos.y < s.y + 1.2 &&
      sp.pos.y > s.y - 0.5 &&
      t > (s.raakT || 0)
    ) {
      s.raakT = t + 1;
      schadeSpeler(sp.stats.maxLeven * 0.16 * (S.botto?.klasse === 'knutselaar' ? 0.5 : 1), { puur: true });
      sfx('val');
    }
  }
  // zaagbladen op borsthoogte: eronderdoor bukken of glijden
  for (const z of E.zagen) {
    const uit_ = Math.sin(t * z.snel + z.fase) * z.amp,
      zx = z.x + z.dx * uit_,
      zz = z.z + z.dz * uit_;
    z.mesh.position.x = zx;
    z.mesh.position.z = zz;
    z.mesh.rotation.y = t * 9;
    raakMonsters(z, zx, zz, 1.5, z.y - 1.35, 3, 0.16, 0.9, [0xc9d2e3, K.KORAAL], true);
    if (
      Math.abs(sp.pos.x - zx) < 1.5 &&
      Math.abs(sp.pos.z - zz) < 1.5 &&
      !sp.buk &&
      sp.pos.y < z.y + 0.3 &&
      sp.pos.y + 1.8 > z.y &&
      sp.onkwetsbaar <= 0 &&
      t > (z.raakT || 0)
    ) {
      z.raakT = t + 0.9;
      schadeSpeler(sp.stats.maxLeven * 0.18, { puur: true });
      sfx('val', { toon: 4 });
      stoot(v3(sp.pos.x, sp.pos.y + 1.2, sp.pos.z), 10, [0xc9d2e3, K.KORAAL], 5, 3);
    }
  }
  // stijgende lava: begint als je de toren in loopt, en zakt terug als je neergaat in de afgrond
  for (const l of E.lava) {
    if (!l.k.actief || l.wacht) continue;
    if (l.startT > G.tijd) {
      if (G.tijd > (l.romT || 0)) {
        l.romT = G.tijd + 0.5;
        stuur('schud', 0.18);
        sfx('bonk', { vol: 0.5 });
      }
      continue;
    }
    l.mesh.visible = true;
    const inKamer = E.kamerNu === l.k.nr;
    if (inKamer && l.y < l.top) l.y = Math.min(l.top, l.y + dt * (0.5 + 0.05 * Math.min(6, E.m.gevaar)));
    l.mesh.position.y = l.y + Math.sin(t * 2) * 0.08;
    if (t > (l.monsterT || 0)) {
      l.monsterT = t + 0.5;
      for (const v of l.k.vijanden)
        if (!v.dood && !v.weg && !v.def.vlieg && v.pos.y < l.y + 0.2) {
          schadeVijand(v, v.maxHp * (v.def.baas ? 0.03 : 0.2), { vast: true, dot: true });
          stoot(v3(v.pos.x, l.y + 0.4, v.pos.z), 10, [0xff9a3c, K.ZON], 5, 6);
        }
    }
    if (inKamer && sp.pos.y < l.y + 0.2 && sp.onkwetsbaar <= 0.01 && t > (l.raakT || 0)) {
      l.raakT = t + 0.6;
      schadeSpeler(sp.stats.maxLeven * 0.13, { puur: true, zeker: true });
      sp.vy = 13;
      sp.opGrond = false;
      sfx('lavaSis');
      stoot(v3(sp.pos.x, l.y + 0.4, sp.pos.z), 14, [0xff9a3c, K.ZON], 5, 6);
    }
  }
  themaWerk(E, dt, t, { raakMonsters, roep });
  werkLift(dt);
  for (const q of E.zuilen) {
    if (!q.barst || q.weg || t < (q.slagT || 0)) continue;
    let raak = sp.zwaai > 0 && Math.hypot(sp.pos.x - q.x, sp.pos.z - q.z) < 5 && Math.abs(sp.pos.y - q.y) < 3; // de speler slaat of schiet op een gebarsten muur
    if (!raak)
      for (const p of projectielen)
        if (
          p.van === 'speler' &&
          Math.abs(p.pos.x - q.x) < 2.6 &&
          Math.abs(p.pos.z - q.z) < 2.6 &&
          p.pos.y > q.y - 0.5 &&
          p.pos.y < q.y + 5
        ) {
          raak = true;
          break;
        }
    if (raak) {
      q.slagT = t + 0.4;
      beuk(q.x, q.z, 0.5, 1);
      if (q.weg) {
        getal(v3(q.x, q.y + 2.5, q.z), 'GEHEIM!', 'krit');
        sfx('geheim');
      }
    }
  }
  werkSchoppers(t);
  // een klap of grondstamp van jou beukt ook op zuilen
  if (sp.zwaai > 0) beuk(sp.pos.x + Math.sin(sp.richting) * 1.6, sp.pos.z + Math.cos(sp.richting) * 1.6, 1.2, 1);
  if (t < sp.stampLand) beuk(sp.pos.x, sp.pos.z, 2.6, 2);
  // potten gaan kapot als je er slaand, rollend of stampend tegenaan komt of erop schiet, en geven goud. Een rood vat sist even en ontploft dan: wegwezen, of lok er vijanden naartoe
  const druk = sp.zwaai > 0 || sp.rolT > 0 || sp.glijT > 0 || t < sp.stampLand + 0.1 || sp.kanaal;
  for (let i = E.potten.length - 1; i >= 0; i--) {
    const p = E.potten[i];
    if (werkPot(p, i, dt, t) || p.sleutel) continue;
    const d = Math.hypot(sp.pos.x - p.x, sp.pos.z - p.z),
      dichtbij = d < (sp.zwaai > 0 ? 2.6 : 1.5) && Math.abs(sp.pos.y - p.y) < 2.2;
    // ook een pijl, vuurbal of schot van Botto slaat een pot kapot
    const schot =
      p.lont > 0
        ? null
        : projectielen.find(
            q => q.van !== 'vijand' && Math.hypot(q.pos.x - p.x, q.pos.z - p.z) < 0.95 && Math.abs(q.pos.y - (p.y + 0.6)) < 1.3,
          );
    if (schot && !schot.door) schot.afgelegd = 1e9;
    if (p.lont > 0) {
      p.lont -= dt;
      p.mesh.scale.setScalar(p.maat * (1 + Math.sin(t * 40) * 0.08));
      if (Math.random() < 0.5) stoot(v3(p.x, p.y + 1.2, p.z), 1, [K.ZON, K.KORAAL], 1.5, 3, 0.6);
      if (p.lont <= 0) {
        potWeg(p, i);
        const pp = v3(p.x, p.y + 0.6, p.z);
        stoot(pp, 40, [0xff9a3c, K.ZON, K.KORAAL], 11, 9, 1.5);
        flits(pp, 3.4, K.ZON, 0.3);
        ring(v3(p.x, p.y, p.z), 5, 0xff9a3c, 0.5);
        sfx('explosie');
        stuur('schud', 0.35);
        let n = 0;
        for (const v of G.vijanden)
          if (!v.dood && !v.weg && Math.hypot(v.pos.x - p.x, v.pos.z - p.z) < 4.6) {
            schadeVijand(v, (Z('kruit') ? 2 : 1) * Math.max(sp.stats.aanval * 4, v.maxHp * (v.def.baas ? 0.06 : 0.4)), {
              vast: true,
            });
            if (!v.def.baas) {
              v.verdoofd = Math.max(v.verdoofd || 0, 1.2);
              duw(v, p, 3.2);
            }
            n++;
          }
        beuk(p.x, p.z, 4.6, 3);
        if (n >= 3) getal(pp, 'KNAL! ' + n + ' in één keer', 'krit');
        if (d < 3.6 && sp.onkwetsbaar <= 0) schadeSpeler(sp.stats.maxLeven * 0.18, { puur: true });
        for (const q of E.potten) if (q.knal && q.lont <= 0 && Math.hypot(q.x - p.x, q.z - p.z) < 5) q.lont = 0.35;
      }
    } // vaten steken elkaar aan
    else if (schot || (dichtbij && druk)) {
      if (p.knal) {
        p.lont = 0.9;
        sfx('lont');
      } else breekPot(p, i);
    }
  }
  // dingen die je oppakt door eroverheen te lopen
  for (let i = E.rapers.length - 1; i >= 0; i--) {
    const r = E.rapers[i];
    r.mesh.position.y = r.y + 0.15 + Math.sin(t * 3 + i) * 0.12;
    if (Math.abs(sp.pos.x - r.x) < 1.5 && Math.abs(sp.pos.z - r.z) < 1.5 && Math.abs(sp.pos.y - r.y) < 2.2) {
      scene.remove(r.mesh);
      E.rapers.splice(i, 1);
      stoot(v3(r.x, r.y + 0.8, r.z), 14, [K.ZON, K.CREAM, K.BUBBLEGUM], 4, 5);
      if (r.wat === 'hart') {
        genees(sp.stats.maxLeven * 0.06);
        sfx('hart');
      } else if (r.wat === 'kristal') {
        E.kristal++;
        sfx('ontgrendel');
        getal(sp.pos, `kristal ${E.kristal}/${E.m.n}`, 'krit');
        stuur('missieTel');
        const ek = E.kamers[E.kamers.length - 1];
        if (E.kristal >= E.m.n && ek.schoon && ek.actief) klaarDoel();
      } else if (r.wat === 'goud') {
        const g = Math.round(
          E.m.lvl *
            rnd(6, 12) *
            (1 + 0.4 * Z('goud') + (sp.stats.effecten.r_klaver ? 0.25 : 0) + (sp.stats.effecten.r_koning ? 0.5 : 0)),
        );
        S.goud += g;
        S.run.goud += g;
        sfx('munt');
        getal(sp.pos, '+' + g + ' goud', 'genees');
      } else if (r.wat === 'geheugen') stuur('geheugenkaart');
      else if (r.wat === 'onderdeel') {
        sfx('munt', { toon: 5 });
        geefStof('onderdeel', 1);
      } else if (r.wat === 'hout' || r.wat === 'steen') {
        sfx('munt', { toon: -3 });
        geefStof(r.wat, 1);
      } else {
        sfx('munt', { toon: -3 });
        geefStof(E.c.W.stof, 1 + Math.floor(Math.random() * 2));
      }
    }
  }
});

// ------------------------------------------------------------------ afloop
// soort: 'klaar' (missie gehaald), 'terug' (zelf weggegaan: je houdt alles), 'neer' (de helft van wat je vond ben je kwijt)
export function eindeExpeditie(soort) {
  if (!E) return;
  const m = E.m,
    run = S.run,
    W = WERELDEN[m.wereld],
    uit = {
      soort,
      m,
      wens: run.wens,
      cijfers: run.cijfers || '',
      reeks: run.besteReeks || 0,
      buit: { ...run.buit },
      goud: run.goud,
      kwijt: {},
      vrij: null,
      minuten: Math.max(1, Math.round((S.speeltijd - run.begon) / 60)),
    };
  if (soort === 'neer')
    for (const [n, a] of Object.entries(run.buit)) {
      const weg = Math.ceil(a / 2);
      S.voorraad[n] = Math.max(0, (S.voorraad[n] || 0) - weg);
      uit.kwijt[n] = weg;
      uit.buit[n] = a - weg;
    }
  if (soort === 'klaar') {
    {
      const g = Math.round(m.goud * (1 + 0.05 * geb('stadhuis') + 0.1 * T('a_goud') + (G.speler.stats.effecten.goudF || 0)));
      S.goud += g;
      uit.goud += g;
    }
    S.run = null;
    krijgStof(W.stof, m.stof);
    uit.buit[W.stof] = (uit.buit[W.stof] || 0) + m.stof;
    S.run = run;
    uit.item = verrijk(
      maakItem(
        ['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'ring', 'handen', 'voeten'][Math.floor(Math.random() * 8)],
        m.lvl + 2,
        Math.min(4, 1 + Math.floor((m.gevaar + 1) / 2)),
        S.klasse,
      ),
      W.id,
      { setKans: 0.8 },
    );
    if (m.doel === 'baas' && BAASBUIT[m.wereld]) {
      try {
        const u = maakUniek(BAASBUIT[m.wereld], KLASSEN[S.klasse].stijl || S.klasse);
        u.ilvl = m.lvl + 3;
        for (const k in u.st) u.st[k] = Math.round(((u.st[k] * (m.lvl + 3)) / Math.max(1, u.ilvl0 || 5)) * 0.6 + u.st[k]);
        if (krijgItem(u)) uit.baasItem = u;
      } catch {}
    }
    if (m.doel === 'baas') {
      const rl = willekeurigRelikwie(m.lvl + 2);
      if (krijgItem(rl)) uit.relikwie = rl;
    }
    if (!krijgItem(uit.item)) uit.item = null;
    S.klaar = (S.klaar || 0) + 1;
    S.vrij ||= { 0: 1 };
    {
      const od = 1 + Math.floor(m.gevaar / 2);
      S.run = null;
      krijgStof('onderdeel', od);
      S.run = run;
      uit.buit.onderdeel = (uit.buit.onderdeel || 0) + od;
    } // onderdelen voor Botto als vaste beloning
    uit.sec = Math.round(S.speeltijd - run.begon);
    S.records ||= {};
    {
      const sl = m.dag ? 'dag_' + m.dag : m.wereld + '_' + m.gevaar + '_' + m.doel;
      if (!S.records[sl] || uit.sec < S.records[sl]) {
        uit.record = S.records[sl] ? 'Nieuw record! Was ' + tijd(S.records[sl]) : 'Eerste tijd op dit bord';
        S.records[sl] = uit.sec;
      } else uit.record = 'Jouw record: ' + tijd(S.records[sl]);
    }
    if (m.dag) S.dagKlaar = m.dag;
    if (!m.dag && m.gevaar >= (S.vrij[m.wereld] || 1)) {
      S.winst ||= {};
      const sl = m.wereld + '_' + m.gevaar,
        n = (S.winst[sl] = (S.winst[sl] || 0) + 1),
        nodig = nodigVoor(m.gevaar);
      if (n >= nodig) {
        S.vrij[m.wereld] = m.gevaar + 1;
        uit.vrij =
          `Gevaar ${m.gevaar + 1} in ${W.naam}` +
          (m.gevaar + 1 === BAAS_GEVAAR && !S.vlaggen['baasweg_' + m.wereld] ? '. De baas laat zich zien' : '');
      } else uit.bijna = `Nog ${nodig - n} keer gevaar ${m.gevaar} halen voor gevaar ${m.gevaar + 1}`;
    }
    if (m.doel === 'baas' && m.wereld < WERELDEN.length - 1 && !S.vrij[m.wereld + 1]) {
      S.vrij[m.wereld + 1] = 1;
      S.scherven = Math.max(S.scherven, m.wereld + 1);
      uit.vrij = `Een schildplaat van Dobber! Hij zwemt door naar ${WERELDEN[m.wereld + 1].naam}`;
      stuur('scherf', m.wereld + 1);
    } else if (m.doel === 'baas') S.scherven = Math.max(S.scherven, m.wereld + 1);
    uit.xp = Math.round(xpQuest(m.lvl) * (0.8 + 0.2 * Math.min(6, m.gevaar)) * klem(1 - 0.2 * (S.level - m.lvl - 1), 0.1, 1)); // wie ver boven het niveau van de missie zit leert er weinig van
  }
  S.missieZaad = (S.missieZaad || 1) + 1;
  S.run = null;
  S.expedities = (S.expedities || 0) + 1;
  const terug = E.terug;
  sluitExpeditie();
  const sp = G.speler;
  zetSpeler(terug.x, terug.z);
  G.botto.pos.set(terug.x + 1.5, sp.pos.y, terug.z + 1.5);
  herreken();
  sp.dood = false;
  sp.hp = sp.stats.maxLeven;
  sp.onkwetsbaar = 2;
  sp.vast = sp.gifT = 0;
  sp.gevecht = 0;
  if (G.botto.neer) {
    G.botto.neer = false;
    G.botto.hp = G.botto.maxHp;
  }
  G.cam.yaw = Math.PI;
  G.cam.pitch = 0.28;
  cameraNu();
  if (uit.xp) krijgXp(uit.xp);
  sfx(soort === 'klaar' ? 'levelOp' : 'teleport');
  stuur('kerkerUit', 'expeditie');
  stuur('expeditieEinde', uit);
  bewaar();
}
export const tijd = s_ => Math.floor(s_ / 60) + ':' + String(s_ % 60).padStart(2, '0');
export function sluitExpeditie() {
  if (!E) return;
  wisVijanden();
  wisMaatjes();
  wisGevaren();
  wisProjectielen();
  G.baas = null;
  G.vastDoel = null;
  if (G.botto) G.botto.postPos = null;
  for (const d of E.dingen) dingWeg(d);
  for (const r of E.rapers) scene.remove(r.mesh);
  G.speler.draagt = null;
  ruimExpeditie(E.meshes.filter(m => m.eigenGeo !== false));
  for (const m of E.meshes) if (m.eigenGeo === false) scene.remove(m);
  E = null;
  G.kerker = null;
  G.glad = false;
  delete kerkers.expeditie;
}
// zegens kiezen: drie willekeurige, eenmalige alleen als je ze nog niet hebt
export function kiesZegens() {
  const kan_ = Object.keys(ZEGENS).filter(z => !(ZEGENS[z][3] && S.run.zegens[z])),
    uit = [];
  while (uit.length < (geb('bibliotheek') ? 4 : 3) && kan_.length)
    uit.push(kan_.splice(Math.floor(Math.random() * kan_.length), 1)[0]);
  return uit;
}
export function neemZegen(z) {
  S.run.zegens[z] = (S.run.zegens[z] || 0) + 1;
  if (z === 'fles') S.run.drank++;
  herreken();
  sfx('zegen');
  const sp = G.speler;
  stoot(v3(sp.pos.x, sp.pos.y + 1, sp.pos.z), 24, [K.ZON, K.BUBBLEGUM, K.CREAM], 5, 7);
  ring(sp.pos, 4, K.ZON, 0.5);
}
export function rustUit(d, keuze) {
  d.op = true;
  const sp = G.speler;
  if (keuze === 'genees') {
    genees(sp.stats.maxLeven * 0.6);
    S.run.drank = Math.max(S.run.drank, 2);
    sfx('genees');
  } else stuur('zegenKeuze');
}
// zegen Zwaartekracht: een gevallen monster geneest je en laat goud achter
op('monsterGevallen', v => {
  if (!E || !Z('val')) return;
  const sp = G.speler;
  genees(sp.stats.maxLeven * 0.08);
  laatVallen(v3(sp.pos.x, sp.pos.y, sp.pos.z), { goud: Math.round(E.m.lvl * 6) });
});
