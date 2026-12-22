// Motieven: kleine tekeningen die overal op passen. Eén motief geeft meteen een helm, schouders, handschoenen, een broek, schoenen en een schild (zie met-motief.js).
//   een, veel   hoe het heet: 'een uil', 'uilen'
//   grap        true = hoort bij de grappen
//   teken(g, k1, k2, d)   rond (0, 0), ongeveer 26 naar elke kant. k1 en k2 zijn de kleuren van het stuk, d is het tekenblad van poppetjes/mens.js
// De koppen van alle staven zijn vanzelf ook motieven: in VAN_STAF staat alleen nog hoe ze heten.
import { HEX } from '../../basis.js';
import { STAVEN } from './staven.js';
import { MEER_STAVEN } from './staven-meer.js';
import { blok, buis, lijn, rond, sterPunten, vlak, vorm } from './penseel.js';

const EIGEN = {
  kat: {
    een: 'een kat',
    veel: 'katten',
    teken(g, k1, k2) {
      for (const s of [-1, 1])
        vorm(g, k2, [
          [s * 6, -14],
          [s * 21, -27],
          [s * 22, -2],
        ]);
      rond(g, k2, 0, 0, 22, 19);
      for (const s of [-1, 1]) rond(g, HEX.INK, s * 8, -3, 3, 4.5, 0);
      rond(g, HEX.BUBBLEGUM, 0, 5, 3.5, 2.5, 0);
    },
  },
  kikker: {
    een: 'een kikker',
    veel: 'kikkers',
    grap: true,
    teken(g) {
      rond(g, '#6fd13f', 0, 4, 25, 17);
      for (const s of [-1, 1]) {
        rond(g, '#6fd13f', s * 13, -13, 9);
        rond(g, HEX.INK, s * 13, -13, 3.5, 3.5, 0);
      }
      lijn(g, HEX.INK, 3.5, () => g.arc(0, -2, 15, 0.4, 2.74));
    },
  },
  konijn: {
    een: 'een konijn',
    veel: 'konijnen',
    teken(g, k1, k2) {
      for (const s of [-1, 1]) rond(g, k2, s * 9, -18, 6, 17, 4, s * 0.15);
      rond(g, k2, 0, 7, 19, 17);
      for (const s of [-1, 1]) rond(g, HEX.INK, s * 7, 4, 2.6, 3.4, 0);
      rond(g, HEX.BUBBLEGUM, 0, 10, 3, 2.4, 0);
      blok(g, HEX.CREAM, -3, 13, 6, 7, 1, 2);
    },
  },
  spook: {
    een: 'een spook',
    veel: 'spoken',
    teken(g) {
      vlak(g, HEX.CREAM, () => {
        g.moveTo(-19, 23);
        g.lineTo(-19, -4);
        g.quadraticCurveTo(-19, -27, 0, -27);
        g.quadraticCurveTo(19, -27, 19, -4);
        g.lineTo(19, 23);
        g.lineTo(9, 14);
        g.lineTo(0, 23);
        g.lineTo(-9, 14);
        g.closePath();
      });
      for (const s of [-7, 7]) rond(g, HEX.INK, s, -7, 3.4, 5, 0);
      rond(g, HEX.INK, 0, 5, 4, 5, 0);
    },
  },
  botto: {
    een: 'Botto',
    veel: "Botto's",
    teken(g) {
      lijn(g, HEX.INK, 4, [
        [0, -20],
        [0, -27],
      ]);
      rond(g, HEX.ZON, 0, -28, 4, 4, 3);
      blok(g, HEX.CREAM, -24, -20, 48, 42, 11);
      blok(g, HEX.KORAAL, -17, -13, 34, 28, 6, 3);
      for (const s of [-8, 8]) blok(g, HEX.CREAM, s - 4, -7, 8, 8, 1, 0);
      lijn(g, HEX.CREAM, 3, () => g.arc(0, 3, 7, 0.3, 2.84));
    },
  },
  dobber: {
    een: 'Dobber',
    veel: 'schildpadden',
    teken(g, k1, k2) {
      rond(g, '#38c789', 24, 4, 9, 8);
      for (const s of [-13, 12]) rond(g, '#38c789', s, 17, 7, 5);
      vlak(g, k2, () => {
        g.moveTo(-23, 15);
        g.quadraticCurveTo(-21, -21, 0, -21);
        g.quadraticCurveTo(21, -21, 23, 15);
        g.closePath();
      });
      for (const [x, y] of [
        [-9, 2],
        [2, -9],
        [11, 4],
      ])
        rond(g, k1, x, y, 4.5, 4.5, 0);
      rond(g, HEX.INK, 27, 2, 2, 2, 0);
    },
  },
  beer: {
    een: 'een beer',
    veel: 'beren',
    teken(g) {
      for (const s of [-1, 1]) rond(g, '#7a5236', s * 17, -17, 8);
      rond(g, '#7a5236', 0, 0, 23, 21);
      rond(g, '#d9b48a', 0, 8, 12, 9, 3);
      rond(g, HEX.INK, 0, 4, 4, 3, 0);
      for (const s of [-9, 9]) rond(g, HEX.INK, s, -5, 3, 3.4, 0);
    },
  },
  banaan: {
    een: 'een banaan',
    veel: 'bananen',
    grap: true,
    teken: g =>
      vlak(g, HEX.ZON, () => {
        g.moveTo(17, -25);
        g.quadraticCurveTo(34, 14, -22, 20);
        g.quadraticCurveTo(-27, 14, -21, 9);
        g.quadraticCurveTo(12, 6, 9, -23);
        g.closePath();
      }),
  },
  vis: {
    een: 'een vis',
    veel: 'vissen',
    teken(g, k1, k2) {
      vorm(g, k1, [
        [13, 0],
        [28, -13],
        [28, 13],
      ]);
      rond(g, k2, -4, 0, 21, 14);
      rond(g, HEX.CREAM, -14, -3, 4.5, 4.5, 3);
      for (const x of [-2, 6]) lijn(g, HEX.INK, 3, () => g.arc(x - 5, 0, 8, -0.8, 0.8));
    },
  },
  anker: {
    een: 'een anker',
    veel: 'ankers',
    teken(g, k1, k2) {
      buis(
        g,
        k2,
        6,
        () => {
          g.moveTo(0, -18);
          g.lineTo(0, 20);
          g.moveTo(-20, 6);
          g.quadraticCurveTo(-14, 21, 0, 21);
          g.quadraticCurveTo(14, 21, 20, 6);
          g.moveTo(-10, -9);
          g.lineTo(10, -9);
        },
        7,
      );
      rond(g, k2, 0, -21, 6);
    },
  },
  klaver: {
    een: 'een klavertje vier',
    veel: 'klavertjes',
    teken(g) {
      lijn(g, HEX.INK, 5, [
        [2, 6],
        [8, 26],
      ]);
      for (let i = 0; i < 4; i++) rond(g, '#4fae5a', Math.cos(i * 1.571 + 0.785) * 13, -3 + Math.sin(i * 1.571 + 0.785) * 13, 11);
    },
  },
  ei: {
    een: 'een ei',
    veel: 'eieren',
    grap: true,
    teken(g, k1, k2) {
      rond(g, HEX.CREAM, 0, 0, 18, 24);
      for (const y of [-7, 8])
        lijn(g, k2, 5, [
          [-15, y],
          [-8, y - 5],
          [0, y],
          [8, y - 5],
          [15, y],
        ]);
    },
  },
  vlinder: {
    een: 'een vlinder',
    veel: 'vlinders',
    teken(g, k1, k2) {
      for (const s of [-1, 1]) {
        rond(g, k2, s * 14, -9, 13, 14, 4, s * 0.4);
        rond(g, k1, s * 11, 11, 10, 9, 4);
      }
      blok(g, HEX.INK, -3, -15, 6, 32, 3, 0);
    },
  },
  lieveheer: {
    een: 'een lieveheersbeestje',
    veel: 'lieveheersbeestjes',
    teken(g) {
      rond(g, HEX.INK, 0, -16, 11, 9, 0);
      rond(g, HEX.KORAAL, 0, 3, 21, 20);
      lijn(g, HEX.INK, 4, [
        [0, -16],
        [0, 23],
      ]);
      for (const [x, y] of [
        [-10, -3],
        [10, -3],
        [-9, 11],
        [9, 11],
      ])
        rond(g, HEX.INK, x, y, 4, 4, 0);
    },
  },
  muziek: {
    een: 'een muzieknoot',
    veel: 'muzieknoten',
    teken(g, k1, k2) {
      buis(
        g,
        k2,
        5,
        [
          [-10, 14],
          [-10, -20],
          [14, -25],
          [14, 9],
        ],
        7,
      );
      for (const [x, y] of [
        [-15, 15],
        [9, 10],
      ])
        rond(g, k2, x, y, 8, 6, 4, -0.3);
    },
  },
  dobbelsteen: {
    een: 'een dobbelsteen',
    veel: 'dobbelstenen',
    teken(g, k1, k2) {
      blok(g, HEX.CREAM, -20, -20, 40, 40, 8);
      for (const [x, y] of [
        [-10, -10],
        [10, -10],
        [0, 0],
        [-10, 10],
        [10, 10],
      ])
        rond(g, k2, x, y, 4, 4, 0);
    },
  },
  oogbol: {
    een: 'een boos gezicht',
    veel: 'boze gezichten',
    teken(g, k1, k2) {
      rond(g, k2, 0, 0, 23);
      for (const s of [-1, 1]) {
        rond(g, HEX.CREAM, s * 9, -3, 5.5, 5.5, 3);
        rond(g, HEX.INK, s * 8, -2, 2, 2, 0);
        lijn(g, HEX.INK, 4, [
          [s * 3, -8],
          [s * 16, -14],
        ]);
      }
      lijn(g, HEX.INK, 4, () => g.arc(0, 18, 10, 3.6, 5.8));
    },
  },
  tandwiel: {
    een: 'een tandwiel',
    veel: 'tandwielen',
    teken(g, k1, k2) {
      vorm(g, k2, sterPunten(0, 0, 9, 25, 18));
      rond(g, k1, 0, 0, 8);
    },
  },
};
const VAN_STAF = {
  oog: ['een oog', 'ogen'],
  zandloper: ['een zandloper', 'zandlopers'],
  slang: ['een slang', 'slangen'],
  discobal: ['een discobal', 'discoballen'],
  broccoli: ['broccoli', 'broccoli'],
  eend: ['een badeend', 'badeenden'],
  ijsje: ['een ijsje', 'ijsjes'],
  lantaarn: ['een lantaarn', 'lantaarns'],
  zon: ['een zon', 'zonnen'],
  vlam: ['een vlam', 'vlammen'],
  sneeuw: ['een sneeuwvlok', 'sneeuwvlokken'],
  schedel: ['een schedel', 'schedels'],
  roos: ['een roos', 'rozen'],
  boom: ['een boompje', 'boompjes'],
  planeet: ['een planeet', 'planeten'],
  bliksem: ['een bliksemschicht', 'bliksemschichten'],
  hart: ['een hart', 'harten'],
  kroon: ['een kroon', 'kronen'],
  uil: ['een uil', 'uilen'],
  atoom: ['een atoom', 'atomen'],
  paddenstoel: ['een paddenstoel', 'paddenstoelen'],
  cupcake: ['een cupcake', 'cupcakes'],
  donut: ['een donut', 'donuts'],
  wekker: ['een wekker', 'wekkers'],
  ventilator: ['een ventilator', 'ventilators'],
  lamp: ['een goed idee', 'goede ideeën'],
  spiegelei: ['een spiegelei', 'spiegeleieren'],
  vogelhuis: ['een vogelhuisje', 'vogelhuisjes'],
  megafoon: ['een megafoon', 'megafoons'],
  pizza: ['een stuk pizza', 'stukken pizza'],
  ballon: ['een ballon', 'ballonnen'],
  wcrol: ['een wc-rol', 'wc-rollen'],
  ananas: ['een ananas', 'ananassen'],
  kaas: ['een stuk kaas', 'stukken kaas'],
  goudvis: ['een goudvis in een kom', 'goudvissen'],
  hamster: ['een hamster', 'hamsters'],
};
const KOPPEN = { ...STAVEN, ...MEER_STAVEN };
export const MOTIEVEN = {
  ...EIGEN,
  ...Object.fromEntries(
    Object.entries(VAN_STAF).map(([id, [een, veel]]) => [
      'm_' + id,
      {
        een,
        veel,
        grap: KOPPEN[id].grap,
        teken(g, k1, k2, d) {
          g.save();
          g.translate(0, 104); // de kop van een staf zit honderd boven de hand
          KOPPEN[id].teken({ ...d, o: { wapenKleur: k1, wapenKleur2: k2 } });
          g.restore();
        },
      },
    ]),
  ),
};
