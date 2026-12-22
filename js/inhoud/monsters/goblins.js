// Goblins, hun hoofdman en de struikrover.
// Elk monster is één blok onderaan: wat hij kan, hoe hij klinkt en welke tekenfunctie erbij hoort. Zie "Zo voeg je iets toe" in de README.

import { TAU } from '../../basis.js';
import { mep, sprong, schot, bom, golf, roep } from './aanvallen.js';
import {
  KORAAL,
  ZON,
  INK,
  CREAM,
  MINT_D,
  ZON_D,
  GOBLIN,
  GOBLIN_D,
  BOT,
  BOT_D,
  GRIJS,
  GRIJS_D,
  GRIJS_L,
  BRUIN,
  BRUIN_D,
  HUID,
  NACHT,
  NACHT_D,
  g,
  LW,
  dun,
  ovaal,
  rond,
  rechthoek,
  veelhoek,
  kromme,
  open,
  vlak,
  rand,
  vul,
  binnen,
  vul2,
  lijn,
  streep,
  om,
  ogen,
  zwaard,
  knots,
  figuur,
  goblinKop,
  stoom,
  maak,
} from './verf.js';

function dolk(L) {
  vul(
    GRIJS_L,
    veelhoek([
      [6, -4.5],
      [L, 0],
      [6, 4.5],
    ]),
  );
  vul(BRUIN_D, rechthoek(2, -9, 5, 18, 2), dun());
  lijn(
    [
      [-8, 0],
      [2, 0],
    ],
    BRUIN_D,
    3,
    false,
  );
}
const goblinRomp = P => {
  // leren vest, blote borst, riem met gesp
  if (!P.rug)
    vul(
      GOBLIN,
      veelhoek([
        [P.cx - 8, P.schY - 3],
        [P.cx + 8, P.schY - 3],
        [P.cx, P.schY + 24],
      ]),
      dun(),
    );
  streep(
    [
      [P.cx - P.heupB - 6, P.heupY - 4],
      [P.cx + P.heupB + 6, P.heupY - 4],
    ],
    LW,
    INK,
    false,
  );
  if (!P.rug) vul(ZON, rechthoek(P.cx - 5, P.heupY - 9, 10, 10, 2), dun());
};
const GOBLIN_MAAT = {
  kopR: 30,
  kopY: 118,
  schY: 158,
  schB: 22,
  heupY: 202,
  heupB: 15,
  armL: 36,
  armDik: 9,
  beenDik: 10,
  huid: GOBLIN,
  romp: BRUIN,
  romp2: BRUIN_D,
  broek: GOBLIN_D,
  schoen: BRUIN_D,
  hup: 8,
  wieg: 0.07,
  duik: 15,
  kantel: 0.18,
};

// goblin: met dolk en een valse grijns
function tekenGoblin(p, m) {
  figuur(
    p,
    m,
    { ...GOBLIN_MAAT },
    {
      romp: goblinRomp,
      kop: P =>
        goblinKop(P, m, {
          hoofddeksel: (x, y, r) => {
            vul(
              KORAAL,
              kromme([
                [x - r * 1.02, y - r * 0.3],
                [x - r * 0.8, y - r * 1.05],
                [x + r * 0.8, y - r * 1.05],
                [x + r * 1.02, y - r * 0.3],
                [x, y - r * 0.62],
              ]),
            );
            if (P.rug) {
              vul(KORAAL, ovaal(x, y - r * 0.1, r * 1.06, r * 0.9));
              vul(
                KORAAL,
                veelhoek([
                  [x - 6, y + r * 0.5],
                  [x + 6, y + r * 0.5],
                  [x + 3, y + r * 1.1],
                  [x - 10, y + r * 1.2],
                ]),
                dun(),
              );
            }
          },
        }), // rode hoofddoek
      wapen: () => dolk(30),
    },
  );
}
// goblinboog: goblin met kap, korte boog en een koker op de rug
function tekenGoblinboog(p, m) {
  const span = m.terug;
  figuur(
    p,
    m,
    {
      ...GOBLIN_MAAT,
      romp: MINT_D,
      romp2: '#1d7a50',
      arm: 0.9,
      armTerug: 0.05,
      armSlag: 0.05,
      wapen: -Math.PI / 2,
      wapenTerug: -Math.PI / 2,
      wapenSlag: -Math.PI / 2,
      armLinksTerug: -1.1,
      duik: 4,
      kantel: 0.05,
    },
    {
      achter: P => {
        // pijlkoker
        const kx = P.cx - (P.rug ? 4 : 26),
          ky = P.schY - (P.rug ? 2 : 18);
        om(kx, ky, P.rug ? 0.35 : -0.4, 1, 1, () => {
          for (const dx of [-5, 3]) {
            streep(
              [
                [kx + dx, ky + 4],
                [kx + dx, ky - 14],
              ],
              3,
              BRUIN_D,
              false,
            );
            vul(
              KORAAL,
              veelhoek([
                [kx + dx - 4, ky - 12],
                [kx + dx, ky - 24],
                [kx + dx + 4, ky - 12],
              ]),
              dun(),
            );
          }
          vul(BRUIN, rechthoek(kx - 10, ky, 20, P.rug ? 44 : 30, 5));
        });
      },
      romp: goblinRomp,
      kop: P =>
        goblinKop(P, m, {
          hoofddeksel: (x, y, r) => {
            if (P.rug) {
              vul(
                MINT_D,
                veelhoek([
                  [x - 8, y - r * 0.9],
                  [x + 4, y - r * 1.5],
                  [x + 12, y - r * 0.9],
                ]),
              );
              vul(MINT_D, ovaal(x, y, r * 1.1, r * 1.04));
            } else
              vul(
                MINT_D,
                kromme([
                  [x - r * 1.1, y - r * 0.15],
                  [x - r * 0.95, y - r * 1.15],
                  [x + 6, y - r * 1.5],
                  [x + r * 0.95, y - r * 1.15],
                  [x + r * 1.1, y - r * 0.15],
                  [x, y - r * 0.6],
                ]),
              );
          },
        }),
      wapen: () => {
        // boog: de pees gaat naar achteren bij het spannen, de pijl is weg na het schot
        streep(
          [
            [-30, -6],
            [0, -6 - 20 * span],
            [30, -6],
          ],
          2.5,
          CREAM,
          false,
        );
        rand(
          open([
            [-30, -6],
            [0, 22],
            [30, -6],
          ]),
          5 + 2 * LW,
        );
        rand(
          open([
            [-30, -6],
            [0, 22],
            [30, -6],
          ]),
          5,
          BRUIN,
        );
        if (span > 0.05) {
          streep(
            [
              [0, -6 - 20 * span],
              [0, 30 - 20 * span],
            ],
            3,
            BRUIN_D,
            false,
          );
          vul(
            GRIJS_L,
            veelhoek([
              [-5, 28 - 20 * span],
              [0, 40 - 20 * span],
              [5, 28 - 20 * span],
            ]),
            dun(),
          );
        }
      },
    },
  );
}

// bandiet: kap, sjaal voor de mond, zwaard
function tekenBandiet(p, m) {
  figuur(
    p,
    m,
    {
      cx: 108,
      kopR: 24,
      kopY: 80,
      schY: 116,
      schB: 31,
      heupY: 184,
      heupB: 19,
      armL: 48,
      huid: HUID,
      romp: BRUIN,
      romp2: BRUIN_D,
      mouw: NACHT,
      broek: NACHT_D,
      schoen: BRUIN_D,
      duik: 9,
    },
    {
      achter: P =>
        vul2(
          NACHT,
          NACHT_D,
          veelhoek([
            [P.cx - 34, P.schY - 2],
            [P.cx + 34, P.schY - 2],
            [P.cx + 40 + 4 * m.s, 206],
            [P.cx + 10, 198],
            [P.cx - 20, 208],
            [P.cx - 42 + 4 * m.s, 200],
          ]),
        ), // korte cape
      romp: P => {
        streep(
          [
            [P.cx - P.heupB - 6, P.heupY - 6],
            [P.cx + P.heupB + 6, P.heupY - 6],
          ],
          LW,
          INK,
          false,
        );
        if (!P.rug) {
          vul(ZON, rechthoek(P.cx - 5, P.heupY - 11, 10, 10, 2), dun());
          streep(
            [
              [P.cx - 26, P.schY + 4],
              [P.cx + 18, P.heupY - 10],
            ],
            LW * 0.8,
            BRUIN_D,
            false,
          );
        } // schouderriem
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        vul2(
          NACHT,
          NACHT_D,
          kromme([
            [x - r * 1.35, y + r * 0.9],
            [x - r * 1.3, y - r * 0.9],
            [x + 4, y - r * 1.75],
            [x + r * 1.3, y - r * 0.9],
            [x + r * 1.35, y + r * 0.9],
            [x, y + r * 1.25],
          ]),
          -5,
          -4,
        ); // kap
        if (P.rug) return;
        vul(HUID, ovaal(x, y + 1, r * 0.92, r * 0.86), dun());
        binnen(ovaal(x, y + 1, r * 0.92, r * 0.86), () => {
          vlak(NACHT_D, rechthoek(x - r, y - r, 2 * r, r * 0.62, 0));
          vlak(KORAAL, rechthoek(x - r, y + r * 0.1, 2 * r, r, 0));
        }); // schaduw van de kap, sjaal
        streep(
          [
            [x - r * 0.86, y + r * 0.12],
            [x, y + r * 0.02],
            [x + r * 0.86, y + r * 0.12],
          ],
          dun(),
        );
        rand(ovaal(x, y + 1, r * 0.92, r * 0.86), dun());
        vul(
          KORAAL,
          veelhoek([
            [x - r * 0.9, y + r * 0.5],
            [x - r * 1.6 - 3 * m.ad, y + r * 0.9],
            [x - r * 1.3, y + r * 1.3 + 3 * m.s],
          ]),
          dun(),
        ); // sjaalpunt
        ogen(x, y - r * 0.12, r * 0.4, r * 0.2, m, { boos: 1.5, fronsDik: LW * 0.8, kx: 0.3 });
      },
      wapen: () => zwaard(50),
    },
  );
}

// goblinbaas (baas): Snagga Scheeftand, dikke hoofdman met knots en bottenketting; fase 1 = razend
function tekenGoblinbaas(p, m) {
  const woest = p.fase >= 1,
    tril = woest ? 1.5 * Math.sin(p.adem * TAU * 6) : 0;
  g.save();
  g.translate(tril, 0);
  figuur(
    p,
    m,
    {
      cx: 108,
      kopR: 34,
      kopY: 92,
      schY: 134,
      schB: 44,
      heupY: 200,
      heupB: 32,
      armL: 44,
      armDik: 14,
      beenDik: 14,
      huid: GOBLIN,
      romp: GOBLIN,
      romp2: GOBLIN_D,
      broek: GOBLIN_D,
      schoen: BRUIN_D,
      hup: 4,
      wieg: 0.06,
      duik: 5,
      arm: woest ? 0.5 : 1.1,
      armSlag: 0.8,
      wapen: woest ? -1.7 : -1.3,
      wapenSlag: 1.25,
    },
    {
      romp: P => {
        vul2(GOBLIN, GOBLIN_D, ovaal(P.cx, 178, 50, 38), -6, -6); // dikke buik
        if (!P.rug) {
          streep(
            [
              [P.cx - 4, 190],
              [P.cx + 4, 190],
            ],
            dun(),
          );
        }
        vul2(
          BRUIN,
          BRUIN_D,
          veelhoek([
            [P.cx - 44, 198],
            [P.cx + 44, 198],
            [P.cx + 30, 222],
            [P.cx + 8, 214],
            [P.cx - 10, 224],
            [P.cx - 32, 214],
          ]),
          -4,
          -4,
        ); // lendendoek
        streep(
          [
            [P.cx - 46, 198],
            [P.cx + 46, 198],
          ],
          LW * 1.2,
          INK,
          false,
        );
        if (!P.rug) {
          vul(BOT, rond(P.cx, 198, 9), dun());
          vlak(INK, rond(P.cx - 3, 197, 2));
          vlak(INK, rond(P.cx + 3, 197, 2)); // schedelgesp
          for (let i = 0; i < 5; i++) {
            const bx = P.cx - 28 + i * 14,
              by = P.schY + 8 + 10 * Math.sin(((i + 0.5) / 5) * Math.PI);
            lijn(
              [
                [bx, by],
                [bx + (i - 2) * 1.5, by + 13],
              ],
              BOT,
              4,
              false,
            );
          } // bottenketting
        } else
          streep(
            [
              [P.cx - 30, P.schY + 4],
              [P.cx, P.schY + 12],
              [P.cx + 30, P.schY + 4],
            ],
            dun(),
            BOT_D,
          );
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        goblinKop(P, m, {
          scheef: true,
          oog: woest ? KORAAL : ZON,
          open: woest ? 0.35 : 0,
          hoofddeksel: () => {
            for (const k of [-1, 1])
              vul(
                BOT,
                veelhoek([
                  [x + k * r * 0.55, y - r * 0.78],
                  [x + k * r * 1.05, y - r * 1.75],
                  [x + k * r * 0.95, y - r * 0.6],
                ]),
              ); // hoorns
            vul2(
              GRIJS,
              GRIJS_D,
              kromme([
                [x - r * 1.02, y - r * 0.38],
                [x - r * 0.8, y - r * 1.1],
                [x + r * 0.8, y - r * 1.1],
                [x + r * 1.02, y - r * 0.38],
                [x, y - r * 0.6],
              ]),
              -4,
              -4,
            ); // ijzeren kap
            if (P.rug) vul2(GRIJS, GRIJS_D, ovaal(x, y - r * 0.2, r * 1.04, r * 0.82), -4, -4);
          },
        });
        for (const k of [-1, 1]) rand(rond(x + k * (r + 14), y - r * 0.28, 5), 3, ZON_D); // oorringen
        if (woest && !P.rug) {
          stoom(x - r - 20, y - r * 1.2 - 3 * m.ad, 1);
          stoom(x + r + 22, y - r * 1.3 + 3 * m.ad, 0.9);
        }
      },
      wapen: () => knots(50),
    },
  );
  g.restore();
}

// ------------------------------------------------------------------ de monsters
export const GOBLINS = {
  goblin: {
    naam: 'Goblin-rover',
    hp: 0.8,
    dmg: 0.9,
    snel: 5,
    r: 0.6,
    hoog: 1.5,
    aanval: [mep({ cd: 1.4, wind: 0.4, r: 2 })],
    buit: 'goblin',
    stem: 'mKrijs',
    trekjes: ['springt', 'schopt'],
    tekening: maak(1.7, 1.7, tekenGoblin),
  },
  goblinboog: {
    naam: 'Goblin-schutter',
    hp: 0.7,
    dmg: 0.9,
    snel: 4.4,
    r: 0.6,
    hoog: 1.5,
    afstand: 13,
    aanval: [schot()],
    buit: 'goblin',
    stem: 'mKrijs',
    trekjes: ['schopt', 'vlucht'],
    tekening: maak(1.7, 1.7, tekenGoblinboog),
  },
  goblinbaas: {
    naam: 'Snagga Scheeftand',
    baas: true,
    hp: 7.5,
    dmg: 1.1,
    snel: 4.4,
    r: 1.6,
    hoog: 3.8,
    aanval: [
      mep({ r: 4, wind: 0.75, f: 1.3 }),
      golf({ cd: 10 }),
      roep({ wat: 'goblin', n: 2, cd: 26 }),
      sprong({ r: 4.5, cd: 9, f: 1.5 }),
    ],
    buit: 'baas',
    stem: 'mBrul',
    titel: 'Hoofdman van de goblins',
    trekjes: ['schopt'],
    tekening: maak(4.2, 4.2, tekenGoblinbaas, 0.87),
  },
  bandiet: {
    naam: 'Struikrover',
    hp: 1.1,
    dmg: 1.05,
    snel: 4.8,
    r: 0.7,
    hoog: 2.1,
    aanval: [mep(), bom({ cd: 8, naam: 'rookbom' })],
    buit: 'mens',
    stem: 'mKreun',
    trekjes: ['springt', 'schopt'],
    tekening: maak(2.2, 2.2, tekenBandiet, 0.94),
  },
};
