// Van elk motief (motieven.js) een helm, schouders, handschoenen, een broek, schoenen en een schild. Per plek een paar ondergronden die elkaar afwisselen,
// zodat twee motieven na elkaar er ook in het model anders uitzien. Een nieuwe ondergrond is één blok: [naam, teken].
import { HEX } from '../../basis.js';
import { MOTIEVEN } from './motieven.js';
import { blok, lijn, rond, vlak, vorm } from './penseel.js';

const ALLE = Object.entries(MOTIEVEN);
// zet een motief neer op (x, y), s keer zo groot
const zet = (m, d, x, y, s, k1, k2) => {
  d.g.save();
  d.g.translate(x, y);
  d.g.scale(s, s);
  m.teken(d.g, k1, k2, d);
  d.g.restore();
};
// voor elk motief een blok; ondergronden wisselen om de beurt. noem(naam van de ondergrond, motief) geeft de naam van het stuk
const maak = (ondergronden, noem, teken) =>
  Object.fromEntries(
    ALLE.map(([id, m], i) => {
      const [naam, onder] = ondergronden[i % ondergronden.length];
      return ['met_' + id, { naam: noem(naam, m), ...(m.grap && { grap: true }), ...teken(onder, m) }];
    }),
  );

// ------------------------------------------------------------------ helmen: iets op je hoofd met iets erop. (x, y) is het midden van de kop
const HELMGROND = [
  [
    'Helm',
    (g, x, y, k1, k2) => {
      vlak(
        g,
        k1,
        () => {
          g.moveTo(x - 48, y - 12);
          g.quadraticCurveTo(x - 50, y - 62, x, y - 62);
          g.quadraticCurveTo(x + 50, y - 62, x + 48, y - 12);
          g.quadraticCurveTo(x, y - 30, x - 48, y - 12);
          g.closePath();
        },
        5,
      );
      lijn(g, k2, 5, () => {
        g.moveTo(x - 44, y - 20);
        g.quadraticCurveTo(x, y - 38, x + 44, y - 20);
      });
    },
  ],
  [
    'Pet',
    (g, x, y, k1, k2, d) => {
      vlak(
        g,
        k1,
        () => {
          g.moveTo(x - 45, y - 26);
          g.quadraticCurveTo(x - 42, y - 66, x, y - 66);
          g.quadraticCurveTo(x + 42, y - 66, x + 45, y - 26);
          g.closePath();
        },
        5,
      );
      if (!d.rug) rond(g, k2, x + d.kijk * 14, y - 26, 38, 9, 5);
    },
  ],
  [
    'Hoge hoed',
    (g, x, y, k1, k2) => {
      blok(g, k1, x - 32, y - 84, 64, 46, 5, 5);
      blok(g, k2, x - 32, y - 52, 64, 11, 1, 4);
      rond(g, k1, x, y - 38, 56, 10, 5);
    },
    -24,
  ],
  [
    'Muts',
    (g, x, y, k1, k2) => {
      vlak(
        g,
        k1,
        () => {
          g.moveTo(x - 47, y - 26);
          g.quadraticCurveTo(x - 46, y - 74, x, y - 74);
          g.quadraticCurveTo(x + 46, y - 74, x + 47, y - 26);
          g.closePath();
        },
        5,
      );
      blok(g, k2, x - 51, y - 36, 102, 16, 7, 5);
    },
    -8,
  ],
  [
    'Haarband',
    (g, x, y, k1) => {
      lijn(g, HEX.INK, 16, () => g.arc(x, y, 47, Math.PI * 1.1, Math.PI * 1.9));
      lijn(g, k1, 9, () => g.arc(x, y, 47, Math.PI * 1.1, Math.PI * 1.9));
    },
    8,
  ],
];
export const HELM_MOTIEF = Object.fromEntries(
  ALLE.map(([id, m], i) => {
    const [naam, onder, hoger = 0] = HELMGROND[i % HELMGROND.length];
    return [
      'met_' + id,
      {
        naam: `${naam} met ${m.een}`,
        ...(m.grap && { grap: true }),
        versierd: false,
        teken(d) {
          zet(m, d, d.kx, d.ky - 82 + hoger, 0.95, d.hk, d.hk2);
          onder(d.g, d.kx, d.ky, d.hk, d.hk2, d);
        },
      },
    ];
  }),
);

// ------------------------------------------------------------------ schouders: (x, y) is de schouder, s de kant
export const SCHOUDER_MOTIEF = maak(
  [
    ['Schouderplaten', (g, x, y, s, k1, k2) => lijn(g, k2, 4, () => g.ellipse(x + s * 3, y - 6, 16, 9, s * 0.3, 0, 7))],
    ['Schouderkussens', (g, x, y, s, k1) => blok(g, k1, x + s * 4 - 22, y - 20, 44, 24, 10)],
    [
      'Schouderkragen',
      (g, x, y, s, k1, k2) =>
        vorm(g, k2, [
          [x - s * 16, y - 2],
          [x + s * 26, y - 20],
          [x + s * 24, y + 8],
        ]),
    ],
  ],
  (naam, m) => `${naam} met ${m.veel}`,
  (onder, m) => ({
    teken(d, x, y, s) {
      const k1 = d.o.schouder,
        k2 = d.o.schouder2 || HEX.CREAM;
      onder(d.g, x, y, s, k1, k2);
      zet(m, d, x + s * 25, y - 19, 0.8, k1, k2);
    },
  }),
);

// ------------------------------------------------------------------ handschoenen
export const HAND_MOTIEF = maak(
  [
    ['Handschoenen', (g, x, y, s, k1, k2) => (blok(g, k2, x - 13, y - 21, 26, 11, 4), rond(g, k1, x, y, 16))],
    ['Wanten', (g, x, y, s, k1) => (rond(g, k1, x - s * 13, y - 3, 7, 9), rond(g, k1, x, y + 2, 16, 18))],
    [
      'Vuisten',
      (g, x, y, s, k1, k2) => (
        blok(g, k1, x - 17, y - 15, 34, 31, 7),
        lijn(g, k2, 4, [
          [x - 12, y + 11],
          [x + 12, y + 11],
        ])
      ),
    ],
  ],
  (naam, m) => `${naam} met ${m.veel}`,
  (onder, m) => ({
    teken(d, x, y, s, k1, k2) {
      onder(d.g, x, y, s, k1, k2);
      zet(m, d, x, y, 0.46, k1, k2);
    },
  }),
);

// ------------------------------------------------------------------ broeken: (x, y) is de voet
export const BROEK_MOTIEF = maak(
  [
    ['Broek vol', () => {}],
    ['Pofbroek vol', (g, x, y, s, k1) => rond(g, k1, x - s * 1, y - 38, 20, 22)],
    ['Beenplaten met', (g, x, y, s, k1, k2) => blok(g, k2, x - 16, y - 48, 32, 36, 8)],
  ],
  (naam, m) => `${naam} ${m.veel}`,
  (onder, m) => ({
    teken(d, x, y, s, k1, k2) {
      onder(d.g, x, y, s, k1, k2);
      zet(m, d, x, y - 33, 0.5, k2, k1 === k2 ? HEX.CREAM : k2);
    },
  }),
);

// ------------------------------------------------------------------ schoenen
export const SCHOEN_MOTIEF = maak(
  [
    ['Laarzen', (g, x, y, s, k1, k2) => (blok(g, k1, x - 15, y - 34, 30, 40, 6), blok(g, k2, x - 17, y - 2, 34, 9, 3))],
    ['Gympen', (g, x, y, s, k1, k2) => (blok(g, k1, x - 17, y - 18, 35, 22, 8), blok(g, k2, x - 18, y, 37, 7, 3))],
    ['Sloffen', (g, x, y, s, k1) => rond(g, k1, x + s * 2, y - 4, 22, 12)],
    [
      'Puntschoenen',
      (g, x, y, s, k1) =>
        vorm(g, k1, [
          [x - s * 16, y + 6],
          [x - s * 14, y - 14],
          [x + s * 8, y - 14],
          [x + s * 32, y + 2],
          [x + s * 30, y + 6],
        ]),
    ],
  ],
  (naam, m) => `${naam} met ${m.veel}`,
  (onder, m) => ({
    teken(d, x, y, s, k1, k2) {
      onder(d.g, x, y, s, k1, k2);
      zet(m, d, x + s * 2, y - 17, 0.52, k1, k2);
    },
  }),
);

// ------------------------------------------------------------------ schilden
export const SCHILD_MOTIEF = maak(
  [
    ['Rond schild', (g, x, y, k1, k2) => (rond(g, k2, x, y, 32, 35, 5), rond(g, k1, x, y, 25, 28, 3))],
    [
      'Torenschild',
      (g, x, y, k1, k2) => (
        blok(g, k1, x - 28, y - 40, 56, 80, 9, 5),
        lijn(g, k2, 5, () => g.roundRect(x - 21, y - 33, 42, 66, 5))
      ),
    ],
    [
      'Ridderschild',
      (g, x, y, k1) =>
        vlak(
          g,
          k1,
          () => {
            g.moveTo(x - 31, y - 34);
            g.lineTo(x + 31, y - 34);
            g.quadraticCurveTo(x + 33, y + 16, x, y + 42);
            g.quadraticCurveTo(x - 33, y + 16, x - 31, y - 34);
            g.closePath();
          },
          5,
        ),
    ],
    ['Zeshoekig schild', (g, x, y, k1, k2) => (vorm(g, k2, zeshoek(x, y, 37), 5), vorm(g, k1, zeshoek(x, y, 29), 3))],
  ],
  (naam, m) => `${naam} met ${m.een}`,
  (onder, m) => ({
    teken(d, x, y, k1, k2) {
      onder(d.g, x, y, k1, k2);
      zet(m, d, x, y - 1, 0.8, k1, k2);
    },
  }),
);
function zeshoek(x, y, r) {
  return Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * 1.047 + 0.524) * r * 0.9, y + Math.sin(i * 1.047 + 0.524) * r]);
}
