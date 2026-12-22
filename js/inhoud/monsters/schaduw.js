// De Schaduwlanden: ondoden en demonen.
// Elk monster is één blok onderaan: wat hij kan, hoe hij klinkt en welke tekenfunctie erbij hoort. Zie "Zo voeg je iets toe" in de README.

import { TAU } from '../../basis.js';
import { mep, sprong, storm, schot, bom, cirkel, golf, kegel, roep } from './aanvallen.js';
import {
  KORAAL,
  ZON,
  BUBBLEGUM,
  INK,
  CREAM,
  KORAAL_D,
  ZON_D,
  GIF,
  BOT,
  BOT_D,
  GRIJS,
  GRIJS_D,
  GRIJS_L,
  ZWART,
  ZWART_D,
  BRUIN,
  BRUIN_D,
  PAARS,
  PAARS_D,
  NACHT,
  NACHT_D,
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
  ster,
  vlak,
  rand,
  vul,
  vul2,
  lijn,
  streep,
  op,
  felleOgen,
  vlam,
  zwaard,
  staf,
  figuur,
  goblinKop,
  orkKop,
  leerVleugel,
  maak,
} from './verf.js';

function kromzwaard(L, kling = GRIJS_L) {
  vul(
    kling,
    kromme([
      [6, -4],
      [L * 0.55, -10],
      [L, -20],
      [L - 2, -2],
      [L * 0.55, 6],
      [6, 6],
    ]),
  );
  vul(ZON, rechthoek(2, -11, 6, 22, 3));
  lijn(
    [
      [-10, 1],
      [2, 1],
    ],
    BRUIN_D,
    4,
    false,
  );
}
// schedel: holle schuine oogkassen met een gloeiend puntje. o: oog (kleur), fel (groter), open, helm(x, y, r)
function schedel(P, m, o = {}) {
  const [x, y] = P.kop,
    r = P.kopR,
    kaak = r * (0.1 + 0.4 * m.slag + (o.open || 0));
  if (!P.rug) {
    vul(BOT_D, rechthoek(x - r * 0.5, y + r * 0.5 + kaak, r, r * 0.52, 5), dun());
    for (let i = 0; i < 4; i++)
      streep(
        [
          [x - r * 0.3 + i * r * 0.2, y + r * 0.55 + kaak],
          [x - r * 0.3 + i * r * 0.2, y + r * 0.8 + kaak],
        ],
        fijn(),
        INK,
        false,
      );
  }
  vul2(
    BOT,
    BOT_D,
    kromme([
      [x - r, y - r * 0.1],
      [x - r * 0.78, y - r],
      [x + r * 0.78, y - r],
      [x + r, y - r * 0.1],
      [x + r * 0.62, y + r * 0.8],
      [x - r * 0.62, y + r * 0.8],
    ]),
    -5,
    -5,
  );
  if (o.helm) o.helm(x, y, r);
  if (P.rug) {
    if (!o.helm)
      streep(
        [
          [x - 4, y - r * 0.7],
          [x + 3, y - r * 0.35],
          [x - 3, y - r * 0.1],
        ],
        fijn(),
        INK,
        false,
      );
    return;
  }
  for (const k of [-1, 1]) {
    vul(
      INK,
      veelhoek([
        [x + k * r * 0.12, y - r * 0.02],
        [x + k * r * 0.74, y - r * 0.42],
        [x + k * r * 0.72, y + r * 0.14],
        [x + k * r * 0.3, y + r * 0.24],
      ]),
      dun(),
    );
    if (!m.dicht) vlak(o.oog || GIF, rond(x + k * r * 0.46, y - r * 0.02, r * (o.fel ? 0.2 : 0.13)));
  }
  vul(
    INK,
    veelhoek([
      [x, y + r * 0.26],
      [x - r * 0.11, y + r * 0.48],
      [x + r * 0.11, y + r * 0.48],
    ]),
    0,
  );
  for (let i = 0; i < 5; i++)
    streep(
      [
        [x - r * 0.36 + i * r * 0.18, y + r * 0.6],
        [x - r * 0.36 + i * r * 0.18, y + r * 0.78],
      ],
      fijn(),
      INK,
      false,
    );
}

// lich (eindbaas): Morvath de Schaduwkoning. fase 1 = zwevend met schaduwvlammen, fase 2 = kroon gloeit, mantel wijd, razend
function tekenLich(p, m) {
  const f = p.fase || 0,
    zweeft = f >= 1,
    razend = f >= 2,
    oogKl = razend ? KORAAL : zweeft ? BUBBLEGUM : GIF;
  g.save();
  if (zweeft) {
    // schaduwvlammen onder de zoom
    for (let i = 0; i < 5; i++)
      vlam(
        72 + i * 24 + (p.rug ? 4 : 0),
        236,
        0.9 + 0.25 * ((i * 7) % 3) + (razend ? 0.25 : 0),
        0,
        NACHT,
        PAARS,
        p.adem * 3 + i * 0.37,
      );
    g.translate(0, -12);
  }
  figuur(
    p,
    m,
    {
      cx: 108,
      kopR: 25,
      kopY: 80,
      schY: 120,
      schB: 34,
      heupY: 190,
      heupB: 22,
      armL: 44,
      armDik: 8,
      huid: BOT,
      gewaad: NACHT,
      gewaad2: NACHT_D,
      zoom: 48,
      rafel: true,
      zweef: zweeft,
      zweefPx: zweeft ? 4 : 0,
      mouw: PAARS_D,
      schoen: NACHT_D,
      arm: 0.75,
      armTerug: -0.45,
      armSlag: 0.15,
      armLinks: razend ? 0.2 : 1.2,
      wapen: -1.52,
      wapenTerug: -1.95,
      wapenSlag: -1.2,
      hup: zweeft ? 0 : 3,
      wieg: zweeft ? 0.015 : 0.03,
      duik: 5,
    },
    {
      achter: P => {
        const w = razend ? 1 : 0,
          fl = 4 * Math.sin(p.adem * TAU * 2);
        const kant = k => [
          [P.cx + k * 30, P.schY - 4],
          [P.cx + k * (56 + 36 * w), 150 - 46 * w + k * fl],
          [P.cx + k * (52 + 24 * w), 172 - 6 * w],
          [P.cx + k * (64 + 26 * w), 204 - 16 * w],
          [P.cx + k * (42 + 22 * w), 198],
          [P.cx + k * (50 + 14 * w), 228],
          [P.cx + k * 22, 216],
        ];
        vul2(PAARS_D, NACHT_D, veelhoek([...kant(1), ...kant(-1).reverse()]), -6, -4); // mantel (wijd bij fase 2)
        if (!P.rug)
          for (const k of [-1, 1])
            vul(
              PAARS,
              veelhoek([
                [P.cx + k * 8, P.schY - 2],
                [P.cx + k * 38, P.schY - 44],
                [P.cx + k * 36, P.schY + 2],
              ]),
            ); // hoge kraag
      },
      romp: P => {
        if (P.rug) return;
        vul(
          INK,
          veelhoek([
            [P.cx - 14, P.schY - 2],
            [P.cx + 14, P.schY - 2],
            [P.cx, P.schY + 44],
          ]),
          dun(),
        ); // open borst met ribben
        for (let i = 0; i < 3; i++)
          streep(
            [
              [P.cx - 9 + i * 3, P.schY + 6 + i * 10],
              [P.cx + 9 - i * 3, P.schY + 6 + i * 10],
            ],
            3,
            BOT,
            false,
          );
        streep(
          [
            [P.cx, P.schY + 50],
            [P.cx + 3 * m.s, 232],
          ],
          dun(),
          PAARS,
          false,
        );
        streep(
          [
            [P.cx - 26, P.heupY - 6],
            [P.cx + 26, P.heupY - 6],
          ],
          LW,
          INK,
          false,
        );
        vul(
          PAARS,
          veelhoek([
            [P.cx, P.heupY - 14],
            [P.cx + 8, P.heupY - 6],
            [P.cx, P.heupY + 2],
            [P.cx - 8, P.heupY - 6],
          ]),
          dun(),
        );
      },
      schouders: P => {
        for (const k of [-1, 1]) {
          const sx = P.cx + k * (P.schB + 2),
            sy = P.schY + 2;
          vul2(
            PAARS_D,
            NACHT_D,
            veelhoek([
              [sx - k * 16, sy - 8],
              [sx + k * 6, sy - 26],
              [sx + k * 8, sy - 10],
              [sx + k * 24, sy - 16],
              [sx + k * 18, sy + 10],
              [sx - k * 14, sy + 10],
            ]),
            -3,
            -3,
          );
        }
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        if (razend && !P.rug) vul(KORAAL, ster(x, y - r * 1.1, 24, 33 + 2 * m.ad, 9, p.adem * 2), dun()); // de kroon gloeit
        schedel(P, m, {
          oog: oogKl,
          fel: zweeft,
          open: razend ? 0.3 : 0,
          helm: () => {
            // de gebroken schaduwkroon: één punt is afgebroken
            vul2(
              razend ? ZON : GRIJS_D,
              razend ? ZON_D : ZWART,
              veelhoek([
                [x - r * 0.95, y - r * 0.5],
                [x - r * 1.05, y - r * 1.6],
                [x - r * 0.55, y - r * 1.05],
                [x - r * 0.15, y - r * 1.8],
                [x + r * 0.22, y - r * 1.05],
                [x + r * 0.4, y - r * 1.3],
                [x + r * 0.5, y - r * 1.12],
                [x + r * 0.66, y - r * 1.24],
                [x + r * 0.95, y - r * 0.5],
              ]),
              -4,
              -3,
            );
            if (!P.rug)
              vul(
                razend ? KORAAL : PAARS,
                veelhoek([
                  [x - r * 0.15, y - r * 1.1],
                  [x - r * 0.15 + 6, y - r * 0.85],
                  [x - r * 0.15, y - r * 0.6],
                  [x - r * 0.15 - 6, y - r * 0.85],
                ]),
                dun(),
              );
          },
        });
      },
      wapen: () => {
        // staf met een schaduwkristal in een klauw
        staf(56, ZWART, 44);
        if (m.slag > 0.1) vul(oogKl, ster(68, 0, 10, 12 + 9 * m.slag, 8, p.aanval * 9), dun());
        for (const k of [-1, 1])
          lijn(
            [
              [52, 0],
              [58, k * 12],
              [72, k * 9],
            ],
            ZWART,
            3,
          );
        vul(
          razend ? KORAAL : PAARS,
          veelhoek([
            [56, 0],
            [66, -8],
            [80, 0],
            [66, 8],
          ]),
          dun(),
        );
        vlak(CREAM, rond(64, -2, 2));
      },
    },
  );
  g.restore();
}
// skelet: skeletkrijger met kromzwaard en schild
function tekenSkelet(p, m) {
  figuur(
    p,
    m,
    {
      cx: 120,
      kopR: 24,
      kopY: 90,
      schY: 126,
      schB: 27,
      heupY: 186,
      heupB: 15,
      armL: 42,
      armDik: 5,
      beenDik: 6,
      handR: 6,
      huid: BOT,
      romp: ZWART_D,
      romp2: ZWART_D,
      mouw: BOT,
      broek: BOT,
      schoen: BOT_D,
      hup: 6,
      wieg: 0.06,
      duik: 9,
      armLinks: 0.9,
    },
    {
      romp: P => {
        // ribben, ruggengraat, bekken
        streep(
          [
            [P.cx, P.schY],
            [P.cx, P.heupY + 4],
          ],
          5,
          BOT,
          false,
        );
        for (let i = 0; i < 4; i++)
          streep(
            [
              [P.cx - 22 + i * 3, P.schY + 8 + i * 12],
              [P.cx, P.schY + 13 + i * 12],
              [P.cx + 22 - i * 3, P.schY + 8 + i * 12],
            ],
            4,
            BOT,
          );
        vul(
          BOT,
          kromme([
            [P.cx - 20, P.heupY - 4],
            [P.cx + 20, P.heupY - 4],
            [P.cx + 14, P.heupY + 12],
            [P.cx - 14, P.heupY + 12],
          ]),
          dun(),
        );
      },
      kop: P =>
        schedel(P, m, {
          oog: KORAAL,
          helm: (x, y, r) => {
            vul2(
              GRIJS,
              GRIJS_D,
              kromme([
                [x - r * 1.02, y - r * 0.3],
                [x - r * 0.85, y - r * 1.1],
                [x, y - r * 1.45],
                [x + r * 0.85, y - r * 1.1],
                [x + r * 1.02, y - r * 0.3],
                [x, y - r * 0.55],
              ]),
              -4,
              -4,
            );
            if (P.rug) vul2(GRIJS, GRIJS_D, ovaal(x, y - r * 0.25, r * 1.03, r * 0.8), -4, -4);
          },
        }),
      links: (P, h) => {
        // rond schild
        vul2(BRUIN, BRUIN_D, rond(h[0] - 4, h[1] - 6, 25), -4, -4);
        rand(rond(h[0] - 4, h[1] - 6, 19), dun(), BRUIN_D);
        if (P.rug)
          streep(
            [
              [h[0] - 16, h[1] - 6],
              [h[0] + 8, h[1] - 6],
            ],
            LW,
            BRUIN_D,
            false,
          );
        else vul(GRIJS_L, rond(h[0] - 4, h[1] - 6, 7), dun());
      },
      wapen: () => kromzwaard(46),
    },
  );
}
const klauwen = (kl = BOT, L = 15) => {
  for (const da of [-0.55, 0, 0.55])
    lijn(
      [
        [2, 0],
        [2 + L * Math.cos(da), L * Math.sin(da)],
      ],
      kl,
      3,
      false,
    );
};

// doodsridder: zwart harnas, groot zwaard, gloeiende ogen in de helm
function tekenDoodsridder(p, m) {
  const GLOED = '#8fe9ff';
  figuur(
    p,
    m,
    {
      cx: 106,
      kopR: 24,
      kopY: 88,
      schY: 126,
      schB: 40,
      heupY: 192,
      heupB: 24,
      armL: 44,
      armDik: 14,
      beenDik: 15,
      huid: ZWART,
      romp: ZWART,
      romp2: ZWART_D,
      mouw: ZWART,
      broek: ZWART_D,
      schoen: ZWART_D,
      hup: 4,
      duik: 6,
      armSlag: 0.7,
      wapenSlag: 1.15,
    },
    {
      achter: P =>
        vul2(
          ROOD_D,
          '#8a2231',
          veelhoek([
            [P.cx - 40, P.schY],
            [P.cx + 40, P.schY],
            [P.cx + 46 + 4 * m.s, 216],
            [P.cx + 26, 204],
            [P.cx + 10, 220],
            [P.cx - 10, 206],
            [P.cx - 26, 222],
            [P.cx - 46 + 4 * m.s, 208],
          ]),
        ), // gescheurde mantel
      romp: P => {
        if (P.rug) return;
        streep(
          [
            [P.cx - 30, P.schY + 24],
            [P.cx, P.schY + 34],
            [P.cx + 30, P.schY + 24],
          ],
          dun(),
          GRIJS_D,
        );
        vul(BOT, rond(P.cx, P.schY + 16, 9), dun());
        vlak(INK, rond(P.cx - 3, P.schY + 15, 2));
        vlak(INK, rond(P.cx + 3, P.schY + 15, 2)); // doodskop op de borst
        streep(
          [
            [P.cx - P.heupB - 8, P.heupY - 4],
            [P.cx + P.heupB + 8, P.heupY - 4],
          ],
          LW * 1.2,
          INK,
          false,
        );
        for (const k of [-1, 1])
          vul2(
            ZWART,
            ZWART_D,
            veelhoek([
              [P.cx + k * 5, P.heupY + 2],
              [P.cx + k * 28, P.heupY + 2],
              [P.cx + k * 24, P.heupY + 26],
              [P.cx + k * 9, P.heupY + 20],
            ]),
            -3,
            -3,
          );
      },
      schouders: P => {
        for (const k of [-1, 1]) {
          const sx = P.cx + k * (P.schB + 3),
            sy = P.schY + 2;
          vul(
            GRIJS,
            veelhoek([
              [sx - 7, sy - 8],
              [sx + k * 10, sy - 32],
              [sx + 8, sy - 6],
            ]),
          );
          vul2(ZWART, ZWART_D, ovaal(sx, sy, 19, 14), -4, -4);
        }
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        for (const k of [-1, 1])
          vul(
            GRIJS,
            kromme([
              [x + k * r * 0.7, y - r * 0.5],
              [x + k * r * 1.6, y - r * 0.7],
              [x + k * r * 1.4, y - r * 1.7],
              [x + k * r * 1.15, y - r * 0.9],
              [x + k * r * 0.8, y - r * 0.85],
            ]),
          ); // hoorns
        vul2(
          ZWART,
          ZWART_D,
          kromme([
            [x - r, y + r * 0.6],
            [x - r * 1.05, y - r * 0.6],
            [x, y - r * 1.25],
            [x + r * 1.05, y - r * 0.6],
            [x + r, y + r * 0.6],
            [x, y + r * 1.25],
          ]),
          -5,
          -5,
        ); // helm
        if (P.rug) return;
        vul(
          INK,
          veelhoek([
            [x - r * 0.8, y - r * 0.3],
            [x + r * 0.8, y - r * 0.3],
            [x + r * 0.7, y + r * 0.08],
            [x + 3, y + r * 0.02],
            [x + 3, y + r * 0.8],
            [x - 3, y + r * 0.8],
            [x - 3, y + r * 0.02],
            [x - r * 0.7, y + r * 0.08],
          ]),
          dun(),
        ); // vizier
        if (!m.dicht)
          for (const k of [-1, 1])
            vlak(
              GLOED,
              veelhoek([
                [x + k * r * 0.14, y - r * 0.05],
                [x + k * r * 0.62, y - r * 0.24],
                [x + k * r * 0.56, y - r * 0.02],
              ]),
            );
      },
      wapen: () => {
        zwaard(58, GRIJS_L, ZWART);
        streep(
          [
            [16, 0],
            [44, 0],
          ],
          3,
          GLOED,
          false,
        );
      },
    },
  );
}
// schim: zweeft, gerafelde mantel met kap, klauwhanden
function tekenSchim(p, m) {
  g.save();
  g.translate(0, -10);
  figuur(
    p,
    m,
    {
      cx: 122,
      kopR: 25,
      kopY: 92,
      schY: 130,
      schB: 31,
      heupY: 190,
      heupB: 20,
      armL: 44,
      armDik: 9,
      handR: 5,
      huid: PAARS_D,
      gewaad: ZWART,
      gewaad2: ZWART_D,
      zoom: 46,
      rafel: true,
      zweef: true,
      zweefPx: 5,
      mouw: ZWART,
      hup: 0,
      wieg: 0.04,
      duik: 10,
      arm: 0.55,
      armLinks: 0.6,
      armTerug: -0.9,
      armSlag: 0.15,
      wapen: 0.6,
      wapenTerug: -0.8,
      wapenSlag: 0.2,
    },
    {
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        vul2(
          ZWART,
          ZWART_D,
          kromme([
            [x - r * 1.3, y + r * 1.0],
            [x - r * 1.25, y - r * 0.8],
            [x + 6, y - r * 1.8],
            [x + r * 1.25, y - r * 0.8],
            [x + r * 1.3, y + r * 1.0],
            [x, y + r * 1.3],
          ]),
          -5,
          -4,
        ); // kap
        if (P.rug) return;
        vul(INK, ovaal(x, y + 2, r * 0.82, r * 0.86), dun());
        felleOgen(x, y, r * 0.38, r * 0.3, m, GIF, false);
      },
      links: (P, h) => op(h[0], h[1], 2.3 + 0.3 * m.s, 1, () => klauwen(PAARS_D)),
      wapen: () => klauwen(PAARS_D, 17),
    },
  );
  g.restore();
}
// imp: klein rood duiveltje, vliegt, vuurbal in de hand
function tekenImp(p, m) {
  g.save();
  g.translate(0, -4 * m.vl);
  figuur(
    p,
    m,
    {
      cx: 122,
      kopR: 28,
      kopY: 104,
      schY: 142,
      schB: 17,
      heupY: 174,
      heupB: 11,
      armL: 28,
      armDik: 7,
      beenDik: 7,
      grond: 208,
      til: 6,
      huid: KORAAL,
      romp: KORAAL,
      romp2: KORAAL_D,
      broek: KORAAL,
      schoen: ROOD_D,
      hup: 0,
      zweefPx: 4,
      wieg: 0.06,
      duik: 10,
      kantel: 0.15,
      arm: 0.1,
      armTerug: -1.2,
      armSlag: 0.05,
      wapen: 0,
      wapenTerug: 0,
      wapenSlag: 0,
    },
    {
      achter: P => {
        lijn(
          [
            [P.cx, 178],
            [P.cx - 30, 196],
            [P.cx - 44, 176 + 5 * m.ad],
          ],
          KORAAL_D,
          4,
        );
        vul(
          ROOD_D,
          veelhoek([
            [P.cx - 52, 180 + 5 * m.ad],
            [P.cx - 44, 160 + 5 * m.ad],
            [P.cx - 36, 178 + 5 * m.ad],
          ]),
          dun(),
        ); // staart met punt
        for (const k of [-1, 1]) leerVleugel(P.cx - k * 10, 146, 0.35 + 0.4 * m.vl, 0.46, ROOD_D, KORAAL, k);
      },
      kop: P =>
        goblinKop(P, m, {
          huid: KORAAL,
          huid2: KORAAL_D,
          hoofddeksel: (x, y, r) => {
            for (const k of [-1, 1])
              vul(
                BOT,
                veelhoek([
                  [x + k * r * 0.3, y - r * 0.85],
                  [x + k * r * 0.7, y - r * 1.55],
                  [x + k * r * 0.75, y - r * 0.6],
                ]),
                dun(),
              );
          },
        }),
      wapen: () => {
        const s = 1 + 0.5 * m.slag + 0.3 * m.terug;
        vlam(10, -6, 0.9 * s, 0, ORANJE, ZON, p.adem * 3 + p.aanval * 4);
        vul(ORANJE, rond(10, 0, 8 * s), dun());
        vlak(ZON, rond(9, -1, 4.5 * s));
      },
    },
  );
  g.restore();
}
// botmagier: skelet in een gewaad met kap en een staf
function tekenBotmagier(p, m) {
  const G = '#2f8793',
    GD = '#21626c';
  figuur(
    p,
    m,
    {
      cx: 114,
      kopR: 24,
      kopY: 96,
      schY: 132,
      schB: 30,
      heupY: 190,
      heupB: 20,
      armL: 40,
      armDik: 6,
      handR: 6,
      huid: BOT,
      gewaad: G,
      gewaad2: GD,
      zoom: 42,
      rafel: true,
      mouw: G,
      schoen: BOT_D,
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
        if (P.rug) return;
        vul(
          INK,
          veelhoek([
            [P.cx - 12, P.schY - 2],
            [P.cx + 12, P.schY - 2],
            [P.cx, P.schY + 36],
          ]),
          dun(),
        );
        for (let i = 0; i < 3; i++)
          streep(
            [
              [P.cx - 8 + i * 3, P.schY + 5 + i * 8],
              [P.cx + 8 - i * 3, P.schY + 5 + i * 8],
            ],
            3,
            BOT,
            false,
          );
        streep(
          [
            [P.cx - 24, P.heupY - 6],
            [P.cx + 24, P.heupY - 6],
          ],
          LW * 0.9,
          BRUIN_D,
          false,
        );
        vul(BRUIN, rechthoek(P.cx - 26, P.heupY - 2, 16, 20, 2), dun());
        streep(
          [
            [P.cx - 22, P.heupY + 4],
            [P.cx - 14, P.heupY + 4],
          ],
          fijn(),
          ZON,
          false,
        ); // toverboek aan de riem
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        vul2(
          G,
          GD,
          kromme([
            [x - r * 1.35, y + r * 1.0],
            [x - r * 1.3, y - r * 0.8],
            [x, y - r * 1.7],
            [x + r * 1.3, y - r * 0.8],
            [x + r * 1.35, y + r * 1.0],
            [x, y + r * 1.25],
          ]),
          -5,
          -4,
        ); // kap
        if (!P.rug) schedel(P, m, { oog: BUBBLEGUM, fel: true });
      },
      wapen: () => {
        staf(54, BOT_D, 40);
        if (m.slag > 0.1) vul(BUBBLEGUM, ster(64, 0, 11, 12 + 10 * m.slag, 8, p.aanval * 9), dun());
        for (const k of [-1, 1])
          vul(
            BOT,
            veelhoek([
              [50, k * 3],
              [70, k * 14],
              [58, k * 5],
            ]),
            dun(),
          );
        vul(PAARS, rond(64, 0, 8 + 1.5 * m.ad), dun());
        vlak(CREAM, rond(61, -3, 2.5));
      },
    },
  );
}
// demon: grote gehoornde demon met vleugels en klauwen (elite)
function tekenDemon(p, m) {
  const D = '#c23a47',
    DD = '#8f2433';
  figuur(
    p,
    m,
    {
      cx: 118,
      kopR: 25,
      kopY: 88,
      schY: 126,
      schB: 42,
      heupY: 190,
      heupB: 24,
      armL: 46,
      armDik: 16,
      beenDik: 15,
      handR: 11,
      huid: D,
      romp: D,
      romp2: DD,
      mouw: D,
      broek: NACHT_D,
      schoen: ZWART_D,
      hup: 4,
      wieg: 0.05,
      duik: 7,
      arm: 1.0,
      armLinks: 1.0,
      armTerug: -1.0,
      armSlag: 0.35,
      wapen: 1.0,
      wapenTerug: -1.0,
      wapenSlag: 0.35,
    },
    {
      achter: P => {
        for (const k of [-1, 1])
          leerVleugel(
            P.cx - k * 22,
            P.schY + 6,
            0.3 + 0.08 * m.ad + 0.1 * m.s * k - 0.1 * m.terug + 0.2 * m.slag,
            0.64,
            NACHT,
            DD,
            k,
          );
        lijn(
          [
            [P.cx - 10, 196],
            [P.cx - 50, 222],
            [P.cx - 70, 200 + 5 * m.ad],
          ],
          DD,
          6,
        );
        vul(
          DD,
          veelhoek([
            [P.cx - 80, 206 + 5 * m.ad],
            [P.cx - 72, 180 + 5 * m.ad],
            [P.cx - 60, 202 + 5 * m.ad],
          ]),
          dun(),
        );
      },
      romp: P => {
        if (!P.rug) {
          streep(
            [
              [P.cx, P.schY + 4],
              [P.cx, P.heupY - 12],
            ],
            dun(),
            DD,
            false,
          );
          streep(
            [
              [P.cx - 26, P.schY + 26],
              [P.cx, P.schY + 32],
              [P.cx + 26, P.schY + 26],
            ],
            dun(),
            DD,
          );
          for (const dy of [44, 56])
            streep(
              [
                [P.cx - 14, P.schY + dy],
                [P.cx + 14, P.schY + dy],
              ],
              fijn(),
              DD,
              false,
            );
        }
        vul2(
          NACHT,
          NACHT_D,
          veelhoek([
            [P.cx - 32, P.heupY - 6],
            [P.cx + 32, P.heupY - 6],
            [P.cx + 26, P.heupY + 18],
            [P.cx, P.heupY + 28],
            [P.cx - 26, P.heupY + 18],
          ]),
          -4,
          -4,
        );
        if (!P.rug) {
          vul(BOT, rond(P.cx, P.heupY - 2, 9), dun());
          vlak(INK, rond(P.cx - 3, P.heupY - 3, 2));
          vlak(INK, rond(P.cx + 3, P.heupY - 3, 2));
        }
      },
      kop: P =>
        orkKop(P, m, {
          huid: D,
          huid2: DD,
          oog: ZON,
          helm: (x, y, r) => {
            for (const k of [-1, 1])
              vul(
                BOT,
                kromme([
                  [x + k * r * 0.45, y - r * 0.85],
                  [x + k * r * 1.5, y - r * 1.1],
                  [x + k * r * 1.75, y - r * 2.2],
                  [x + k * r * 1.05, y - r * 1.35],
                  [x + k * r * 0.7, y - r * 1.0],
                ]),
              );
          },
        }),
      links: (P, h) => {
        op(h[0], h[1], 2.2, 1, () => klauwen());
        vul(D, rond(h[0], h[1], 11));
      },
      wapen: () => {
        klauwen(BOT, 17);
        if (m.slag > 0.15) vlam(16, 0, 0.7 + 0.4 * m.slag, Math.PI / 2, ORANJE, ZON, p.aanval * 6);
      },
    },
  );
}

// ------------------------------------------------------------------ de monsters
export const SCHADUW = {
  skelet: {
    naam: 'Skeletkrijger',
    hp: 1,
    dmg: 1.15,
    snel: 5,
    r: 0.7,
    hoog: 2.1,
    aanval: [mep({ cd: 1.5, wind: 0.45 }), storm({ cd: 9, lang: 11 })],
    buit: 'ondood',
    stem: 'mRammel',
    trekjes: ['schopt', 'staatOp'],
    tekening: maak(2.2, 2.2, tekenSkelet, 0.94),
  },
  botmagier: {
    naam: 'Beendermagiër',
    hp: 1,
    dmg: 1.3,
    snel: 3.8,
    r: 0.7,
    hoog: 2.2,
    afstand: 15,
    aanval: [
      schot({ soort: 'schaduw', snel: 17 }),
      cirkel({ n: 3, cd: 6, naam: 'schaduwkolk' }),
      roep({ wat: 'skelet', n: 1, cd: 16 }),
    ],
    buit: 'ondood',
    stem: 'mRammel',
    tekening: maak(2.3, 2.3, tekenBotmagier, 0.92),
  },
  doodsridder: {
    naam: 'Doodsridder',
    hp: 1.6,
    dmg: 1.3,
    snel: 4.6,
    r: 0.9,
    hoog: 2.4,
    aanval: [mep({ r: 3, f: 1.2 }), storm({ cd: 7, lang: 16 }), golf({ cd: 12 })],
    buit: 'ondood',
    stem: 'mRammel',
    trekjes: ['staatOp'],
    tekening: maak(2.6, 2.6, tekenDoodsridder, 0.92),
  },
  schim: {
    naam: 'Schim',
    hp: 0.9,
    dmg: 1.2,
    snel: 5.2,
    r: 0.8,
    hoog: 2.2,
    vlieg: 0.6,
    aanval: [mep({ cd: 1.6, wind: 0.5 }), { t: 'teleport', cd: 6, bereik: [5, 30], wind: 0.45 }],
    buit: 'magie',
    stem: 'mGil',
    tekening: maak(2.3, 2.3, tekenSchim, 0.94),
  },
  imp: {
    naam: 'Vuurduiveltje',
    hp: 0.55,
    dmg: 1,
    snel: 6,
    r: 0.6,
    hoog: 1.2,
    vlieg: 1.8,
    afstand: 12,
    aanval: [schot({ soort: 'vuur', cd: 2.2, snel: 19 }), bom({ cd: 7, naam: 'vuurbal', plas: 3 })],
    buit: 'magie',
    stem: 'mKrijs',
    trekjes: ['springt', 'schopt', 'vlucht'],
    tekening: maak(1.4, 1.4, tekenImp),
  },
  demon: {
    naam: 'Afgronddemon',
    elite: true,
    hp: 5,
    dmg: 1.55,
    snel: 4.6,
    r: 1.6,
    hoog: 3.4,
    aanval: [
      mep({ r: 4.2, wind: 0.8, f: 1.4 }),
      kegel({ naam: 'hellevuur', cd: 8, lang: 15, hoek: 0.5 }),
      sprong({ r: 5, cd: 9, f: 1.6 }),
      cirkel({ n: 4, cd: 9, naam: 'vuurbal', plas: 4 }),
    ],
    buit: 'elite',
    stem: 'mBrul',
    tekening: maak(3.6, 3.6, tekenDemon, 0.88),
  },
  lich: {
    naam: 'Morvath de Schaduwkoning',
    baas: true,
    hp: 17,
    dmg: 1.2,
    snel: 4.4,
    r: 1.8,
    hoog: 4.8,
    vlieg: 0.3,
    aanval: [
      schot({ soort: 'schaduw', n: 5, spreid: 0.22, cd: 4.5, snel: 15, f: 0.5 }),
      cirkel({ n: 6, cd: 7, naam: 'schaduwkolk', r: 3.6 }),
      kegel({ naam: 'doodsstraal', cd: 10, lang: 26, hoek: 0.2, duur: 3, draai: 0.65, f: 0.45 }),
      golf({ cd: 9, n: 3 }),
      roep({ wat: 'skelet', n: 2, cd: 30 }),
      { t: 'teleport', cd: 9, bereik: [0, 50], wind: 0.5 },
      mep({ r: 5, wind: 0.7, f: 1.4 }),
    ],
    buit: 'baas',
    stem: 'mGil',
    titel: 'Breker van het schild',
    tekening: maak(5.2, 5.2, tekenLich, 0.88),
  },
};
