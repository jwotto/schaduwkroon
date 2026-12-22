// De avonturier: wie nog geen klasse heeft. Tot level 10 een zwaard, een slinger en van elke klasse een kracht om te proeven.

import { KRIJGER } from './krijger.js';

export const AVONTURIER = {
  beginner: true, // staat niet bij de klassen waaruit je kiest
  naam: 'Avonturier',
  kort: 'Nog van alles een beetje. Op level 10 kies je bij Meester Do wat je echt wordt.',
  wapen: 'zwaard',
  wapenVormen: false, // een beginner krijgt een gewoon zwaard
  stijl: 'zwaard',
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
  verhaal: 'een zwaard dat',
  helm: KRIJGER.helm,
  kleding: KRIJGER.kleding,
  talenten: [],
};
