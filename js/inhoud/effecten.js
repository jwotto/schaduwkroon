// Effecten: eigenschappen die een voorwerp, rune, set, zegen of mantel aan je kan geven door zijn naam te noemen (effect: 'brand').
// Heb je hetzelfde effect twee keer, dan telt het één keer. Eén blok per effect, met dezelfde velden als een talent:
//   per     telt vanzelf op (zie klassen/index.js), of een moment met een functie: raak, pijn, tegenstoot ...
// Iets wat maar één ding doet (een zegen, een mantel) mag die velden ook gewoon zelf hebben, zonder effect.
import { K } from '../basis.js';

const opTreffer = f => (k, n) => {
  if (!k.o.dot && !k.o.makker) f(k, n);
};
export const EFFECTEN = {
  brand: {
    raak: opTreffer(({ v, d }) => {
      v.brand = { t: 4, dps: (d * 0.3) / 4 };
    }),
  },
  gif: {
    raak: opTreffer(({ v, d }) => {
      v.gif = { t: 4, dps: (d * 0.2) / 4 };
    }),
  },
  roof: { raak: opTreffer(({ d, genees }) => genees(d * 0.04, 'stil')) },
  // elke vijfde treffer slaat over
  licht: {
    raak: opTreffer(({ v, d, sp, vijanden, stoot, schadeVijand }) => {
      if (++sp.treffers % 5) return;
      stoot(v.pos, 14, [K.ZON, K.CREAM], 6, 5);
      for (const w of vijanden)
        if (w !== v && !w.dood && w.pos.distanceTo(v.pos) < 6) schadeVijand(w, d * 0.5, { vast: true, dot: true });
    }),
  },
  krit: { per: { kritSchade: 0.2 } },
  goud: { per: { goud: 0.3 } },
  snel: { per: { snelheid: 0.08 } },
  driesprong: { per: { sprongen: 1 } },
  wijs: { per: { xp: 0.1 } },
  web: {
    pijn({ o }) {
      if (o.van && !o.ver) o.van.traag = 3;
    },
  },
  doorn: {
    pijn({ d, o, schadeVijand }) {
      if (o.van && !o.ver) schadeVijand(o.van, d * 0.25, { vast: true, dot: true });
    },
  },
};
