// De hekjes langs de eilanden van een kerker. Elke platstijl van een thema (werelden.js) heeft zijn eigen soort. Eén blok per soort:
//   rand            kleur van de stenen of houten rand waar het hek op staat, uitgerekend uit de kleuren van het thema (kl)
//   paal(kl)        een paal op elke hoek en om de vier meter, om (0, 0) heen. Lijst van [vorm, kleur, dikte van de inktrand]
//   stuk(kl, lang)  het stuk tussen twee palen, langs de x-as en met het midden op 0
// Houd het onder 1,3 meter: de camera kijkt eroverheen. Dat je er niet overheen valt regelt wereld/hekbouw.js.
import { doos, cil, kegel, bol } from '../render.js';
import { K, tint } from '../basis.js';

const HOUT = 0x8a5a3c,
  HOUT_L = 0xb07a48,
  BOT = 0xf1ead6;
const latten = (lang, hoogtes, dik, kleur) => hoogtes.map(y => [doos(lang, dik, dik * 0.7, 0, y, 0), kleur, 1.4]);

export const HEKKEN = {
  // boomstammen met twee latten
  stam: {
    rand: kl => kl.rand,
    paal: () => [
      [cil(0.2, 0.23, 1.25, 6), HOUT],
      [kegel(0.23, 0.25, 6, 0, 1.25, 0), HOUT_L, 1.4],
    ],
    stuk: (kl, lang) => latten(lang, [0.42, 0.88], 0.16, HOUT_L),
  },
  // een muurtje met stenen potten erop
  tegel: {
    rand: kl => kl.rand,
    paal: kl => [
      [doos(0.5, 1.05, 0.5), kl.rand],
      [doos(0.66, 0.18, 0.66, 0, 1.05, 0), tint(kl.rand, 1.15), 1.4],
    ],
    stuk: (kl, lang) => [
      ...[-0.32, -0.11, 0.11, 0.32].map(f => [cil(0.11, 0.16, 0.62, 6, lang * f, 0.12, 0), tint(kl.rand, 1.1), 1.2]),
      [doos(lang, 0.16, 0.34, 0, 0.74, 0), kl.rand, 1.6],
    ],
  },
  // ijspegels die uit de grond groeien
  ijs: {
    rand: () => K.CREAM,
    paal: () => [
      [kegel(0.3, 1.35, 5), 0xbfe0ff],
      [kegel(0.17, 0.75, 5, 0.28, 0, 0.1), K.CREAM, 1.2],
    ],
    stuk: (kl, lang) =>
      [
        [-0.3, 0.6],
        [-0.12, 0.9],
        [0.08, 0.55],
        [0.27, 0.8],
      ].map(([f, h], i) => [kegel(0.2, h, 5, lang * f, 0, 0), i % 2 ? 0xdff0ff : 0xbfe0ff, 1.3]),
  },
  // ijzeren stangen
  rails: {
    rand: kl => kl.muur,
    paal: () => [
      [cil(0.11, 0.11, 1.15, 6), 0x5d6b7a],
      [bol(0.18, 1, 0, 1.2, 0), 0xf2c14e, 1.4],
    ],
    stuk: (kl, lang) => latten(lang, [0.5, 0.95], 0.11, 0x8d93a6),
  },
  // paddenstoelen met een liaan ertussen
  stip: {
    rand: kl => kl.rand,
    paal: kl => [
      [cil(0.14, 0.2, 0.85, 6), K.CREAM],
      [kegel(0.46, 0.45, 8, 0, 0.8, 0), kl.beweeg],
    ],
    stuk: (kl, lang) => [
      [doos(lang * 0.36, 0.11, 0.11, -lang * 0.32, 0.56, 0), 0x3f8a55, 1.2],
      [doos(lang * 0.32, 0.11, 0.11, 0, 0.44, 0), 0x3f8a55, 1.2],
      [doos(lang * 0.36, 0.11, 0.11, lang * 0.32, 0.56, 0), 0x3f8a55, 1.2],
    ],
  },
  // grote botten
  bot: {
    rand: kl => kl.rand,
    paal: () => [
      [cil(0.13, 0.13, 1.05, 6), BOT],
      [bol(0.2, 1, -0.13, 1.12, 0), BOT, 1.4],
      [bol(0.2, 1, 0.13, 1.12, 0), BOT, 1.4],
    ],
    stuk: (kl, lang) => latten(lang, [0.6], 0.17, BOT),
  },
  // zandstenen paaltjes met touw
  zand: {
    rand: kl => kl.rand,
    paal: kl => [
      [doos(0.42, 0.95, 0.42), kl.muur],
      [kegel(0.36, 0.34, 4, 0, 0.95, 0).rotateY(Math.PI / 4), kl.rand, 1.4],
    ],
    stuk: (kl, lang) => [
      [doos(lang * 0.36, 0.09, 0.09, -lang * 0.32, 0.7, 0), HOUT_L, 1.2],
      [doos(lang * 0.32, 0.09, 0.09, 0, 0.58, 0), HOUT_L, 1.2],
      [doos(lang * 0.36, 0.09, 0.09, lang * 0.32, 0.7, 0), HOUT_L, 1.2],
    ],
  },
};
