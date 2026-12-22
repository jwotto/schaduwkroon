// Monsters die reageren op hoe jij vecht (reactie, zie js/inhoud/reacties.js). Ze komen in meer dan één wereld voor.
// Elk monster is één blok onderaan: wat hij kan, hoe hij klinkt en welke tekenfunctie erbij hoort. Zie "Zo voeg je iets toe" in de README.

import { mep, sprong, storm, schot, bom, golf } from './aanvallen.js';
import {
  kopRond,
  KORAAL_D,
  BOT,
  GRIJS,
  BRUIN,
  PAARS,
  g,
  dun,
  fijn,
  ovaal,
  rond,
  rechthoek,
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
  op,
  lijf,
  oog,
  frons,
  felleOgen,
  tanden,
  vlam,
  blad,
  zwaard,
  knots,
  figuur,
  maak,
  goblinKop,
  HUID,
  KORAAL,
  BLAUW,
  ZON,
  INK,
  CREAM,
  BRUIN_D,
  NACHT,
  GOBLIN,
  NACHT_D,
  GOBLIN_D,
  GRIJS_D,
  PAARS_D,
  BOT_D,
  ORANJE,
  GRIJS_L,
  ROOD_D,
} from './verf.js';

// een schild voor zijn lijf: dicht = recht voor je neus, open = opzij en gekanteld. Van achteren gezien teken je het eerst
const schildOp = (p, P, teken, breed) => {
  const open_ = p.fase > 0;
  om(P.cx, 170, 0, 1, 1, () =>
    op(P.cx + (p.rug ? 0 : open_ ? -breed * 0.85 : -6), open_ ? 196 : 180, open_ ? -0.7 : -0.05, open_ ? 0.86 : 1, teken),
  );
};
// de deurdrager: een goblin met een voordeur als schild
const deur = () => {
  vul2(BRUIN, BRUIN_D, rechthoek(-42, -62, 84, 116, 8), -6, -5);
  for (const x of [-14, 14])
    streep(
      [
        [x, -56],
        [x, 48],
      ],
      fijn(),
      BRUIN_D,
      false,
    );
  for (const y of [-38, 32]) vul(GRIJS, rechthoek(-42, y - 6, 40, 11, 4), dun());
  vul(NACHT, rechthoek(-18, -44, 36, 24, 6), dun()); // luikje
  for (const k of [-1, 1]) vlak(ZON, rond(k * 8, -32, 4));
  vul(ZON, rond(29, 2, 6), dun()); // deurknop
  vul(CREAM, rechthoek(-13, 6, 26, 14, 2), dun());
  streep(
    [
      [-7, 13],
      [7, 13],
    ],
    fijn(),
  );
};
function tekenDeurdrager(p, m) {
  if (p.rug) schildOp(p, { cx: 126 }, deur, 74);
  figuur(
    p,
    m,
    {
      cx: 126,
      kopR: 28,
      kopY: 102,
      schY: 146,
      schB: 26,
      heupY: 200,
      heupB: 18,
      armL: 34,
      armDik: 11,
      beenDik: 12,
      huid: GOBLIN,
      romp: NACHT,
      romp2: NACHT_D,
      broek: GOBLIN_D,
      schoen: BRUIN_D,
      hup: 4,
      wieg: 0.05,
      duik: 12,
    },
    {
      kop: P =>
        goblinKop(P, m, {
          hoofddeksel: (x, y, r) => {
            // een pannetje op zijn hoofd
            vul2(
              GRIJS,
              GRIJS_D,
              kromme([
                [x - r * 0.95, y - r * 0.4],
                [x - r * 0.8, y - r * 1.25],
                [x + r * 0.8, y - r * 1.25],
                [x + r * 0.95, y - r * 0.4],
              ]),
              -4,
              -4,
            );
            lijn(
              [
                [x + r * 0.9, y - r * 0.75],
                [x + r * 1.9, y - r * 1.05],
              ],
              BRUIN,
              6,
              false,
            );
          },
        }),
      wapen: () => knots(38),
    },
  );
  if (!p.rug) schildOp(p, { cx: 126 }, deur, 74);
}
// de grafwachter: een skelet dat achter zijn eigen grafsteen schuilt
const zerk = () => {
  vul2(
    GRIJS,
    GRIJS_D,
    () => {
      g.moveTo(-40, 56);
      g.lineTo(-40, -30);
      g.quadraticCurveTo(-38, -68, 0, -70);
      g.quadraticCurveTo(38, -68, 40, -30);
      g.lineTo(40, 56);
      g.closePath();
    },
    -6,
    -5,
  );
  for (const [y, b] of [
    [-30, 20],
    [-16, 14],
  ])
    streep(
      [
        [-b, y],
        [b, y],
      ],
      dun(),
      INK,
      false,
    );
  vul(BOT, rond(0, 14, 14), dun());
  for (const k of [-1, 1]) vlak(INK, rond(k * 5, 12, 3.5));
  streep(
    [
      [-5, 22],
      [5, 22],
    ],
    fijn(),
    INK,
    false,
  );
  streep(
    [
      [22, -52],
      [14, -38],
      [24, -24],
    ],
    dun(),
    INK,
    false,
  ); // barst
  for (const x of [-30, -20, 26]) blad(x, 56, x * 0.012, 0.5);
};
function tekenGrafwachter(p, m) {
  if (p.rug) schildOp(p, { cx: 126 }, zerk, 72);
  figuur(
    p,
    m,
    {
      cx: 126,
      kopR: 27,
      kopY: 84,
      schY: 126,
      schB: 27,
      heupY: 188,
      heupB: 17,
      armL: 42,
      armDik: 7,
      beenDik: 8,
      huid: BOT,
      romp: PAARS_D,
      romp2: NACHT,
      broek: BOT,
      schoen: BOT_D,
      hup: 4,
      duik: 12,
    },
    {
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        vul(BOT_D, rechthoek(x - 12, y + r * 0.5, 24, 16, 5)); // kaak
        vul2(BOT, BOT_D, ovaal(x, y - 2, r * 1.05, r), -5, -5);
        if (!P.rug) {
          for (const k of [-1, 1]) {
            vlak(INK, ovaal(x + k * 11, y, 8, 9));
            if (!m.dicht) vlak(ORANJE, rond(x + k * 11, y + 1, 3.5));
          }
          vlak(
            INK,
            veelhoek([
              [x, y + 8],
              [x - 4, y + 15],
              [x + 4, y + 15],
            ]),
          );
        }
        // verroeste helm met een kaars erop
        vul2(
          GRIJS,
          GRIJS_D,
          kromme([
            [x - r * 1.1, y - r * 0.35],
            [x - r * 0.75, y - r * 1.15],
            [x + r * 0.75, y - r * 1.15],
            [x + r * 1.1, y - r * 0.35],
          ]),
          -4,
          -4,
        );
        vul(CREAM, rechthoek(x - 5, y - r * 1.75, 10, 18, 3), dun());
        vlam(x, y - r * 1.75, 0.55, 0, ORANJE, ZON, m.ad * 0.2);
      },
      wapen: () => zwaard(62, GRIJS_L, GRIJS_D),
    },
  );
  if (!p.rug) schildOp(p, { cx: 126 }, zerk, 72);
}

// de stekelrug: een kogelrond beest dat zijn stekels opzet
function tekenStekelrug(p, m) {
  const plat = p.fase > 0,
    L = plat ? 15 : 46;
  lijf(m, { hup: 6, duik: 18, groei: 0.06 }, () => {
    for (const k of [-1, 1]) vul(BRUIN_D, ovaal(128 + k * 32, 234 - Math.max(0, k * m.s) * 9, 15, 8));
    // twee rijen stekels rond het lijf
    for (const [n, r0, len, kl] of [
      [15, 60, L, NACHT],
      [12, 50, L * 0.82, PAARS],
    ])
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (1.08 + (i / (n - 1)) * 0.84) * 1 + (plat ? 0.32 : 0) + (plat ? 0 : 0.03 * m.ad),
          h = plat ? a + 0.9 : a,
          x = 128 + Math.cos(a) * r0 * 1.12,
          y = 180 + Math.sin(a) * r0;
        vul(
          kl,
          veelhoek([
            [x + Math.cos(a + Math.PI / 2) * 8, y + Math.sin(a + Math.PI / 2) * 8],
            [x + Math.cos(h) * len, y + Math.sin(h) * len],
            [x - Math.cos(a + Math.PI / 2) * 8, y - Math.sin(a + Math.PI / 2) * 8],
          ]),
          dun(),
        );
        if (!plat) vlak(KORAAL, rond(x + Math.cos(h) * (len - 5), y + Math.sin(h) * (len - 5), 3));
      }
    vul2(PAARS, PAARS_D, ovaal(128, 184, 70, 54), -7, -7);
    kopRond(128, p.rug ? 152 : 194, 48, p.rug ? 22 : 34);
    if (p.rug) {
      vul(BRUIN, rond(128, 214, 9), dun());
      return;
    }
    vul(HUID, ovaal(128, 204, 46, 30), dun());
    for (const k of [-1, 1]) vul(HUID, rond(128 + k * 44, 160, 13), dun());
    felleOgen(128, 192, 19, 10, m, plat ? CREAM : ZON);
    vul(INK, ovaal(128, 206, 9, 7), dun());
    tanden(112, 144, 218, 9 + 5 * m.slag, 4);
  });
}

// de spiegelkrab: een krab met een gepoetst schild van glas
function tekenSpiegelkrab(p, m) {
  const dof = p.fase > 0;
  lijf(m, { hup: 5, wieg: 0.05, duik: 10 }, () => {
    for (const k of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = 128 + k * (46 + i * 15),
          til = Math.max(0, Math.sin(m.s * 2 + i * 2) * 7);
        lijn(
          [
            [128 + k * 40, 196],
            [x + k * 8, 192 - til],
            [x + k * 10, 234 - til],
          ],
          KORAAL_D,
          7,
        );
      }
    // de scharen
    for (const k of [-1, 1]) {
      const x = 128 + k * 82,
        y = 162 - 26 * m.terug + 12 * m.slag;
      lijn(
        [
          [128 + k * 46, 188],
          [x, y + 14],
        ],
        KORAAL_D,
        11,
      );
      op(x, y, k * -0.25, 1, () => {
        const wijd = 0.35 + 0.35 * m.terug;
        for (const q of [-1, 1])
          op(0, 0, q * wijd, 1, () =>
            vul2(
              KORAAL,
              KORAAL_D,
              kromme([
                [q * 2, 14],
                [q * 22, 0],
                [q * 17, -28],
                [q * 3, -36],
                [q * 7, -12],
              ]),
              -3,
              -3,
            ),
          );
      });
    }
    // het spiegelschild
    const pad = () => {
      g.moveTo(58, 196);
      g.quadraticCurveTo(62, 104, 128, 100);
      g.quadraticCurveTo(194, 104, 198, 196);
      g.quadraticCurveTo(128, 222, 58, 196);
    };
    vul(dof ? GRIJS : '#bfe6ff', pad);
    binnen(pad, () => {
      if (!dof)
        for (const [x, b] of [
          [84, 16],
          [112, 7],
          [158, 24],
        ])
          vlak(
            CREAM,
            veelhoek([
              [x + 34, 90],
              [x + 34 + b, 90],
              [x + b - 14, 224],
              [x - 14, 224],
            ]),
          );
      for (const pts of [
        [
          [58, 160],
          [128, 142],
          [198, 160],
        ],
        [
          [100, 100],
          [94, 144],
          [82, 210],
        ],
        [
          [156, 100],
          [162, 144],
          [174, 210],
        ],
      ])
        streep(pts, dun(), dof ? GRIJS_D : BLAUW);
    });
    rand(pad);
    if (p.rug) return;
    vul2(
      KORAAL,
      KORAAL_D,
      kromme([
        [72, 198],
        [128, 184],
        [184, 198],
        [166, 222],
        [128, 228],
        [90, 222],
      ]),
      -4,
      -4,
    );
    for (const k of [-1, 1]) {
      lijn(
        [
          [128 + k * 17, 192],
          [128 + k * 21, 172],
        ],
        KORAAL,
        5,
        false,
      );
      oog(128 + k * 22, 166, 12, { kant: k, dicht: m.dicht, au: m.au });
      if (!m.au) frons(128 + k * 22, 166, 12, k, 1);
    }
    streep(
      [
        [112, 212],
        [128, 207],
        [144, 212],
      ],
      dun(),
    );
  });
}

// de vuurvreter: een kacheltje op pootjes. Hoe heter, hoe hoger de vlam
function tekenVuurvreter(p, m) {
  const heet = p.fase > 0;
  lijf(m, { hup: 9, wieg: 0.09, duik: 14, groei: 0.05 }, () => {
    for (const k of [-1, 1]) {
      const til = Math.max(0, k * m.s) * 11;
      lijn(
        [
          [128 + k * 24, 206],
          [128 + k * 28, 232 - til],
        ],
        NACHT,
        10,
        false,
      );
      vul(NACHT_D, ovaal(128 + k * 32, 235 - til, 15, 7));
    }
    for (const [x, s, h] of heet
      ? [
          [98, 1.6, -0.25],
          [158, 1.6, 0.25],
          [128, 2.3, 0],
        ]
      : [
          [108, 0.9, -0.2],
          [148, 0.9, 0.2],
          [128, 1.35, 0],
        ])
      vlam(x, 118, s, h, heet ? KORAAL : ORANJE, ZON, (m.ad + x) * 0.2);
    vul2(NACHT, NACHT_D, rechthoek(76, 112, 104, 100, 24), -7, -6);
    vul(GRIJS_D, rechthoek(68, 106, 120, 17, 7));
    // armpjes
    for (const k of [-1, 1])
      lijn(
        [
          [128 + k * 52, 158],
          [128 + k * (74 + 8 * m.slag), 164 - 34 * m.terug + 6 * m.slag],
        ],
        NACHT,
        10,
      );
    if (p.rug) {
      vul(GRIJS_D, rechthoek(110, 140, 36, 50, 6), dun());
      return;
    }
    // het deurtje is zijn bek, vol vuur
    const diep = 26 + 10 * m.slag;
    vul(heet ? KORAAL : ROOD_D, rechthoek(92, 166, 72, diep + 8, 12));
    binnen(rechthoek(92, 166, 72, diep + 8, 12), () => {
      for (const x of [104, 120, 136, 152]) vlam(x, 166 + diep, 0.75, 0, ORANJE, ZON, x * 0.13 + m.ad * 0.2);
    });
    for (const x of [108, 128, 148])
      streep(
        [
          [x, 168],
          [x, 170 + diep],
        ],
        dun(),
        GRIJS_D,
        false,
      );
    kopRond(128, 122, 70, 40);
    felleOgen(128, 146, 20, 11, m, heet ? CREAM : ZON);
  });
}

// de ijsbrok: een brok ijs met een geleende sjaal
function tekenIjsbrok(p, m) {
  const IJS = '#cfeaff',
    IJS_D = '#8fc4ee';
  lijf(m, { hup: 4, wieg: 0.05, duik: 10 }, () => {
    for (const k of [-1, 1]) vul2(IJS, IJS_D, rechthoek(128 + k * 30 - 17, 208 - Math.max(0, k * m.s) * 10, 34, 29, 7), -4, -4);
    const arm = k =>
      op(128 + k * 62, 142, k * (0.2 + (k > 0 ? -1.5 * m.terug + 0.5 * m.slag : 0.1 * m.s)), 1, () => {
        vul2(
          IJS,
          IJS_D,
          veelhoek([
            [-12, -8],
            [12, -8],
            [20, 42],
            [10, 62],
            [-14, 60],
            [-19, 38],
          ]),
          -4,
          -4,
        );
      });
    arm(-1);
    vul2(
      IJS,
      IJS_D,
      veelhoek([
        [76, 122],
        [92, 78],
        [122, 58],
        [158, 72],
        [182, 118],
        [186, 186],
        [162, 218],
        [94, 218],
        [70, 184],
      ]),
      -10,
      -8,
    );
    for (const pts of [
      [
        [92, 78],
        [112, 104],
        [76, 122],
      ],
      [
        [158, 72],
        [146, 102],
        [182, 118],
      ],
      [
        [112, 104],
        [146, 102],
      ],
    ])
      streep(pts, dun(), '#5f9fd4', false);
    for (const [x, y, h] of [
      [104, 70, -0.4],
      [128, 58, 0],
      [152, 70, 0.4],
    ])
      op(x, y, h, 1, () =>
        vul(
          CREAM,
          veelhoek([
            [-9, 5],
            [0, -30],
            [9, 5],
          ]),
          dun(),
        ),
      );
    kopRond(129, 98, 58, 64);
    // de sjaal
    lijn(
      [
        [76, 158],
        [128, 174],
        [184, 156],
      ],
      KORAAL,
      17,
    );
    lijn(
      [
        [98, 168],
        [90 + 5 * m.s, 206],
      ],
      KORAAL,
      14,
      false,
    );
    arm(1);
    if (p.rug) return;
    felleOgen(128, 128, 22, 12, m, BLAUW);
    if (!m.au) tanden(108, 148, 146, 7 + 6 * m.slag, 5, CREAM);
  });
}

// ------------------------------------------------------------------ de monsters
export const DWARSLIGGERS = {
  deurdrager: {
    naam: 'Deurdrager',
    hp: 1.1,
    dmg: 1,
    snel: 3.8,
    r: 0.8,
    hoog: 1.8,
    aanval: [mep({ cd: 2, wind: 0.7, r: 2.4 }), storm({ cd: 9, lang: 9 })],
    buit: 'goblin',
    stem: 'mKrijs',
    reactie: 'schild',
    tekening: maak(2.1, 2.1, tekenDeurdrager),
  },
  grafwachter: {
    naam: 'Grafwachter',
    hp: 1.2,
    dmg: 1.15,
    snel: 4,
    r: 0.8,
    hoog: 2.1,
    aanval: [mep({ cd: 2, wind: 0.65, r: 2.6 }), golf({ cd: 11, max: 9 })],
    buit: 'ondood',
    stem: 'mRammel',
    reactie: 'schild',
    tekening: maak(2.4, 2.4, tekenGrafwachter, 0.94),
  },
  stekelrug: {
    naam: 'Stekelrug',
    hp: 1.1,
    dmg: 1,
    snel: 4.6,
    r: 0.8,
    hoog: 1.6,
    aanval: [mep({ cd: 1.7, wind: 0.5 }), sprong({ cd: 7 })],
    buit: 'dier',
    stem: 'mGrom',
    reactie: 'stekels',
    tekening: maak(2.1, 2.1, tekenStekelrug, 0.9),
  },
  spiegelkrab: {
    naam: 'Spiegelkrab',
    hp: 1.1,
    dmg: 1.05,
    snel: 4.2,
    r: 0.9,
    hoog: 1.6,
    aanval: [mep({ cd: 1.7, wind: 0.5, r: 2.5 }), schot({ cd: 4, soort: 'licht', snel: 15 })],
    buit: 'dier',
    stem: 'mPiep',
    reactie: 'spiegel',
    tekening: maak(2.3, 2.3, tekenSpiegelkrab, 0.96),
  },
  vuurvreter: {
    naam: 'Vuurvreter',
    hp: 1.1,
    dmg: 1.1,
    snel: 4.8,
    r: 0.8,
    hoog: 1.8,
    aanval: [mep({ cd: 1.7, wind: 0.5 }), bom({ cd: 6, r: 2.6 })],
    buit: 'magie',
    stem: 'mGrom',
    reactie: 'vuur',
    tekening: maak(2.2, 2.2, tekenVuurvreter, 0.94),
  },
  ijsbrok: {
    naam: 'IJsbrok',
    hp: 1.4,
    dmg: 1.2,
    snel: 3.6,
    r: 1,
    hoog: 2.2,
    aanval: [mep({ cd: 2.1, wind: 0.7, r: 2.8, f: 1.1 }), golf({ cd: 10, max: 10 })],
    buit: 'steen',
    stem: 'mKreun',
    reactie: 'ijs',
    tekening: maak(2.6, 2.6, tekenIjsbrok, 0.98),
  },
};
