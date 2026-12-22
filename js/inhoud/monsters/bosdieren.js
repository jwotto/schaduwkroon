// De dieren van het bos en de kelders.
// Elk monster is één blok onderaan: wat hij kan, hoe hij klinkt en welke tekenfunctie erbij hoort. Zie "Zo voeg je iets toe" in de README.

import { mep, sprong, storm } from './aanvallen.js';
import {
  kopRond,
  KORAAL,
  ZON,
  BUBBLEGUM,
  INK,
  CREAM,
  BOT_D,
  GRIJS,
  GRIJS_D,
  GRIJS_L,
  BRUIN,
  BRUIN_D,
  PAARS,
  PAARS_D,
  NACHT,
  NACHT_D,
  ROOD_D,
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
  vul,
  binnen,
  vul2,
  lijn,
  streep,
  om,
  oog,
  frons,
  felOog,
  felleOgen,
  tanden,
  slagtand,
  mondOpen,
  viervoeter,
  achterDier,
  leerVleugel,
  maak,
} from './verf.js';

// ================================================================== Gebied 1: de groene heuvels

// wolf en schemerwolf: grommend, tanden bloot, rugharen overeind. K: vacht, donker, buik, gloei (kleur van gloeiende ogen), manen
function wolfDier(p, m, K) {
  if (p.rug) {
    achterDier(
      p,
      m,
      { kl: K.vacht, kl2: K.donker, by: 180, bb: 40, bh: 38, pootDik: 12 },
      {
        kop: () => {
          for (const k of [-1, 1])
            vul(
              K.vacht,
              veelhoek([
                [128 + k * 8, 106],
                [128 + k * 27, 68],
                [128 + k * 31, 114],
              ]),
            );
          vul(K.manen, ster(128, 126, 30, 39, 9, 0.2));
          vul2(K.vacht, K.donker, rond(128, 124, 29));
        },
        staart: () =>
          om(128, 168, 0.12 * m.ad + 0.3 * m.s, 1, 1, () =>
            vul2(
              K.vacht,
              K.donker,
              kromme([
                [118, 164],
                [110, 200],
                [122, 230],
                [136, 226],
                [144, 198],
                [138, 164],
              ]),
              -4,
              -4,
            ),
          ),
        lijf: () =>
          vul(
            K.manen,
            veelhoek([
              [112, 150],
              [118, 136],
              [124, 148],
              [128, 134],
              [133, 148],
              [139, 136],
              [144, 150],
            ]),
            dun(),
          ),
      },
    );
    return;
  }
  const pad = kromme([
    [58, 172],
    [68, 140],
    [124, 134],
    [178, 132],
    [206, 160],
    [192, 200],
    [130, 206],
    [74, 200],
  ]);
  viervoeter(
    p,
    m,
    { x0: 78, x1: 186, buikY: 200, kl: K.vacht, kl2: K.donker, pootDik: 12, schaal: 0.84, dx: -9, duik: 8, lijf: pad },
    {
      staart: () => {
        om(70, 165, 0.12 * m.ad - 0.12 * m.terug, 1, 1, () =>
          vul2(
            K.vacht,
            K.donker,
            kromme([
              [72, 172],
              [40, 176],
              [16, 152],
              [20, 116],
              [42, 120],
              [54, 144],
              [78, 150],
            ]),
          ),
        );
        vul(
          K.manen,
          veelhoek([
            [84, 146],
            [92, 122],
            [104, 138],
            [114, 116],
            [126, 134],
            [138, 112],
            [148, 132],
            [162, 110],
            [170, 138],
          ]),
        ); // rugharen overeind
      },
      lijf: () => binnen(pad, () => vlak(K.buik, ovaal(140, 213, 54, 14))),
      kop: () =>
        om(182, 150, -0.55 * m.terug + 0.2 * m.slag + 0.15 * m.pijn, 1, 1, () => {
          const bek = 0.14 + 0.5 * m.slag + 0.3 * m.terug;
          vul(
            K.vacht,
            veelhoek([
              [174, 104],
              [166, 62],
              [194, 90],
            ]),
          );
          vul(
            K.vacht,
            veelhoek([
              [194, 96],
              [204, 58],
              [217, 98],
            ]),
          ); // oren
          vul(
            K.vacht,
            veelhoek([
              [170, 122],
              [152, 142],
              [176, 140],
              [166, 160],
              [194, 150],
            ]),
          ); // wangharen
          vul2(K.vacht, K.donker, rond(196, 118, 29), -5, -5);
          vul(
            ROOD_D,
            veelhoek([
              [208, 124],
              [244, 124],
              [240, 130 + bek * 22],
              [210, 134 + bek * 8],
            ]),
            dun(),
          ); // bek van binnen
          om(208, 130, bek, 1, 1, () => {
            vul(
              K.buik,
              kromme([
                [202, 126],
                [246, 130],
                [242, 141],
                [208, 144],
              ]),
            );
            tanden(222, 242, 130, -6, 2);
          }); // onderkaak
          vul(
            K.vacht,
            kromme([
              [204, 100],
              [234, 105],
              [253, 116],
              [248, 129],
              [214, 131],
              [200, 124],
            ]),
          ); // snuit
          tanden(216, 246, 128, 8, 4);
          vul(INK, rond(249, 115, 6), 0);
          streep(
            [
              [220, 106],
              [226, 112],
            ],
            fijn(),
          );
          streep(
            [
              [228, 107],
              [233, 113],
            ],
            fijn(),
          ); // rimpels van het grommen
          if (K.gloei) felOog(205, 107, 9, 1, m, K.gloei, false);
          else {
            oog(205, 109, 7, { dicht: m.dicht, au: m.au, kant: 1, kx: 0.4, wit: ZON });
            if (!m.au) frons(205, 109, 7, 1, 1.3, LW);
          }
        }),
    },
  );
}
const tekenWolf = (p, m) => wolfDier(p, m, { vacht: GRIJS, donker: GRIJS_D, buik: GRIJS_L, manen: GRIJS_D });

// everzwijn: log, borstelige rug, slagtanden, gaat er met de kop omlaag vandoor
function tekenEverzwijn(p, m) {
  if (p.rug) {
    achterDier(
      p,
      m,
      { kl: BRUIN, kl2: BRUIN_D, by: 180, bb: 52, bh: 44, pootDik: 11, hoef: NACHT_D },
      {
        kop: () => {
          for (const k of [-1, 1])
            vul(
              BRUIN,
              veelhoek([
                [128 + k * 14, 128],
                [128 + k * 36, 104],
                [128 + k * 38, 136],
              ]),
            );
          vul(NACHT_D, ster(128, 138, 22, 34, 7, -Math.PI / 2 + Math.PI / 7));
        },
        staart: () =>
          lijn(
            [
              [128, 168],
              [140, 160],
              [136, 148],
              [126, 152],
              [130, 162],
            ],
            BRUIN_D,
            3,
          ),
      },
    );
    return;
  }
  const pad = kromme([
    [50, 178],
    [58, 134],
    [110, 114],
    [168, 120],
    [198, 152],
    [190, 198],
    [130, 212],
    [64, 206],
  ]);
  viervoeter(
    p,
    m,
    {
      x0: 76,
      x1: 176,
      buikY: 206,
      kl: BRUIN,
      kl2: BRUIN_D,
      pootDik: 11,
      hoef: NACHT_D,
      schaal: 0.84,
      dx: -12,
      duik: 11,
      kantel: 0.1,
      stap: 13,
      lijf: pad,
    },
    {
      staart: () => {
        lijn(
          [
            [54, 160],
            [38, 156],
            [36, 140],
            [48, 138],
            [48, 150],
          ],
          BRUIN_D,
          3,
        );
        vul(
          NACHT_D,
          veelhoek([
            [70, 138],
            [78, 110],
            [92, 124],
            [102, 96],
            [116, 114],
            [130, 90],
            [142, 112],
            [158, 94],
            [164, 118],
            [178, 108],
            [180, 130],
          ]),
        ); // borstels
      },
      kop: () =>
        om(180, 160, 0.3 * m.slag - 0.25 * m.terug + 0.1 * m.pijn, 1, 1, () => {
          vul(
            BRUIN,
            veelhoek([
              [176, 140],
              [182, 112],
              [202, 136],
            ]),
          ); // oor
          vul2(BRUIN, BRUIN_D, rond(196, 160, 31), -5, -5);
          slagtand(236, 180, -0.6, 22, 5, BOT_D); // verre slagtand
          vul(
            BRUIN,
            kromme([
              [204, 148],
              [238, 150],
              [250, 164],
              [242, 180],
              [208, 184],
              [198, 168],
            ]),
          ); // snuit
          vul(BUBBLEGUM, ovaal(246, 165, 7, 11.5));
          vlak(INK, rond(246, 161, 1.8));
          vlak(INK, rond(246, 169, 1.8));
          slagtand(222, 184, 0.9, 30, 6); // slagtand
          if (m.slag > 0.3)
            streep(
              [
                [206, 182],
                [226, 186],
              ],
              dun(),
            );
          oog(204, 150, 6, { dicht: m.dicht, au: m.au, kant: 1, kx: 0.4, wit: ZON });
          if (!m.au) frons(204, 150, 6, 1, 1.4, LW);
        }),
    },
  );
}
const tekenSchemerwolf = (p, m) => wolfDier(p, m, { vacht: NACHT, donker: NACHT_D, buik: PAARS_D, manen: PAARS, gloei: ZON });

// ================================================================== Kerkers en overig (vervolg)

// rat: reuzenrat met rode ogen en lange tanden
function tekenRat(p, m) {
  const R = '#948596',
    RD = '#6c5f70';
  if (p.rug) {
    achterDier(
      p,
      m,
      { kl: R, kl2: RD, by: 200, bb: 40, bh: 32, pootDik: 7 },
      {
        kop: () => {
          for (const k of [-1, 1]) {
            vul(R, rond(128 + k * 20, 152, 15));
            vlak(BUBBLEGUM, rond(128 + k * 20, 152, 8));
          }
          vul2(R, RD, rond(128, 166, 22), -4, -4);
        },
        staart: () =>
          lijn(
            [
              [128, 208],
              [150 + 6 * m.s, 232],
              [186 + 6 * m.s, 228],
              [204, 206 + 4 * m.ad],
            ],
            BUBBLEGUM,
            4,
          ),
      },
    );
    return;
  }
  const pad = kromme([
    [58, 208],
    [68, 170],
    [120, 158],
    [170, 168],
    [190, 196],
    [178, 224],
    [120, 230],
    [70, 226],
  ]);
  viervoeter(
    p,
    m,
    {
      x0: 84,
      x1: 174,
      buikY: 222,
      kl: R,
      kl2: RD,
      pootDik: 7,
      hoef: BUBBLEGUM,
      stap: 10,
      til: 7,
      schaal: 0.86,
      dx: -8,
      duik: 11,
      lijf: pad,
    },
    {
      staart: () =>
        lijn(
          [
            [64, 208],
            [42, 218],
            [28, 196 + 4 * m.ad],
            [40, 178 + 6 * m.ad],
          ],
          BUBBLEGUM,
          4,
        ),
      kop: () =>
        om(180, 196, 0.2 * m.slag - 0.25 * m.terug, 1, 1, () => {
          for (const [x, y] of [
            [176, 158],
            [196, 152],
          ]) {
            vul(R, rond(x, y, 15));
            vlak(BUBBLEGUM, rond(x + 1, y + 1, 8));
          } // oren
          vul2(
            R,
            RD,
            kromme([
              [166, 196],
              [172, 166],
              [204, 164],
              [236, 184],
              [246, 198],
              [232, 208],
              [196, 214],
              [172, 212],
            ]),
            -4,
            -4,
          );
          vul(CREAM, rechthoek(226, 204, 5, 10 + 4 * m.slag, 1), fijn());
          vul(CREAM, rechthoek(232, 204, 5, 10 + 4 * m.slag, 1), fijn()); // knaagtanden
          vul(BUBBLEGUM, rond(245, 196, 5), dun());
          for (const dy of [-6, 2])
            streep(
              [
                [232, 198],
                [252, 194 + dy],
              ],
              fijn(),
              INK,
              false,
            );
          felOog(206, 182, 8, 1, m, KORAAL, false);
        }),
    },
  );
}
// vleermuis: vliegt, hoektanden, rode ogen
function tekenVleermuis(p, m) {
  g.save();
  g.translate(0, 5 * m.ad - 5 * m.vl + 16 * m.slag - 8 * m.terug);
  om(128, 130, 0, (1 + 0.05 * m.pijn) * (1 + 0.06 * m.slag), (1 - 0.12 * m.pijn) * (1 + 0.06 * m.slag), () => {
    kopRond(128, 98, 29, 38);
    for (const k of [-1, 1]) leerVleugel(128 - k * 14, 128, -0.6 + 0.5 * m.vl - 0.3 * m.terug, 0.56, NACHT, PAARS, k);
    for (const k of [-1, 1])
      streep(
        [
          [128 + k * 8, 160],
          [128 + k * 10, 172],
        ],
        4,
        INK,
        false,
      );
    vul2(PAARS_D, NACHT, ovaal(128, 138, 22, 26), -4, -4);
    for (const k of [-1, 1]) {
      vul(
        PAARS_D,
        veelhoek([
          [128 + k * 6, 96],
          [128 + k * 26, 62],
          [128 + k * 26, 104],
        ]),
      );
      if (!p.rug)
        vlak(
          BUBBLEGUM,
          veelhoek([
            [128 + k * 14, 94],
            [128 + k * 23, 76],
            [128 + k * 23, 98],
          ]),
        );
    } // oren
    vul2(PAARS_D, NACHT, rond(128, 108, 24), -4, -4);
    if (p.rug) return;
    felleOgen(128, 104, 10, 8, m, KORAAL, false);
    vul(BUBBLEGUM, ovaal(128, 113, 4, 3), fijn());
    mondOpen(128, 121, 8, 3 + 5 * m.slag, false);
    tanden(121, 135, 118, 7, 2);
  });
  g.restore();
}

// ------------------------------------------------------------------ de monsters
export const BOSDIEREN = {
  wolf: {
    naam: 'Grijze wolf',
    hp: 0.85,
    dmg: 0.9,
    snel: 5.6,
    r: 0.8,
    hoog: 1.5,
    aanval: [mep({ cd: 1.6, wind: 0.45 }), sprong({ cd: 7 })],
    buit: 'dier',
    stem: 'mGrom',
    trekjes: ['springt'],
    tekening: maak(2.0, 2.0, tekenWolf, 0.94),
  },
  schemerwolf: {
    naam: 'Schemerwolf',
    hp: 1.1,
    dmg: 1.1,
    snel: 6,
    r: 0.9,
    hoog: 1.7,
    aanval: [mep({ cd: 1.6, wind: 0.45 }), sprong({ cd: 5.5 })],
    buit: 'dier',
    stem: 'mGrom',
    trekjes: ['springt'],
    tekening: maak(2.3, 2.3, tekenSchemerwolf, 0.94),
  },
  everzwijn: {
    naam: 'Everzwijn',
    hp: 1.15,
    dmg: 1,
    snel: 4.6,
    r: 0.9,
    hoog: 1.5,
    aanval: [mep(), storm({ cd: 6 })],
    buit: 'dier',
    stem: 'mGrom',
    tekening: maak(2.0, 2.0, tekenEverzwijn),
  },
  rat: {
    naam: 'Reuzenrat',
    hp: 0.5,
    dmg: 0.8,
    snel: 6,
    r: 0.5,
    hoog: 0.9,
    aanval: [mep({ cd: 1.2, wind: 0.35, r: 1.8 })],
    buit: 'dier',
    stem: 'mPiep',
    trekjes: ['springt', 'vlucht'],
    tekening: maak(1.2, 1.2, tekenRat),
  },
  vleermuis: {
    naam: 'Grotvleermuis',
    hp: 0.5,
    dmg: 0.8,
    snel: 6.5,
    r: 0.6,
    hoog: 1.2,
    vlieg: 1.8,
    aanval: [sprong({ cd: 3.5, r: 2, wind: 0.5, naam: 'duik', bereik: [3, 12] })],
    buit: 'dier',
    stem: 'mPiep',
    trekjes: ['hangt'],
    tekening: maak(1.5, 1.5, tekenVleermuis),
  },
};
