// De handlangers van Koning Brombeer: in elke wereld één, met een plan dat je moet dwarsbomen (doel 'handlanger' in js/inhoud/doelen.js, plan in werelden.js).
// Elk monster is één blok onderaan: wat hij kan, hoe hij klinkt en welke tekenfunctie erbij hoort. Zie "Zo voeg je iets toe" in de README.

import { mep, sprong, storm, schot, bom, cirkel, golf, kegel, roep } from './aanvallen.js';
import {
  KORAAL_D,
  BOT,
  GRIJS,
  BRUIN,
  PAARS,
  ZAND,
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
  op,
  ogen,
  felleOgen,
  mondOpen,
  vlam,
  blad,
  figuur,
  maak,
  stoom,
  MINT_D,
  ZON_D,
  GOBLIN,
  GOBLIN_D,
  GIF,
  BOT_D,
  GRIJS_D,
  GRIJS_L,
  BRUIN_D,
  HUID,
  HUID_D,
  PAARS_D,
  NACHT,
  NACHT_D,
  ZAND_D,
  ORANJE,
  ROOD_D,
  KORAAL,
  BLAUW,
  ZON,
  BUBBLEGUM,
  INK,
  CREAM,
} from './verf.js';

// een gewoon mensenhoofd: huid, ogen en een neus
function kopje(P, m, kl, kl2, o) {
  const [x, y] = P.kop,
    r = P.kopR;
  vul2(kl, kl2, ovaal(x, y, r, r * 1.02), -5, -5);
  if (P.rug) return vul(o.haar, ovaal(x, y - 2, r * 0.96, r), dun());
  ogen(x, y - r * 0.08, r * 0.42, r * 0.24, m, { boos: 1.2 });
  vul2(kl, kl2, ovaal(x + 2, y + r * 0.26, r * 0.2, r * 0.26), -2, -2, dun());
}
// Karel Kaalslag: een houthakker met een boomstam als schild
function tekenKaalslag(p, m) {
  const open_ = p.fase > 0;
  const stam = () => {
    if (p.rug) return;
    op(open_ ? 52 : 100, open_ ? 200 : 178, open_ ? -0.6 : 0, open_ ? 0.85 : 1, () => {
      vul2(BRUIN, BRUIN_D, ovaal(0, 0, 45, 50), -6, -6);
      vul(ZAND, ovaal(0, 0, 34, 38), dun());
      for (const r of [25, 15, 6]) rand(ovaal(1, 1, r, r * 1.1), dun(), BRUIN);
      blad(-34, -38, -0.7, 0.8);
      blad(-24, -46, -0.1, 0.7);
    });
  };
  figuur(
    p,
    m,
    {
      cx: 120,
      kopR: 30,
      kopY: 82,
      schY: 126,
      schB: 42,
      heupY: 194,
      heupB: 27,
      armL: 48,
      armDik: 16,
      beenDik: 16,
      huid: HUID,
      mouw: KORAAL,
      romp: KORAAL,
      romp2: KORAAL_D,
      broek: BLAUW,
      schoen: BRUIN_D,
      hup: 4,
      duik: 8,
      wapen: -1.2,
    },
    {
      romp: P =>
        binnen(P.romp, () => {
          for (const y of [140, 160, 180]) vlak(KORAAL_D, rechthoek(60, y, 130, 7));
          for (const x of [98, 118, 138]) vlak(INK, rechthoek(x, 110, 4, 100));
        }),
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        kopje(P, m, HUID, HUID_D, { haar: ORANJE });
        if (!P.rug) {
          // een baard als een bezem
          vul(
            ORANJE,
            veelhoek([
              [x - r, y + r * 0.2],
              [x - r * 0.4, y + r * 0.45],
              [x + r * 0.4, y + r * 0.45],
              [x + r, y + r * 0.2],
              [x + r * 0.9, y + r * 1.2],
              [x + r * 0.45, y + r * 1.05],
              [x + r * 0.1, y + r * 1.55],
              [x - r * 0.3, y + r * 1.1],
              [x - r * 0.75, y + r * 1.3],
            ]),
          );
          mondOpen(x, y + r * 0.75, 8, 4 + 6 * m.slag);
        }
        vul2(
          MINT_D,
          NACHT,
          kromme([
            [x - r * 1.05, y - r * 0.35],
            [x - r * 0.8, y - r * 1.25],
            [x + r * 0.5, y - r * 1.45],
            [x + r * 1.05, y - r * 0.35],
          ]),
          -4,
          -4,
        ); // muts
        vul(CREAM, rechthoek(x - r * 1.15, y - r * 0.6, r * 2.3, 12, 6), dun());
        vul(CREAM, rond(x + r * 0.55, y - r * 1.5, 8), dun());
      },
      wapen: () => {
        lijn(
          [
            [-26, 0],
            [66, 0],
          ],
          BRUIN,
          8,
          false,
        );
        vul2(
          GRIJS_L,
          GRIJS_D,
          kromme([
            [44, -5],
            [38, -38],
            [82, -34],
            [70, -4],
          ]),
          -4,
          -4,
        );
        vul(KORAAL, rechthoek(44, -9, 24, 18, 3), dun());
      },
    },
  );
  stam();
}
// Moeder Mompel: gifmengster met een ketel op haar rug en een pollepel als staf
function tekenMompel(p, m) {
  const ketel = P => {
    vul2(NACHT, NACHT_D, ovaal(P.cx - 6, 118, 58, 46), -6, -6);
    vul(GIF, ovaal(P.cx - 6, 84, 46, 13));
    for (const [x, r] of [
      [-34, 7],
      [-10, 10],
      [20, 6],
    ])
      vul(GIF, rond(P.cx + x, 76 - 5 * m.ad, r), dun());
  };
  figuur(
    p,
    m,
    {
      cx: 126,
      kopR: 27,
      kopY: 108,
      schY: 142,
      schB: 26,
      armL: 44,
      armDik: 11,
      huid: GOBLIN,
      mouw: PAARS,
      gewaad: PAARS,
      gewaad2: PAARS_D,
      zoom: 48,
      hup: 4,
      duik: 7,
      wapen: -1.45,
    },
    {
      achter: ketel,
      romp: P => {
        if (P.rug) return;
        vul(CREAM, rechthoek(P.cx - 20, 168, 40, 58, 8), dun()); // schort vol vlekken
        for (const [x, y, r] of [
          [-8, 184, 5],
          [9, 200, 7],
          [-5, 214, 4],
        ])
          vlak(GIF, rond(P.cx + x, y, r));
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        for (const k of [-1, 1]) vul(GRIJS_L, ovaal(x + k * r * 0.95, y + 8, 12, 22)); // haar
        kopje(P, m, GOBLIN, GOBLIN_D, { haar: GRIJS_L });
        if (!P.rug) {
          vul(BUBBLEGUM, rond(x + 12, y + 12, 3.5), 2); // wrat
          for (const k of [-1, 1]) rand(rond(x + k * r * 0.42, y - 2, 11), dun(), ZON_D); // brilletje
          streep(
            [
              [x - 11, y + 18],
              [x, y + 21 + 5 * m.slag],
              [x + 11, y + 18],
            ],
            dun(),
          );
        }
        vul2(GRIJS_L, GRIJS, rond(x, y - r * 1.25, 14), -3, -3); // knot met een lepeltje erdoor
        vul2(
          GRIJS_L,
          GRIJS,
          kromme([
            [x - r * 1.02, y - 6],
            [x - r * 0.7, y - r * 1.05],
            [x + r * 0.7, y - r * 1.05],
            [x + r * 1.02, y - 6],
            [x, y - r * 0.62],
          ]),
          -3,
          -3,
        );
        lijn(
          [
            [x - 22, y - r * 1.5],
            [x + 20, y - r * 1.1],
          ],
          BRUIN,
          4,
          false,
        );
      },
      wapen: () => {
        lijn(
          [
            [-34, 0],
            [66, 0],
          ],
          BRUIN,
          7,
          false,
        );
        vul2(GRIJS, GRIJS_D, ovaal(78, 0, 18, 14), -3, -3);
        vul(GIF, ovaal(78, -3, 12, 7), dun());
      },
    },
  );
}
// Baas Blaasbalg: een dwerg in een stoomketel
function tekenBlaasbalg(p, m) {
  const heet = p.fase > 0;
  figuur(
    p,
    m,
    {
      cx: 122,
      kopR: 25,
      kopY: 88,
      schY: 128,
      schB: 47,
      heupY: 196,
      heupB: 30,
      armL: 44,
      armDik: 17,
      beenDik: 17,
      handR: 14,
      huid: GRIJS_D,
      mouw: ORANJE,
      romp: ORANJE,
      romp2: BRUIN,
      broek: NACHT,
      schoen: NACHT_D,
      hup: 4,
      wieg: 0.06,
      duik: 7,
      wapen: -1.2,
      wapenSlag: 1.1,
    },
    {
      achter: P => {
        for (const k of [-1, 1]) {
          vul2(GRIJS, GRIJS_D, rechthoek(P.cx + k * 34 - 9, 62, 18, 62, 4), -3, -3);
          if (heet) vlam(P.cx + k * 34, 60, 1.4, 0, KORAAL, ZON, m.ad * 0.3);
          else stoom(P.cx + k * 34, 46 - 4 * m.ad, 0.9);
        }
      },
      romp: P => {
        if (P.rug) return;
        vul(GRIJS_D, rond(P.cx, 164, 27), dun());
        vul(heet ? KORAAL : ROOD_D, rond(P.cx, 164, 20), dun());
        vlam(P.cx, 176, heet ? 1.2 : 0.85, 0, ORANJE, ZON, m.ad * 0.3);
        for (let i = 0; i < 6; i++) vlak(ZON, rond(P.cx - 40 + i * 16, 202, 3));
        // de drukmeter staat in het rood
        vul(CREAM, rond(P.cx + 35, 142, 9), dun());
        streep(
          [
            [P.cx + 35, 142],
            [P.cx + (heet ? 41 : 30), 138],
          ],
          fijn(),
          KORAAL,
          false,
        );
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        kopje(P, m, HUID, HUID_D, { haar: CREAM });
        if (!P.rug) {
          vul(
            CREAM,
            kromme([
              [x, y + 8],
              [x + r * 1.2, y + 12],
              [x + r * 0.9, y + r * 1.4],
              [x, y + r * 1.75],
              [x - r * 0.9, y + r * 1.4],
              [x - r * 1.2, y + 12],
            ]),
          ); // baard
          mondOpen(x, y + r * 0.85, 8, 4 + 5 * m.slag);
        }
        vul2(
          BRUIN,
          BRUIN_D,
          kromme([
            [x - r * 1.1, y - r * 0.3],
            [x - r * 0.8, y - r * 1.1],
            [x + r * 0.8, y - r * 1.1],
            [x + r * 1.1, y - r * 0.3],
          ]),
          -4,
          -4,
        );
        if (!P.rug)
          for (const k of [-1, 1]) {
            vul(GRIJS_L, rond(x + k * 11, y - r * 0.68, 10), dun());
            vlak(BLAUW, rond(x + k * 11, y - r * 0.68, 5));
          } // lasbril
      },
      wapen: () => {
        lijn(
          [
            [-18, 0],
            [52, 0],
          ],
          BRUIN_D,
          9,
          false,
        );
        vul2(GRIJS, GRIJS_D, rechthoek(40, -30, 32, 60, 5), -5, -5);
      },
    },
  );
}
// Graaf Zandloper: een deftige mummie met een zandloper in zijn buik
function tekenZandloper(p, m) {
  figuur(
    p,
    m,
    {
      cx: 124,
      kopR: 25,
      kopY: 78,
      schY: 116,
      schB: 32,
      heupY: 192,
      heupB: 24,
      armL: 50,
      armDik: 11,
      beenDik: 11,
      huid: BOT,
      mouw: BOT_D,
      romp: BOT,
      romp2: BOT_D,
      broek: BOT_D,
      schoen: BRUIN_D,
      hup: 4,
      duik: 9,
      wapen: -1.35,
    },
    {
      achter: P =>
        vul2(
          BLAUW,
          NACHT,
          veelhoek([
            [P.cx - 34, 114],
            [P.cx + 34, 114],
            [P.cx + 56 + 5 * m.s, 226],
            [P.cx + 18, 218],
            [P.cx - 18, 228],
            [P.cx - 56 + 5 * m.s, 218],
          ]),
          -6,
          -5,
        ), // cape
      romp: P => {
        if (P.rug) return;
        const { cx } = P;
        for (const y of [126, 190]) vul(ZON, rechthoek(cx - 24, y, 48, 9, 3), dun());
        vul(
          '#dff4ff',
          veelhoek([
            [cx - 19, 135],
            [cx + 19, 135],
            [cx + 4, 162],
            [cx + 19, 190],
            [cx - 19, 190],
            [cx - 4, 162],
          ]),
          dun(),
        );
        vlak(
          ZAND_D,
          veelhoek([
            [cx - 12, 145],
            [cx + 12, 145],
            [cx, 161],
          ]),
        );
        vlak(
          ZAND_D,
          veelhoek([
            [cx, 172],
            [cx + 15, 188],
            [cx - 15, 188],
          ]),
        );
        streep(
          [
            [cx, 160],
            [cx, 178],
          ],
          fijn(),
          ZAND_D,
          false,
        );
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        vul2(BOT, BOT_D, ovaal(x, y, r, r * 1.05), -5, -5);
        for (const d of [-12, 6, 16])
          streep(
            [
              [x - r * 0.85, y + d],
              [x, y + d + 4],
              [x + r * 0.85, y + d - 3],
            ],
            fijn(),
            BRUIN,
          );
        if (!P.rug) {
          vul(NACHT, rechthoek(x - r * 0.85, y - 8, r * 1.7, 15, 6), dun());
          felleOgen(x, y - 1, 11, 7, m, ZON);
          rand(rond(x + 11, y - 1, 11), dun(), ZON); // monocle
          for (const k of [-1, 1])
            lijn(
              [
                [x, y + 14],
                [x + k * 12, y + 11],
                [x + k * 21, y + 17],
              ],
              INK,
              3,
            ); // krulsnor
        }
        vul2(NACHT, NACHT_D, rechthoek(x - r * 0.75, y - r * 2.1, r * 1.5, 34, 4), -4, -4); // hoge hoed
        vlak(ZON, rechthoek(x - r * 0.72, y - r * 1.2, r * 1.44, 7));
        vul(NACHT, rechthoek(x - r * 1.25, y - r * 0.92, r * 2.5, 9, 4));
      },
      wapen: () => {
        lijn(
          [
            [-46, 0],
            [48, 0],
          ],
          NACHT,
          7,
          false,
        );
        vul(ZON, rond(50, 0, 9));
      },
    },
  );
}
// Notaris Nacht: een lange schim in pak met een ganzenveer en een contract
function tekenNotaris(p, m) {
  figuur(
    p,
    m,
    {
      cx: 124,
      kopR: 25,
      kopY: 74,
      schY: 112,
      schB: 31,
      armL: 52,
      armDik: 10,
      huid: '#c9b8ea',
      mouw: NACHT,
      gewaad: NACHT,
      gewaad2: NACHT_D,
      zweef: true,
      rafel: true,
      zoom: 42,
      zweefPx: 5,
      duik: 9,
      wapen: -1.2,
    },
    {
      romp: P => {
        if (P.rug) return;
        const { cx } = P;
        vul(
          CREAM,
          veelhoek([
            [cx - 13, 106],
            [cx + 13, 106],
            [cx, 158],
          ]),
          dun(),
        );
        vul(
          KORAAL,
          veelhoek([
            [cx - 6, 110],
            [cx + 6, 110],
            [cx + 8, 140],
            [cx, 152],
            [cx - 8, 140],
          ]),
          dun(),
        ); // das
        for (const y of [172, 190]) vul(ZON, rond(cx, y, 5), dun());
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        vul2('#c9b8ea', PAARS, ovaal(x, y, r * 0.92, r * 1.12), -5, -5);
        for (const k of [-1, 1])
          vul(
            NACHT,
            kromme([
              [x + k * 3, y - r * 1.15],
              [x + k * r * 1.05, y - r * 0.8],
              [x + k * r * 1.0, y + 2],
              [x + k * r * 0.68, y - r * 0.4],
            ]),
            dun(),
          ); // scheiding in het midden
        if (P.rug) return vul(NACHT, ovaal(x, y, r * 0.95, r * 1.12), dun());
        felleOgen(x, y + 1, 11, 8, m, KORAAL);
        for (const k of [-1, 1]) rand(rechthoek(x + k * 11 - 10, y - 8, 20, 16, 4), dun(), ZON);
        streep(
          [
            [x - 9, y + 18],
            [x + 9, y + 16 - 3 * m.slag],
          ],
          dun(),
          INK,
          false,
        );
      },
      links: (P, [x, y]) => {
        // het contract
        op(x - 6, y - 4, -0.15 + 0.05 * m.ad, 1, () => {
          vul(CREAM, rechthoek(-25, -34, 50, 66, 4));
          for (const q of [-20, -9, 2])
            streep(
              [
                [-16, q],
                [16, q],
              ],
              fijn(),
              GRIJS_D,
              false,
            );
          vul(KORAAL, ster(9, 20, 8, 9, 5, 0), dun());
          streep(
            [
              [-17, 20],
              [-4, 20],
            ],
            fijn(),
          );
        });
        vul('#c9b8ea', rond(x, y, 9));
      },
      wapen: () => {
        // een ganzenveer zo groot als een zwaard
        vul2(
          CREAM,
          GRIJS_L,
          kromme([
            [14, -3],
            [44, -20],
            [84, -13],
            [96, 6],
            [60, 13],
            [22, 7],
          ]),
          -4,
          -4,
        );
        lijn(
          [
            [-18, 0],
            [84, -2],
          ],
          GRIJS,
          4,
          false,
        );
        vul(
          INK,
          veelhoek([
            [-18, -4],
            [-32, 0],
            [-18, 4],
          ]),
          dun(),
        );
      },
    },
  );
}

// ------------------------------------------------------------------ de monsters
const HANDLANGER = { baas: true, r: 1.3, buit: 'baas' };
export const HANDLANGERS = {
  kaalslag: {
    ...HANDLANGER,
    naam: 'Karel Kaalslag',
    titel: 'Hakt alles om wat stilstaat',
    hp: 5.6,
    dmg: 1.05,
    snel: 4.2,
    hoog: 3.2,
    aanval: [mep({ r: 3.6, wind: 0.75, f: 1.2 }), storm({ cd: 8 }), golf({ cd: 11 })],
    stem: 'mBrul',
    reactie: 'schild',
    tekening: maak(3.7, 3.7, tekenKaalslag, 0.86),
  },
  mompel: {
    ...HANDLANGER,
    naam: 'Moeder Mompel',
    titel: 'Kookt zonder recept',
    hp: 5.2,
    dmg: 1,
    snel: 3.8,
    hoog: 3,
    afstand: 9,
    aanval: [
      mep({ r: 3 }),
      bom({ cd: 4, gif: true, naam: 'gifpot' }),
      schot({ cd: 3.2, soort: 'gif', n: 3, spreid: 0.22 }),
      roep({ wat: 'slijm', n: 2, cd: 22 }),
    ],
    stem: 'mKrijs',
    tekening: maak(3.5, 3.5, tekenMompel, 0.88),
  },
  blaasbalg: {
    ...HANDLANGER,
    naam: 'Baas Blaasbalg',
    titel: 'Staat altijd onder druk',
    hp: 6,
    dmg: 1.1,
    snel: 4,
    hoog: 3.2,
    aanval: [mep({ r: 3.6, wind: 0.8, f: 1.25 }), kegel({ cd: 9 }), sprong({ cd: 8, r: 3.8, f: 1.4 })],
    stem: 'mBrul',
    reactie: 'vuur',
    tekening: maak(3.8, 3.8, tekenBlaasbalg, 0.83),
  },
  zandloper: {
    ...HANDLANGER,
    naam: 'Graaf Zandloper',
    titel: 'Heeft alle tijd, vooral de jouwe',
    hp: 5.8,
    dmg: 1.1,
    snel: 4.4,
    hoog: 3.4,
    aanval: [
      mep({ r: 3.2 }),
      cirkel({ cd: 7, n: 5, r: 2.8 }),
      { t: 'teleport', cd: 7, bereik: [5, 30], wind: 0.5 },
      golf({ cd: 11, n: 2 }),
    ],
    stem: 'mKreun',
    tekening: maak(3.9, 3.9, tekenZandloper, 0.92),
  },
  notaris: {
    ...HANDLANGER,
    naam: 'Notaris Nacht',
    titel: 'Leest nooit de kleine lettertjes voor',
    hp: 6,
    dmg: 1.15,
    snel: 4.4,
    hoog: 3.5,
    afstand: 10,
    aanval: [
      mep({ r: 3 }),
      schot({ cd: 3, soort: 'schaduw', n: 3, spreid: 0.2 }),
      cirkel({ cd: 8, n: 5, r: 2.8 }),
      { t: 'teleport', cd: 9, bereik: [0, 30], wind: 0.5 },
      roep({ wat: 'imp', n: 2, cd: 24 }),
    ],
    stem: 'mKreun',
    tekening: maak(3.9, 3.9, tekenNotaris, 0.86),
  },
};
