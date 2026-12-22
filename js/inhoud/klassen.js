// De klassen. Eén blok per klasse; de stijl (hoe je ermee vecht) staat in wapenstijlen.js, het wapen in wapens.js.

import { HEX } from '../basis.js';

// ------------------------------------------------------------------ klassen
// knoppen: basis = linkermuisknop, speciaal = rechtermuisknop, v1..v4 = Q R F C, ult = X
export const KLASSEN = {
  // tot level 10 ben je avonturier: een zwaard, een slinger en van elke klasse een kracht om te proeven
  avonturier: {
    naam: 'Avonturier',
    kort: 'Nog van alles een beetje. Op level 10 kies je bij Meester Do wat je echt wordt.',
    wapen: 'zwaard',
    wapenVormen: false, // een beginner krijgt een gewoon zwaard
    stijl: 'krijger',
    bron: 'Adem',
    bronKleur: '#38c789',
    bronHerstel: 9, // per tel
    levenF: 1.1,
    pantserF: 1.1,
    basis: 'houw',
    tweede: 'slinger',
    speciaal: 'verdedig',
    v: ['stormloop', 'vriespijl', 'vorstnova', 'strijdkreet'],
    ult: 'klassekeuze',
    vLevels: [2, 4, 6, 8],
    ultLevel: 99999,
    takken: ['', '', ''],
  },
  jager: {
    naam: 'Boogschutter',
    kort: 'Span je boog, richt zelf en schiet van ver. Kopschoten doen extra pijn.',
    wapen: 'boog',
    koker: true, // pijlen op de rug
    bron: 'Focus',
    bronKleur: HEX.ZON,
    bronHerstel: 13, // per tel
    levenF: 1,
    pantserF: 1,
    basis: 'schot',
    tweede: 'snelschot',
    speciaal: 'verdedig',
    v: ['splijtpijl', 'pijlenregen', 'explosiefpijl', 'vriespijl'],
    ult: 'stormsalvo',
    takken: ['Scherpschutter', 'Stormschutter', 'Woudloper'],
  },
  krijger: {
    naam: 'Zwaardvechter',
    kort: 'Midden in het gevecht. Hakken, blokken met je schild en door vijanden heen stormen.',
    wapen: 'zwaard',
    schild: true,
    bron: 'Woede',
    bronKleur: HEX.KORAAL,
    bronHerstel: 0, // per tel
    levenF: 1.3,
    pantserF: 1.35,
    basis: 'houw',
    tweede: 'zwareklap',
    speciaal: 'verdedig',
    v: ['stormloop', 'wervelwind', 'grondklap', 'strijdkreet'],
    ult: 'titanenwoede',
    takken: ['Wapenmeester', 'Schildwacht', 'Berserker'],
  },
  magier: {
    naam: 'Magiër',
    kort: 'Vuurballen, ijs en bliksem. Breekbaar, maar met de grootste knallen.',
    wapen: 'staf',
    bron: 'Mana',
    bronKleur: '#6aa8ff',
    bronHerstel: 11, // per tel
    levenF: 0.88,
    pantserF: 0.8,
    basis: 'vuurbal',
    tweede: 'ijsstraal',
    speciaal: 'verdedig',
    v: ['flits', 'vorstnova', 'kettingbliksem', 'meteoor'],
    ult: 'arcanestorm',
    takken: ['Vuur', 'Vorst', 'Arcaan'],
  },
};
