// De laatste kamer. Wat erin staat hoort bij het doel van de missie (inhoud/doelen.js).
import { DOELEN } from '../doelen.js';
import { S } from '../../staat.js';
import { BAASARENA } from '../baasarenas.js';

export const EIND = {
  eind: {
    maak(c) {
      const doel = DOELEN[c.m.doel],
        groot = !!doel.arena,
        w = groot ? 13 : 11,
        h = w,
        mid = (h - 1) / 2,
        ar = groot ? BAASARENA[doel.arena(c.W)] : null;
      const poel = (i, j) =>
        groot &&
        ar.poelen &&
        (i <= 3 || i >= w - 4) &&
        (j <= 3 || j >= h - 4) &&
        Math.min(i - 1, w - 2 - i) + Math.min(j - 1, h - 2 - j) <= 4; // lavapoelen in de vier hoeken van een baasarena
      const breuk = ar?.breuk?.() || [];
      return {
        w,
        h,
        rIn: mid,
        rOut: -1,
        uitY: 0,
        soort: 'eind',
        slot: true,
        muurHoog: 9,
        hoek: groot ? 4 : 3,
        teken: (i, j) =>
          breuk.some(([a, b, bi, bj]) => i >= a && i < a + bi && j >= b && j < b + bj)
            ? ' '
            : poel(i, j) && !!c.kl.lava
              ? '^'
              : '.',
        eigenDingen: ar ? ar.dingen(w, h, mid) : null,
        bouw(k) {
          // je eerste drie expedities zijn een stap lichter, en gevaar 1 ook nog een beetje
          const groen = c.gevaar < 2 && (S.expedities || 0) < 3,
            licht = groen ? 2 : c.gevaar < 2 ? 1 : 0;
          doel.bouw(k, {
            c,
            m: c.m,
            W: c.W,
            w,
            h,
            mid,
            ci: w - 4,
            helpers: c.gevaar - licht,
            lf: groen ? 0.6 : licht ? 0.75 : 1,
            arena: ar,
          });
          for (const [i, j, bi, bj, fase] of breuk) k.schol(i, j, { bi, bj, fase });
          if (!doel.eigenUitgang) k.uitgang(w - 2, mid);
        },
      };
    },
  },
};
