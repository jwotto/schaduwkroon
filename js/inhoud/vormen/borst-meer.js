// Nog meer harnassen, jassen en truien. Zelfde afspraken als BORST in kleding.js: ze komen over het gewone shirt heen, in de kleuren van het stuk zelf.
// Eerst de echte, daaronder de grappen (grap: true).
import { HEX } from '../../basis.js';
import { blok, buis, inLijf, lijn, rond, sterPunten, vlak, vorm } from './penseel.js';

// teken(g, k1, k2, rug, d): (0, 0) is het midden van het lijf, dat loopt van -42 tot 42 en van -52 tot 48. De riem zit op 20 tot 34.
// los: mag buiten het lijf steken. Anders blijft alles binnen de omtrek.
const maak =
  grap =>
  (naam, teken, los = false) => ({
    naam,
    ...(grap && { grap }),
    teken(d, k1, k2) {
      const alles = () => {
        d.g.save();
        d.g.translate(d.romp[0], d.romp[1]);
        d.g.scale(d.breed, 1);
        teken(d.g, k1, k2, d.rug, d);
        d.g.restore();
      };
      if (los) alles();
      else inLijf(d, alles);
    },
  });
const echt = maak(false),
  grap = maak(true);
const kraag = (g, kl) =>
  vorm(
    g,
    kl,
    [
      [-20, -54],
      [0, -34],
      [20, -54],
    ],
    3.5,
  );

export const MEER_BORST = {
  platen: echt('Platenharnas', (g, k1, k2) => {
    for (const [i, y] of [-50, -32, -14, 4].entries()) blok(g, i % 2 ? k2 : k1, -46, y, 92, 21, 6);
  }),
  malien: echt('Maliënkolder', (g, k1, k2) => {
    for (let r = 0; r < 9; r++)
      for (let i = -5; i <= 5; i++)
        lijn(g, r % 2 ? k2 : HEX.INK, 2.5, () => g.arc(i * 9 + (r % 2) * 4.5, -46 + r * 8, 4, 0.3, 2.8));
  }),
  gladiator: echt('Gladiatorharnas', (g, k1, k2, rug) => {
    for (const s of [-1, 1]) rond(g, k1, s * 17, -28, 17, 13);
    if (!rug)
      for (const [x, y] of [
        [-10, -8],
        [10, -8],
        [-10, 6],
        [10, 6],
      ])
        rond(g, k1, x, y, 10, 7, 3);
    for (let i = -3; i <= 3; i++) blok(g, k2, i * 12 - 5, 32, 10, 20, 2, 3);
  }),
  draak: echt('Drakenbuik', (g, k1, k2, rug) => {
    if (rug)
      for (const y of [-40, -22, -4])
        vorm(g, k2, [
          [-9, y + 14],
          [0, y - 4],
          [9, y + 14],
        ]);
    else for (let i = 0; i < 5; i++) blok(g, k2, -20 + i, -46 + i * 14, 40 - i * 2, 15, 6, 3);
  }),
  ninja: echt('Ninjapak', (g, k1, k2) => {
    vorm(g, k2, [
      [-46, -52],
      [-26, -52],
      [30, 20],
      [14, 24],
    ]);
    vorm(g, k1, [
      [46, -52],
      [26, -52],
      [-30, 20],
      [-14, 24],
    ]);
    for (const y of [22, 30])
      lijn(g, k2, 5, [
        [-46, y],
        [46, y],
      ]);
  }),
  generaal: echt('Generaalsjas', (g, k1, k2, rug) => {
    if (rug)
      return lijn(g, k2, 5, [
        [0, -30],
        [0, 48],
      ]);
    for (const s of [-1, 1]) for (const y of [-34, -18, -2, 14]) rond(g, k2, s * 15, y, 4.5, 4.5, 3);
    for (const [i, kl] of [HEX.KORAAL, HEX.ZON, HEX.MINT].entries()) blok(g, kl, 20 + i * 7, -30, 7, 9, 1, 2.5);
  }),
  zeeman: echt('Matrozenpak', (g, k1, k2, rug) => {
    for (const y of [-6, 6, 40])
      lijn(g, k2, 6, [
        [-46, y],
        [46, y],
      ]);
    vorm(
      g,
      k2,
      rug
        ? [
            [-34, -54],
            [34, -54],
            [34, -20],
            [-34, -20],
          ]
        : [
            [-36, -54],
            [0, -18],
            [36, -54],
          ],
    );
    if (!rug)
      vorm(
        g,
        HEX.KORAAL,
        [
          [-8, -20],
          [8, -20],
          [3, 0],
          [-3, 0],
        ],
        3.5,
      );
  }),
  bont: echt('Berenvel', (g, k1, k2) => {
    vorm(
      g,
      k2,
      Array.from({ length: 23 }, (_, i) => [-46 + i * 4.2, i % 2 ? -12 : -26]).concat([
        [46, -56],
        [-46, -56],
      ]),
    );
    vorm(
      g,
      k2,
      Array.from({ length: 23 }, (_, i) => [-46 + i * 4.2, i % 2 ? 50 : 36]).concat([
        [46, 58],
        [-46, 58],
      ]),
    );
  }),
  bladeren: echt('Bladerkleed', (g, k1, k2) => {
    for (let r = 0; r < 5; r++)
      for (let i = -3; i <= 3; i++) rond(g, (r + i) % 2 ? k1 : k2, i * 15 + (r % 2) * 7, -42 + r * 17, 8, 12, 3, i * 0.12);
  }),
  bliksem: echt('Bliksemtuniek', (g, k1, k2) =>
    vorm(g, k2, [
      [8, -46],
      [-20, -8],
      [-3, -8],
      [-10, 20],
      [20, -18],
      [3, -18],
      [18, -46],
    ]),
  ),
  hart: echt('Hart op je borst', (g, k1, k2) =>
    vlak(g, k2, () => {
      g.moveTo(0, 14);
      g.bezierCurveTo(-46, -18, -22, -48, 0, -24);
      g.bezierCurveTo(22, -48, 46, -18, 0, 14);
    }),
  ),
  schaakbord: echt('Geruit wambuis', (g, k1, k2) => {
    for (let r = 0; r < 7; r++)
      for (let i = 0; i < 6; i++) if ((r + i) % 2) blok(g, k2, -45 + i * 15, -52 + r * 15, 15, 15, 0, 0);
  }),
  halfhalf: echt('Harlekijnspak', (g, k1, k2) => {
    blok(g, k2, 0, -56, 50, 110, 0, 3);
    for (const y of [-36, -14, 8]) {
      vorm(
        g,
        k2,
        [
          [-22, y - 9],
          [-13, y],
          [-22, y + 9],
          [-31, y],
        ],
        0,
      );
      vorm(
        g,
        k1,
        [
          [22, y - 9],
          [13, y],
          [22, y + 9],
          [31, y],
        ],
        0,
      );
    }
  }),
  zon: echt('Zonnetuniek', (g, k1, k2) => {
    vorm(g, k2, sterPunten(0, -14, 12, 32, 20));
    rond(g, HEX.CREAM, 0, -14, 12);
  }),
  maan: echt('Nachtgewaad', (g, k1, k2) => {
    vlak(g, k2, () => {
      g.arc(-4, -14, 20, 0.7, 5.5);
      g.quadraticCurveTo(-6, -16, 11, -1);
    });
    for (const [x, y] of [
      [24, -34],
      [28, -4],
      [-32, 8],
      [16, 40],
    ])
      vorm(g, k2, sterPunten(x, y, 5, 7, 3), 0);
  }),
  tandwielen: echt('Uitvindersvest', (g, k1, k2, rug) => {
    if (rug) return vorm(g, k2, sterPunten(0, -12, 10, 30, 23));
    for (const [x, y, r] of [
      [-14, -24, 15],
      [15, -4, 18],
    ]) {
      vorm(g, k2, sterPunten(x, y, 8, r, r * 0.74), 3.5);
      rond(g, k1, x, y, r * 0.35, r * 0.35, 3);
    }
  }),
  jager: echt('Vest vol zakken', (g, k1, k2, rug) => {
    lijn(g, HEX.INK, 4, [
      [0, -52],
      [0, 48],
    ]);
    if (!rug)
      for (const s of [-1, 1])
        for (const y of [-32, 0]) {
          blok(g, k2, s * 21 - 12, y, 24, 20, 3);
          blok(g, k1, s * 21 - 14, y - 4, 28, 8, 2, 3);
        }
  }),
  veters: echt('Rijgkorset', (g, k1, k2, rug) => {
    blok(g, k2, -13, -52, 26, 76, 2);
    if (rug) return;
    for (let i = 0; i < 5; i++) {
      lijn(g, HEX.CREAM, 3.5, [
        [-13, -44 + i * 13],
        [13, -34 + i * 13],
      ]);
      lijn(g, HEX.CREAM, 3.5, [
        [13, -44 + i * 13],
        [-13, -34 + i * 13],
      ]);
    }
  }),
  vlam: echt('Vlammenjas', (g, k1, k2) => {
    vorm(g, k2, [
      [-46, 52],
      [-46, 6],
      [-34, 20],
      [-26, -18],
      [-14, 8],
      [0, -30],
      [12, 8],
      [24, -14],
      [34, 18],
      [46, 2],
      [46, 52],
    ]);
    vorm(
      g,
      HEX.ZON,
      [
        [-30, 52],
        [-20, 24],
        [-10, 34],
        [0, 6],
        [10, 34],
        [22, 22],
        [30, 52],
      ],
      0,
    );
  }),
  spinnenweb: echt('Webhemd', (g, k1, k2) => {
    for (let i = 0; i < 8; i++)
      lijn(g, k2, 3, [
        [0, -14],
        [Math.cos(i * 0.785) * 74, -14 + Math.sin(i * 0.785) * 74],
      ]);
    for (const r of [14, 28, 44])
      lijn(g, k2, 3, () =>
        sterPunten(0, -14, 4, r, r, 0)
          .concat([[r, -14]])
          .forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))),
      );
  }),
  poncho: echt(
    'Poncho',
    (g, k1, k2) => {
      vorm(g, k1, [
        [-22, -54],
        [22, -54],
        [60, 18],
        [0, 40],
        [-60, 18],
      ]);
      for (const [a, b] of [
        [0.55, HEX.CREAM],
        [0.75, k2],
      ])
        lijn(g, b, 6, [
          [-60 * a, -54 + 72 * a],
          [0, -54 + 94 * a],
          [60 * a, -54 + 72 * a],
        ]);
    },
    true,
  ),
  reddingsvest: echt('Zwemvest', (g, k1, k2) => {
    for (const s of [-1, 1]) blok(g, k1, s > 0 ? 3 : -43, -48, 40, 68, 12);
    for (const y of [-26, 0]) {
      lijn(g, HEX.INK, 11, [
        [-44, y],
        [44, y],
      ]);
      lijn(g, k2, 5, [
        [-44, y],
        [44, y],
      ]);
    }
  }),

  kok: grap('Koksbuis met vlekken', (g, k1, k2, rug) => {
    blok(g, HEX.CREAM, -46, -56, 92, 110, 0, 0);
    if (rug) return;
    for (const s of [-1, 1]) for (const y of [-30, -14, 2]) rond(g, HEX.INK, s * 9, y, 3, 3, 0);
    for (const [x, y, r] of [
      [-26, -8, 7],
      [28, 8, 6],
      [22, -32, 4],
    ])
      rond(g, k2, x, y, r, r, 0);
  }),
  kattentrui: grap('Trui met een kat erop', (g, k1, k2, rug) => {
    if (rug)
      return buis(
        g,
        k2,
        6,
        () => {
          g.moveTo(4, 14);
          g.quadraticCurveTo(30, -6, 6, -34);
        },
        6,
      );
    for (const s of [-1, 1])
      vorm(g, k2, [
        [s * 6, -30],
        [s * 21, -46],
        [s * 22, -20],
      ]);
    rond(g, k2, 0, -16, 23, 20);
    for (const s of [-1, 1]) {
      rond(g, HEX.INK, s * 9, -19, 3, 4, 0);
      for (const d of [-3, 3])
        lijn(g, HEX.INK, 2, [
          [s * 12, -11 + d * 0.4],
          [s * 30, -11 + d * 1.6],
        ]);
    }
    rond(g, HEX.BUBBLEGUM, 0, -11, 3.5, 2.5, 0);
  }),
  hawai: grap('Hawaïhemd', (g, k1, k2, rug) => {
    for (const [x, y] of [
      [-26, -34],
      [22, -26],
      [-14, 2],
      [28, 8],
      [-34, 38],
      [6, 42],
    ]) {
      for (let i = 0; i < 5; i++) rond(g, k2, x + Math.cos(i * 1.26) * 7, y + Math.sin(i * 1.26) * 7, 5, 5, 0);
      rond(g, HEX.ZON, x, y, 4, 4, 0);
    }
    if (!rug) kraag(g, k1);
  }),
  cadeau: grap('Ingepakt cadeau', (g, k1, k2, rug) => {
    blok(g, k2, -8, -56, 16, 110, 0, 3.5);
    blok(g, k2, -48, -14, 96, 15, 0, 3.5);
    if (rug) return;
    for (const s of [-1, 1]) rond(g, k2, s * 15, -16, 15, 10, 4, s * -0.4);
    rond(g, k2, 0, -8, 7);
  }),
  krant: grap('Krant van gisteren', (g, k1, k2, rug) => {
    blok(g, HEX.CREAM, -46, -56, 92, 110, 0, 0);
    blok(g, HEX.INK, -30, -44, 60, 9, 0, 0);
    for (let i = 0; i < 9; i++)
      lijn(g, '#8d93a6', 3, [
        [-34, -28 + i * 8],
        [i > 4 || rug ? 34 : -4, -28 + i * 8],
      ]);
    if (!rug) blok(g, k2, 4, -29, 30, 30, 0, 3);
  }),
  skelet: grap('Skelettenpak uit de aanbieding', (g, k1, k2) => {
    blok(g, HEX.INK, -46, -56, 92, 110, 0, 0);
    lijn(g, HEX.CREAM, 6, [
      [0, -44],
      [0, 40],
    ]);
    for (const y of [-34, -20, -6])
      for (const s of [-1, 1])
        lijn(g, HEX.CREAM, 6, () => {
          g.moveTo(0, y);
          g.quadraticCurveTo(s * 28, y - 6, s * 26, y + 10);
        });
    rond(g, HEX.CREAM, 0, 40, 20, 8, 0);
  }),
  bij: grap('Bijenpak', (g, k1, k2, rug) => {
    blok(g, HEX.ZON, -46, -56, 92, 110, 0, 0);
    for (const y of [-34, -8, 38]) blok(g, HEX.INK, -46, y, 92, 13, 0, 0);
    if (rug) for (const s of [-1, 1]) rond(g, '#dff4ff', s * 20, -20, 17, 24, 4, s * 0.4);
  }),
  aardbei: grap('Aardbei', (g, k1, k2) => {
    blok(g, HEX.KORAAL, -46, -56, 92, 110, 0, 0);
    for (let r = 0; r < 5; r++) for (let i = -2; i <= 2; i++) rond(g, HEX.ZON, i * 17 + (r % 2) * 8, -22 + r * 15, 2.5, 4, 0);
    vorm(g, '#4fae5a', [
      [-46, -56],
      [46, -56],
      [40, -34],
      [24, -44],
      [12, -26],
      [0, -42],
      [-12, -26],
      [-24, -44],
      [-40, -34],
    ]);
  }),
  koe: grap('Koeienpak', (g, k1, k2, rug) => {
    blok(g, HEX.CREAM, -46, -56, 92, 110, 0, 0);
    for (const [x, y, a, b, r] of [
      [-24, -30, 17, 12, 0.4],
      [26, -10, 14, 19, 0.2],
      [-30, 12, 13, 10, -0.3],
      [8, 40, 18, 9, 0],
    ])
      rond(g, HEX.INK, x, y, a, b, 0, r);
    if (!rug) {
      rond(g, HEX.BUBBLEGUM, 0, 10, 14, 10);
      for (const s of [-6, 6]) rond(g, HEX.BUBBLEGUM, s, 20, 3, 5, 3);
    }
  }),
  sinaasappel: grap(
    'Sinaasappelkist',
    (g, k1, k2) => {
      for (const x of [-26, 0, 26]) rond(g, '#ff9a3c', x, -36, 15);
      for (const y of [-26, -4, 18]) blok(g, '#d9a866', -48, y, 96, 17, 2);
      for (const x of [-50, 41]) blok(g, '#8a5a3c', x, -30, 10, 70, 2);
    },
    true,
  ),
  wasmachine: grap(
    'Wasmachine',
    (g, k1, k2, rug) => {
      blok(g, HEX.CREAM, -46, -48, 92, 92, 6);
      if (rug)
        return buis(
          g,
          '#8d93a6',
          6,
          [
            [20, -20],
            [20, 44],
          ],
          6,
        );
      rond(g, '#8d93a6', 0, 4, 28);
      rond(g, '#9fd8ff', 0, 4, 19);
      rond(g, k2, -4, 10, 9, 6, 0, 0.5);
      for (const x of [-34, -22]) rond(g, k1, x, -36, 4, 4, 3);
      blok(g, HEX.INK, 4, -41, 32, 9, 2, 0);
    },
    true,
  ),
  superheld: grap('Heldenpak, eigengemaakt', (g, k1, k2, rug, d) => {
    if (rug) return;
    vorm(g, k2, [
      [-27, -36],
      [27, -36],
      [34, -20],
      [0, 16],
      [-34, -20],
    ]);
    g.fillStyle = HEX.INK;
    g.font = '700 34px Fredoka, sans-serif';
    g.textAlign = 'center';
    g.fillText('?', 0, -6);
  }),
  bouwvakker: grap('Veiligheidshesje', (g, k1, k2) => {
    blok(g, '#ff8a3c', -46, -56, 92, 76, 0, 0);
    for (const s of [-1, 1])
      lijn(g, HEX.ZON, 11, [
        [s * 23, -56],
        [s * 23, 20],
      ]);
    lijn(g, HEX.ZON, 11, [
      [-46, -6],
      [46, -6],
    ]);
    lijn(g, HEX.INK, 4, [
      [0, -52],
      [0, 20],
    ]);
  }),
  medailles: grap('Alle zwemdiploma’s', (g, k1, k2, rug) => {
    if (rug) return;
    for (const [i, kl] of [HEX.KORAAL, HEX.BLAUW, HEX.MINT, HEX.BUBBLEGUM, HEX.ZON, k2].entries()) {
      const x = -26 + (i % 3) * 26,
        y = i > 2 ? -6 : -34;
      vorm(
        g,
        kl,
        [
          [x - 6, y - 12],
          [x + 6, y - 12],
          [x + 3, y],
          [x - 3, y],
        ],
        3,
      );
      rond(g, HEX.ZON, x, y + 5, 7, 7, 3);
    }
  }),
  bananenschil: grap(
    'Bananenschil, maat L',
    (g, k1, k2) => {
      for (const [x, r] of [
        [-28, 0.35],
        [28, -0.35],
        [0, 0],
      ])
        vlak(g, HEX.ZON, () => {
          g.moveTo(-14 + x * 0.6, -54);
          g.quadraticCurveTo(x * 1.7 - 10, 0, x * 1.9, 52 - Math.abs(r) * 20);
          g.quadraticCurveTo(x * 1.2 + 12, 0, 14 + x * 0.6, -54);
          g.closePath();
        });
      for (const x of [-52, 0, 52]) rond(g, '#5e3d2a', x, x ? 42 : 48, 5, 4, 0);
    },
    true,
  ),
};
