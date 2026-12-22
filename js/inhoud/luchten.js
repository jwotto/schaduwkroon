// Wat er om de eilanden heen zweeft. Eén lijst per wereld (id uit werelden.js) of per thema met spul: 'naam', en onder ALTIJD wat overal te zien is.
//   plaatje     naam uit plaatjes hieronder (of uit buitplaatjes.js)
//   n           hoeveel er tegelijk zijn
//   maat        [klein, groot] in meters
//   ver         [dichtbij, veraf] hoe ver van jou, in meters. Houd 45 of meer aan, dan hangt er nooit iets op je eiland
//   hoog        [laagst, hoogst] ten opzichte van de vloer
//   snel        meter per tel opzij. Bij 0 staan ze netjes verdeeld langs de horizon. vlieg: true = gaat ook op en neer, flap: 'naam' = wisselt met dit tweede plaatje (vleugels)
//   kl          mag: kleur, of (kl) => kleur uit de kleuren van het thema
import { TAU, HEX, hex, tint } from '../basis.js';

const wolkKl = kl => hex(tint(kl.lucht, 1.45));
export const ALTIJD = [
  { plaatje: 'lucht_wolk', n: 13, maat: [22, 44], ver: [110, 210], hoog: [-34, 30], snel: 1.6, kl: wolkKl },
  { plaatje: 'lucht_wolk', n: 8, maat: [12, 22], ver: [70, 120], hoog: [-40, -12], snel: 2.6, kl: wolkKl },
  {
    plaatje: 'lucht_rots',
    n: 7,
    maat: [7, 17],
    ver: [55, 130],
    hoog: [-22, 20],
    snel: 0.25,
    vlieg: true,
    kl: kl => hex(kl.vloer[0]),
    kl2: kl => hex(kl.muur),
  },
  // Dobber wacht beneden tot je klaar bent
  { plaatje: 'lucht_dobber', n: 1, maat: [46, 46], ver: [150, 170], hoog: [-46, -42], snel: 2.4, vlieg: true },
];
export const LUCHTEN = {
  // op de rug van Dobber zelf: open zee, met ballonnen vol toeschouwers
  zee: [
    { plaatje: 'lucht_wolk', n: 14, maat: [20, 46], ver: [100, 210], hoog: [-20, 34], snel: 1.6, kl: wolkKl },
    { plaatje: 'lucht_ballon', n: 6, maat: [11, 17], ver: [60, 120], hoog: [0, 22], snel: 1.2, vlieg: true },
    { plaatje: 'lucht_vogel', flap: 'lucht_vogel2', n: 9, maat: [2.4, 4], ver: [45, 100], hoog: [6, 24], snel: 7, vlieg: true },
  ],
  marken: [
    { plaatje: 'lucht_vogel', flap: 'lucht_vogel2', n: 7, maat: [2.4, 4], ver: [45, 100], hoog: [6, 24], snel: 7, vlieg: true },
    { plaatje: 'lucht_ballon', n: 2, maat: [13, 17], ver: [80, 140], hoog: [2, 22], snel: 1.2, vlieg: true },
  ],
  woud: [
    { plaatje: 'lucht_mot', flap: 'lucht_mot2', n: 9, maat: [1.6, 3], ver: [45, 80], hoog: [-6, 14], snel: 2.2, vlieg: true },
    { plaatje: 'lucht_lampion', n: 9, maat: [3, 5], ver: [50, 120], hoog: [-14, 20], snel: 0.7, vlieg: true },
  ],
  berg: [
    {
      plaatje: 'lucht_top',
      n: 7,
      maat: [60, 95],
      ver: [180, 230],
      hoog: [-62, -44],
      snel: 0,
      kl: kl => hex(tint(kl.lucht, 0.7)),
    },
    { plaatje: 'lucht_zeppelin', n: 1, maat: [30, 30], ver: [120, 150], hoog: [10, 24], snel: 3, vlieg: true },
    {
      plaatje: 'lucht_vogel',
      flap: 'lucht_vogel2',
      n: 3,
      maat: [4, 6],
      ver: [60, 110],
      hoog: [10, 28],
      snel: 6,
      vlieg: true,
      kl: '#5d6b7a',
    },
  ],
  zand: [
    { plaatje: 'lucht_zon', n: 1, maat: [44, 44], ver: [225, 226], hoog: [26, 26], snel: 0 },
    {
      plaatje: 'lucht_top',
      n: 6,
      maat: [50, 80],
      ver: [170, 220],
      hoog: [-58, -42],
      snel: 0,
      kl: kl => hex(tint(kl.vloer[0], 0.8)),
      kl2: '#fff069',
    },
    { plaatje: 'lucht_tapijt', n: 2, maat: [7, 9], ver: [55, 95], hoog: [4, 18], snel: 8, vlieg: true },
  ],
  schaduw: [
    { plaatje: 'lucht_maan', n: 1, maat: [46, 46], ver: [225, 226], hoog: [30, 30], snel: 0 },
    {
      plaatje: 'lucht_mot',
      flap: 'lucht_mot2',
      n: 8,
      maat: [2.4, 4.4],
      ver: [45, 95],
      hoog: [2, 22],
      snel: 6,
      vlieg: true,
      kl: '#2f2b45',
      kl2: '#4a4570',
    },
    { plaatje: 'lucht_hand', n: 3, maat: [16, 26], ver: [80, 140], hoog: [-30, -18], snel: 0.4, vlieg: true },
  ],
};

export const LUCHTPLAATJES = {
  lucht_wolk: ({ g, kl }) => {
    g.fillStyle = kl;
    g.beginPath();
    for (const [x, y, r] of [
      [28, 74, 19],
      [50, 58, 25],
      [78, 62, 23],
      [101, 76, 17],
    ]) {
      g.moveTo(x + r, y);
      g.arc(x, y, r, 0, TAU);
    }
    g.roundRect(12, 70, 104, 22, 11);
    g.fill();
  },
  lucht_rots: ({ g, vorm, deel, veel, kl, kl2 }) => {
    vorm(
      veel([
        [14, 52],
        [114, 52],
        [96, 82],
        [74, 98],
        [62, 118],
        [44, 90],
        [26, 76],
      ]),
      kl2,
    );
    vorm(() => g.roundRect(10, 40, 108, 16, 7), kl);
    deel(() => g.roundRect(83, 16, 7, 26, 2), '#8a5a3c', 3);
    deel(() => g.arc(86, 14, 12, 0, TAU), HEX.MINT, 4);
  },
  lucht_dobber: ({ g, vorm, deel }) => {
    vorm(() => g.ellipse(28, 84, 15, 7, -0.4, 0, TAU), '#2f9e6e');
    vorm(() => g.ellipse(86, 86, 16, 7, 0.4, 0, TAU), '#2f9e6e');
    vorm(() => g.ellipse(112, 62, 13, 11, 0, 0, TAU), '#38c789');
    deel(() => g.arc(116, 58, 3.4, 0, TAU), HEX.INK, 0);
    vorm(() => {
      g.moveTo(10, 76);
      g.quadraticCurveTo(18, 30, 60, 28);
      g.quadraticCurveTo(98, 30, 104, 76);
      g.closePath();
    }, '#8a6f4d');
    for (const [x, y, r] of [
      [36, 58, 9],
      [60, 48, 10],
      [82, 60, 9],
    ])
      deel(() => g.arc(x, y, r, 0, TAU), '#b8935f', 4);
    // de stad op zijn rug
    for (const [x, kl] of [
      [44, HEX.KORAAL],
      [60, HEX.ZON],
      [75, HEX.BLAUW],
    ]) {
      deel(() => g.rect(x - 5, 18, 10, 11), HEX.CREAM, 3);
      deel(
        () => {
          g.moveTo(x - 8, 19);
          g.lineTo(x, 9);
          g.lineTo(x + 8, 19);
          g.closePath();
        },
        kl,
        3,
      );
    }
  },
  lucht_vogel: ({ g, lijn, kl }) =>
    lijn(
      () => {
        g.moveTo(14, 46);
        g.quadraticCurveTo(44, 34, 64, 70);
        g.quadraticCurveTo(84, 34, 114, 46);
      },
      kl === undefined || kl === '#c9d2e3' ? HEX.CREAM : kl,
      8,
    ),
  lucht_vogel2: ({ g, lijn, kl }) =>
    lijn(
      () => {
        g.moveTo(16, 92);
        g.quadraticCurveTo(42, 62, 64, 66);
        g.quadraticCurveTo(86, 62, 112, 92);
      },
      kl === undefined || kl === '#c9d2e3' ? HEX.CREAM : kl,
      8,
    ),
  lucht_ballon: ({ g, vorm, deel }) => {
    vorm(() => g.arc(64, 46, 36, 0, TAU), HEX.KORAAL);
    deel(() => g.ellipse(64, 46, 14, 36, 0, 0, TAU), HEX.ZON, 4);
    for (const x of [46, 82])
      deel(
        () => {
          g.moveTo(x, 78);
          g.lineTo(x > 64 ? 74 : 54, 100);
        },
        HEX.INK,
        3,
      );
    vorm(() => g.roundRect(50, 98, 28, 20, 4), '#b07a48');
    deel(() => g.arc(64, 97, 7, 0, TAU), '#a5c94a', 3); // een goblin op vakantie
  },
  lucht_mot: ({ g, vorm, kl, kl2 }) => mot(g, vorm, kl, kl2, 1),
  lucht_mot2: ({ g, vorm, kl, kl2 }) => mot(g, vorm, kl, kl2, 0.45),
  lucht_lampion: ({ g, vorm, deel }) => {
    deel(() => g.rect(62, 4, 4, 26), HEX.INK, 0);
    vorm(() => g.ellipse(64, 62, 30, 36, 0, 0, TAU), '#ffb84a');
    for (const y of [44, 62, 80]) deel(() => g.rect(37, y, 54, 3), '#c2612e', 0);
    vorm(() => g.roundRect(48, 22, 32, 10, 3), '#7a4fc4');
    vorm(() => g.roundRect(48, 94, 32, 10, 3), '#7a4fc4');
  },
  lucht_top: ({ g, veel, kl, kl2 }) => {
    g.fillStyle = kl;
    g.beginPath();
    veel([
      [2, 126],
      [40, 34],
      [62, 66],
      [84, 14],
      [126, 126],
    ])();
    g.fill();
    g.fillStyle = kl2 === '#8d93a6' ? HEX.CREAM : kl2;
    for (const p of [
      [
        [84, 14],
        [96, 46],
        [86, 40],
        [78, 48],
        [71, 45],
      ],
      [
        [40, 34],
        [50, 50],
        [40, 48],
        [33, 52],
      ],
    ]) {
      g.beginPath();
      veel(p)();
      g.fill();
    }
  },
  lucht_zeppelin: ({ g, vorm, deel, veel }) => {
    vorm(
      veel([
        [8, 30],
        [26, 46],
        [26, 62],
        [8, 78],
      ]),
      HEX.KORAAL,
    );
    vorm(() => g.ellipse(68, 54, 50, 25, 0, 0, TAU), '#8d93a6');
    for (const x of [44, 68, 92]) deel(() => g.ellipse(x, 54, 5, 24, 0, 0, TAU), '#c9d2e3', 3);
    vorm(() => g.roundRect(48, 82, 40, 16, 5), '#8a5a3c');
    for (const x of [56, 67, 78]) deel(() => g.arc(x, 90, 3.6, 0, TAU), HEX.ZON, 3);
  },
  lucht_zon: ({ g, vorm }) => {
    g.fillStyle = '#ffd34a';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      g.beginPath();
      g.moveTo(64 + Math.cos(a - 0.14) * 42, 64 + Math.sin(a - 0.14) * 42);
      g.lineTo(64 + Math.cos(a) * 61, 64 + Math.sin(a) * 61);
      g.lineTo(64 + Math.cos(a + 0.14) * 42, 64 + Math.sin(a + 0.14) * 42);
      g.fill();
    }
    vorm(() => g.arc(64, 64, 34, 0, TAU), HEX.ZON, 6);
    vorm(() => g.roundRect(38, 54, 22, 13, 5), HEX.INK, 0); // zonnebril
    vorm(() => g.roundRect(68, 54, 22, 13, 5), HEX.INK, 0);
    vorm(() => g.rect(38, 54, 52, 4), HEX.INK, 0);
    g.beginPath();
    g.arc(64, 72, 12, 0.3, Math.PI - 0.3);
    g.strokeStyle = HEX.INK;
    g.lineWidth = 4;
    g.stroke();
  },
  lucht_maan: ({ g, vorm, deel }) => {
    vorm(() => g.arc(64, 64, 48, 0, TAU), '#f1ead6', 6);
    for (const [x, y, r] of [
      [40, 44, 9],
      [84, 86, 12],
      [90, 42, 6],
      [44, 90, 6],
    ])
      deel(() => g.arc(x, y, r, 0, TAU), '#d8cfb4', 0);
    // hij slaapt
    g.strokeStyle = HEX.INK;
    g.lineWidth = 4.5;
    for (const x of [50, 78]) {
      g.beginPath();
      g.arc(x, 60, 8, 0.2, Math.PI - 0.2);
      g.stroke();
    }
    deel(() => g.arc(64, 80, 5, 0, TAU), HEX.INK, 0);
  },
  lucht_tapijt: ({ g, vorm, deel, veel }) => {
    vorm(() => {
      g.moveTo(10, 78);
      g.quadraticCurveTo(38, 60, 64, 76);
      g.quadraticCurveTo(92, 92, 118, 72);
      g.lineTo(116, 86);
      g.quadraticCurveTo(92, 106, 64, 90);
      g.quadraticCurveTo(38, 74, 12, 92);
      g.closePath();
    }, HEX.KORAAL);
    vorm(() => g.arc(66, 50, 11, 0, TAU), '#c98a5a', 5);
    vorm(
      veel([
        [50, 78],
        [58, 58],
        [76, 58],
        [84, 82],
      ]),
      HEX.BLAUW,
      5,
    );
    deel(() => g.ellipse(66, 38, 14, 8, 0, 0, TAU), HEX.ZON, 4);
  },
  lucht_hand: ({ g, vorm }) => {
    // een stenen hand van een beeld dat ooit heel groot was
    for (const [x, y] of [
      [40, 34],
      [56, 20],
      [72, 22],
      [88, 34],
    ])
      vorm(() => g.roundRect(x - 7, y, 14, 60, 7), '#4a4570');
    vorm(() => g.roundRect(14, 62, 40, 14, 7), '#4a4570');
    vorm(() => g.roundRect(32, 66, 64, 56, 10), '#4a4570');
  },
};
function mot(g, vorm, kl, kl2, open) {
  const a = kl === '#c9d2e3' ? '#d9b8ff' : kl,
    b = kl2 === '#8d93a6' ? HEX.BUBBLEGUM : kl2;
  for (const k of [-1, 1]) {
    vorm(() => g.ellipse(64 + k * 26 * open, 50, 26 * open, 24, k * 0.4, 0, TAU), a);
    vorm(() => g.ellipse(64 + k * 20 * open, 82, 18 * open, 17, k * -0.4, 0, TAU), b);
  }
  vorm(() => g.roundRect(58, 40, 12, 52, 6), HEX.INK, 0);
}
