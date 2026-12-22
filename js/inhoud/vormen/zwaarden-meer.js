// Nog meer vormen voor de zwaardvechter. Zelfde afspraken als zwaarden.js: de hand op (0, 0), de punt omhoog, L is de lengte.
// Eerst de echte wapens, daaronder de grappen (grap: true).
import { HEX } from '../../basis.js';
import { blok, buis, lijn, rond, sterPunten, vlak, vorm } from './penseel.js';

const HOUT = '#8a5a3c',
  k1 = o => o.wapenKleur || '#c9d2e3',
  k2 = o => o.wapenKleur2 || HEX.ZON;
const greep = (g, o, b = 36) => {
  blok(g, k2(o), -b / 2, -12, b, 9);
  blok(g, '#6b4a32', -4, -4, 8, 18);
};
const steel = (g, L, kl = HOUT) => blok(g, kl, -4, -L + 8, 8, L + 8);
const grap = (naam, teken) => ({ naam, grap: true, teken: ({ g, o }, L) => teken(g, L, o) });
const echt = (naam, teken) => ({ naam, teken: ({ g, o }, L) => teken(g, L, o) });

export const MEER_ZWAARDEN = {
  katana: echt('Katana', (g, L, o) => {
    vlak(g, k1(o), () => {
      g.moveTo(-5, -8);
      g.quadraticCurveTo(-9, -L * 0.6, 6, -L - 8);
      g.quadraticCurveTo(4, -L * 0.5, 4, -8);
      g.closePath();
    });
    rond(g, k2(o), 0, -8, 13, 5);
    blok(g, '#3a3550', -4, -4, 8, 24);
  }),
  rapier: echt('Rapier', (g, L, o) => {
    vorm(g, k1(o), [
      [-3.5, -8],
      [0, -L - 14],
      [3.5, -8],
    ]);
    buis(g, k2(o), 4, () => g.arc(0, 0, 14, Math.PI * 0.9, Math.PI * 2.1), 6);
    blok(g, '#6b4a32', -4, -6, 8, 20);
  }),
  drietand: echt('Drietand', (g, L, o) => {
    steel(g, L - 14);
    for (const x of [-14, 0, 14])
      vorm(g, k1(o), [
        [x - 4, -L + 22],
        [x - 6, -L + 2],
        [x, -L - 14],
        [x + 6, -L + 2],
        [x + 4, -L + 22],
      ]);
    blok(g, k2(o), -20, -L + 18, 40, 9);
  }),
  hellebaard: echt('Hellebaard', (g, L, o) => {
    steel(g, L);
    vlak(g, k1(o), () => {
      g.moveTo(3, -L + 12);
      g.quadraticCurveTo(24, -L + 8, 26, -L + 30);
      g.quadraticCurveTo(22, -L + 46, 3, -L + 40);
      g.closePath();
    });
    vorm(g, k1(o), [
      [-3, -L + 18],
      [-22, -L + 26],
      [-3, -L + 34],
    ]);
    vorm(g, k2(o), [
      [-6, -L + 12],
      [0, -L - 18],
      [6, -L + 12],
    ]);
  }),
  zeis: echt('Zeis', (g, L, o) => {
    steel(g, L);
    vlak(g, k1(o), () => {
      g.moveTo(-6, -L + 20);
      g.quadraticCurveTo(24, -L - 16, 48, -L + 26);
      g.quadraticCurveTo(24, -L + 8, -4, -L + 32);
      g.closePath();
    });
    blok(g, k2(o), -8, -L + 16, 14, 16);
  }),
  knots: echt('Knots', (g, L, o) => {
    vlak(g, k1(o), () => {
      g.moveTo(-5, 10);
      g.quadraticCurveTo(-8, -L * 0.4, -17, -L + 14);
      g.quadraticCurveTo(-16, -L - 10, 0, -L - 10);
      g.quadraticCurveTo(16, -L - 10, 17, -L + 14);
      g.quadraticCurveTo(8, -L * 0.4, 5, 10);
      g.closePath();
    });
    for (const [x, y] of [
      [-8, 4],
      [7, 10],
      [-3, 24],
      [6, 32],
    ])
      rond(g, k2(o), x, -L + y, 3.5, 3.5, 3);
  }),
  maankling: echt('Maankling', (g, L, o) => {
    vlak(g, k1(o), () => {
      g.moveTo(0, -10);
      g.quadraticCurveTo(-34, -L * 0.6, 12, -L - 10);
      g.quadraticCurveTo(-6, -L * 0.55, 8, -10);
      g.closePath();
    });
    rond(g, k2(o), -10, -L * 0.52, 5, 5, 3);
    greep(g, o, 28);
  }),
  gespleten: echt('Gespleten kling', (g, L, o) => {
    vorm(g, k1(o), [
      [-10, -10],
      [-13, -L - 6],
      [-2, -L * 0.45],
      [0, -L * 0.4],
      [2, -L * 0.45],
      [13, -L - 6],
      [10, -10],
    ]);
    greep(g, o);
  }),
  runen: echt('Runenkling', (g, L, o) => {
    vorm(g, k1(o), [
      [-11, -10],
      [-11, -L + 10],
      [0, -L - 6],
      [11, -L + 10],
      [11, -10],
    ]);
    for (const y of [0.3, 0.52, 0.74])
      lijn(g, k2(o), 4, [
        [-4, -L * y + 5],
        [0, -L * y - 7],
        [4, -L * y + 5],
      ]);
    greep(g, o);
  }),
  kristal: echt('Kristalkling', (g, L, o) => {
    vorm(g, k2(o), [
      [-15, -20],
      [-20, -L * 0.6],
      [-7, -L * 0.45],
    ]);
    vorm(g, k2(o), [
      [15, -20],
      [18, -L * 0.72],
      [6, -L * 0.45],
    ]);
    vorm(g, k1(o), [
      [-9, -10],
      [-10, -L * 0.7],
      [0, -L - 10],
      [10, -L * 0.7],
      [9, -10],
    ]);
    lijn(g, HEX.CREAM, 3, [
      [-3, -20],
      [-3, -L * 0.75],
    ]);
    greep(g, o, 26);
  }),
  bot: echt('Bottenkling', (g, L, o) => {
    vorm(g, '#f1ead6', [
      [-6, -8],
      [-9, -L * 0.5],
      [-4, -L - 6],
      [3, -L * 0.85],
      [12, -L * 0.8],
      [5, -L * 0.62],
      [13, -L * 0.52],
      [6, -L * 0.36],
      [6, -8],
    ]);
    greep(g, o, 30);
  }),
  anker: echt('Anker', (g, L, o) => {
    blok(g, k1(o), -5, -L + 6, 10, L);
    buis(g, k1(o), 8, () => {
      g.moveTo(-26, -L + 26);
      g.quadraticCurveTo(-20, -L - 2, 0, -L - 2);
      g.quadraticCurveTo(20, -L - 2, 26, -L + 26);
    });
    blok(g, k2(o), -18, -24, 36, 9);
    buis(g, k2(o), 4, () => g.arc(0, 12, 8, 0, 7), 6);
  }),
  klauw: echt('Drakenklauw', (g, L, o) => {
    steel(g, L - 20);
    for (const [x, d] of [
      [-13, -10],
      [0, 0],
      [13, 10],
    ])
      vlak(g, k2(o), () => {
        g.moveTo(x - 6, -L + 22);
        g.quadraticCurveTo(x * 1.9 - 4, -L + 2, x + d * 0.4, -L - 16);
        g.quadraticCurveTo(x * 1.9 + 8, -L + 2, x + 6, -L + 22);
        g.closePath();
      });
    rond(g, k1(o), 0, -L + 26, 20, 12);
  }),
  piek: echt('Strijdpiek', (g, L, o) => {
    steel(g, L);
    vorm(g, k1(o), [
      [-11, -L + 26],
      [-7, -L + 10],
      [0, -L - 20],
      [7, -L + 10],
      [11, -L + 26],
      [0, -L + 32],
    ]);
    vorm(g, k2(o), [
      [4, -L + 34],
      [28, -L + 40],
      [4, -L + 54],
    ]);
  }),
  zonnekling: echt('Zonnezwaard', (g, L, o) => {
    vorm(g, k1(o), [
      [-8, -14],
      [-8, -L + 10],
      [0, -L - 6],
      [8, -L + 10],
      [8, -14],
    ]);
    vorm(g, k2(o), sterPunten(0, -10, 8, 22, 12), 4);
    rond(g, HEX.CREAM, 0, -10, 6);
    blok(g, '#6b4a32', -4, 4, 8, 16);
  }),

  worst: grap('Droge worst', (g, L) => {
    buis(g, '#b0453a', 17, () => {
      g.moveTo(0, 2);
      g.quadraticCurveTo(-14, -L * 0.5, 6, -L);
    });
    for (const y of [0.25, 0.5, 0.75]) rond(g, '#f0c8b8', -4 + y * 4, -L * y, 3, 3, 0);
    lijn(g, HEX.INK, 4, [
      [0, 8],
      [0, 16],
    ]);
  }),
  wortel: grap('Reuzenwortel', (g, L) => {
    for (const x of [-10, 0, 10]) vlak(g, '#4fae5a', () => g.ellipse(x, 10, 5, 13, x * 0.05, 0, 7));
    vlak(g, '#ff8a3c', () => {
      g.moveTo(-14, 0);
      g.quadraticCurveTo(-12, -L * 0.6, 0, -L - 8);
      g.quadraticCurveTo(12, -L * 0.6, 14, 0);
      g.closePath();
    });
    for (const [x, y] of [
      [-9, 0.2],
      [2, 0.38],
      [-6, 0.55],
    ])
      lijn(g, '#c2612e', 3, [
        [x, -L * y],
        [x + 9, -L * y],
      ]);
  }),
  ijslolly: grap('Waterijsje', (g, L, o) => {
    blok(g, '#e0b06a', -4, -22, 8, 36);
    blok(g, k2(o), -14, -L - 4, 28, L - 22, 13);
    blok(g, HEX.CREAM, -14, -L * 0.62, 28, 12, 0, 0);
    lijn(g, HEX.INK, 2.5, [
      [-5, -L + 14],
      [-5, -L * 0.42],
    ]);
  }),
  tandenborstel: grap('Tandenborstel XL', (g, L, o) => {
    blok(g, k2(o), -5, -L, 10, L + 12, 5);
    for (let i = 0; i < 4; i++) blok(g, i % 2 ? '#9fd8ff' : HEX.CREAM, 4, -L + 2 + i * 9, 14, 9, 2, 3);
  }),
  stemvork: grap('Stemvork', (g, L, o) => {
    buis(g, k1(o), 7, () => {
      g.moveTo(-12, -L - 6);
      g.lineTo(-12, -L * 0.5);
      g.quadraticCurveTo(0, -L * 0.28, 12, -L * 0.5);
      g.lineTo(12, -L - 6);
    });
    blok(g, k1(o), -4, -L * 0.36, 8, L * 0.36 + 12);
  }),
  liniaal: grap('Liniaal van school', (g, L) => {
    blok(g, '#f2d58a', -9, -L - 4, 18, L + 16, 2);
    for (let i = 0; i < 9; i++)
      lijn(g, HEX.INK, 2.5, [
        [9, -L + 4 + i * (L / 9)],
        [i % 2 ? 4 : -1, -L + 4 + i * (L / 9)],
      ]);
  }),
  thermometer: grap('Koortsthermometer', (g, L) => {
    blok(g, HEX.CREAM, -8, -L - 2, 16, L - 2, 8);
    blok(g, HEX.KORAAL, -3, -L * 0.66, 6, L * 0.66, 3, 0);
    rond(g, HEX.KORAAL, 0, 0, 13);
    for (const y of [0.4, 0.55, 0.7, 0.85])
      lijn(g, HEX.INK, 2.5, [
        [3, -L * y],
        [8, -L * y],
      ]);
  }),
  hengel: grap('Hengel met beet', (g, L) => {
    lijn(g, HEX.INK, 9, [
      [0, 12],
      [4, -L - 12],
    ]);
    lijn(g, HOUT, 4, [
      [0, 12],
      [4, -L - 12],
    ]);
    lijn(g, HEX.INK, 2, [
      [4, -L - 12],
      [28, -L + 22],
    ]);
    rond(g, '#ff9a3c', 28, -L + 32, 8, 12);
    vorm(
      g,
      '#ff9a3c',
      [
        [28, -L + 42],
        [20, -L + 54],
        [36, -L + 54],
      ],
      3,
    );
    rond(g, k2({}), -5, -8, 7);
  }),
  hockey: grap('Hockeystick', (g, L, o) => {
    buis(g, k2(o), 10, () => {
      g.moveTo(0, 12);
      g.lineTo(0, -L + 16);
      g.quadraticCurveTo(0, -L - 4, 24, -L + 6);
    });
    for (const y of [-2, -12])
      lijn(g, HEX.CREAM, 4, [
        [-5, y],
        [5, y + 5],
      ]);
  }),
  racket: grap('Tennisracket', (g, L, o) => {
    blok(g, '#3a3550', -4, -L + 46, 8, L - 34);
    buis(g, k2(o), 6, () => g.ellipse(0, -L + 20, 18, 25, 0, 0, 7), 7);
    for (const a of [-9, 0, 9]) {
      lijn(g, HEX.CREAM, 2, [
        [a, -L],
        [a, -L + 41],
      ]);
      lijn(g, HEX.CREAM, 2, [
        [-15, -L + 20 + a],
        [15, -L + 20 + a],
      ]);
    }
  }),
  gitaar: grap('Gitaar van Bard Bas', (g, L, o) => {
    blok(g, HOUT, -4, -40, 8, 52, 2);
    blok(g, '#5e3d2a', -8, 8, 16, 10, 2);
    rond(g, k2(o), 0, -L * 0.62, 17);
    rond(g, k2(o), 0, -L + 6, 23, 19);
    rond(g, k2(o), 0, -L * 0.76, 12, 12, 0);
    rond(g, HEX.INK, 0, -L * 0.68, 6, 6, 0);
    for (const x of [-2, 2])
      lijn(g, HEX.CREAM, 1.5, [
        [x, 6],
        [x, -L + 6],
      ]);
  }),
  cactus: grap('Cactus met handvat', (g, L) => {
    buis(g, '#3f9a5a', 10, [
      [-15, -L * 0.7],
      [-15, -L * 0.5],
      [0, -L * 0.44],
    ]);
    buis(g, '#3f9a5a', 10, [
      [15, -L * 0.85],
      [15, -L * 0.62],
      [0, -L * 0.56],
    ]);
    blok(g, '#4fae5a', -9, -L - 4, 18, L - 8, 9);
    for (const y of [0.35, 0.55, 0.75, 0.92])
      lijn(g, HEX.CREAM, 2.5, [
        [-3, -L * y],
        [3, -L * y - 4],
      ]);
    rond(g, HEX.BUBBLEGUM, 0, -L - 6, 6, 5, 3);
    blok(g, '#c2612e', -12, -16, 24, 20);
  }),
  spatel: grap('Pannenkoekenspatel', (g, L, o) => {
    blok(g, HOUT, -4, -L * 0.5, 8, L * 0.5 + 12);
    blok(g, k1(o), -15, -L - 4, 30, L * 0.5, 5);
    for (const x of [-7, 0, 7])
      lijn(g, HEX.INK, 3, [
        [x, -L + 6],
        [x, -L * 0.66],
      ]);
  }),
  wcborstel: grap('Wc-borstel, bijna nieuw', (g, L, o) => {
    blok(g, k2(o), -4, -L + 34, 8, L - 22);
    vorm(g, HEX.CREAM, sterPunten(0, -L + 14, 12, 22, 16), 4);
    rond(g, '#9fd8ff', 0, -L + 14, 9, 14, 0);
  }),
  sok: grap('Sok met een steen erin', (g, L, o) => {
    buis(g, k2(o), 15, () => {
      g.moveTo(0, 2);
      g.lineTo(0, -L * 0.62);
      g.quadraticCurveTo(0, -L + 10, 18, -L + 10);
    });
    for (const y of [0.16, 0.34, 0.52])
      lijn(g, HEX.CREAM, 5, [
        [-7, -L * y],
        [7, -L * y],
      ]);
    rond(g, k2(o), 18, -L + 10, 13);
  }),
  verkeerspaal: grap('Pion', (g, L) => {
    vorm(g, '#ff8a3c', [
      [-19, -16],
      [-5, -L - 2],
      [5, -L - 2],
      [19, -16],
    ]);
    for (const [y, b] of [
      [0.42, 13],
      [0.68, 9],
    ])
      vorm(
        g,
        HEX.CREAM,
        [
          [-b, -L * y],
          [-b + 3, -L * y - 11],
          [b - 3, -L * y - 11],
          [b, -L * y],
        ],
        0,
      );
    blok(g, '#ff8a3c', -25, -18, 50, 9);
    blok(g, '#6b4a32', -4, -8, 8, 20);
  }),
  krokodil: grap('Opgezette krokodil', (g, L) => {
    vlak(g, '#4fae5a', () => {
      g.moveTo(0, 12);
      g.quadraticCurveTo(-20, -L * 0.4, -11, -L * 0.7);
      g.lineTo(-13, -L - 10);
      g.lineTo(-1, -L * 0.76);
      g.lineTo(13, -L - 8);
      g.lineTo(11, -L * 0.7);
      g.quadraticCurveTo(20, -L * 0.4, 0, 12);
    });
    for (const s of [-1, 1]) rond(g, HEX.ZON, s * 7, -L * 0.64, 4.5, 4.5, 3);
    for (const y of [0.18, 0.32, 0.46])
      lijn(g, '#2f6b4f', 4, [
        [-6, -L * y],
        [0, -L * y - 6],
        [6, -L * y],
      ]);
  }),
  telefoon: grap('Hoorn van een oude telefoon', (g, L, o) => {
    buis(g, k2(o), 11, () => {
      g.moveTo(6, -4);
      g.quadraticCurveTo(-16, -L * 0.5, 6, -L);
    });
    for (const y of [-2, -L]) blok(g, k2(o), 0, y - 11, 21, 22, 6);
  }),
  xylofoon: grap('Ladder voor kabouters', (g, L, o) => {
    for (const y of [0.18, 0.38, 0.58, 0.78, 0.96]) blok(g, k2(o), -12, -L * y - 3, 24, 7, 2, 3);
    for (const x of [-15, 9]) blok(g, HOUT, x, -L - 6, 6, L + 14, 2);
  }),
};
