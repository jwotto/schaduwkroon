// De dieren in het weitje: ze vechten niet, ze lopen weg.
// Elk monster is één blok onderaan: wat hij kan, hoe hij klinkt en welke tekenfunctie erbij hoort. Zie "Zo voeg je iets toe" in de README.

import {
  kopRond,
  KORAAL,
  ZON,
  BUBBLEGUM,
  INK,
  CREAM,
  ZON_D,
  ROZE_D,
  BOT,
  BOT_D,
  GRIJS_L,
  ZWART,
  ZWART_D,
  BRUIN,
  BRUIN_D,
  LW,
  dun,
  fijn,
  ovaal,
  rond,
  veelhoek,
  kromme,
  vlak,
  rand,
  vul,
  binnen,
  vul2,
  lijn,
  streep,
  om,
  lijf,
  oog,
  viervoeter,
  achterDier,
  maak,
} from './verf.js';

// kip: scharrelt, pikt
function tekenKip(p, m) {
  lijf(m, { hup: 4, duik: 8, kantel: 0.12 }, () => {
    const poten = xs =>
      xs.forEach((x, i) => {
        const k = i ? 1 : -1,
          til = Math.max(0, k * m.s) * 10,
          vx = x + 8 * m.s * k;
        lijn(
          [
            [x, 212],
            [vx, 234 - til],
          ],
          ZON_D,
          4,
          false,
        );
        streep(
          [
            [vx - 6, 237 - til],
            [vx, 234 - til],
            [vx + 8, 237 - til],
          ],
          4,
          INK,
          false,
        );
      });
    if (p.rug) {
      poten([112, 144]);
      kopRond(128, 118, 24, 28);
      vul(
        KORAAL,
        kromme([
          [118, 116],
          [122, 98],
          [128, 108],
          [134, 96],
          [138, 116],
        ]),
      );
      vul2(CREAM, BOT_D, rond(128, 128, 20), -4, -4);
      vul2(CREAM, BOT_D, ovaal(128, 184, 46, 42), -6, -6);
      vul(
        BOT,
        veelhoek([
          [106, 176],
          [100, 132],
          [116, 150],
          [128, 124],
          [140, 150],
          [156, 132],
          [150, 176],
        ]),
      ); // staartveren
      return;
    }
    poten([104, 132]);
    vul(
      BOT,
      veelhoek([
        [80, 176],
        [40, 134],
        [58, 168],
        [34, 166],
        [56, 188],
        [40, 198],
        [78, 202],
      ]),
    ); // staart
    vul2(
      CREAM,
      BOT_D,
      kromme([
        [70, 198],
        [76, 160],
        [112, 148],
        [150, 152],
        [170, 182],
        [156, 218],
        [110, 228],
        [78, 218],
      ]),
      -6,
      -6,
    );
    vul(
      BOT,
      kromme([
        [94, 182],
        [130, 172],
        [144, 194],
        [118, 208],
        [96, 200],
      ]),
      dun(),
    ); // vleugel
    om(152, 176, 0.9 * m.slag - 0.3 * m.terug + 0.12 * m.hup, 1, 1, () => {
      kopRond(172, 132, 28, 28);
      lijn(
        [
          [150, 172],
          [170, 138],
        ],
        CREAM,
        15,
        false,
      );
      vul(
        KORAAL,
        kromme([
          [158, 118],
          [160, 98],
          [168, 110],
          [174, 96],
          [180, 112],
          [188, 104],
          [186, 122],
        ]),
      ); // kam
      vul(
        ZON,
        veelhoek([
          [186, 122],
          [208, 131],
          [186, 138],
        ]),
      ); // snavel
      vul2(CREAM, BOT_D, rond(172, 128, 17), -4, -4);
      vul(KORAAL, ovaal(184, 146, 5, 8), dun());
      if (m.dicht)
        streep(
          [
            [172, 124],
            [180, 124],
          ],
          dun(),
          INK,
          false,
        );
      else vlak(INK, rond(176, 124, 3.2));
    });
  });
}
// stip-oog voor de boerderijdieren (zoals de kip): zwart kraaltje met een lichtje, of een streepje bij knipperen
function kraal(x, y, r, m, kl = INK) {
  if (m.dicht)
    streep(
      [
        [x - r * 1.1, y],
        [x, y + r * 0.5],
        [x + r * 1.1, y],
      ],
      dun(),
      kl,
    );
  else {
    vlak(INK, rond(x, y, r));
    vlak(CREAM, rond(x - r * 0.35, y - r * 0.35, r * 0.34));
  }
}
// varken: roze en rond, krulstaart, modderplek op de bil
function tekenVarken(p, m) {
  const V = BUBBLEGUM,
    VD = ROZE_D,
    SNUIT = '#f58fb5',
    krul = 3 * m.ad;
  if (p.rug) {
    const bol = ovaal(128, 184, 54, 42);
    achterDier(
      p,
      m,
      { kl: V, kl2: VD, by: 184, bb: 54, bh: 42, pootDik: 11, hoef: BRUIN_D, hup: 4 },
      {
        kop: () => {
          for (const k of [-1, 1])
            vul(
              V,
              veelhoek([
                [128 + k * 12, 132],
                [128 + k * 40, 106 + 4 * m.hup],
                [128 + k * 36, 144],
              ]),
            );
          vul2(V, VD, rond(128, 144, 27), -4, -4);
        },
        lijf: () => {
          binnen(bol, () => {
            vlak(
              BRUIN,
              kromme([
                [146, 204],
                [164, 190],
                [186, 200],
                [182, 226],
                [154, 230],
              ]),
            );
            vlak(BRUIN, rond(138, 196, 4));
          });
          rand(bol);
        },
        staart: () =>
          lijn(
            [
              [128, 176],
              [144, 168 - krul],
              [140, 152],
              [124, 156],
              [132, 170 - krul],
            ],
            VD,
            4,
          ),
      },
    );
    return;
  }
  const pad = kromme([
    [46, 176],
    [54, 128],
    [110, 110],
    [170, 116],
    [200, 150],
    [192, 202],
    [130, 218],
    [60, 210],
  ]);
  viervoeter(
    p,
    m,
    {
      x0: 78,
      x1: 178,
      buikY: 212,
      kl: V,
      kl2: VD,
      pootDik: 11,
      hoef: BRUIN_D,
      schaal: 0.9,
      dx: -10,
      duik: 4,
      hup: 4,
      kantel: 0.04,
      stap: 11,
      til: 7,
      lijf: pad,
    },
    {
      staart: () =>
        lijn(
          [
            [52, 158],
            [34, 154 - krul],
            [32, 136],
            [46, 134],
            [46, 148 - krul],
          ],
          VD,
          4,
        ),
      lijf: () => {
        binnen(pad, () => {
          vlak(
            BRUIN,
            kromme([
              [60, 186],
              [78, 170],
              [104, 182],
              [108, 206],
              [84, 222],
              [58, 212],
            ]),
          );
          vlak(BRUIN, rond(120, 198, 5));
          vlak(BRUIN, rond(112, 174, 3.5));
        });
        rand(pad);
      },
      kop: () =>
        om(182, 160, 0.25 * m.slag + 0.12 * m.pijn + 0.05 * m.s, 1, 1, () => {
          vul(
            VD,
            veelhoek([
              [194, 132],
              [212, 102],
              [220, 136],
            ]),
          ); // verre oor
          vul2(V, VD, rond(194, 158, 35), -5, -5);
          vlak(VD, rond(190, 172, 6)); // blos
          streep([
            [200, 178],
            [208, 185],
            [217, 183],
          ]); // lachje
          vul(
            V,
            kromme([
              [212, 154],
              [238, 154],
              [248, 168],
              [240, 184],
              [216, 186],
              [206, 170],
            ]),
          ); // snuit
          vul(SNUIT, ovaal(244, 169, 7, 11.5));
          vlak(INK, rond(244, 165, 1.8));
          vlak(INK, rond(244, 173, 1.8));
          vul(
            V,
            kromme([
              [160, 136],
              [164, 102],
              [190, 116],
              [190, 140 + 4 * m.hup],
              [174, 146],
            ]),
          ); // flapoor
          kraal(206, 144, 5, m);
        }),
    },
  );
}
// wol: een wolk van bolletjes met één rand eromheen en een schaduwkant. cs = [[x, y, r], ...]
function wol(cs, kl = CREAM, kl2 = BOT_D) {
  for (const [x, y, r] of cs) rand(rond(x, y, r), LW * 2);
  for (const [x, y, r] of cs) vlak(kl2, rond(x, y, r));
  for (const [x, y, r] of cs) vlak(kl, rond(x - 4, y - 4, r - 4));
}
const krulletje = (x, y, r = 7) =>
  streep(
    [
      [x - r, y],
      [x - r * 0.3, y + r * 0.8],
      [x + r * 0.6, y + r * 0.2],
      [x + r, y - r * 0.5],
    ],
    fijn(),
    BOT_D,
  );
// schaap: bol van wol op dunne zwarte pootjes, zwart koppie
function tekenSchaap(p, m) {
  if (p.rug) {
    achterDier(
      p,
      m,
      { kl: ZWART, kl2: ZWART, by: 176, bb: 40, bh: 34, pootDik: 7, hoef: ZWART_D, hup: 5 },
      {
        kop: () => {
          for (const k of [-1, 1]) vul(ZWART, ovaal(128 + k * 30, 122 + 3 * m.hup, 15, 7, k * -0.35));
          vul(ZWART, rond(128, 122, 20));
          wol([
            [116, 108, 12],
            [140, 108, 12],
            [128, 102, 13],
          ]);
        },
        lijf: () => {
          wol([
            [86, 176, 24],
            [96, 148, 24],
            [128, 138, 26],
            [160, 148, 24],
            [170, 176, 24],
            [156, 200, 24],
            [128, 206, 24],
            [100, 200, 24],
            [128, 172, 38],
          ]);
          for (const [x, y] of [
            [104, 160],
            [150, 164],
            [112, 192],
            [146, 196],
          ])
            krulletje(x, y);
        },
        staart: () =>
          vul2(
            CREAM,
            BOT_D,
            kromme([
              [116, 176],
              [128, 166],
              [140, 176],
              [136, 198 + 2 * m.ad],
              [128, 206 + 2 * m.ad],
              [120, 198 + 2 * m.ad],
            ]),
            -3,
            -3,
          ),
      },
    );
    return;
  }
  viervoeter(
    p,
    m,
    {
      x0: 86,
      x1: 172,
      buikY: 204,
      kl: ZWART,
      kl2: ZWART_D,
      pootDik: 7,
      hoef: ZWART_D,
      schaal: 0.9,
      dx: -12,
      duik: 4,
      hup: 6,
      kantel: 0.04,
      stap: 12,
      til: 8,
      lijf: ovaal(126, 166, 52, 30),
    },
    {
      lijf: () => {
        wol([[52, 158 + 2 * m.ad, 11]]); // staartje
        wol([
          [70, 168, 25],
          [84, 140, 26],
          [114, 126, 28],
          [148, 128, 27],
          [174, 146, 26],
          [180, 174, 24],
          [156, 190, 26],
          [124, 196, 26],
          [92, 192, 26],
          [124, 162, 42],
        ]);
        for (const [x, y] of [
          [92, 156],
          [126, 144],
          [160, 158],
          [108, 184],
          [146, 182],
        ])
          krulletje(x, y);
      },
      kop: () =>
        om(186, 150, 0.3 * m.slag + 0.12 * m.pijn + 0.05 * m.s, 1, 1, () => {
          vul(ZWART_D, ovaal(222, 136 + 3 * m.hup, 14, 6, 0.4)); // verre oor
          vul2(
            ZWART,
            ZWART_D,
            kromme([
              [186, 150],
              [190, 124],
              [214, 122],
              [226, 146],
              [228, 176],
              [210, 186],
              [196, 176],
            ]),
            -4,
            -4,
          );
          vul(ZWART, ovaal(182, 142 + 3 * m.hup, 15, 7, -0.45)); // oor
          wol([
            [194, 124, 12],
            [208, 120, 12],
            [200, 112, 11],
          ]); // kuif
          vul(BUBBLEGUM, ovaal(218, 172, 6, 4), fijn()); // neus
          streep(
            [
              [208, 180],
              [216, 183],
              [222, 179],
            ],
            fijn(),
            GRIJS_L,
          );
          for (const [x, r] of [
            [204, 6],
            [220, 5],
          ])
            oog(x, 148, r, { dicht: m.dicht, au: m.au, kant: 1, kx: 0.5, lijn: CREAM });
        }),
    },
  );
}
// koe: zwart-wit gevlekt, roze uier, hoorntjes en een bel om de nek
function tekenKoe(p, m) {
  const zwiep = 6 * m.s + 3 * m.ad;
  if (p.rug) {
    const bol = ovaal(128, 160, 50, 46);
    achterDier(
      p,
      m,
      { kl: CREAM, kl2: BOT_D, by: 160, bb: 50, bh: 46, pootDik: 10, hoef: ZWART_D, hup: 4 },
      {
        kop: () => {
          for (const k of [-1, 1]) {
            vul(
              BOT,
              veelhoek([
                [128 + k * 8, 88],
                [128 + k * 24, 66],
                [128 + k * 20, 92],
              ]),
            );
            vul(ZWART, ovaal(128 + k * 30, 100 + 3 * m.hup, 14, 7, k * -0.3));
          }
          const kop = rond(128, 104, 24);
          vul2(CREAM, BOT_D, kop, -4, -4);
          binnen(kop, () => vlak(ZWART, rond(142, 92, 14)));
          rand(kop);
        },
        lijf: () => {
          binnen(bol, () => {
            vlak(
              ZWART,
              kromme([
                [76, 130],
                [104, 112],
                [120, 140],
                [102, 164],
                [76, 160],
              ]),
            );
            vlak(
              ZWART,
              kromme([
                [140, 164],
                [168, 150],
                [182, 176],
                [164, 200],
                [140, 192],
              ]),
            );
            vlak(ZWART, rond(152, 124, 9));
          });
          rand(bol);
          for (const k of [-1, 1])
            lijn(
              [
                [128 + k * 8, 208],
                [128 + k * 9, 218],
              ],
              BUBBLEGUM,
              4,
              false,
            ); // spenen
          vul2(BUBBLEGUM, ROZE_D, ovaal(128, 202, 19, 13), -3, -3); // uier
        },
        staart: () => {
          lijn(
            [
              [128, 126],
              [138 + zwiep * 0.5, 150],
              [144 + zwiep, 176],
            ],
            CREAM,
            3,
          );
          vul(ZWART, ovaal(144 + zwiep, 184, 6, 10));
        },
      },
    );
    return;
  }
  const pad = kromme([
    [48, 170],
    [50, 120],
    [108, 110],
    [176, 112],
    [204, 140],
    [198, 190],
    [130, 198],
    [58, 194],
  ]);
  viervoeter(
    p,
    m,
    {
      x0: 74,
      x1: 182,
      buikY: 192,
      kl: CREAM,
      kl2: BOT_D,
      pootDik: 10,
      hoef: ZWART_D,
      schaal: 0.9,
      dx: -12,
      duik: 4,
      hup: 4,
      kantel: 0.03,
      stap: 13,
      til: 7,
      lijf: pad,
    },
    {
      staart: () => {
        lijn(
          [
            [54, 134],
            [38, 150],
            [36 - zwiep, 182],
          ],
          CREAM,
          4,
        );
        vul(ZWART, ovaal(36 - zwiep, 190, 6, 10));
        for (const x of [104, 118])
          lijn(
            [
              [x, 204],
              [x + 1, 214],
            ],
            BUBBLEGUM,
            4,
            false,
          ); // spenen
        vul2(
          BUBBLEGUM,
          ROZE_D,
          kromme([
            [90, 184],
            [130, 184],
            [134, 202],
            [112, 212],
            [92, 204],
          ]),
          -3,
          -3,
        ); // uier
      },
      lijf: () => {
        binnen(pad, () => {
          vlak(
            ZWART,
            kromme([
              [56, 112],
              [100, 104],
              [112, 138],
              [84, 156],
              [54, 146],
            ]),
          );
          vlak(
            ZWART,
            kromme([
              [132, 152],
              [164, 142],
              [180, 166],
              [158, 190],
              [130, 180],
            ]),
          );
          vlak(ZWART, rond(142, 118, 11));
          vlak(ZWART, rond(112, 178, 6));
        });
        rand(pad);
      },
      kop: () =>
        om(186, 140, 0.25 * m.slag + 0.12 * m.pijn + 0.04 * m.s, 1, 1, () => {
          vul(ZWART_D, ovaal(238, 106 + 3 * m.hup, 13, 6, 0.35)); // verre oor
          vul(
            BOT,
            veelhoek([
              [190, 100],
              [184, 74],
              [202, 94],
            ]),
          );
          vul(
            BOT,
            veelhoek([
              [214, 94],
              [228, 72],
              [226, 100],
            ]),
          ); // hoorns
          const kop = kromme([
            [174, 132],
            [182, 96],
            [212, 90],
            [236, 104],
            [236, 140],
            [212, 160],
            [184, 156],
          ]);
          vul2(CREAM, BOT_D, kop, -5, -5);
          binnen(kop, () =>
            vlak(
              ZWART,
              kromme([
                [176, 96],
                [204, 88],
                [212, 116],
                [196, 134],
                [172, 124],
              ]),
            ),
          );
          rand(kop);
          vul(ZWART, ovaal(172, 110 + 3 * m.hup, 14, 7, -0.4)); // oor
          vul2(BUBBLEGUM, ROZE_D, ovaal(222, 150, 22, 15), -3, -3); // snuit
          vlak(INK, ovaal(214, 146, 2.5, 3.5));
          vlak(INK, ovaal(230, 146, 2.5, 3.5));
          streep(
            [
              [212, 156],
              [222, 160],
              [232, 156],
            ],
            fijn(),
          );
          oog(198, 116, 6.5, { dicht: m.dicht, au: m.au, kant: 1, kx: 0.5, lijn: CREAM });
          oog(222, 118, 5.5, { dicht: m.dicht, au: m.au, kant: 1, kx: 0.5 });
          streep(
            [
              [176, 150],
              [184, 166],
              [196, 170],
            ],
            5,
            KORAAL,
          ); // halsband
          om(192, 168, 0.3 * m.s + 0.08 * m.ad, 1, 1, () => {
            vul(
              ZON,
              veelhoek([
                [186, 168],
                [198, 168],
                [204, 186],
                [180, 186],
              ]),
            );
            vlak(INK, rond(192, 189, 3.2));
          }); // bel
        }),
    },
  );
}

// ------------------------------------------------------------------ de monsters
export const BOERDERIJ = {
  kip: {
    naam: 'Kip',
    hp: 0.05,
    dmg: 0,
    snel: 4,
    r: 0.4,
    hoog: 0.8,
    dier: true,
    aanval: [],
    buit: 'niets',
    stem: 'mKakel',
    tekening: maak(0.9, 0.9, tekenKip),
  },
  varken: {
    naam: 'Varken',
    hp: 0.3,
    dmg: 0,
    snel: 3,
    r: 0.6,
    hoog: 1,
    dier: true,
    aanval: [],
    buit: 'niets',
    stem: 'mKnor',
    tekening: maak(1.5, 1.5, tekenVarken),
  },
  schaap: {
    naam: 'Schaap',
    hp: 0.3,
    dmg: 0,
    snel: 3.2,
    r: 0.6,
    hoog: 1.1,
    dier: true,
    aanval: [],
    buit: 'niets',
    stem: 'mBlaat',
    tekening: maak(1.5, 1.5, tekenSchaap),
  },
  koe: {
    naam: 'Koe',
    hp: 0.6,
    dmg: 0,
    snel: 2,
    r: 0.9,
    hoog: 1.7,
    dier: true,
    aanval: [],
    buit: 'niets',
    stem: 'mLoei',
    tekening: maak(2.4, 2.4, tekenKoe),
  },
};
