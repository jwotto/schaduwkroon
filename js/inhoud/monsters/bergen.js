// De Donderbergen: orks, trollen en wat er vliegt.
// Elk monster is één blok onderaan: wat hij kan, hoe hij klinkt en welke tekenfunctie erbij hoort. Zie "Zo voeg je iets toe" in de README.

import { mep, sprong, storm, schot, bom, cirkel, golf, kegel, roep } from './aanvallen.js';
import {
  kopRond,
  KORAAL,
  BLAUW,
  ZON,
  BUBBLEGUM,
  INK,
  KORAAL_D,
  MINT_D,
  ZON_D,
  ORK,
  GIF,
  BOT,
  BOT_D,
  GRIJS,
  GRIJS_D,
  GRIJS_L,
  ZWART,
  BRUIN,
  BRUIN_D,
  HUID,
  HUID_D,
  PAARS,
  PAARS_D,
  NACHT,
  NACHT_D,
  ZAND,
  ZAND_D,
  ORANJE,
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
  open,
  ster,
  vlak,
  rand,
  vul,
  binnen,
  vul2,
  lijn,
  streep,
  om,
  op,
  felOog,
  felleOgen,
  tanden,
  mondOpen,
  vlam,
  blad,
  knots,
  staf,
  figuur,
  orkKop,
  stoom,
  maak,
} from './verf.js';

function bijl(L, dubbel = false, blad_ = GRIJS_L, steel = BRUIN) {
  lijn(
    [
      [-14, 0],
      [L, 0],
    ],
    steel,
    5,
    false,
  );
  for (const k of dubbel ? [-1, 1] : [-1]) {
    vul(
      blad_,
      kromme([
        [L - 18, k * 2],
        [L - 30, k * 24],
        [L - 12, k * 34],
        [L + 6, k * 26],
        [L - 4, k * 2],
      ]),
    );
    streep(
      [
        [L - 26, k * 22],
        [L - 12, k * 27],
        [L + 2, k * 23],
      ],
      fijn(),
      GRIJS_D,
    );
  }
  vul(GRIJS_D, rechthoek(L - 16, -4.5, 16, 9, 2), dun());
}

// orkbaas (baas): Gorruk IJzerkaak, zwaar gepantserd, tweehandige bijl; fase 1 = razend
function tekenOrkbaas(p, m) {
  const woest = p.fase >= 1;
  figuur(
    p,
    m,
    {
      cx: 106,
      kopR: 29,
      kopY: 86,
      schY: 126,
      schB: 44,
      heupY: 192,
      heupB: 27,
      armL: 46,
      armDik: 16,
      beenDik: 16,
      huid: ORK,
      romp: GRIJS,
      romp2: GRIJS_D,
      mouw: ORK,
      broek: ZWART,
      schoen: GRIJS_D,
      hup: 4,
      wieg: 0.05,
      duik: 5,
      arm: woest ? 0.7 : 1.1,
      armSlag: 0.75,
      wapen: woest ? -1.55 : -1.25,
      wapenTerug: -2.3,
      wapenSlag: 1.2,
    },
    {
      achter: P =>
        vul2(
          BRUIN,
          BRUIN_D,
          veelhoek([
            [P.cx - 46, P.schY],
            [P.cx + 46, P.schY],
            [P.cx + 50 + 4 * m.s, 214],
            [P.cx + 30, 204],
            [P.cx + 12, 218],
            [P.cx - 8, 204],
            [P.cx - 28, 218],
            [P.cx - 50 + 4 * m.s, 206],
          ]),
        ), // bontmantel
      romp: P => {
        if (P.rug) return;
        streep(
          [
            [P.cx, P.schY],
            [P.cx, P.heupY - 8],
          ],
          dun(),
          GRIJS_D,
          false,
        );
        streep(
          [
            [P.cx - 30, P.schY + 26],
            [P.cx, P.schY + 34],
            [P.cx + 30, P.schY + 26],
          ],
          dun(),
          GRIJS_D,
        );
        streep(
          [
            [P.cx - P.heupB - 8, P.heupY - 4],
            [P.cx + P.heupB + 8, P.heupY - 4],
          ],
          LW * 1.2,
          INK,
          false,
        );
        vul(BOT, rond(P.cx, P.heupY - 4, 9), dun());
        vlak(INK, rond(P.cx - 3, P.heupY - 5, 2));
        vlak(INK, rond(P.cx + 3, P.heupY - 5, 2));
        for (const k of [-1, 1])
          vul2(
            GRIJS,
            GRIJS_D,
            veelhoek([
              [P.cx + k * 6, P.heupY + 2],
              [P.cx + k * 30, P.heupY + 2],
              [P.cx + k * 26, P.heupY + 26],
              [P.cx + k * 10, P.heupY + 20],
            ]),
            -3,
            -3,
          ); // heupplaten
      },
      schouders: P => {
        for (const k of [-1, 1]) {
          const sx = P.cx + k * (P.schB + 4),
            sy = P.schY + 2;
          vul(
            BOT,
            veelhoek([
              [sx - 7, sy - 8],
              [sx + k * 12, sy - 34],
              [sx + 9, sy - 6],
            ]),
          );
          vul2(GRIJS, GRIJS_D, ovaal(sx, sy, 20, 15), -4, -4);
        }
      },
      kop: P =>
        orkKop(P, m, {
          kaak: GRIJS_L,
          oog: woest ? KORAAL : ZON,
          open: woest ? 0.3 : 0,
          helm: (x, y, r) => {
            for (const k of [-1, 1])
              vul(
                BOT,
                kromme([
                  [x + k * r * 0.7, y - r * 0.6],
                  [x + k * r * 1.7, y - r * 0.9],
                  [x + k * r * 1.5, y - r * 1.9],
                  [x + k * r * 1.2, y - r * 1.0],
                  [x + k * r * 0.8, y - r * 0.95],
                ]),
              ); // hoorns
            vul2(
              GRIJS_D,
              ZWART,
              kromme([
                [x - r * 1.05, y - r * 0.42],
                [x - r * 0.8, y - r * 1.1],
                [x + r * 0.8, y - r * 1.1],
                [x + r * 1.05, y - r * 0.42],
                [x, y - r * 0.62],
              ]),
              -4,
              -4,
            );
            if (P.rug) vul2(GRIJS_D, ZWART, ovaal(x, y - r * 0.1, r * 1.06, r * 0.95), -4, -4);
            else
              vul(
                GRIJS_D,
                veelhoek([
                  [x - 5, y - r * 0.75],
                  [x + 5, y - r * 0.75],
                  [x, y - r * 0.08],
                ]),
                dun(),
              ); // neusstuk
          },
        }),
      wapen: () => bijl(52, true),
    },
  );
  if (woest && !p.rug) {
    stoom(46 + 3 * m.ad, 58, 0.9);
    stoom(160 - 3 * m.ad, 50, 0.8);
  }
}

// draak (baas): rode draak met vleugels, hoorns en een lange nek. aanval = vuurspuwen; fase 1 = vleugels wijd, vlammen uit de neusgaten
function tekenDraak(p, m) {
  const woest = p.fase >= 1,
    fl = m.vl * (woest ? 0.16 : 0.1) + 0.12 * m.s;
  // vleugel met de schouder op (0, 0), wijst naar linksboven
  const vleugel = (x, y, hoek, s, vlies, spiegel = 1) =>
    op(
      x,
      y,
      hoek,
      s,
      () => {
        vul(
          vlies,
          veelhoek([
            [0, 0],
            [-30, -50],
            [-52, -92],
            [-96, -104],
            [-82, -76],
            [-104, -52],
            [-82, -36],
            [-84, -8],
            [-48, -14],
            [-8, 18],
          ]),
        );
        streep(
          [
            [-52, -92],
            [-104, -52],
          ],
          dun(),
        );
        streep(
          [
            [-52, -92],
            [-84, -8],
          ],
          dun(),
        );
        lijn(
          [
            [0, 0],
            [-30, -50],
            [-52, -92],
            [-96, -104],
          ],
          KORAAL,
          5,
          false,
        );
        vul(
          BOT,
          veelhoek([
            [-56, -90],
            [-50, -112],
            [-46, -92],
          ]),
          dun(),
        );
      },
      spiegel,
    );
  const stekel = (x, y, hoek, s = 1) =>
    op(x, y, hoek, s, () =>
      vul(
        BOT,
        veelhoek([
          [-7, 2],
          [0, -16],
          [7, 2],
        ]),
        dun(),
      ),
    );
  g.save();
  g.translate(128 + 4 * m.slag - 5 * m.terug, 240 - 4 * m.hup);
  g.scale(0.94 * (1 + 0.06 * m.pijn), 0.94 * (1 - 0.09 * m.pijn + 0.01 * m.ad));
  g.translate(-128, -240);
  if (p.rug) {
    // van achteren: vleugels naar weerszijden, staart naar de kijker, stekels over de rug
    const hy = 76 - 10 * m.slag + 10 * m.pijn;
    for (const k of [-1, 1])
      vleugel(128 - k * 20, 150, (woest ? 0.5 : 0.2) + fl, woest ? 0.92 : 0.84, k > 0 ? ROOD_D : '#992a37', k);
    kopRond(128, hy - 14, 38, 50);
    if (m.slag > 0.1) vul(ORANJE, ster(128, hy - 6, 30, 34 + 16 * m.slag, 10, p.aanval * 7), dun()); // vuurgloed voor de kop
    for (const k of [-1, 1]) {
      const til = Math.max(0, k * m.s) * 8;
      vul2(KORAAL, KORAAL_D, ovaal(128 + k * 40, 208 - til, 22, 28), -4, -4);
      vul(KORAAL, ovaal(128 + k * 46, 234 - til, 20, 8));
    }
    lijn(
      [
        [128, 150],
        [124 + 4 * m.s, 110],
        [128, hy + 10],
      ],
      KORAAL,
      24,
    );
    for (const k of [-1, 1])
      vul(
        BOT,
        kromme([
          [128 + k * 8, hy - 12],
          [128 + k * 34, hy - 30],
          [128 + k * 30, hy - 62],
          [128 + k * 18, hy - 30],
          [128 + k * 4, hy - 18],
        ]),
      );
    vul2(KORAAL, KORAAL_D, ovaal(128, hy, 24, 22), -4, -4);
    vul2(
      KORAAL,
      KORAAL_D,
      kromme([
        [82, 196],
        [88, 150],
        [128, 132],
        [168, 150],
        [174, 196],
        [150, 232],
        [106, 232],
      ]),
      -7,
      -6,
    );
    const zw = 8 * m.s + 4 * m.ad;
    rand(
      open([
        [128, 206],
        [150 + zw, 236],
        [196 + zw, 232],
      ]),
      18 + 2 * LW,
    );
    rand(
      open([
        [196 + zw, 232],
        [222 + zw, 228],
        [226 + zw, 206],
      ]),
      9 + 2 * LW,
    );
    rand(
      open([
        [128, 206],
        [150 + zw, 236],
        [196 + zw, 232],
      ]),
      18,
      KORAAL,
    );
    rand(
      open([
        [196 + zw, 232],
        [222 + zw, 228],
        [226 + zw, 206],
      ]),
      9,
      KORAAL,
    );
    vul(
      ROOD_D,
      veelhoek([
        [216 + zw, 206],
        [226 + zw, 184],
        [238 + zw, 208],
        [227 + zw, 202],
      ]),
    );
    for (const [x, y, s] of [
      [128, hy + 26, 0.8],
      [127, 116, 0.9],
      [128, 142, 1.1],
      [128, 168, 1.2],
      [128, 196, 1.1],
    ])
      stekel(x, y, 0, s);
    g.restore();
    return;
  }
  // kop: plek en richting (uithalen = nek terug, klap = omlaag-naar-voren met de bek wijd open)
  const hx = 176 - 20 * m.terug + 2 * m.slag - 12 * m.pijn,
    hy = 82 - 10 * m.terug + 24 * m.slag + 6 * m.pijn + 2 * m.ad,
    hh = 0.08 - 0.35 * m.terug + 0.66 * m.slag - 0.3 * m.pijn;
  const bek = 0.1 + 0.62 * m.slag + 0.08 * m.terug + (woest ? 0.08 : 0);
  // verre vleugel (bij fase 1 gespiegeld en wijd, achter de kop langs)
  if (woest) vleugel(128, 142, 0.42 + fl, 0.9, '#992a37', -1);
  else vleugel(140, 132, 0.12 + fl, 0.72, '#992a37');
  // staart met een pijlpunt
  const zw = 5 * m.ad + 6 * m.s,
    st1 = open([
      [92, 208],
      [54, 238],
      [28, 208 + zw * 0.4],
    ]),
    st2 = open([
      [28, 208 + zw * 0.4],
      [16, 184 + zw],
      [28, 162 + zw],
    ]);
  rand(st1, 17 + 2 * LW);
  rand(st2, 9 + 2 * LW);
  rand(st1, 17, KORAAL);
  rand(st2, 9, KORAAL);
  vul(
    ROOD_D,
    veelhoek([
      [18, 164 + zw],
      [32, 138 + zw],
      [40, 166 + zw],
      [29, 158 + zw],
    ]),
  );
  for (const [x, y, h] of [
    [70, 156, -0.7],
    [84, 136, -0.45],
    [104, 126, -0.2],
    [46, 226, -2.4],
    [28, 214, -2.0],
  ])
    stekel(x, y, h); // rugstekels
  vleugel(106, 140, (woest ? 0.3 : 0) + fl, woest ? 0.92 : 0.8, ROOD_D); // voorste vleugel
  // achterpoot en lijf
  const til = Math.max(0, m.s) * 9;
  const lijfPad = kromme([
    [60, 198],
    [70, 150],
    [112, 128],
    [152, 140],
    [162, 182],
    [148, 226],
    [96, 238],
    [64, 226],
  ]);
  vul2(KORAAL, KORAAL_D, lijfPad, -7, -6);
  binnen(lijfPad, () => {
    vlak(ZAND, ovaal(160, 196, 28, 52));
    for (let i = 0; i < 5; i++)
      streep(
        [
          [128, 158 + i * 15],
          [170, 152 + i * 15],
        ],
        fijn(),
        ZAND_D,
      );
  }); // buikschubben
  rand(lijfPad);
  vul2(KORAAL, KORAAL_D, ovaal(98, 204 - til * 0.5, 28, 32, -0.2), -5, -5);
  vul(
    KORAAL,
    kromme([
      [92, 226 - til],
      [128, 224 - til],
      [144, 236 - til],
      [92, 240 - til],
    ]),
  );
  tanden(120, 146, 236 - til, 6, 3, BOT);
  // nek
  const nek = open([
    [136, 162],
    [170 + 0.3 * (hx - 176), 146],
    [148 + 0.6 * (hx - 176), 108 + 0.5 * (hy - 82)],
    [hx - 8, hy + 8],
  ]);
  rand(nek, 25 + 2 * LW);
  rand(nek, 25, KORAAL);
  stekel(150 + 0.5 * (hx - 176), 118 + 0.3 * (hy - 82), -1.2, 0.9);
  stekel(160 + 0.8 * (hx - 176), 96 + 0.6 * (hy - 82), -0.9, 0.8);
  // voorpootje met klauwen
  const ay = 8 * m.terug - 6 * m.slag + Math.max(0, -m.s) * 6;
  lijn(
    [
      [146, 178],
      [166, 196 - ay],
      [176, 186 - ay],
    ],
    KORAAL,
    9,
  );
  tanden(170, 186, 184 - ay, -7, 3, BOT);
  // kop (eigen assen: schedel op 0,0, snuit langs +x)
  op(hx, hy, hh, 1, () => {
    kopRond(14, 0, 50, 24);
    kopRond(-14, -34, 24, 34);
    vul(
      BOT_D,
      kromme([
        [-2, -16],
        [-22, -40],
        [-34, -64],
        [-8, -40],
        [8, -16],
      ]),
    ); // verre hoorn
    if (m.slag > 0.08) {
      // vuur: drie effen lagen
      const L = 0.3 + 0.55 * m.slag,
        w = Math.sin(p.aanval * 40) * 3;
      op(44, 14, 0.22, 1, () => {
        vul(
          KORAAL,
          kromme([
            [0, -5],
            [30 * L, -22],
            [64 * L, -24 + w],
            [86 * L, -6],
            [72 * L, 2 - w],
            [90 * L, 14],
            [60 * L, 26 + w],
            [28 * L, 20],
            [0, 7],
          ]),
        );
        vlak(
          ORANJE,
          kromme([
            [2, -3],
            [28 * L, -14],
            [58 * L, -14 + w],
            [72 * L, -2],
            [56 * L, 14],
            [26 * L, 13],
            [2, 5],
          ]),
        );
        vlak(
          ZON,
          kromme([
            [4, -2],
            [24 * L, -7],
            [46 * L, -6],
            [52 * L, 2],
            [40 * L, 8],
            [20 * L, 7],
            [4, 3],
          ]),
        );
      });
    }
    vul(
      NACHT_D,
      veelhoek([
        [2, 6],
        [50, 4],
        [46 * Math.cos(bek) + 2, 12 + 46 * Math.sin(bek)],
        [4, 18],
      ]),
      dun(),
    ); // bek van binnen
    op(0, 10, bek, 1, () => {
      vul2(
        KORAAL,
        KORAAL_D,
        kromme([
          [-8, -3],
          [46, 0],
          [52, 8],
          [10, 15],
          [-10, 10],
        ]),
        -3,
        -3,
      );
      tanden(16, 46, 1, -7, 4);
    }); // onderkaak
    vul(
      ZON_D,
      veelhoek([
        [-12, 4],
        [-34, 8 + 3 * m.ad],
        [-16, 22],
      ]),
    ); // kaakvin
    vul2(
      KORAAL,
      KORAAL_D,
      kromme([
        [-22, -4],
        [-12, -22],
        [12, -21],
        [32, -10],
        [54, -9],
        [60, 2],
        [52, 11],
        [8, 13],
        [-16, 15],
      ]),
      -4,
      -4,
    ); // schedel en snuit
    tanden(18, 54, 10, 8, 5);
    vul(
      BOT,
      kromme([
        [-10, -14],
        [-34, -32],
        [-52, -52],
        [-22, -40],
        [2, -18],
      ]),
    ); // hoorn
    vlak(INK, ovaal(52, -3, 3.2, 2.2));
    streep(
      [
        [40, -9],
        [46, -5],
      ],
      fijn(),
    );
    if (woest) {
      vlam(55, -8, 0.62, 0.5, ORANJE, ZON, p.adem * 4);
      vlam(48, -11, 0.5, 0.2, ORANJE, ZON, p.adem * 4 + 0.4);
    } // vlammen uit de neusgaten
    felOog(10, -6, 9, 1, m, woest ? ZON : ZON, true);
    if (!m.au)
      streep(
        [
          [-6, -17],
          [22, -8],
        ],
        LW * 1.1,
        INK,
        false,
      );
  });
  g.restore();
}

// ================================================================== Gebied 3: de bergen

// ork: krijger met bijl, slagtanden en schouderplaten
function tekenOrk(p, m) {
  figuur(
    p,
    m,
    {
      cx: 108,
      kopR: 27,
      kopY: 92,
      schY: 130,
      schB: 40,
      heupY: 194,
      heupB: 24,
      armL: 44,
      armDik: 15,
      beenDik: 14,
      huid: ORK,
      romp: BRUIN,
      romp2: BRUIN_D,
      mouw: ORK,
      broek: BRUIN_D,
      schoen: ZWART,
      duik: 7,
      armSlag: 0.65,
      wapenSlag: 1.15,
    },
    {
      romp: P => {
        streep(
          [
            [P.cx - P.heupB - 8, P.heupY - 4],
            [P.cx + P.heupB + 8, P.heupY - 4],
          ],
          LW * 1.2,
          INK,
          false,
        );
        if (!P.rug) {
          streep(
            [
              [P.cx - 32, P.schY + 4],
              [P.cx + 22, P.heupY - 8],
            ],
            LW,
            ZWART,
            false,
          );
          vul(GRIJS_L, rechthoek(P.cx - 6, P.heupY - 10, 12, 12, 2), dun());
        }
      },
      schouders: P => {
        for (const k of [-1, 1]) {
          const sx = P.cx + k * (P.schB + 3),
            sy = P.schY + 2;
          vul(
            BOT,
            veelhoek([
              [sx - 6, sy - 8],
              [sx + k * 8, sy - 28],
              [sx + 8, sy - 6],
            ]),
          );
          vul2(GRIJS, GRIJS_D, ovaal(sx, sy, 17, 13), -4, -4);
        }
      },
      kop: P =>
        orkKop(P, m, {
          helm: (x, y, r) => {
            vul(
              NACHT_D,
              kromme([
                [x - 9, y - r * 0.85],
                [x - 6, y - r * 1.7],
                [x + 10, y - r * 1.55],
                [x + 10, y - r * 0.85],
              ]),
            );
            if (P.rug)
              vul(
                NACHT_D,
                kromme([
                  [x - 8, y - r * 0.9],
                  [x + 10, y - r * 0.9],
                  [x + 12, y + r * 0.5],
                  [x - 8, y + r * 0.4],
                ]),
              );
          },
        }),
      wapen: () => bijl(48),
    },
  );
}
// orksjamaan: ork met een schedelmasker en een staf met veren
function tekenOrksjamaan(p, m) {
  figuur(
    p,
    m,
    {
      cx: 114,
      kopR: 27,
      kopY: 96,
      schY: 134,
      schB: 34,
      heupY: 194,
      heupB: 22,
      armL: 42,
      armDik: 12,
      huid: ORK,
      gewaad: PAARS_D,
      gewaad2: NACHT,
      zoom: 40,
      rafel: true,
      mouw: ORK,
      schoen: BRUIN_D,
      arm: 0.75,
      armTerug: -0.35,
      armSlag: 0.2,
      wapen: -1.5,
      wapenTerug: -1.9,
      wapenSlag: -1.15,
      duik: 5,
    },
    {
      romp: P => {
        vul(BOT_D, ster(P.cx, P.schY + 4, 22, 34, 9, 0.2), dun()); // bontkraag
        if (!P.rug)
          for (let i = 0; i < 4; i++)
            vul(
              BOT,
              veelhoek([
                [P.cx - 17 + i * 10, P.schY + 22],
                [P.cx - 13 + i * 10, P.schY + 34],
                [P.cx - 9 + i * 10, P.schY + 22],
              ]),
              fijn(),
            ); // tandenketting
        streep(
          [
            [P.cx - 26, P.heupY - 6],
            [P.cx + 26, P.heupY - 6],
          ],
          LW,
          BRUIN_D,
          false,
        );
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        orkKop(P, m, {
          oog: KORAAL,
          helm: () => {
            for (const k of [-1, 1]) {
              vul(
                BOT,
                kromme([
                  [x + k * r * 0.5, y - r * 0.9],
                  [x + k * r * 1.3, y - r * 1.2],
                  [x + k * r * 1.25, y - r * 2.0],
                  [x + k * r * 0.95, y - r * 1.25],
                  [x + k * r * 0.7, y - r * 1.0],
                ]),
              );
              blad(x + k * r * 0.95, y - r * 0.3, k * 2.2 + 0.1 * m.s, 0.8, k > 0 ? KORAAL : BLAUW);
            }
            if (P.rug) vul2(BOT, BOT_D, ovaal(x, y - r * 0.2, r * 1.02, r * 0.9), -4, -4);
            else
              vul2(
                BOT,
                BOT_D,
                kromme([
                  [x - r * 1.02, y - r * 0.15],
                  [x - r * 0.82, y - r * 1.12],
                  [x + r * 0.82, y - r * 1.12],
                  [x + r * 1.02, y - r * 0.15],
                  [x + r * 0.42, y + r * 0.22],
                  [x, y + r * 0.02],
                  [x - r * 0.42, y + r * 0.22],
                ]),
                -4,
                -4,
              ); // schedelmasker
          },
        });
      },
      wapen: () => {
        staf(54, BRUIN, 40);
        blad(44, 3, 2.5 + 0.15 * m.s, 0.8, KORAAL);
        blad(50, 3, 2.9 + 0.15 * m.s, 0.8, BLAUW);
        if (m.slag > 0.1) vul(GIF, ster(60, 0, 11, 12 + 10 * m.slag, 8, p.aanval * 9), dun());
        vul(BOT, rond(60, 0, 9), dun());
        vlak(INK, rond(62, -3.5, 2.2));
        vlak(INK, rond(62, 3.5, 2.2));
      },
    },
  );
}
// harpij: vliegt, krijst, klauwen vooruit
function tekenHarpij(p, m) {
  const veer = kromme([
    [10, 8],
    [-2, -30],
    [-34, -64],
    [-40, -36],
    [-58, -40],
    [-48, -14],
    [-62, -8],
    [-28, 14],
  ]);
  g.save();
  g.translate(0, 5 * m.ad - 4 * m.vl + 12 * m.slag - 8 * m.terug);
  om(128, 140, 0, 1 + 0.08 * m.pijn, 1 - 0.1 * m.pijn, () => {
    for (const k of [-1, 1])
      op(
        128 - k * 22,
        120,
        -0.45 + 0.55 * m.vl + 0.3 * m.terug - 0.25 * m.slag,
        1.3,
        () => vul2(PAARS, PAARS_D, veer, -4, -4, LW / 1.3),
        k,
      );
    vul(
      PAARS_D,
      veelhoek([
        [112, 170],
        [100, 212],
        [118, 200],
        [128, 218],
        [138, 200],
        [156, 212],
        [144, 170],
      ]),
    );
    for (const k of [-1, 1]) {
      // poten met klauwen (slaan toe bij de klap)
      const kx = 128 + k * (16 + 4 * m.slag),
        ky = 196 + 12 * m.slag - 10 * m.terug;
      lijn(
        [
          [128 + k * 12, 172],
          [kx, ky],
        ],
        ZON_D,
        5,
        false,
      );
      for (const da of [-0.6, 0, 0.6])
        lijn(
          [
            [kx, ky],
            [kx + 11 * Math.sin(da), ky + 11 * Math.cos(da)],
          ],
          ZON_D,
          3,
          false,
        );
    }
    vul2(PAARS, PAARS_D, ovaal(128, 146, 30, 36), -5, -5);
    vul(
      BUBBLEGUM,
      veelhoek([
        [104, 122],
        [112, 138],
        [120, 126],
        [128, 142],
        [136, 126],
        [144, 138],
        [152, 122],
        [128, 114],
      ]),
    ); // verenkraag
    kopRond(128, 90, 36, 36);
    vul(KORAAL, ster(128, 90, 25, 38, 8, 0.2 + 0.05 * m.vl)); // wilde haren
    if (p.rug) {
      vul(KORAAL, ster(128, 94, 20, 30, 7, 0.5), dun());
      return;
    }
    vul2(HUID, HUID_D, ovaal(128, 96, 21, 23), -4, -4);
    felleOgen(128, 92, 10, 7, m, ZON);
    if (!m.au)
      for (const k of [-1, 1])
        streep(
          [
            [128 + k * 18, 80],
            [128 + k * 4, 88],
          ],
          LW * 0.8,
          INK,
          false,
        );
    mondOpen(128, 108, 8, 4 + 6 * m.slag + 2 * m.terug, false);
    tanden(123, 133, 105, 5, 2);
  });
  g.restore();
}
// steengolem: gestapelde rotsblokken met gloeiende ogen en een gloeiende scheur
function tekenSteengolem(p, m) {
  figuur(
    p,
    m,
    {
      cx: 120,
      kopR: 22,
      kopY: 94,
      schY: 126,
      schB: 42,
      heupY: 194,
      heupB: 26,
      armL: 46,
      armDik: 19,
      beenDik: 20,
      handR: 16,
      huid: GRIJS,
      romp: GRIJS,
      romp2: GRIJS_D,
      mouw: GRIJS,
      broek: GRIJS_D,
      schoen: GRIJS_D,
      hup: 3,
      wieg: 0.05,
      duik: 7,
      arm: 1.3,
      armSlag: 0.4,
      armTerug: -1.0,
    },
    {
      romp: P => {
        const blok = veelhoek([
          [P.cx - 48, P.schY - 6],
          [P.cx - 18, P.schY - 16],
          [P.cx + 26, P.schY - 13],
          [P.cx + 50, P.schY + 2],
          [P.cx + 44, P.heupY - 12],
          [P.cx + 24, P.heupY + 10],
          [P.cx - 26, P.heupY + 12],
          [P.cx - 46, P.heupY - 8],
        ]);
        vul2(GRIJS, GRIJS_D, blok, -8, -6);
        binnen(blok, () => {
          vlak(MINT_D, ovaal(P.cx - 40, P.schY + 2, 18, 12));
        });
        if (!P.rug) {
          const z = [
            [P.cx - 6, P.schY + 6],
            [P.cx + 6, P.schY + 20],
            [P.cx - 4, P.schY + 32],
            [P.cx + 8, P.schY + 48],
          ];
          streep(z, 8, INK, false);
          streep(z, 3.5, ORANJE, false);
        } // gloeiende scheur
        else
          streep(
            [
              [P.cx - 10, P.schY + 10],
              [P.cx + 4, P.schY + 30],
              [P.cx - 6, P.schY + 50],
            ],
            dun(),
            GRIJS_D,
            false,
          );
        rand(blok);
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        vul2(
          GRIJS,
          GRIJS_D,
          veelhoek([
            [x - r * 1.1, y + r * 0.7],
            [x - r * 1.15, y - r * 0.3],
            [x - r * 0.5, y - r],
            [x + r * 0.6, y - r * 0.95],
            [x + r * 1.15, y - r * 0.2],
            [x + r, y + r * 0.8],
            [x, y + r],
          ]),
          -5,
          -4,
        );
        if (P.rug) return;
        felleOgen(x, y - r * 0.1, r * 0.48, r * 0.3, m, ORANJE, false);
        streep(
          [
            [x - r * 0.5, y + r * 0.55],
            [x - r * 0.15, y + r * 0.42],
            [x + r * 0.15, y + r * 0.6],
            [x + r * 0.5, y + r * 0.45],
          ],
          dun(),
          INK,
          false,
        );
      },
    },
  );
}
// trol: bergtrol met knots en armen tot op de grond
function tekenTrol(p, m) {
  const T = '#7fb5a0',
    TD = '#5b907c';
  figuur(
    p,
    m,
    {
      cx: 108,
      kopR: 27,
      kopY: 100,
      schY: 132,
      schB: 42,
      heupY: 198,
      heupB: 26,
      armL: 62,
      armDik: 15,
      beenDik: 15,
      handR: 12,
      huid: T,
      romp: T,
      romp2: TD,
      broek: TD,
      schoen: TD,
      hup: 4,
      wieg: 0.07,
      duik: 6,
      arm: 1.35,
      armLinks: 1.4,
      armSlag: 0.8,
      wapen: -1.2,
      wapenSlag: 1.25,
    },
    {
      romp: P => {
        vul2(T, TD, ovaal(P.cx, 176, 44, 34), -6, -6);
        vul2(
          BRUIN,
          BRUIN_D,
          veelhoek([
            [P.cx - 38, 196],
            [P.cx + 38, 196],
            [P.cx + 28, 222],
            [P.cx + 6, 212],
            [P.cx - 12, 224],
            [P.cx - 30, 212],
          ]),
          -4,
          -4,
        );
        streep(
          [
            [P.cx - 40, 196],
            [P.cx + 40, 196],
          ],
          LW,
          BRUIN_D,
          false,
        );
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        orkKop(P, m, {
          huid: T,
          huid2: TD,
          helm: () =>
            vul(
              ORANJE,
              kromme([
                [x - 12, y - r * 0.8],
                [x - 16, y - r * 1.5],
                [x - 2, y - r * 1.2],
                [x + 6, y - r * 1.75],
                [x + 14, y - r * 1.15],
                [x + 14, y - r * 0.8],
              ]),
            ),
        });
        if (!P.rug) vul2(T, TD, ovaal(x + 1, y + r * 0.14, 9, 11), -2, -3, dun()); // knolneus
      },
      wapen: () => knots(56, BRUIN, BRUIN_D, false),
    },
  );
}

// ------------------------------------------------------------------ de monsters
export const BERGEN = {
  ork: {
    naam: 'Ork-plunderaar',
    hp: 1.25,
    dmg: 1.15,
    snel: 4.8,
    r: 0.9,
    hoog: 2.3,
    aanval: [mep({ r: 2.8, f: 1.1 }), storm({ cd: 8 })],
    buit: 'ork',
    stem: 'mBrul',
    trekjes: ['schopt'],
    tekening: maak(2.5, 2.5, tekenOrk, 0.94),
  },
  orksjamaan: {
    naam: 'Ork-sjamaan',
    hp: 0.95,
    dmg: 1.1,
    snel: 4,
    r: 0.8,
    hoog: 2.2,
    afstand: 14,
    aanval: [
      schot({ soort: 'bliksem', snel: 20 }),
      cirkel({ n: 2, cd: 7, naam: 'bliksem' }),
      { t: 'genees', cd: 9, bereik: [0, 20], wind: 1, f: 0.25 },
    ],
    buit: 'ork',
    stem: 'mBrul',
    tekening: maak(2.4, 2.4, tekenOrksjamaan, 0.92),
  },
  orkbaas: {
    naam: 'Gorruk IJzerkaak',
    baas: true,
    hp: 10,
    dmg: 1.15,
    snel: 4.8,
    r: 1.7,
    hoog: 4,
    aanval: [
      mep({ r: 4.6, wind: 0.75, f: 1.3 }),
      storm({ cd: 7, lang: 22, breed: 3.6, f: 1.7 }),
      golf({ cd: 9, n: 2 }),
      roep({ wat: 'ork', n: 2, cd: 32 }),
      kegel({ naam: 'bijlworp', cd: 10, hoek: 0.35, lang: 18 }),
    ],
    buit: 'baas',
    stem: 'mBrul',
    titel: 'Krijgsheer van de Donderbergen',
    tekening: maak(4.4, 4.4, tekenOrkbaas, 0.86),
  },
  trol: {
    naam: 'Bergtrol',
    elite: true,
    hp: 4.5,
    dmg: 1.5,
    snel: 4,
    r: 1.5,
    hoog: 3.4,
    aanval: [mep({ r: 4, wind: 0.85, f: 1.4 }), bom({ cd: 6, naam: 'rotsblok', r: 3.6 }), golf({ cd: 11 })],
    buit: 'elite',
    stem: 'mBrul',
    tekening: maak(3.6, 3.6, tekenTrol, 0.89),
  },
  steengolem: {
    naam: 'Steengolem',
    hp: 2.2,
    dmg: 1.35,
    snel: 2.8,
    r: 1.3,
    hoog: 2.8,
    aanval: [mep({ r: 3.4, wind: 0.9, f: 1.4 }), golf({ cd: 8 }), bom({ cd: 7, naam: 'rotsblok', r: 3.4 })],
    buit: 'steen',
    stem: 'mBrul',
    tekening: maak(3.0, 3.0, tekenSteengolem, 0.94),
  },
  harpij: {
    naam: 'Harpij',
    hp: 0.8,
    dmg: 1,
    snel: 6,
    r: 0.8,
    hoog: 1.8,
    vlieg: 2.2,
    afstand: 11,
    aanval: [schot({ soort: 'veer', n: 3, spreid: 0.18, cd: 3.2 }), sprong({ cd: 8, r: 2.4, naam: 'duik' })],
    buit: 'dier',
    stem: 'mKrijs',
    tekening: maak(2.2, 2.2, tekenHarpij),
  },
  draak: {
    naam: 'Vuurtand de Rode',
    baas: true,
    hp: 14,
    dmg: 1.15,
    snel: 4.2,
    r: 2.6,
    hoog: 5,
    aanval: [
      mep({ r: 5.5, wind: 0.8, f: 1.3, naam: 'staartzwiep' }),
      kegel({ naam: 'vuuradem', cd: 7, lang: 20, hoek: 0.45, duur: 2, f: 0.4 }),
      cirkel({ naam: 'vuurbal', n: 5, cd: 8, r: 3.6, plas: 4 }),
      golf({ cd: 10, n: 2 }),
      sprong({ naam: 'duikvlucht', r: 6.5, cd: 13, f: 1.8, bereik: [8, 40] }),
    ],
    buit: 'baas',
    stem: 'mBrul',
    titel: 'Schrik van de bergtop',
    tekening: maak(6.0, 6.0, tekenDraak, 0.91),
  },
};
