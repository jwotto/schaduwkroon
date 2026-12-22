// De Gloeiende Zanden.
// Elk monster is één blok onderaan: wat hij kan, hoe hij klinkt en welke tekenfunctie erbij hoort. Zie "Zo voeg je iets toe" in de README.

import { TAU } from '../../basis.js';
import { mep, sprong, schot, cirkel, kegel, roep } from './aanvallen.js';
import {
  kopRond,
  KORAAL,
  BLAUW,
  ZON,
  INK,
  CREAM,
  BLAUW_D,
  ZON_D,
  GIF,
  BOT,
  BOT_D,
  NACHT_D,
  ZAND,
  ZAND_D,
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
  op,
  lijf,
  felOog,
  felleOgen,
  mondOpen,
  staf,
  figuur,
  maak,
} from './verf.js';

// farao (baas): ondode farao met gouden masker, kromstaf en zwachtels; fase 1 = gloeiende ogen, zwachtels los
function tekenFarao(p, m) {
  const los = p.fase >= 1,
    wap = Math.sin(p.adem * TAU * 2);
  const sliert = (x, y, k, L) =>
    lijn(
      [
        [x, y],
        [x + k * L * 0.4, y + 10 + 6 * wap],
        [x + k * L * 0.75, y - 4 - 6 * wap],
        [x + k * L, y + 8 + 5 * wap],
      ],
      BOT,
      5,
    );
  figuur(
    p,
    m,
    {
      cx: 110,
      kopR: 26,
      kopY: 86,
      schY: 128,
      schB: 33,
      heupY: 190,
      heupB: 20,
      armL: 44,
      huid: BOT,
      romp: BOT,
      romp2: BOT_D,
      mouw: BOT,
      broek: BOT,
      schoen: ZON_D,
      arm: 0.75,
      armTerug: -0.5,
      armSlag: 0.2,
      wapen: -1.5,
      wapenTerug: -2.0,
      wapenSlag: -1.1,
      wieg: 0.03,
      duik: 5,
      hup: 3,
    },
    {
      achter: P => {
        if (los) {
          sliert(P.cx - 34, 150, -1, 46);
          sliert(P.cx + 20, 200, 1, 52);
          sliert(P.cx - 24, 206, -1, 40);
        }
      },
      romp: P => {
        binnen(P.romp, () => {
          for (let i = 0; i < 6; i++)
            streep(
              [
                [P.cx - 44, P.schY + 6 + i * 13],
                [P.cx + 44, P.schY - 4 + i * 13 + (i % 2 ? 12 : 0)],
              ],
              fijn(),
              BOT_D,
              false,
            );
        }); // zwachtels
        vul2(
          BLAUW,
          BLAUW_D,
          veelhoek([
            [P.cx - 14, P.heupY - 4],
            [P.cx + 14, P.heupY - 4],
            [P.cx + 10, P.heupY + 34],
            [P.cx, P.heupY + 40],
            [P.cx - 10, P.heupY + 34],
          ]),
          -3,
          -3,
        ); // schort
        if (!P.rug)
          streep(
            [
              [P.cx, P.heupY],
              [P.cx, P.heupY + 34],
            ],
            4,
            ZON,
            false,
          );
        vul(ZON, rechthoek(P.cx - 26, P.heupY - 10, 52, 10, 3));
        if (!P.rug) {
          // brede kraag
          const kraag = () => {
            g.moveTo(P.cx - 30, P.schY - 4);
            g.quadraticCurveTo(P.cx, P.schY + 44, P.cx + 30, P.schY - 4);
            g.closePath();
          };
          vul(ZON, kraag);
          binnen(kraag, () => {
            rand(
              open([
                [P.cx - 30, P.schY - 10],
                [P.cx, P.schY + 28],
                [P.cx + 30, P.schY - 10],
              ]),
              5,
              KORAAL,
            );
            rand(
              open([
                [P.cx - 30, P.schY - 22],
                [P.cx, P.schY + 14],
                [P.cx + 30, P.schY - 22],
              ]),
              5,
              BLAUW,
            );
          });
          rand(kraag);
        }
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        const doek = kromme([
          [x - r * 1.55, y + r * 1.5],
          [x - r * 1.5, y - r * 0.5],
          [x - r * 0.7, y - r * 1.4],
          [x + r * 0.7, y - r * 1.4],
          [x + r * 1.5, y - r * 0.5],
          [x + r * 1.55, y + r * 1.5],
          [x + r * 0.8, y + r * 1.3],
          [x + r * 0.7, y + r * 0.2],
          [x - r * 0.7, y + r * 0.2],
          [x - r * 0.8, y + r * 1.3],
        ]);
        const rugDoek = kromme([
          [x - r * 1.5, y + r * 1.4],
          [x - r * 1.5, y - r * 0.5],
          [x - r * 0.7, y - r * 1.4],
          [x + r * 0.7, y - r * 1.4],
          [x + r * 1.5, y - r * 0.5],
          [x + r * 1.5, y + r * 1.4],
          [x, y + r * 1.1],
        ]);
        const vorm = P.rug ? rugDoek : doek;
        vlak(ZON, vorm);
        binnen(vorm, () => {
          for (let i = 0; i < 9; i++) vlak(BLAUW, rechthoek(x - r * 2, y - r * 1.3 + i * r * 0.36, r * 4, r * 0.16, 0));
        });
        rand(vorm); // gestreepte hoofddoek
        if (P.rug) {
          lijn(
            [
              [x, y + r * 0.9],
              [x + 2 * m.s, y + r * 2.1],
            ],
            ZON_D,
            7,
            false,
          );
          return;
        }
        vul(BLAUW, rechthoek(x - 5, y + r * 0.8, 10, r * 0.75, 3), dun());
        for (let i = 0; i < 3; i++)
          streep(
            [
              [x - 5, y + r * (1.0 + i * 0.18)],
              [x + 5, y + r * (1.0 + i * 0.18)],
            ],
            fijn(),
            ZON,
            false,
          ); // valse baard
        vul2(
          ZON,
          ZON_D,
          kromme([
            [x - r * 0.82, y - r * 0.5],
            [x + r * 0.82, y - r * 0.5],
            [x + r * 0.8, y + r * 0.4],
            [x, y + r * 1.15],
            [x - r * 0.8, y + r * 0.4],
          ]),
          -4,
          -4,
        ); // gouden masker
        vul(ZON, rechthoek(x - r * 0.86, y - r * 0.72, r * 1.72, r * 0.3, 3), dun());
        vul(
          KORAAL,
          kromme([
            [x - 4, y - r * 0.6],
            [x - 6, y - r * 1.1],
            [x + 2, y - r * 1.3],
            [x + 8, y - r * 1.05],
            [x + 3, y - r * 0.6],
          ]),
          dun(),
        ); // cobra op het voorhoofd
        for (const k of [-1, 1]) {
          const ex = x + k * r * 0.38,
            ey = y - r * 0.08;
          if (los) felOog(ex, ey, r * 0.26, k, m, GIF, false);
          else {
            vul(INK, ovaal(ex, ey, r * 0.24, r * 0.13), dun());
            if (!m.dicht) vlak(GIF, rond(ex, ey, 2.4));
          }
          streep(
            [
              [ex + k * r * 0.2, ey],
              [ex + k * r * 0.5, ey + r * 0.06],
            ],
            dun(),
            BLAUW,
            false,
          ); // oogstreep
        }
        streep(
          [
            [x - 3, y + r * 0.3],
            [x + 3, y + r * 0.3],
          ],
          fijn(),
          ZON_D,
          false,
        );
        if (m.slag > 0.3 || los) mondOpen(x, y + r * 0.62, 7, 3 + 4 * m.slag + (los ? 2 : 0), false);
        else
          streep(
            [
              [x - 7, y + r * 0.62],
              [x + 7, y + r * 0.62],
            ],
            dun(),
            INK,
            false,
          );
      },
      wapen: () => {
        // kromstaf, blauw-goud gestreept
        staf(52, ZON, 38);
        lijn(
          [
            [50, 0],
            [72, 0],
            [72, -20],
            [54, -18],
          ],
          ZON,
          5,
        );
        for (const x of [-24, -6, 12, 30])
          streep(
            [
              [x, -2.5],
              [x + 6, 2.5],
            ],
            5,
            BLAUW,
            false,
          );
        if (m.slag > 0.1) vul(GIF, ster(66, -9, 7, 8 + 12 * m.slag, 7, p.aanval * 8), dun());
      },
    },
  );
}

// ================================================================== Gebied 4: de woestijn

// schorpioen: reuzenschorpioen, scharen omhoog, staart met angel over de kop
function tekenSchorpioen(p, m) {
  const K = '#e0803f',
    KD = '#b85c2c';
  lijf(m, { hup: 3, groei: 0.05 }, () => {
    for (let i = 0; i < 3; i++)
      for (const k of [-1, 1]) {
        // pootjes
        const til = Math.max(0, Math.sin(p.loop * TAU + ((i + (k > 0 ? 1 : 0)) % 2) * Math.PI)) * 9;
        lijn(
          [
            [128 + k * 30, 210],
            [128 + k * (56 + i * 11), 196 - i * 7 - til],
            [128 + k * (62 + i * 13), 237 - til],
          ],
          KD,
          5,
          false,
        );
      }
    const staart = () => {
      // bolletjes omhoog, de angel slaat naar voren-omlaag
      const buig = m.slag,
        zw = 3 * m.ad;
      for (let i = 0; i < 5; i++)
        vul2(K, KD, rond(128 + zw * i * 0.5, 172 - i * 24 + 10 * buig * i - 3 * m.terug * i, 19 - i * 2), -3, -3);
      const ty = 172 - 5 * 24 + 50 * buig - 15 * m.terug + 12,
        tx = 128 + zw * 2.5;
      vul(
        ROOD_D,
        veelhoek([
          [tx - 8, ty + 6],
          [tx + 8, ty + 6],
          [tx + 2, ty + 34 + 10 * buig],
        ]),
      );
      vul2(K, KD, ovaal(tx, ty, 13, 12), -3, -3);
    };
    const schaar = k => {
      // arm en schaar; klapt dicht bij de klap
      const sx = 128 + k * (76 - 12 * m.slag),
        sy = 158 - 22 * m.terug + 26 * m.slag,
        open_ = 12 - 10 * m.slag + 6 * m.terug;
      lijn(
        [
          [128 + k * 40, 204],
          [128 + k * 72, 196],
          [sx, sy + 12],
        ],
        K,
        9,
      );
      op(
        sx,
        sy,
        k * 0.25,
        1,
        () => {
          vul(
            K,
            veelhoek([
              [-13, -6],
              [-9, -40],
              [1, -10],
            ]),
          );
          vul(
            KD,
            veelhoek([
              [2, -10],
              [12 + open_ * 0.5, -36],
              [14, -4],
            ]),
          );
          vul2(K, KD, ovaal(0, 0, 14, 17), -3, -3);
        },
        k,
      );
    };
    if (!p.rug) staart();
    schaar(-1);
    schaar(1);
    const pantser = ovaal(128, 208, 46, 27);
    vul2(K, KD, pantser, -6, -6);
    binnen(pantser, () => {
      for (const dy of [-10, 4, 18])
        rand(
          open([
            [80, 208 + dy - 8],
            [128, 208 + dy],
            [176, 208 + dy - 8],
          ]),
          dun(),
          KD,
        );
    });
    if (p.rug) {
      kopRond(128, 192, 36, 14);
      staart();
      return;
    }
    kopRond(128, 208, 34, 28);
    felleOgen(128, 204, 13, 8, m, ZON);
    for (const k of [-1, 1])
      vul(
        BOT,
        veelhoek([
          [128 + k * 4, 220],
          [128 + k * 14, 220],
          [128 + k * 7, 232],
        ]),
        dun(),
      );
  });
}
// mummie: armen vooruit, één gloeiend oog tussen de zwachtels
function tekenMummie(p, m) {
  const wap = Math.sin(p.adem * TAU * 2);
  figuur(
    p,
    m,
    {
      cx: 118,
      kopR: 26,
      kopY: 88,
      schY: 128,
      schB: 32,
      heupY: 190,
      heupB: 20,
      armL: 46,
      armDik: 12,
      huid: BOT,
      romp: BOT,
      romp2: BOT_D,
      mouw: BOT,
      broek: BOT,
      schoen: BOT_D,
      arm: 0.3,
      armLinks: 0.45,
      armTerug: -0.9,
      armSlag: 0.55,
      hup: 3,
      wieg: 0.08,
      duik: 9,
    },
    {
      achter: P =>
        lijn(
          [
            [P.cx - 30, 150],
            [P.cx - 52, 162 + 5 * wap],
            [P.cx - 64, 152 - 5 * wap],
            [P.cx - 78, 164 + 4 * wap],
          ],
          BOT,
          5,
        ), // losse zwachtel
      romp: P =>
        binnen(P.romp, () => {
          for (let i = 0; i < 6; i++)
            streep(
              [
                [P.cx - 44, P.schY + 4 + i * 13 + (i % 2 ? 0 : 10)],
                [P.cx + 44, P.schY - 2 + i * 13 + (i % 2 ? 12 : 0)],
              ],
              fijn(),
              BOT_D,
              false,
            );
        }),
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR,
          kop = ovaal(x, y, r * 0.95, r);
        vul2(BOT, BOT_D, kop, -5, -5);
        binnen(kop, () => {
          for (let i = 0; i < 5; i++)
            streep(
              [
                [x - r, y - r * 0.9 + i * r * 0.42 + (i % 2 ? 6 : 0)],
                [x + r, y - r * 0.8 + i * r * 0.42 + (i % 2 ? 0 : 6)],
              ],
              fijn(),
              BOT_D,
              false,
            );
          if (!P.rug)
            vlak(
              INK,
              veelhoek([
                [x - r, y - r * 0.32],
                [x + r, y - r * 0.18],
                [x + r, y + r * 0.12],
                [x - r, y + r * 0.18],
              ]),
            ); // donkere spleet
        });
        rand(kop);
        if (P.rug) {
          lijn(
            [
              [x + r * 0.6, y + r * 0.5],
              [x + r * 1.2, y + r * 1.1 + 4 * wap],
            ],
            BOT,
            5,
          );
          return;
        }
        if (!m.dicht) {
          vul(GIF, rond(x - r * 0.36, y - r * 0.06, 5), 0);
          vul(GIF, rond(x + r * 0.4, y - r * 0.02, 3.5), 0);
        }
        vul(
          INK,
          veelhoek([
            [x - 9, y + r * 0.5],
            [x - 3, y + r * 0.44],
            [x + 3, y + r * 0.52],
            [x + 9, y + r * 0.46],
            [x + 6, y + r * (0.66 + 0.3 * m.slag)],
            [x - 6, y + r * (0.7 + 0.3 * m.slag)],
          ]),
          dun(),
        );
      },
    },
  );
}
// zandworm: komt met open bek vol tanden uit het zand
function tekenZandworm(p, m) {
  const W = '#d18a58',
    WD = '#a8643c';
  const kr = 9 * m.s + 3 * m.ad;
  const hx = 134 + kr + 24 * m.slag - 10 * m.terug,
    hy = 96 + 44 * m.slag - 16 * m.terug + 16 * m.pijn,
    R = 40 - 4 * m.pijn;
  const b0 = [122, 238],
    b1 = [100 - kr, 176],
    b2 = [hx - 4, hy + 16];
  const romp = open([b0, b1, b2]);
  g.save();
  g.beginPath();
  g.rect(0, 0, 256, 236);
  g.clip(); // het lijf verdwijnt in het zand
  rand(romp, 52 + 2 * LW);
  rand(romp, 52, W);
  for (const t of [0.22, 0.42, 0.62, 0.8]) {
    // ringen om het lijf
    const u = 1 - t,
      x = u * u * b0[0] + 2 * u * t * b1[0] + t * t * b2[0],
      y = u * u * b0[1] + 2 * u * t * b1[1] + t * t * b2[1];
    const dx = 2 * u * (b1[0] - b0[0]) + 2 * t * (b2[0] - b1[0]),
      dy = 2 * u * (b1[1] - b0[1]) + 2 * t * (b2[1] - b1[1]),
      L = Math.hypot(dx, dy) || 1;
    streep(
      [
        [x - (dy / L) * 25, y + (dx / L) * 25],
        [x + (dy / L) * 25, y - (dx / L) * 25],
      ],
      dun(),
      WD,
      false,
    );
  }
  g.restore();
  if (p.rug) {
    vul2(W, WD, rond(hx, hy, R), -6, -6);
    for (let i = 0; i < 3; i++)
      vul(
        BOT,
        veelhoek([
          [hx - 8, hy - 16 + i * 20],
          [hx, hy - 34 + i * 20],
          [hx + 8, hy - 16 + i * 20],
        ]),
        dun(),
      );
  } else {
    const wijd = 6 * m.slag + 4 * m.terug;
    for (const a of [-2.5, -0.65, 0.65, 2.5])
      op(hx + Math.cos(a) * (R - 4), hy + Math.sin(a) * (R - 4), a + Math.PI / 2, 1, () =>
        vul(
          BOT,
          kromme([
            [-7, 4],
            [0, -26 - wijd],
            [7, 4],
          ]),
        ),
      ); // haken om de bek
    vul2(W, WD, rond(hx, hy, R), -6, -6);
    const rr = R - 10 + wijd * 0.5;
    vul(ROOD_D, rond(hx + 1, hy + 1, rr), dun());
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.2,
        c = Math.cos(a),
        s = Math.sin(a);
      vul(
        CREAM,
        veelhoek([
          [hx + 1 + c * rr - s * 5, hy + 1 + s * rr + c * 5],
          [hx + 1 + c * (rr - 12), hy + 1 + s * (rr - 12)],
          [hx + 1 + c * rr + s * 5, hy + 1 + s * rr - c * 5],
        ]),
        fijn(),
      );
    }
    vul(INK, rond(hx + 1, hy + 1, rr * 0.42), 0);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        r2 = rr * 0.42;
      vul(
        CREAM,
        veelhoek([
          [hx + 1 + c * r2 - s * 3, hy + 1 + s * r2 + c * 3],
          [hx + 1 + c * (r2 - 6), hy + 1 + s * (r2 - 6)],
          [hx + 1 + c * r2 + s * 3, hy + 1 + s * r2 - c * 3],
        ]),
        0,
      );
    }
  }
  // zandhoop en opspattend zand
  for (const [x, y, r] of [
    [70 - 6 * m.hup, 214 - 10 * m.hup, 6],
    [180 + 6 * m.hup, 210 - 12 * m.hup, 7],
    [52, 228 - 6 * m.slag, 5],
    [196, 226 - 8 * m.slag, 5],
  ])
    vul(ZAND, rond(x, y, r), dun());
  vul2(
    ZAND,
    ZAND_D,
    kromme([
      [52, 240],
      [70, 222],
      [104, 214 - 3 * m.hup],
      [148, 216],
      [184, 224],
      [202, 240],
      [128, 243],
    ]),
    -5,
    -4,
  );
}
// djinn: zweeft, onderlijf is een rookpluim, armen over elkaar
function tekenDjinn(p, m) {
  const ROOK = '#cfe6ff',
    ROOK_D = '#9cc3ee',
    cx = 122;
  lijf(m, { zweef: 5, duik: 7, kantel: 0.08, wieg: 0.03 }, () => {
    if (p.rug) {
      g.translate(256, 0);
      g.scale(-1, 1);
    }
    const zw = 7 * Math.sin(p.adem * TAU) + 8 * m.s;
    vul2(
      ROOK,
      ROOK_D,
      kromme([
        [cx - 32, 158],
        [cx + 32, 158],
        [cx + 36, 190],
        [cx + 8 + zw, 212],
        [cx + 20 - zw, 232],
        [cx - 2 - zw, 238],
        [cx - 10 + zw, 216],
        [cx - 36, 192],
      ]),
      -6,
      -4,
    ); // rookpluim
    streep(
      [
        [cx - 14, 186],
        [cx + 6 + zw * 0.5, 200],
        [cx - 2, 216],
      ],
      dun(),
      ROOK_D,
    );
    vul2(
      BLAUW,
      BLAUW_D,
      kromme([
        [cx - 42, 114],
        [cx, 104],
        [cx + 42, 114],
        [cx + 38, 150],
        [cx + 26, 170],
        [cx - 26, 170],
        [cx - 38, 150],
      ]),
      -6,
      -5,
    ); // brede borst
    vul(KORAAL, rechthoek(cx - 32, 156, 64, 15, 6));
    if (!p.rug) vul(ZON, rond(cx, 163, 7), dun()); // sjerp
    // hoofd: puntoren met ringen, knot, sik
    const hy = 80 + 1.5 * m.ad + 5 * m.pijn;
    for (const k of [-1, 1]) {
      vul(
        BLAUW,
        veelhoek([
          [cx + k * 18, hy - 10],
          [cx + k * 38, hy - 16],
          [cx + k * 22, hy + 6],
        ]),
      );
      rand(rond(cx + k * 30, hy + 4, 5), 3, ZON_D);
    }
    lijn(
      [
        [cx, hy - 22],
        [cx + 2 + 3 * m.s, hy - 52],
      ],
      NACHT_D,
      7,
      false,
    );
    vul(ZON, rechthoek(cx - 7, hy - 34, 14, 7, 3), dun());
    kopRond(cx, hy - 14, 36, 42);
    vul2(BLAUW, BLAUW_D, ovaal(cx, hy, 24, 26), -5, -5);
    if (p.rug) {
      for (const k of [-1, 1]) {
        lijn(
          [
            [cx + k * 42, 120],
            [cx + k * 46, 150],
          ],
          BLAUW,
          14,
        );
        streep(
          [
            [cx + k * 38, 146],
            [cx + k * 54, 146],
          ],
          5,
          ZON,
          false,
        );
      }
      return;
    }
    vul(
      NACHT_D,
      veelhoek([
        [cx - 10, hy + 16],
        [cx + 10, hy + 16],
        [cx, hy + 44],
      ]),
    );
    felleOgen(cx, hy - 4, 10, 7, m, ZON);
    if (!m.au)
      for (const k of [-1, 1])
        streep(
          [
            [cx + k * 19, hy - 16],
            [cx + k * 4, hy - 8],
          ],
          LW * 0.9,
          INK,
          false,
        );
    if (m.slag > 0.3) mondOpen(cx, hy + 13, 7, 5, false);
    else
      streep(
        [
          [cx - 8, hy + 12],
          [cx, hy + 14],
          [cx + 9, hy + 10],
        ],
        dun(),
      );
    // armen over elkaar; bij de aanval schiet de rechterarm uit met een toverflits
    const uit = Math.max(m.slag, 0.7 * m.terug),
      hand = [cx - 16 + 90 * uit, 146 - 22 * uit - 26 * m.terug];
    lijn(
      [
        [cx - 42, 120],
        [cx - 46, 148],
        [cx + 16, 140],
      ],
      BLAUW,
      14,
    );
    streep(
      [
        [cx + 4, 133],
        [cx + 6, 149],
      ],
      5,
      ZON,
      false,
    );
    if (m.slag > 0.1) vul(ZON, ster(hand[0] + 6, hand[1], 10, 12 + 10 * m.slag, 8, p.aanval * 9), dun());
    lijn([[cx + 42, 120], [cx + 46 + 10 * uit, 150 - 10 * uit], hand], BLAUW, 14);
    op(hand[0], hand[1], 0, 1, () => {
      streep(
        [
          [10 - 6 * uit, -8],
          [12 - 6 * uit, 8],
        ],
        5,
        ZON,
        false,
      );
      vul(BLAUW, rond(0, 0, 9));
    });
  });
}

// ------------------------------------------------------------------ de monsters
export const WOESTIJN = {
  schorpioen: {
    naam: 'Zandschorpioen',
    hp: 1.2,
    dmg: 1.15,
    snel: 5,
    r: 1,
    hoog: 1.6,
    aanval: [mep({ cd: 1.6, gif: true }), sprong({ cd: 7 })],
    buit: 'dier',
    stem: 'mSis',
    tekening: maak(2.2, 2.2, tekenSchorpioen),
  },
  mummie: {
    naam: 'Mummie',
    hp: 1.6,
    dmg: 1.2,
    snel: 3.2,
    r: 0.8,
    hoog: 2.2,
    aanval: [mep({ r: 2.8, wind: 0.7, f: 1.3 }), schot({ soort: 'zwachtel', cd: 6, f: 0.4, vast: 1.2 })],
    buit: 'ondood',
    stem: 'mKreun',
    trekjes: ['staatOp'],
    tekening: maak(2.3, 2.3, tekenMummie, 0.94),
  },
  zandworm: {
    naam: 'Zandworm',
    hp: 1.9,
    dmg: 1.35,
    snel: 0,
    r: 1.2,
    hoog: 2.6,
    aanval: [
      { t: 'graaf', cd: 5, bereik: [0, 40], wind: 1.1, r: 3.2, f: 1.4 },
      schot({ soort: 'zand', n: 3, spreid: 0.2, cd: 4 }),
    ],
    buit: 'dier',
    stem: 'mSis',
    tekening: maak(2.8, 2.8, tekenZandworm),
  },
  djinn: {
    naam: 'Djinn',
    hp: 1.2,
    dmg: 1.25,
    snel: 4.6,
    r: 0.9,
    hoog: 2.4,
    vlieg: 0.8,
    afstand: 13,
    aanval: [
      schot({ soort: 'vuur', snel: 18 }),
      cirkel({ n: 3, cd: 7, naam: 'zandhoos' }),
      { t: 'teleport', cd: 8, bereik: [0, 30], wind: 0.5 },
    ],
    buit: 'magie',
    stem: 'mGil',
    tekening: maak(2.6, 2.6, tekenDjinn, 0.94),
  },
  farao: {
    naam: 'Farao Khepra',
    baas: true,
    hp: 12,
    dmg: 1.15,
    snel: 4.4,
    r: 1.7,
    hoog: 4.4,
    aanval: [
      mep({ r: 4.6, wind: 0.75, f: 1.3 }),
      schot({ soort: 'vloek', n: 7, spreid: 0.3, cd: 7, snel: 14, f: 0.5 }),
      cirkel({ n: 6, cd: 8, naam: 'zandhoos', r: 3.4 }),
      roep({ wat: 'skelet', n: 2, cd: 30 }),
      kegel({ naam: 'zonnestraal', cd: 11, lang: 24, hoek: 0.22, duur: 2.4, draai: 0.55, f: 0.45 }),
      { t: 'teleport', cd: 12, bereik: [0, 40], wind: 0.5 },
    ],
    buit: 'baas',
    stem: 'mKreun',
    titel: 'De onsterfelijke farao',
    tekening: maak(4.8, 4.8, tekenFarao, 0.93),
  },
};
