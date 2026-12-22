// Wat nergens bij hoort: de kist die bijt en de oefenpop.
// Elk monster is één blok onderaan: wat hij kan, hoe hij klinkt en welke tekenfunctie erbij hoort. Zie "Zo voeg je iets toe" in de README.

import { klem } from '../../basis.js';
import { mep, sprong } from './aanvallen.js';
import {
  kopRond,
  KORAAL,
  ZON,
  INK,
  CREAM,
  ZON_D,
  GRIJS,
  GRIJS_D,
  BRUIN,
  BRUIN_D,
  ZAND,
  ZAND_D,
  ROOD_D,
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
  om,
  lijf,
  tanden,
  maak,
} from './verf.js';

// ================================================================== Kerkers en overig

// oefenpop: stropop op een paal, met een schietschijf op de borst en een oude helm
function tekenOefenpop(p, m) {
  const wiebel = 0.025 * m.ad + 0.22 * m.pijn * Math.sin(m.pijn * 9) + 0.04 * m.s,
    zwaai = 0.35 * m.slag - 0.25 * m.terug;
  vul2(BRUIN, BRUIN_D, ovaal(128, 234, 40, 8), -3, -3);
  om(128, 234, wiebel, 1, 1, () => {
    lijn(
      [
        [128, 232],
        [128, 70],
      ],
      BRUIN,
      9,
      false,
    );
    om(128, 126, zwaai, 1, 1, () => {
      kopRond(128, 76, 40, 50);
      // dwarsbalk met strohanden
      for (const k of [-1, 1]) vul(ZON_D, ster(128 + k * 70, 126, 7, 17, 6, 0.3));
      lijn(
        [
          [62, 126],
          [194, 126],
        ],
        BRUIN,
        8,
        false,
      );
    });
    vul(
      ZON_D,
      veelhoek([
        [98, 196],
        [104, 216],
        [112, 200],
        [120, 220],
        [128, 202],
        [136, 220],
        [144, 200],
        [152, 216],
        [158, 196],
      ]),
    ); // stro onderuit
    vul2(
      ZAND,
      ZAND_D,
      kromme([
        [94, 110],
        [162, 110],
        [168, 160],
        [158, 204],
        [98, 204],
        [88, 160],
      ]),
    ); // jutezak
    streep(
      [
        [96, 190],
        [128, 194],
        [160, 190],
      ],
      dun(),
      BRUIN_D,
    );
    if (p.rug) {
      for (const y of [130, 150, 170])
        streep(
          [
            [122, y],
            [134, y + 8],
          ],
          dun(),
          BRUIN_D,
          false,
        );
      streep(
        [
          [128, 122],
          [128, 186],
        ],
        dun(),
        BRUIN_D,
        false,
      );
    } // naad met steken
    else {
      for (const [r, kl] of [
        [30, CREAM],
        [21, KORAAL],
        [12, CREAM],
        [5, KORAAL],
      ])
        vul(kl, rond(128, 154, r), r === 30 ? LW : fijn());
    } // schietschijf
    vul(
      ZON_D,
      veelhoek([
        [108, 104],
        [112, 116],
        [120, 106],
        [128, 118],
        [136, 106],
        [144, 116],
        [148, 104],
      ]),
    ); // strokraag
    vul2(ZAND, ZAND_D, rond(128, 80, 27), -5, -5);
    if (!p.rug) {
      // genaaid gezicht
      for (const k of [-1, 1]) {
        const ex = 128 + k * 11;
        if (m.au)
          streep(
            [
              [ex - 6, 80],
              [ex + 6, 80],
            ],
            dun(),
            INK,
            false,
          );
        else {
          streep(
            [
              [ex - 5, 75],
              [ex + 5, 85],
            ],
            dun(),
            INK,
            false,
          );
          streep(
            [
              [ex + 5, 75],
              [ex - 5, 85],
            ],
            dun(),
            INK,
            false,
          );
        }
      }
      streep(
        [
          [114, 96],
          [142, 96],
        ],
        dun(),
        INK,
        false,
      );
      for (const x of [120, 128, 136])
        streep(
          [
            [x, 92],
            [x, 100],
          ],
          fijn(),
          INK,
          false,
        );
    }
    om(128, 62, -0.2, 1, 1, () => {
      vul2(
        GRIJS,
        GRIJS_D,
        kromme([
          [100, 68],
          [102, 40],
          [128, 28],
          [154, 40],
          [156, 68],
        ]),
        -4,
        -4,
      );
      vul(GRIJS_D, rechthoek(96, 62, 64, 9, 4), dun());
    }); // deukhelm
  });
}
// mimic: schatkist met tanden, tong en twee gloeiende ogen
function tekenMimic(p, m) {
  const openH = klem(0.3 + 0.08 * m.ad - 0.26 * m.terug + 0.7 * m.slag - 0.2 * m.pijn, 0.04, 1) * 52; // hoe ver het deksel open staat
  lijf(m, { hup: 14, wieg: 0.05, duik: 0, groei: 0.05 }, () => {
    const dy = 172 - openH * (p.rug ? 0.2 : 1); // onderkant van het deksel (van achteren zie je alleen een kier)
    if (!p.rug) {
      vul(ROOD_D, rechthoek(62, dy - 6, 132, openH + 18, 4)); // de bek
      if (!m.dicht && openH > 8)
        for (const k of [-1, 1])
          vlak(
            ZON,
            veelhoek([
              [128 + k * 12, dy + 12],
              [128 + k * 40, dy + 2],
              [128 + k * 36, dy + 14],
              [128 + k * 20, dy + 18],
            ]),
          );
    }
    // deksel (bol), met beslag
    const deksel = kromme([
      [56, dy + 4],
      [58, dy - 34],
      [90, dy - 52],
      [166, dy - 52],
      [198, dy - 34],
      [200, dy + 4],
      [128, dy + 6],
    ]);
    vul2(BRUIN, BRUIN_D, deksel, -6, -6);
    binnen(deksel, () => {
      for (const x of [84, 172]) vlak(ZON_D, rechthoek(x - 7, dy - 60, 14, 70, 0));
      vlak(ZON_D, rechthoek(50, dy - 8, 156, 14, 0));
    });
    rand(deksel);
    if (!p.rug) tanden(66, 190, dy + 5, 13, 7);
    // bak
    const bak = rechthoek(60, 176, 136, 60, 8);
    vul2(BRUIN, BRUIN_D, bak, -6, -6);
    binnen(bak, () => {
      for (const x of [84, 172]) vlak(ZON_D, rechthoek(x - 7, 170, 14, 70, 0));
      vlak(ZON_D, rechthoek(54, 176, 148, 12, 0));
    });
    rand(bak);
    if (p.rug) {
      for (const x of [92, 164]) vul(GRIJS, rechthoek(x - 8, 166, 16, 18, 3), dun());
      return;
    } // scharnieren
    tanden(66, 190, 178, -13, 7);
    vul(ZON, rechthoek(119, 186, 18, 20, 4), dun());
    vlak(INK, rond(128, 194, 3)); // slot
    const tong = 10 + 34 * m.slag + 4 * m.ad;
    vul(
      KORAAL,
      kromme([
        [140, 172],
        [168, 172],
        [172 + tong * 0.4, 190 + tong * 0.5],
        [160 + tong * 0.5, 200 + tong],
        [146 + tong * 0.3, 190 + tong * 0.6],
      ]),
    ); // tong
  });
}

// ------------------------------------------------------------------ de monsters
export const OVERIG = {
  mimic: {
    naam: 'Mimic',
    elite: true,
    hp: 3,
    dmg: 1.4,
    snel: 5,
    r: 0.9,
    hoog: 1.6,
    aanval: [mep({ cd: 1.5, r: 2.8, f: 1.3 }), sprong({ cd: 5 })],
    buit: 'elite',
    stem: 'mRammel',
    tekening: maak(1.8, 1.8, tekenMimic, 0.94),
  },
  oefenpop: {
    naam: 'Oefenpop',
    hp: 0.6,
    dmg: 0,
    snel: 0,
    r: 0.8,
    hoog: 2.1,
    pop: true,
    aanval: [],
    buit: 'niets',
    tekening: maak(2.2, 2.2, tekenOefenpop),
  },
};
