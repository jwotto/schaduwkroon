// De gebouwen van Bottopia. Eén regel per gebouw.

import { K } from '../basis.js';
import { P } from '../plekken.js';

const D = P.dorp,
  bij = (dx, dz) => [D[0] + dx, D[1] + dz];
// [naam, wie je daarvoor terug moet halen, plek, kleur, wat het per niveau doet, grondstof per niveau (index = niveau dat je bouwt)]
export const GEBOUWEN = {
  stadhuis: [
    'Stadhuis',
    null,
    bij(-9, -15),
    K.KORAAL,
    'Hoogste niveau voor alle gebouwen. 5% meer goud per niveau.',
    ['hout', 'steen', 'ijzer', 'glas', 'schaduwsteen'],
  ],
  huis: ['Jouw huis', null, bij(-6, 17), K.BLAUW, '6% meer ervaring per niveau.', ['hout', 'hout', 'steen', 'glas', 'kristal']],
  oefenveld: [
    'Oefenveld',
    null,
    [P.oefenveld[0] + 2, P.oefenveld[1] + 12],
    K.BUBBLEGUM,
    '4% meer schade per niveau.',
    ['hout', 'steen', 'ijzer', 'glas', 'schaduwsteen'],
  ],
  smederij: [
    'Smederij',
    'smid',
    bij(13, 14),
    K.BLAUW,
    'Versterken tot +1 per niveau.',
    ['steen', 'ijzer', 'ijzer', 'glas', 'schaduwsteen'],
  ],
  kruidentuin: [
    'Kruidentuin',
    'oma',
    bij(-14, 10),
    K.MINT,
    'Drankjes genezen 6% meer per niveau.',
    ['hout', 'zijde', 'zijde', 'glas', 'kristal'],
  ],
  boerderij: [
    'Boerderij',
    'boer',
    [P.dorp[0] - 13, P.dorp[1] + 34],
    K.ZON,
    'Twee akkers erbij per niveau en nieuwe gewassen.',
    ['hout', 'hout', 'steen', 'ijzer', 'glas'],
  ],
  keuken: ['Keuken', 'wilma', bij(-16, -9), K.KORAAL, 'Nieuwe recepten per niveau.', ['hout', 'steen', 'zijde', 'ijzer', 'glas']],
  mijn: [
    'Mijn',
    'borin',
    bij(-22, -20),
    K.INK,
    'Een ader erbij per niveau.',
    ['hout', 'steen', 'ijzer', 'ijzer', 'schaduwsteen'],
  ],
  steiger: [
    'Visvlot',
    null,
    [P.vijver[0] - 9, P.vijver[1]],
    K.MINT,
    'Makkelijker vissen en betere vis per niveau.',
    ['hout', 'hout', 'zijde', 'ijzer', 'glas'],
  ],
  bibliotheek: [
    'Bibliotheek',
    'pimpel',
    bij(22, -13),
    K.BUBBLEGUM,
    'Vier zegens om uit te kiezen. 4% meer ervaring per niveau.',
    ['hout', 'zijde', 'glas', 'glas', 'kristal'],
  ],
  markt: ['Markt', 'mo1', bij(15, -3), K.ZON, 'Betere prijzen per niveau.', ['hout', 'steen', 'zijde', 'glas', 'schaduwsteen']],
};
export const MAX_GEBOUW = 5;
// wat eronder staat als er iets gebouwd is
export const GEBOUWD = [
  'Jaimy heeft maar twee keer op zijn duim geslagen.',
  'Het staat. Voorlopig.',
  'Berta knipt een lintje door.',
  'De verf is nog nat. Nergens aankomen.',
];
