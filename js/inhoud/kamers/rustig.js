// Kamers zonder gevecht: het begin, het kampvuur, de splitsing en de schat.

import { KEUZEMAAT } from '../keuzes.js';

export const RUSTIG = {
  start: {
    maak(c) {
      return {
        w: 7,
        h: 7,
        rIn: -1,
        rOut: 3,
        uitY: 0,
        soort: 'start',
        hoek: 2,
        bouw(k) {
          k.portaal(2, 3);
        },
      };
    },
  },
  rust: {
    maak(c) {
      return {
        w: 7,
        h: 7,
        rIn: 3,
        rOut: 3,
        uitY: 0,
        soort: 'rust',
        hoek: 2,
        bouw(k) {
          k.kampvuur(3, 3);
          k.portaal(2, 1.4);
          if (c.r() < 0.6) k.stofKrat(4, 5);
          {
            const r_ = c.r();
            if (r_ < 0.35 && !c.regel('geenZegens')) k.altaar(5, 3);
            else if (r_ < 0.6) k.gokkist(5, 3);
            else if (r_ < 0.85) k.kraam(5, 3);
          }
          for (let a = c.ri(2, 4); a > 0; a--) k.pot(c.ri(2, 4), c.rk([1, 5]), false);
        },
      };
    },
  },
  // een kruispunt: er komen twee kleine eilandjes boven en je kiest waar je heen gaat. Wat je kiest wordt de volgende kamer (inhoud/keuzes.js)
  kruispunt: {
    maak(c) {
      return {
        w: 7,
        h: 7,
        rIn: 3,
        rOut: 3,
        uitY: 0,
        soort: 'kruispunt',
        slot: true,
        hoek: 2,
        bouw(k) {
          k.wegwijzer(4.2, 1.4, -1, c.keuzes[0]);
          k.wegwijzer(4.2, 4.6, 1, c.keuzes[1]);
          for (let a = c.ri(0, 2); a > 0; a--) k.pot(2, c.rk([1.6, 4.4]), false);
        },
      };
    },
  },
  // de plek van de kamer na het kruispunt. Hij wordt pas gebouwd als je hebt gekozen (expeditie/keuze.js)
  keuze: { maak: () => ({ ...KEUZEMAAT, soort: 'keuze', bouw() {} }) },
  // een splitsing: twee deuren met elk iets anders erachter. Je mag er maar één kiezen
  splitsing: {
    maak(c) {
      return {
        w: 9,
        h: 7,
        rIn: 3,
        rOut: 3,
        uitY: 0,
        soort: 'keuze',
        hoek: 2,
        bouw(k) {
          const twee = [
            ['schat', 'bron'],
            ['schat', 'zegen'],
            ['bron', 'zegen'],
          ][Math.floor(c.r() * 3)];
          k.deur(3, 1, twee[0]);
          k.deur(5, 5, twee[1]);
          k.zuil(2, 3);
          k.zuil(6, 3);
          for (let a = c.ri(1, 3); a > 0; a--) k.pot(c.ri(2, 6), 3, false);
        },
      };
    },
  },
  schat: {
    maak(c) {
      return {
        w: 9,
        h: 9,
        rIn: 4,
        rOut: 4,
        uitY: 0,
        soort: 'schat',
        slot: true,
        hoek: 2,
        bouw(k) {
          for (const [i, j] of [
            [3, 3],
            [3, 5],
            [5, 3],
            [5, 5],
          ])
            k.zuil(i, j);
          k.plat(4, 4, 1.4, 1, 1, { rand: true });
          k.kist(4, 4, 1.4, c.gevaar >= 3 ? 3 : 2, c.r() < 0.2);
          for (const [i, j] of [
            [4, 3],
            [4, 5],
            [3, 4],
            [5, 4],
          ])
            k.stekel(i, j, c.r() * 3);
          for (let a = 1 + Math.min(3, c.gevaar); a > 0; a--) k.vijand(c.rk([...c.W.zwak, ...c.W.schut]), c.ri(5, 7), c.ri(2, 6));
        },
      };
    },
  },
};
