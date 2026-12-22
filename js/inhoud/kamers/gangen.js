// Gangen en bruggen tussen twee kamers.
import { TG, U } from '../../expeditie/tegels.js';

export const GANGEN = {
  // een rechte gang
  gang: {
    kans: 2,
    maak(c) {
      const w = 4 + c.ri(0, 3);
      return {
        w,
        h: 3,
        rIn: 1,
        rOut: 1,
        uitY: 0,
        soort: 'gang',
        hoek: 0,
        muurHoog: 5,
        bouw(k) {
          if (c.r() < 0.5) k.pot(c.ri(1, w - 2), 1, false);
        },
      };
    },
  },
  // een gang met een gebarsten muur. Wie erop slaat vindt een nis met een kist
  geheim: {
    kans: 1,
    maak(c) {
      const w = 6 + c.ri(0, 1),
        ni = c.ri(2, w - 3);
      return {
        w,
        h: 6,
        rIn: 4,
        rOut: 4,
        uitY: 0,
        soort: 'gang',
        hoek: 0,
        muurHoog: 5,
        muren: true, // anders zie je de nis al liggen
        teken: (i, j) => (j === 4 || (j === 3 && i === ni) || (j <= 2 && j >= 1 && Math.abs(i - ni) <= 1) ? '.' : '#'),
        bouw(k) {
          k.barst(ni, 3);
          k.kist(ni, 1, 0, c.gevaar >= 3 ? 3 : 2);
          k.raap('stof', U(ni - 1), U(2), 0.1);
          k.raap('stof', U(ni + 1), U(2), 0.1);
          if (c.r() < 0.5) k.pot(ni + 1, 1, false);
        },
      };
    },
  },
  // een brede gang met zuilen aan weerszijden
  zuilengang: {
    kans: 1,
    maak(c) {
      const w = 6 + c.ri(0, 2);
      return {
        w,
        h: 5,
        rIn: 2,
        rOut: 2,
        uitY: 0,
        soort: 'gang',
        hoek: 1,
        muurHoog: 6,
        bouw(k) {
          for (let i = 2; i < w - 2; i += 2) {
            k.zuil(i, 1);
            k.zuil(i, 3);
          }
        },
      };
    },
  },
  // een bocht: a tegels rechtdoor, dan b tegels opzij
  bocht: {
    maak(c, kant, a, b) {
      const w = a + 2,
        h = b + 2,
        re = kant === 'rechts',
        rij = re ? 1 : h - 2;
      return {
        w,
        h,
        rIn: rij,
        uit: kant,
        cOut: a,
        rOut: -1,
        uitY: 0,
        soort: 'gang',
        hoek: 0,
        muurHoog: 5,
        bocht: kant,
        teken: (i, j) => ((j === rij && i <= a) || i === a ? '.' : '#'),
        bouw(k) {
          if (a + b > 5 && c.r() < 0.6) k.pot(a, re ? Math.min(h - 2, 2) : Math.max(1, h - 3), false);
        },
      };
    },
  },
  // een trap omhoog
  trapOp: {
    kans: 1,
    maak(c) {
      const hh = 2.5;
      return {
        w: 6,
        h: 3,
        rIn: 1,
        rOut: 1,
        uitY: hh,
        soort: 'gang',
        hoek: 0,
        muurHoog: 8,
        bouw(k) {
          for (let s = 0; s < 5; s++)
            k.blok(TG + 1.2 * s + 0.6, U(1), 0.5 * (s + 1), 1.2, TG, c.kl.plat, { h: 0.5 * (s + 1), punt: false });
          k.blok(15, U(1), hh, 10, TG, c.kl.plat, { h: hh, punt: false });
        },
      };
    },
  },
  // een trap omlaag
  trapAf: {
    kans: 1,
    maak(c) {
      const hh = 2.5;
      return {
        w: 6,
        h: 3,
        rIn: 1,
        rOut: 1,
        uitY: 0,
        inY: -hh,
        soort: 'gang',
        hoek: 0,
        muurHoog: 8,
        bouw(k) {
          k.blok(TG, U(1), hh, 2 * TG, TG, c.kl.plat, { h: hh, punt: false });
          for (let s = 0; s < 4; s++)
            k.blok(2 * TG + 1.2 * s + 0.6, U(1), hh - 0.5 * (s + 1), 1.2, TG, c.kl.plat, { h: hh - 0.5 * (s + 1), punt: false });
        },
      };
    },
  },
  // een eilandje dat heen en weer drijft: stap op als het langskomt en eraf aan de overkant
  veer: {
    kans: 2,
    maak(c) {
      const w = 8 + c.ri(0, 2);
      return {
        w,
        h: 5,
        rIn: 2,
        rOut: 2,
        uitY: 0,
        soort: 'gang',
        open: true,
        hoek: 0,
        teken: (i, j) => (j === 2 && (i <= 1 || i >= w - 2) ? '.' : ' '),
        bouw(k) {
          const maat = 7,
            begin = 2 * TG + maat / 2 + 0.15,
            eind = (w - 2) * TG - maat / 2 - 0.15,
            f = c.r() * 6;
          k.blok(begin, U(2), 0, maat, maat, c.kl.rand, {
            h: 1.2,
            los: true,
            werk: (b, t) => {
              // even stilliggen aan elke kant, dan rustig oversteken
              const s = Math.max(-1, Math.min(1, Math.sin(t * 0.55 + f) * 1.5));
              b.zetLok(((eind - begin) * (1 + s)) / 2, 0, 0);
            },
          });
          k.raap('stof', (begin + eind) / 2, U(2), 1.5);
        },
      };
    },
  },
  // een smalle brug boven de afgrond, zonder muren
  brug: {
    kans: 1,
    maak(c) {
      const w = 5 + c.ri(0, 2);
      return {
        w,
        h: 5,
        rIn: 2,
        rOut: 2,
        uitY: 0,
        soort: 'gang',
        open: true,
        hoek: 0,
        teken: (i, j) => (j === 2 ? '.' : ' '),
        bouw(k) {},
      };
    },
  },
};
