// De spinnen van het Schemerwoud.
// Elk monster is één blok onderaan: wat hij kan, hoe hij klinkt en welke tekenfunctie erbij hoort. Zie "Zo voeg je iets toe" in de README.

import { TAU } from '../../basis.js';
import { mep, sprong, schot, cirkel, roep } from './aanvallen.js';
import {
  kopDeel,
  KORAAL,
  ZON,
  BUBBLEGUM,
  INK,
  GIF,
  GIF_D,
  BOT,
  PAARS,
  PAARS_D,
  NACHT,
  LW,
  dun,
  fijn,
  ovaal,
  rond,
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
  lijf,
  felleOgen,
  maak,
} from './verf.js';

// ------------------------------------------------------------------ bouwpakket 3: spin, recht van voren
// o: hy (hoogte van de heupen), heup, v0/v1 (voeten: binnenste poot en hoeveel breder tot de buitenste), k0/k1 (knieën), kh0/kh1 (kniehoogte),
//    poot (kleur), gewricht (kleur van de knieën), dik, til, hup
// d: achterlijf(rug), kop(rug)
function spinDier(p, m, o, d) {
  const cx = 128,
    hy = o.hy,
    krimp = 1 - 0.3 * m.pijn;
  const poten = (van, tot) => {
    for (let i = tot; i >= van; i--)
      for (const k of [-1, 1]) {
        const f = i / 3,
          fa = p.loop * TAU + ((i + (k > 0 ? 1 : 0)) % 2) * Math.PI,
          til = Math.max(0, Math.sin(fa)) * (o.til ?? 14),
          schuif = Math.cos(fa) * 5;
        let voet = [cx + k * (o.v0 + f * o.v1) * krimp + schuif, 237 - til];
        let knie = [cx + k * (o.k0 + f * o.k1) * krimp, hy - o.kh0 - f * o.kh1 - til * 0.4 + 12 * m.pijn];
        if (i === 0) {
          // voorpoten: hoog uithalen en toeslaan
          knie = [knie[0] + k * 8 * m.terug, knie[1] - 34 * m.terug - 8 * m.slag];
          voet = [voet[0] + k * 14 * m.terug - k * 16 * m.slag, voet[1] - 86 * m.terug];
        }
        const heup = [cx + k * o.heup, hy - i * 4];
        lijn([heup, knie, voet], o.poot, o.dik, false);
        if (o.gewricht) vul(o.gewricht, rond(knie[0], knie[1], o.dik * 0.5 + 2), dun());
      }
  };
  lijf(m, { hup: o.hup ?? 4, groei: o.groei ?? 0.06 }, () => {
    if (p.rug) {
      poten(0, 3);
      kopDeel(() => d.kop(true));
      d.achterlijf(true);
    } else {
      poten(1, 3);
      d.achterlijf(false);
      kopDeel(() => d.kop(false));
      poten(0, 0);
    }
  });
}

// ================================================================== Gebied 2: het donkere woud

// spin (harig, reuzen) en gifspin (felgroen, glad, druipt van het gif). K: lijf, lijf2, poot, gewricht, oog, harig, gif
function spinSoort(p, m, K) {
  const bol = (x, y, r, n) => (K.harig ? ster(x, y, r - 1, r + 4, Math.round(n * 1.7), 0.1) : rond(x, y, r));
  spinDier(
    p,
    m,
    {
      hy: 198,
      heup: 24,
      v0: 40,
      v1: 52,
      k0: 46,
      k1: 40,
      kh0: 10,
      kh1: 50,
      poot: K.poot,
      gewricht: K.gewricht,
      dik: K.harig ? 8 : 5,
    },
    {
      achterlijf: rug => {
        const y = rug ? 172 : 132 + 3 * m.ad,
          r = rug ? 58 : 54;
        vul2(K.lijf, K.lijf2, bol(128, y, r, 20), -7, -7);
        if (K.harig)
          vul(
            KORAAL,
            veelhoek([
              [116, y - 22],
              [140, y - 22],
              [128, y - 4],
              [140, y + 14],
              [116, y + 14],
              [128, y - 4],
            ]),
            dun(),
          ); // rode zandloper
        else
          binnen(rond(128, y, r - LW / 2), () => {
            for (const dy of [-26, 0, 26])
              rand(
                open([
                  [128 - r, y + dy - 12],
                  [128, y + dy + 10],
                  [128 + r, y + dy - 12],
                ]),
                9,
                PAARS_D,
              );
          });
      },
      kop: rug => {
        if (rug) {
          vul2(K.lijf, K.lijf2, bol(128, 126, 30, 13), -4, -4);
          return;
        }
        const y = 196,
          r = 35;
        for (const k of [-1, 1]) {
          // gifkaken
          vul(
            BOT,
            kromme([
              [128 + k * 6, y + 14],
              [128 + k * 20, y + 20],
              [128 + k * 14 - k * 6 * m.slag, y + 38 + 4 * m.slag],
              [128 + k * 4, y + 28],
            ]),
            dun(),
          );
          if (K.gif)
            vul(
              GIF,
              kromme([
                [128 + k * 24, y + 22],
                [128 + k * 28, y + 30 + 3 * m.ad],
                [128 + k * 24, y + 37 + 3 * m.ad],
                [128 + k * 20, y + 30 + 3 * m.ad],
              ]),
              fijn(),
            );
        }
        vul2(K.lijf, K.lijf2, bol(128, y, r, 15), -5, -5);
        felleOgen(128, y - 2, 15, 11, m, K.oog, false);
        for (const [dx, dy, rr] of [
          [30, -12, 5.5],
          [9, -19, 4.5],
        ])
          for (const k of [-1, 1]) if (!m.au) vul(K.oog, rond(128 + k * dx, y + dy, rr), dun()); // extra oogjes
      },
    },
  );
}
const tekenSpin = (p, m) =>
  spinSoort(p, m, { lijf: '#6b5a80', lijf2: '#4d4063', poot: '#4d4063', gewricht: '#6b5a80', oog: KORAAL, harig: true });
const tekenGifspin = (p, m) => spinSoort(p, m, { lijf: GIF, lijf2: GIF_D, poot: PAARS_D, gewricht: GIF, oog: ZON, gif: true });

// spinnenkoningin (baas): enorme spin met een kroon van stekels en acht ogen; fase 1 = rode ogen, stekels overeind
function tekenSpinnenkoningin(p, m) {
  const woest = p.fase >= 1,
    oogKl = woest ? KORAAL : ZON,
    st = woest ? 1.5 : 1;
  const kroon = (x, y, r) => {
    for (const [dx, h] of [
      [-0.8, 16],
      [-0.42, 24],
      [0, 30],
      [0.42, 24],
      [0.8, 16],
    ])
      vul(
        BOT,
        veelhoek([
          [x + dx * r - 7, y - r * 0.7],
          [x + dx * r * 1.25, y - r * 0.8 - h * st],
          [x + dx * r + 7, y - r * 0.7],
        ]),
      );
  };
  spinDier(
    p,
    m,
    {
      hy: 192,
      heup: 30,
      v0: 42,
      v1: 50,
      k0: 54,
      k1: 34,
      kh0: 14,
      kh1: 62,
      poot: NACHT,
      gewricht: PAARS,
      dik: 8,
      hup: 3,
      groei: 0.04,
    },
    {
      achterlijf: rug => {
        const y = rug ? 170 : 116 + 3 * m.ad,
          r = rug ? 62 : 58;
        for (let i = 0; i < 7; i++) {
          const a = Math.PI * (1.12 + i * 0.127),
            ca = Math.cos(a),
            sa = Math.sin(a),
            L = (i % 2 ? 12 : 18) * st;
          vul(
            BOT,
            veelhoek([
              [128 + ca * (r - 4) - sa * 8, y + sa * (r - 4) + ca * 8],
              [128 + ca * (r + L), y + sa * (r + L)],
              [128 + ca * (r - 4) + sa * 8, y + sa * (r - 4) - ca * 8],
            ]),
          );
        }
        vul2(PAARS_D, NACHT, rond(128, y, r), -8, -8);
        binnen(rond(128, y, r - LW / 2), () => {
          for (const k of [-1, 1]) vlak(BUBBLEGUM, ovaal(128 + k * 30, y - 16, 9, 14, k * 0.5));
          vlak(
            BUBBLEGUM,
            veelhoek([
              [112, y + 6],
              [128, y + 34],
              [144, y + 6],
              [128, y + 16],
            ]),
          );
        }); // doodskop-achtige tekening
      },
      kop: rug => {
        if (rug) {
          kroon(128, 112, 30);
          vul2(PAARS_D, NACHT, rond(128, 112, 30), -4, -4);
          return;
        }
        const y = 190,
          r = 42;
        for (const k of [-1, 1])
          vul(
            BOT,
            kromme([
              [128 + k * 8, y + 20],
              [128 + k * 26, y + 24],
              [128 + k * 16 - k * 8 * m.slag, y + 46 + 2 * st],
              [128 + k * 4, y + 34],
            ]),
            dun(),
          ); // gifkaken
        kroon(128, y, r);
        vul2(PAARS_D, NACHT, rond(128, y, r), -6, -6);
        felleOgen(128, y + 2, 17, 13 + (woest ? 2 : 0), m, oogKl, true);
        if (!m.au) {
          for (const [dx, dy, rr] of [
            [34, -8, 6],
            [24, -24, 5],
            [8, -18, 4],
          ])
            for (const k of [-1, 1]) vul(oogKl, rond(128 + k * dx, y + dy, rr), dun());
        }
        if (woest && !m.au)
          for (const k of [-1, 1])
            streep(
              [
                [128 + k * 34, y - 16],
                [128 + k * 6, y - 2],
              ],
              LW,
              INK,
              false,
            );
      },
    },
  );
}

// ------------------------------------------------------------------ de monsters
export const SPINNEN = {
  spin: {
    naam: 'Woudspin',
    hp: 1,
    dmg: 1,
    snel: 5.2,
    r: 0.9,
    hoog: 1.5,
    aanval: [mep({ cd: 1.7 }), schot({ cd: 7, soort: 'web', f: 0.3, snel: 15, bereik: [6, 18] })],
    buit: 'spin',
    stem: 'mSis',
    trekjes: ['springt', 'zakt'],
    tekening: maak(2.2, 2.2, tekenSpin),
  },
  gifspin: {
    naam: 'Gifspinnetje',
    hp: 0.5,
    dmg: 0.8,
    snel: 6.2,
    r: 0.55,
    hoog: 1,
    aanval: [mep({ cd: 1.3, wind: 0.35, r: 1.9, gif: true })],
    buit: 'spin',
    stem: 'mSis',
    trekjes: ['springt', 'zakt'],
    tekening: maak(1.4, 1.4, tekenGifspin),
  },
  spinnenkoningin: {
    naam: 'Zijdekoningin Yssa',
    baas: true,
    hp: 11,
    dmg: 1.1,
    snel: 4.6,
    r: 2,
    hoog: 3.6,
    aanval: [
      mep({ r: 4.5, wind: 0.7, f: 1.3 }),
      schot({ soort: 'web', n: 5, spreid: 0.25, cd: 7, f: 0.4 }),
      cirkel({ n: 4, cd: 9, naam: 'gifplas', plas: 5 }),
      roep({ wat: 'gifspin', n: 3, cd: 26 }),
      sprong({ r: 5, cd: 11, f: 1.6 }),
    ],
    buit: 'baas',
    stem: 'mSis',
    titel: 'Moeder van duizend spinnen',
    tekening: maak(5.0, 5.0, tekenSpinnenkoningin),
  },
};
