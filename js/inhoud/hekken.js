// De hekjes langs de eilanden van een kerker: platte tekeningen met een inktrand, net als alles in de wereld.
// Elke platstijl van een thema (werelden.js) heeft zijn eigen soort. Eén blok per soort:
//   rand(kl)     kleur van de stenen of houten rand waar het hek op staat, uit de kleuren van het thema
//   paal(t, kl)  een paal op een vlak van 128 bij 128, met de voet op y = 124 en het midden op x = 64
//   stuk(t, kl)  het stuk tussen twee palen, op een vlak van 384 bij 128. Laat het links en rechts doorlopen tot de rand
// t = { g, vorm(pad, kleur, dikte), lijn(punten, kleur, dikte), veel(punten) }. kl = de kleuren van het thema, als '#rrggbb'.
// Neerzetten en de onzichtbare rand erboven doet wereld/hekbouw.js.
import { TAU, HEX } from '../basis.js';

const HOUT = '#8a5a3c',
  HOUT_L = '#b07a48',
  BOT = '#f1ead6',
  LIAAN = '#3f8a55';
const touw = (t, y, zak, kleur, dik) =>
  t.lijn(
    Array.from({ length: 13 }, (_, i) => [i * 32, y + zak * Math.sin((i / 12) * Math.PI)]),
    kleur,
    dik,
  );

export const HEKKEN = {
  // twee planken en een puntige paal
  stam: {
    rand: kl => kl.rand,
    paal(t) {
      t.vorm(
        t.veel([
          [48, 124],
          [48, 26],
          [64, 8],
          [80, 26],
          [80, 124],
        ]),
        HOUT,
      );
      t.lijn(
        [
          [58, 44],
          [58, 74],
        ],
        '#5e3d2a',
        3,
        0,
      );
    },
    stuk(t) {
      for (const y of [40, 82]) t.vorm(() => t.g.roundRect(-20, y, 424, 17, 3), HOUT_L);
    },
  },
  // een stenen balustrade
  tegel: {
    rand: kl => kl.rand,
    paal(t, kl) {
      t.vorm(() => t.g.roundRect(42, 34, 44, 90, 3), kl.rand);
      t.vorm(() => t.g.roundRect(34, 20, 60, 18, 4), kl.licht);
      t.vorm(() => t.g.arc(64, 14, 9, 0, TAU), kl.licht);
    },
    stuk(t, kl) {
      for (const x of [48, 120, 192, 264, 336])
        t.vorm(() => {
          t.g.moveTo(x - 9, 60);
          t.g.quadraticCurveTo(x - 20, 100, x - 9, 118);
          t.g.lineTo(x + 9, 118);
          t.g.quadraticCurveTo(x + 20, 100, x + 9, 60);
          t.g.closePath();
        }, kl.licht);
      t.vorm(() => t.g.roundRect(-20, 44, 424, 18, 3), kl.rand);
    },
  },
  // ijspegels die uit de grond groeien
  ijs: {
    rand: () => 0xfffefb,
    paal(t) {
      t.vorm(
        t.veel([
          [36, 124],
          [58, 10],
          [88, 124],
        ]),
        '#bfe0ff',
      );
      t.vorm(
        t.veel([
          [70, 124],
          [88, 58],
          [102, 124],
        ]),
        '#fffefb',
      );
    },
    stuk(t) {
      [60, 38, 74, 46, 66, 34, 70].forEach((y, i) => {
        const x = 26 + i * 55;
        t.vorm(
          t.veel([
            [x - 24, 126],
            [x, y],
            [x + 24, 126],
          ]),
          i % 2 ? '#dff0ff' : '#bfe0ff',
        );
      });
    },
  },
  // ijzeren stangen met een gouden knop
  rails: {
    rand: kl => kl.muur,
    paal(t) {
      t.vorm(() => t.g.roundRect(54, 28, 20, 96, 4), '#5d6b7a');
      t.vorm(() => t.g.arc(64, 22, 14, 0, TAU), '#f2c14e');
    },
    stuk(t) {
      for (const y of [48, 86]) t.vorm(() => t.g.roundRect(-20, y, 424, 11, 2), '#8d93a6');
    },
  },
  // paddenstoelen met een liaan ertussen
  stip: {
    rand: kl => kl.rand,
    paal(t, kl) {
      t.vorm(() => t.g.roundRect(52, 56, 24, 68, 8), HEX.CREAM);
      t.vorm(() => {
        t.g.moveTo(24, 62);
        t.g.quadraticCurveTo(28, 14, 64, 12);
        t.g.quadraticCurveTo(100, 14, 104, 62);
        t.g.closePath();
      }, kl.beweeg);
      for (const [x, y, r] of [
        [48, 42, 7],
        [70, 30, 5],
        [84, 48, 6],
      ])
        t.vorm(() => t.g.arc(x, y, r, 0, TAU), HEX.CREAM, 0);
    },
    stuk(t) {
      touw(t, 62, 26, LIAAN, 9);
      for (const [x, y] of [
        [90, 80],
        [190, 88],
        [290, 80],
      ])
        t.vorm(() => t.g.ellipse(x, y + 12, 7, 13, 0.3, 0, TAU), '#6fd13f', 5);
    },
  },
  // grote botten
  bot: {
    rand: kl => kl.rand,
    paal(t) {
      t.vorm(() => t.g.roundRect(54, 30, 20, 94, 5), BOT);
      for (const x of [51, 77]) t.vorm(() => t.g.arc(x, 24, 14, 0, TAU), BOT);
      t.vorm(() => t.g.rect(56, 24, 16, 24), BOT, 0);
    },
    stuk(t) {
      t.vorm(() => t.g.roundRect(-20, 56, 424, 17, 4), BOT);
    },
  },
  // zandstenen paaltjes met touw
  zand: {
    rand: kl => kl.rand,
    paal(t, kl) {
      t.vorm(() => t.g.roundRect(44, 44, 40, 80, 3), kl.muur);
      t.vorm(
        t.veel([
          [38, 48],
          [64, 14],
          [90, 48],
        ]),
        kl.rand,
      );
    },
    stuk: t => touw(t, 56, 30, HOUT_L, 10),
  },
};
