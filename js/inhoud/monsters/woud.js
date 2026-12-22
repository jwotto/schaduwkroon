// Wat er verder in het Schemerwoud rondloopt.
// Elk monster is één blok onderaan: wat hij kan, hoe hij klinkt en welke tekenfunctie erbij hoort. Zie "Zo voeg je iets toe" in de README.

import { mep, sprong, schot, cirkel, roep } from './aanvallen.js';
import {
  kopRond,
  ZON,
  INK,
  CREAM,
  MINT_D,
  GIF,
  GIF_D,
  BOT,
  GRIJS_L,
  BRUIN,
  BRUIN_D,
  PAARS_D,
  NACHT,
  NACHT_D,
  g,
  LW,
  dun,
  fijn,
  ovaal,
  rond,
  rechthoek,
  veelhoek,
  kromme,
  ster,
  vlak,
  rand,
  vul,
  binnen,
  vul2,
  lijn,
  streep,
  lijf,
  ogen,
  felleOgen,
  tanden,
  mondOpen,
  blad,
  staf,
  figuur,
  maak,
} from './verf.js';

// boomgeest: kromme, boosaardige boom met takarmen en wortelvoeten
function tekenBoomgeest(p, m) {
  lijf(m, { hup: 3, wieg: 0.05, duik: 6, kantel: 0.1 }, () => {
    if (p.rug) {
      g.translate(256, 0);
      g.scale(-1, 1);
    }
    g.translate(128, 240);
    g.scale(0.9, 0.9);
    g.translate(-132, -240);
    const klauw = (x, y, hoek) => {
      for (const da of [-0.6, 0, 0.6])
        lijn(
          [
            [x, y],
            [x + 16 * Math.cos(hoek + da), y + 16 * Math.sin(hoek + da)],
          ],
          BRUIN_D,
          3,
          false,
        );
    };
    for (const [k, b] of [
      [-1, 52],
      [1, 54],
      [-1, 24],
      [1, 26],
    ]) {
      // wortels
      const til = b > 30 ? Math.max(0, k * m.s) * 9 : Math.max(0, -k * m.s) * 6;
      lijn(
        [
          [124 + k * 12, 204],
          [124 + k * b * 0.6, 222 - til],
          [124 + k * b, 236 - til],
        ],
        BRUIN_D,
        b > 30 ? 9 : 7,
      );
    }
    kopRond(130, 114, 42, 40);
    // takken op de kruin (dood hout, een paar blaadjes)
    for (const [a, b, c] of [
      [
        [110, 66],
        [96, 38],
        [78, 30],
      ],
      [
        [101, 46],
        [104, 26],
        [100, 14],
      ],
      [
        [138, 62],
        [152, 36],
        [172, 28],
      ],
      [
        [150, 42],
        [150, 24],
        [156, 14],
      ],
      [
        [124, 60],
        [124, 40],
        [130, 28],
      ],
    ])
      lijn([a, b, c], BRUIN_D, 5);
    blad(80, 30, -1.2 + 0.1 * m.ad, 0.8);
    blad(172, 28, 1.0 - 0.1 * m.ad, 0.8);
    blad(131, 28, 0.3, 0.7, GIF_D);
    // linkerarm
    lijn(
      [
        [98, 132],
        [68, 120],
        [50, 152 + 6 * m.s],
      ],
      BRUIN,
      10,
    );
    klauw(50, 152 + 6 * m.s, 1.9);
    // stam, krom gegroeid
    const stam = kromme([
      [96, 238],
      [98, 190],
      [86, 140],
      [96, 84],
      [120, 56],
      [150, 60],
      [168, 96],
      [158, 150],
      [164, 200],
      [160, 238],
      [128, 244],
    ]);
    vul2(BRUIN, BRUIN_D, stam, -8, -4);
    binnen(stam, () => {
      vlak(MINT_D, ovaal(92, 112, 14, 22));
      for (const [x, y] of [
        [146, 176],
        [112, 196],
        [150, 214],
      ])
        streep(
          [
            [x, y],
            [x + 3, y + 16],
          ],
          dun(),
          BRUIN_D,
          false,
        );
    }); // mos en bast
    rand(stam);
    if (!p.rug) {
      // gezicht: holle, schuine ogen met een gifgroene gloed, gekartelde mond
      for (const k of [-1, 1]) {
        vul(
          INK,
          veelhoek([
            [128 + k * 6, 112],
            [128 + k * 30, 94],
            [128 + k * 28, 116],
            [128 + k * 12, 122],
          ]),
          dun(),
        );
        if (!m.dicht) vlak(GIF, rond(128 + k * 20, 110, 4.5));
      }
      const open_ = 8 + 16 * m.slag + 6 * m.terug;
      vul(
        INK,
        veelhoek([
          [104, 142],
          [114, 136],
          [122, 144],
          [130, 136],
          [138, 144],
          [146, 136],
          [154, 142],
          [146, 142 + open_],
          [138, 136 + open_],
          [130, 144 + open_],
          [122, 136 + open_],
          [114, 144 + open_],
        ]),
        dun(),
      );
    } else vul(INK, ovaal(126, 130, 10, 14), dun()); // knoestgat
    // rechterarm: haalt hoog uit en ramt omlaag
    const a = 0.5 - 1.9 * m.terug + 0.25 * m.slag + 0.08 * m.ad,
      L = 62 + 8 * m.slag;
    const el = [156 + 34 * Math.cos(a - 0.5), 130 + 34 * Math.sin(a - 0.5)],
      hand = [156 + L * Math.cos(a), 130 + L * Math.sin(a)];
    lijn([[156, 130], el, hand], BRUIN, 10);
    klauw(hand[0], hand[1], a + 0.3);
    blad(el[0], el[1], a - 1.6, 0.7);
  });
}

// heks: moerasheks met punthoed en staf
function tekenHeks(p, m) {
  const gloed = 1 + 0.15 * m.ad + 0.6 * m.slag;
  figuur(
    p,
    m,
    {
      cx: 118,
      kopR: 25,
      kopY: 100,
      schY: 134,
      schB: 26,
      heupY: 190,
      heupB: 18,
      armL: 42,
      armDik: 9,
      huid: '#b5cf7c',
      gewaad: PAARS_D,
      gewaad2: NACHT,
      zoom: 44,
      rafel: true,
      schoen: NACHT_D,
      mouw: PAARS_D,
      arm: 0.75,
      armTerug: -0.3,
      armSlag: 0.2,
      wapen: -1.5,
      wapenTerug: -1.9,
      wapenSlag: -1.15,
      wieg: 0.03,
      duik: 5,
    },
    {
      romp: P => {
        streep(
          [
            [P.cx - 24, P.heupY - 8],
            [P.cx + 24, P.heupY - 8],
          ],
          LW * 0.8,
          INK,
          false,
        );
        if (!P.rug) vul(GIF, rond(P.cx + 14, P.heupY + 6, 7), dun());
      }, // riem met een flesje gif
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        for (const k of [-1, 1])
          vul(
            GRIJS_L,
            kromme([
              [x + k * r * 0.5, y - r * 0.6],
              [x + k * r * 1.25, y - r * 0.3],
              [x + k * (r * 1.35 + 3 * m.s), y + r * 1.3],
              [x + k * r * 0.7, y + r * 0.9],
            ]),
          ); // grijs haar
        if (P.rug)
          vul(
            GRIJS_L,
            kromme([
              [x - r, y - r * 0.6],
              [x + r, y - r * 0.6],
              [x + r * 1.1, y + r * 1.2],
              [x, y + r * 1.5],
              [x - r * 1.1, y + r * 1.2],
            ]),
          );
        else {
          vul2(
            '#b5cf7c',
            '#8fae58',
            kromme([
              [x - r, y - r * 0.6],
              [x + r, y - r * 0.6],
              [x + r * 0.9, y + r * 0.5],
              [x + 4, y + r * 1.35],
              [x - r * 0.9, y + r * 0.5],
            ]),
            -4,
            -4,
          ); // spitse kin
          felleOgen(x, y - r * 0.1, r * 0.42, r * 0.26, m, ZON);
          if (!m.au)
            for (const k of [-1, 1])
              streep(
                [
                  [x + k * r * 0.75, y - r * 0.5],
                  [x + k * r * 0.15, y - r * 0.22],
                ],
                LW * 0.8,
                INK,
                false,
              );
          if (m.slag > 0.3) mondOpen(x - 2, y + r * 0.62, 8, 7, false);
          else
            streep(
              [
                [x - r * 0.4, y + r * 0.55],
                [x - 2, y + r * 0.72],
                [x + r * 0.3, y + r * 0.5],
              ],
              dun(),
            );
          vul2(
            '#b5cf7c',
            '#8fae58',
            kromme([
              [x - 3, y - r * 0.1],
              [x + 20, y + r * 0.2],
              [x + 16, y + r * 0.42],
              [x - 4, y + r * 0.32],
            ]),
            -2,
            -3,
            dun(),
          );
          vlak(INK, rond(x + 10, y + r * 0.12, 2)); // haakneus met wrat
        }
        // punthoed met geknikte punt en gesp
        vul(
          NACHT,
          veelhoek([
            [x - r * 0.95, y - r * 0.62],
            [x - 4, y - r * 2.2],
            [x + 16 + 4 * m.s, y - r * 2.95],
            [x + 8, y - r * 2.1],
            [x + r * 0.95, y - r * 0.62],
          ]),
        );
        vul2(NACHT, NACHT_D, ovaal(x, y - r * 0.62, r * 1.7, r * 0.34), -3, -3);
        if (!P.rug) vul(ZON, rechthoek(x - 6, y - r * 1.2, 12, 9, 2), dun());
      },
      wapen: () => {
        // kromme staf met een gifgroene bol
        staf(58, BRUIN, 40);
        if (m.slag > 0.1) vul(ZON, ster(64, 0, 11, 12 + 10 * m.slag, 8, p.aanval * 9), dun());
        vul(
          BRUIN,
          kromme([
            [50, -8],
            [66, -14],
            [78, 0],
            [66, 14],
            [50, 8],
            [60, 0],
          ]),
          dun(),
        );
        vul(GIF, rond(64, 0, 8 * gloed), dun());
        vlak(CREAM, rond(61, -3, 2.5));
      },
    },
  );
}
// slijm: groen slijm met een bot erin, stuitert
function tekenSlijm(p, m) {
  const lucht = m.hup,
    plat = Math.max(0, m.c * m.c - 0.6) * 0.5; // in de lucht uitgerekt, bij de landing plat
  g.save();
  g.translate(128 + 14 * (m.slag - 0.4 * m.terug), 240 - 30 * lucht);
  g.scale(
    (1 - 0.12 * lucht + 0.3 * plat + 0.14 * m.pijn + 0.12 * m.terug - 0.1 * m.slag) * (1 + 0.02 * m.ad),
    (1 + 0.16 * lucht - 0.3 * plat - 0.2 * m.pijn - 0.16 * m.terug + 0.2 * m.slag) * (1 - 0.03 * m.ad),
  );
  g.translate(-128, -240);
  const blob = kromme([
    [52, 242],
    [44, 196],
    [70, 144],
    [128, 124],
    [186, 144],
    [212, 196],
    [204, 242],
    [128, 246],
  ]);
  vul2(GIF, GIF_D, blob, -8, -8);
  binnen(blob, () => {
    lijn(
      [
        [150, 196],
        [176, 214],
      ],
      BOT,
      6,
      false,
    );
    for (const [x, y] of [
      [148, 192],
      [152, 199],
      [174, 211],
      [179, 217],
    ])
      vul(BOT, rond(x, y, 4.5), fijn()); // bot dat erin drijft
    vlak(CREAM, ovaal(84, 164, 9, 15, 0.5));
  });
  rand(blob);
  for (const [x, h] of [
    [60, 10],
    [196, 8],
  ])
    vul(GIF, ovaal(x, 236 - h, 7, 9), dun()); // druppels
  if (!p.rug) {
    ogen(118, 176, 22, 11, m, { boos: 1.3, ky: 0.2 });
    if (m.slag > 0.2) {
      mondOpen(118, 212, 20, 6 + 10 * m.slag, false);
      tanden(104, 132, 206, 7, 3);
    } else
      streep(
        [
          [98, 208],
          [106, 214],
          [114, 208],
          [122, 214],
          [130, 208],
          [138, 214],
        ],
        dun(),
        INK,
        false,
      );
  }
  g.restore();
}

// ------------------------------------------------------------------ de monsters
export const WOUD = {
  boomgeest: {
    naam: 'Boosaardige ent',
    hp: 1.8,
    dmg: 1.2,
    snel: 3,
    r: 1.1,
    hoog: 2.7,
    aanval: [mep({ r: 3.2, wind: 0.8, f: 1.3 }), cirkel({ naam: 'wortels', n: 3, cd: 9, vast: 1.5 })],
    buit: 'plant',
    stem: 'mKreun',
    tekening: maak(2.8, 2.8, tekenBoomgeest),
  },
  heks: {
    naam: 'Moerasheks',
    hp: 0.9,
    dmg: 1.1,
    snel: 3.8,
    r: 0.7,
    hoog: 2.1,
    afstand: 14,
    aanval: [
      schot({ soort: 'gif', snel: 14 }),
      cirkel({ n: 2, cd: 8, naam: 'gifplas', plas: 4 }),
      roep({ wat: 'gifspin', n: 2, cd: 22 }),
    ],
    buit: 'mens',
    stem: 'mGil',
    tekening: maak(2.2, 2.2, tekenHeks, 0.9),
  },
  slijm: {
    naam: 'Groen slijm',
    hp: 1.1,
    dmg: 0.9,
    snel: 3.4,
    r: 0.8,
    hoog: 1.3,
    aanval: [sprong({ cd: 3, bereik: [2, 9], r: 2.4, plas: 3 })],
    buit: 'slijm',
    splits: 'slijmpje',
    stem: 'mBlub',
    trekjes: ['springt'],
    tekening: maak(1.6, 1.6, tekenSlijm, 0.92),
  },
  slijmpje: {
    naam: 'Slijmpje',
    hp: 0.4,
    dmg: 0.7,
    snel: 4.4,
    r: 0.5,
    hoog: 0.8,
    plaatje: 'slijm',
    schaal: 0.6,
    aanval: [sprong({ cd: 2.6, bereik: [2, 8], r: 1.8 })],
    buit: 'niets',
    stem: 'mBlub',
    trekjes: ['springt'],
  },
};
