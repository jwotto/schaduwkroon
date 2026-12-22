// Koning Brombeer, de buurman die van stilte houdt. Hij wilde een winterslaap, de stad had elke vrijdag een fanfare.
// Je vecht twee keer tegen hem: aan het eind van de Schaduwlanden, en daarna nog één keer op de rug van Dobber (doel 'slot' in js/inhoud/doelen.js).

import { mep, sprong, cirkel, golf, kegel, roep } from './aanvallen.js';
import {
  KORAAL_D,
  dun,
  ovaal,
  rond,
  rechthoek,
  veelhoek,
  kromme,
  ster,
  vlak,
  vul,
  vul2,
  lijn,
  streep,
  op,
  oog,
  frons,
  felleOgen,
  tanden,
  mondOpen,
  figuur,
  maak,
  ZON_D,
  GRIJS_L,
  NACHT,
  LW,
  KORAAL,
  BLAUW,
  ZON,
  INK,
  CREAM,
} from './verf.js';

const BONT = '#7a5236',
  BONT_D = '#5c3b26',
  SNUIT = '#d9b48a';
// wakker: het echte laatste gevecht, met harnas en mantel. Anders staat hij in zijn pyjama
const teken = wakker =>
  function (p, m) {
    const f = p.fase || 0,
      razend = f >= 2;
    const poot = (x, y, dik) => vul2(BONT, BONT_D, ovaal(x, y, dik, dik * 0.9), -4, -4);
    figuur(
      p,
      m,
      {
        cx: 120,
        kopR: 38,
        kopY: 76,
        schY: 122,
        schB: 50,
        heupY: 198,
        heupB: 34,
        armL: 46,
        armDik: 23,
        beenDik: 22,
        handR: 17,
        huid: BONT,
        mouw: wakker ? BONT : '#7a4fc4',
        romp: wakker ? BONT : '#7a4fc4',
        romp2: wakker ? BONT_D : '#5b3797',
        broek: wakker ? BONT_D : '#7a4fc4',
        schoen: wakker ? BONT_D : KORAAL,
        hup: 4,
        wieg: 0.06,
        duik: 9,
        arm: razend ? 0.4 : 1,
        armSlag: 0.6,
        wapen: -1.3,
        wapenSlag: 1.1,
      },
      {
        achter: P => {
          if (!wakker) return;
          const w = 16 * (razend ? 1 : 0);
          vul2(
            KORAAL,
            KORAAL_D,
            veelhoek([
              [P.cx - 52, P.schY - 4],
              [P.cx + 52, P.schY - 4],
              [P.cx + 78 + w + 5 * m.s, 230],
              [P.cx, 222],
              [P.cx - 78 - w + 5 * m.s, 230],
            ]),
            -7,
            -5,
          );
        },
        romp: P => {
          if (P.rug) return;
          if (wakker) {
            // een borstplaat met een doorgestreepte muzieknoot
            vul2(ZON, ZON_D, ovaal(P.cx, 166, 41, 39), -6, -5);
            vul(CREAM, rond(P.cx, 164, 24), dun());
            vul(INK, ovaal(P.cx - 5, 174, 7, 5), 1);
            lijn(
              [
                [P.cx + 1, 173],
                [P.cx + 1, 152],
                [P.cx + 10, 156],
              ],
              INK,
              2,
              false,
            );
            streep(
              [
                [P.cx - 17, 181],
                [P.cx + 17, 147],
              ],
              LW * 1.1,
              KORAAL,
              false,
            );
          } else {
            vul(SNUIT, ovaal(P.cx, 176, 34, 28), dun());
            for (const [x, y] of [
              [-32, 142],
              [30, 148],
              [-6, 136],
              [18, 212],
              [-24, 208],
            ])
              vlak(ZON, ster(P.cx + x, y, 3, 7, 5)); // sterretjes op zijn pyjama
          }
        },
        kop: P => {
          const [x, y] = P.kop,
            r = P.kopR;
          for (const k of [-1, 1]) {
            poot(x + k * r * 0.8, y - r * 0.72, 15);
            if (!P.rug) vlak(SNUIT, ovaal(x + k * r * 0.8, y - r * 0.7, 7, 7));
          }
          vul2(BONT, BONT_D, ovaal(x, y, r * 1.08, r), -6, -6);
          if (!P.rug) {
            vul(SNUIT, ovaal(x, y + r * 0.36, r * 0.56, r * 0.42), dun());
            vul(INK, ovaal(x, y + r * 0.12, 9, 6.5), 1);
            if (wakker || f) felleOgen(x, y - r * 0.16, r * 0.42, r * 0.24, m, razend ? KORAAL : ZON);
            else
              for (const k of [-1, 1]) {
                oog(x + k * r * 0.42, y - r * 0.12, 7, { kant: k, dicht: m.dicht, au: m.au });
                frons(x + k * r * 0.42, y - r * 0.12, 9, k, 1.3);
              }
            if (m.slag > 0.3 || m.terug > 0.6) {
              mondOpen(x, y + r * 0.56, 12, 8);
              tanden(x - 9, x + 9, y + r * 0.42, 6, 3);
            } else
              streep(
                [
                  [x - 11, y + r * 0.6],
                  [x, y + r * 0.46],
                  [x + 11, y + r * 0.6],
                ],
                dun(),
              );
          }
          // oordoppen: hij wil je niet horen
          for (const k of [-1, 1]) vul(ZON, rond(x + k * r * 1.08, y - 2, 7), dun());
          if (wakker || f) {
            // de kroon staat scheef
            op(x + 3, y - r * 0.92, 0.09, 1, () => {
              vul2(
                ZON,
                ZON_D,
                veelhoek([
                  [-29, 5],
                  [-34, -29],
                  [-16, -13],
                  [0, -36],
                  [16, -13],
                  [34, -29],
                  [29, 5],
                ]),
                -4,
                -3,
              );
              for (const [kx, kl] of [
                [-16, KORAAL],
                [0, BLAUW],
                [16, KORAAL],
              ])
                vul(kl, rond(kx, -3, 4.5), dun());
            });
          } else {
            // een slaapmuts met een kroontje erop genaaid
            vul2(
              BLAUW,
              NACHT,
              kromme([
                [x - r * 0.95, y - r * 0.5],
                [x - r * 0.5, y - r * 1.3],
                [x + r * 0.5, y - r * 1.65],
                [x + r * 1.55, y - r * 0.8],
                [x + r * 0.85, y - r * 0.5],
              ]),
              -5,
              -4,
            );
            vul(CREAM, rechthoek(x - r * 1.05, y - r * 0.66, r * 2.1, 13, 6), dun());
            vul(CREAM, rond(x + r * 1.6, y - r * 0.72, 10), dun());
          }
        },
        wapen: () => {
          if (wakker) {
            // een scepter met een kussen erop
            lijn(
              [
                [-30, 0],
                [56, 0],
              ],
              ZON_D,
              9,
              false,
            );
            vul2(CREAM, GRIJS_L, rechthoek(44, -27, 38, 54, 13), -4, -4);
            for (const [a, b] of [
              [44, -27],
              [82, -27],
              [44, 27],
              [82, 27],
            ])
              vul(ZON, rond(a, b, 5), dun());
          } else vul2(CREAM, GRIJS_L, rechthoek(-2, -24, 62, 48, 14), -4, -4); // een kussen
        },
      },
    );
  };

const BASIS = {
  baas: true,
  dmg: 1.2,
  snel: 4.4,
  r: 1.8,
  hoog: 4.6,
  buit: 'baas',
  stem: 'mBrul',
};
export const BROMBEER = {
  brombeer: {
    ...BASIS,
    naam: 'Koning Brombeer',
    titel: 'Wilde gewoon een middagdutje',
    hp: 17,
    aanval: [
      cirkel({ n: 6, cd: 7, naam: 'stiltekolk', r: 3.6 }),
      kegel({ naam: 'gebrul', cd: 10, lang: 24, hoek: 0.28, duur: 2.6, draai: 0.6, f: 0.45 }),
      golf({ cd: 9, n: 3 }),
      roep({ wat: 'skelet', n: 2, cd: 30 }),
      sprong({ r: 5, cd: 9, f: 1.5 }),
      mep({ r: 5, wind: 0.7, f: 1.4 }),
    ],
    tekening: maak(5.2, 5.2, teken(false), 0.86),
  },
  brombeerWakker: {
    ...BASIS,
    naam: 'Koning Brombeer',
    titel: 'Klaarwakker, en jij hebt het gedaan',
    hp: 16,
    dmg: 1.25,
    reactie: 'stilte',
    aanval: [
      cirkel({ n: 7, cd: 7, naam: 'stiltekolk', r: 3.4 }),
      kegel({ naam: 'gebrul', cd: 11, lang: 26, hoek: 0.28, duur: 3, draai: 0.6, f: 0.45 }),
      golf({ cd: 10, n: 3 }),
      roep({ wat: 'schim', n: 2, cd: 26 }),
      sprong({ r: 5.2, cd: 8, f: 1.5 }),
      mep({ r: 5, wind: 0.75, f: 1.4 }),
    ],
    tekening: maak(5.8, 5.8, teken(true), 0.84),
  },
};
