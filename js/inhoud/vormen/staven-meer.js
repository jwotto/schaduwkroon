// Nog meer vormen voor de magiër. Zelfde afspraken als staven.js: alleen de kop, om (0, KOP) heen.
// Eerst de echte staven, daaronder de grappen (grap: true).
import { HEX, TAU } from '../../basis.js';
import { blok, buis, lijn, rond, sterPunten, vlak, vorm } from './penseel.js';

const KOP = -100,
  k1 = o => o.wapenKleur || '#8a5a3c',
  k2 = o => o.wapenKleur2 || HEX.BLAUW;
// binnen teken is (0, 0) het midden van de kop
const maak = grap => (naam, teken) => ({
  naam,
  ...(grap && { grap }),
  teken({ g, o }) {
    g.save();
    g.translate(0, KOP);
    teken(g, o);
    g.restore();
  },
});
const echt = maak(false),
  grap = maak(true);

export const MEER_STAVEN = {
  zon: echt('Zonnestaf', (g, o) => {
    vorm(g, k2(o), sterPunten(0, -4, 10, 27, 15));
    rond(g, HEX.CREAM, 0, -4, 10);
  }),
  vlam: echt('Vlammenstaf', (g, o) => {
    vlak(g, k2(o), () => {
      g.moveTo(0, 16);
      g.quadraticCurveTo(-26, 8, -14, -18);
      g.quadraticCurveTo(-8, -8, -2, -36);
      g.quadraticCurveTo(8, -20, 12, -14);
      g.quadraticCurveTo(26, 8, 0, 16);
    });
    vlak(
      g,
      HEX.ZON,
      () => {
        g.moveTo(0, 12);
        g.quadraticCurveTo(-11, 4, 0, -14);
        g.quadraticCurveTo(11, 4, 0, 12);
      },
      0,
    );
  }),
  sneeuw: echt('Sneeuwvlokstaf', (g, o) => {
    for (const [kl, w] of [
      [HEX.INK, 13],
      [k2(o), 6],
    ])
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3 + Math.PI / 2,
          [c, s] = [Math.cos(a) * 26, Math.sin(a) * 26];
        lijn(g, kl, w, [
          [-c, -4 - s],
          [c, -4 + s],
        ]);
      }
    rond(g, HEX.CREAM, 0, -4, 7);
  }),
  schedel: echt('Schedelstaf', (g, o) => {
    blok(g, HEX.CREAM, -9, 2, 18, 15);
    rond(g, HEX.CREAM, 0, -8, 20, 18);
    for (const s of [-8, 8]) rond(g, k2(o), s, -8, 5.5, 6, 3);
    vorm(
      g,
      HEX.INK,
      [
        [0, -1],
        [-3, 5],
        [3, 5],
      ],
      0,
    );
  }),
  roos: echt('Rozenstaf', (g, o) => {
    for (const s of [-1, 1]) rond(g, '#4fae5a', s * 14, 14, 12, 6, 4, s * -0.5);
    rond(g, k2(o), 0, -8, 20);
    lijn(g, HEX.INK, 3, () => {
      for (let a = 0; a < 11; a += 0.3) g[a ? 'lineTo' : 'moveTo'](Math.cos(a) * a * 1.4, -8 + Math.sin(a) * a * 1.4);
    });
  }),
  boom: echt('Levensboom', (g, o) => {
    lijn(g, HEX.INK, 11, [
      [0, 18],
      [0, -6],
    ]);
    lijn(g, k1(o), 5, [
      [0, 18],
      [0, -6],
    ]);
    for (const [x, y, r] of [
      [-14, -4, 13],
      [14, -4, 13],
      [0, -18, 17],
    ])
      rond(g, k2(o), x, y, r);
    for (const [x, y] of [
      [-12, -5],
      [6, -20],
      [14, -2],
    ])
      rond(g, HEX.KORAAL, x, y, 4, 4, 3);
  }),
  planeet: echt('Planeetstaf', (g, o) => {
    rond(g, k2(o), 0, -6, 18);
    buis(g, HEX.ZON, 4, () => g.ellipse(0, -6, 32, 9, -0.35, 0.25, Math.PI - 0.25), 6);
    rond(g, HEX.CREAM, -6, -12, 4, 4, 0);
  }),
  bliksem: echt('Bliksemstaf', (g, o) =>
    vorm(g, k2(o), [
      [6, -38],
      [-18, -4],
      [-3, -4],
      [-9, 20],
      [18, -14],
      [3, -14],
      [16, -38],
    ]),
  ),
  hart: echt('Hartenstaf', (g, o) =>
    vlak(g, k2(o), () => {
      g.moveTo(0, 16);
      g.bezierCurveTo(-38, -10, -20, -36, 0, -18);
      g.bezierCurveTo(20, -36, 38, -10, 0, 16);
    }),
  ),
  kroon: echt('Koningsstaf', (g, o) => {
    vorm(g, k2(o), [
      [-20, 12],
      [-24, -18],
      [-9, -4],
      [0, -26],
      [9, -4],
      [24, -18],
      [20, 12],
    ]);
    for (const x of [-11, 0, 11]) rond(g, HEX.KORAAL, x, 4, 3.5, 3.5, 3);
  }),
  uil: echt('Uilenstaf', (g, o) => {
    for (const s of [-1, 1])
      vorm(g, k1(o), [
        [s * 6, -18],
        [s * 18, -34],
        [s * 19, -10],
      ]);
    rond(g, k1(o), 0, -4, 20, 22);
    for (const s of [-8, 8]) {
      rond(g, HEX.CREAM, s, -9, 8);
      rond(g, HEX.INK, s, -9, 3.5, 3.5, 0);
    }
    vorm(
      g,
      k2(o),
      [
        [-4, -3],
        [4, -3],
        [0, 5],
      ],
      3,
    );
  }),
  drietand: echt('Zeestaf', (g, o) => {
    buis(g, k2(o), 6, () => {
      g.moveTo(-19, -26);
      g.quadraticCurveTo(-19, 8, 0, 8);
      g.quadraticCurveTo(19, 8, 19, -26);
      g.moveTo(0, 14);
      g.lineTo(0, -30);
    });
    for (const x of [-19, 0, 19])
      vorm(g, k2(o), [
        [x - 7, x ? -24 : -30],
        [x, x ? -38 : -46],
        [x + 7, x ? -24 : -30],
      ]);
  }),
  atoom: echt('Atoomstaf', (g, o) => {
    for (const a of [0, 1.05, 2.1]) {
      lijn(g, HEX.INK, 7, () => g.ellipse(0, -5, 28, 10, a, 0, TAU));
      lijn(g, k2(o), 3, () => g.ellipse(0, -5, 28, 10, a, 0, TAU));
    }
    rond(g, HEX.KORAAL, 0, -5, 7);
  }),
  kooi: echt('Dwaallicht', (g, o) => {
    rond(g, k2(o), 0, -5, 10, 10, 0);
    rond(g, HEX.CREAM, 0, -5, 5, 5, 0);
    for (const x of [-17, -6, 6, 17])
      buis(
        g,
        k1(o),
        3,
        [
          [x * 0.6, 14],
          [x, -4],
          [x * 0.6, -26],
        ],
        5,
      );
    for (const y of [-28, 12]) blok(g, k1(o), -13, y, 26, 7);
  }),

  paddenstoel: grap('Verdachte paddenstoel', (g, o) => {
    blok(g, HEX.CREAM, -8, -6, 16, 24, 6);
    vlak(g, k2(o), () => {
      g.moveTo(-26, -2);
      g.quadraticCurveTo(-22, -34, 0, -34);
      g.quadraticCurveTo(22, -34, 26, -2);
      g.closePath();
    });
    for (const [x, y, r] of [
      [-12, -12, 5],
      [4, -22, 5],
      [14, -9, 4],
    ])
      rond(g, HEX.CREAM, x, y, r, r, 0);
  }),
  cupcake: grap('Cupcake', (g, o) => {
    vorm(g, k1(o), [
      [-17, -4],
      [17, -4],
      [11, 18],
      [-11, 18],
    ]);
    for (const [y, b] of [
      [-6, 21],
      [-17, 15],
      [-27, 8],
    ])
      rond(g, k2(o), 0, y, b, 9);
    rond(g, HEX.KORAAL, 0, -37, 6);
  }),
  donut: grap('Donut', (g, o) => {
    rond(g, '#e0a04e', 0, -6, 24);
    vorm(g, k2(o), sterPunten(0, -6, 9, 22, 18), 0);
    rond(g, HEX.CREAM, 0, -6, 8);
    for (let i = 0; i < 8; i++) {
      const a = i * 0.78 + 0.3;
      lijn(g, [HEX.KORAAL, HEX.ZON, HEX.MINT, HEX.CREAM][i % 4], 4, [
        [Math.cos(a) * 13, -6 + Math.sin(a) * 13],
        [Math.cos(a + 0.25) * 16, -6 + Math.sin(a + 0.25) * 16],
      ]);
    }
  }),
  wekker: grap('Wekker van Koning Brombeer', (g, o) => {
    for (const s of [-1, 1]) rond(g, k1(o), s * 15, -26, 9, 7, 4, s * 0.6);
    rond(g, k2(o), 0, -6, 22);
    rond(g, HEX.CREAM, 0, -6, 15, 15, 3);
    lijn(g, HEX.INK, 4, [
      [0, -16],
      [0, -6],
      [7, -2],
    ]);
  }),
  ventilator: grap('Ventilator', (g, o) => {
    for (let i = 0; i < 3; i++) rond(g, k2(o), Math.cos(i * 2.1) * 12, -6 + Math.sin(i * 2.1) * 12, 13, 7, 4, i * 2.1);
    lijn(g, HEX.INK, 5, () => g.arc(0, -6, 28, 0, TAU));
    rond(g, k1(o), 0, -6, 6);
  }),
  lamp: grap('Goed idee', g => {
    rond(g, HEX.ZON, 0, -12, 20);
    lijn(g, '#ff9a3c', 3, [
      [-6, -6],
      [-3, -16],
      [0, -8],
      [3, -16],
      [6, -6],
    ]);
    for (const y of [5, 11]) blok(g, '#8d93a6', -9, y, 18, 7, 2, 3);
  }),
  spiegelei: grap('Spiegelei', g => {
    vlak(g, HEX.CREAM, () => {
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * TAU,
          r = 23 + 5 * Math.sin(a * 3 + 1);
        g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, -6 + Math.sin(a) * r);
      }
      g.closePath();
    });
    rond(g, HEX.ZON, 3, -8, 10);
  }),
  vogelhuis: grap('Vogelhuisje, te huur', (g, o) => {
    blok(g, k1(o), -16, -14, 32, 30, 2);
    vorm(g, k2(o), [
      [-25, -12],
      [0, -36],
      [25, -12],
    ]);
    rond(g, HEX.INK, 0, 0, 7, 7, 0);
    lijn(g, HEX.INK, 4, [
      [0, 10],
      [0, 14],
    ]);
  }),
  megafoon: grap('Megafoon', (g, o) => {
    blok(g, k1(o), -26, -14, 16, 18);
    vorm(g, k2(o), [
      [-12, -14],
      [24, -30],
      [24, 20],
      [-12, 4],
    ]);
    rond(g, HEX.CREAM, 24, -5, 6, 25);
  }),
  schotel: grap('Schotelantenne', (g, o) => {
    vlak(g, k2(o), () => {
      g.moveTo(-24, -26);
      g.quadraticCurveTo(-22, 18, 24, 14);
      g.closePath();
    });
    lijn(g, HEX.INK, 4, [
      [-4, -2],
      [14, -22],
    ]);
    rond(g, HEX.KORAAL, 15, -23, 6);
  }),
  pizza: grap('Laatste stuk pizza', (g, o) => {
    vorm(g, HEX.ZON, [
      [-24, -22],
      [24, -22],
      [0, 20],
    ]);
    blok(g, '#c98a4a', -27, -30, 54, 11, 6);
    for (const [x, y] of [
      [-10, -12],
      [9, -10],
      [0, 3],
    ])
      rond(g, k2(o), x, y, 5, 5, 3);
  }),
  ballon: grap('Feestballon', (g, o) => {
    rond(g, k2(o), 0, -14, 21, 25);
    vorm(
      g,
      k2(o),
      [
        [-5, 16],
        [0, 9],
        [5, 16],
      ],
      3,
    );
    lijn(g, HEX.CREAM, 4, () => g.arc(-3, -16, 12, 3.3, 4.4));
  }),
  wcrol: grap('Laatste wc-rol', g => {
    blok(g, HEX.CREAM, -20, -26, 40, 34, 4);
    blok(g, HEX.CREAM, 8, 4, 13, 26, 1);
    rond(g, HEX.CREAM, 0, -26, 20, 8);
    rond(g, '#c98a4a', 0, -26, 7, 3, 3);
  }),
  ananas: grap('Ananas', g => {
    for (const a of [-0.6, -0.2, 0.2, 0.6]) rond(g, '#4fae5a', Math.sin(a) * 15, -32 - Math.cos(a) * 4, 5, 13, 4, a);
    rond(g, '#f2b53c', 0, -4, 18, 23);
    for (const s of [-1, 1])
      for (const d of [-14, 0, 14])
        lijn(g, '#a8763a', 2.5, [
          [-14, -4 + d - s * 9],
          [14, -4 + d + s * 9],
        ]);
  }),
  kaas: grap('Stuk kaas', g => {
    vorm(g, HEX.ZON, [
      [-26, 8],
      [24, -26],
      [26, 8],
    ]);
    vorm(g, '#f2b53c', [
      [-26, 8],
      [26, 8],
      [26, 16],
      [-26, 16],
    ]);
    for (const [x, y, r] of [
      [2, 0, 4],
      [16, -8, 5],
      [14, 3, 3],
    ])
      rond(g, '#d99a2a', x, y, r, r, 0);
  }),
  goudvis: grap('Goudvis in een kom', g => {
    rond(g, '#dff4ff', 0, -6, 24, 22);
    vlak(g, '#9fd8ff', () => g.arc(0, -6, 20, 0.15, Math.PI - 0.15), 0);
    rond(g, '#ff9a3c', -2, -2, 9, 6, 3);
    vorm(
      g,
      '#ff9a3c',
      [
        [6, -2],
        [15, -8],
        [15, 4],
      ],
      3,
    );
    blok(g, '#dff4ff', -14, -32, 28, 7);
  }),
  hamster: grap('Hamster die niets doorheeft', g => {
    for (const s of [-1, 1]) rond(g, '#c98a4a', s * 14, -24, 7);
    rond(g, '#e0b06a', 0, -6, 23, 20);
    for (const s of [-1, 1]) {
      rond(g, HEX.CREAM, s * 11, 1, 9, 8, 0);
      rond(g, HEX.INK, s * 8, -10, 3, 3.5, 0);
    }
    rond(g, HEX.BUBBLEGUM, 0, -3, 3.5, 2.5, 0);
    blok(g, HEX.CREAM, -3, 2, 6, 7, 1, 2.5);
  }),
};
