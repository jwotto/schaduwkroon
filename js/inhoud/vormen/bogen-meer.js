// Nog meer vormen voor de boogschutter. Zelfde afspraken als bogen.js: (x, y) is het midden en r de straal van de lat.
// Eerst de echte bogen, daaronder de grappen (grap: true).
import { HEX } from '../../basis.js';
import { blok, buis, lijn, rond, sterPunten, vlak, vorm } from './penseel.js';

const k1 = o => o.wapenKleur || '#8a5a3c',
  k2 = o => o.wapenKleur2 || HEX.ZON,
  KROM = Math.PI * 0.32;
// een punt op de lat: f = -1 (boven) tot 1 (onder), uit = zoveel naar buiten. Geeft ook de hoek naar buiten
const op = (x, y, r, f, uit = 0) => {
  const a = Math.PI - f * KROM;
  return [x + r * 0.55 + Math.cos(a) * (r + uit), y + Math.sin(a) * (r + uit), a];
};
// doet iets op een rij plekken langs de lat
const langs = (x, y, r, plekken, f, uit = 0) => plekken.forEach((p, i) => f(...op(x, y, r, p, uit), i));
const kromme = (g, x, y, r) => () => g.arc(x + r * 0.55, y, r, Math.PI - KROM, Math.PI + KROM);
const EINDEN = [-1, 1];
const echt = (naam, teken, o = {}) => ({ naam, teken, ...o }),
  grap = (naam, kleur, dik, teken, o = {}) => ({ naam, grap: true, kleur, dik, teken, ...o });
// iets tekenen met (0, 0) op de lat en +x naar buiten
const daar = (g, px, py, a, f) => {
  g.save();
  g.translate(px, py);
  g.rotate(a);
  f();
  g.restore();
};

export const MEER_BOGEN = {
  draak: echt('Drakenboog', (g, x, y, r, o) => {
    langs(x, y, r, [-0.7, -0.35, 0.35, 0.7], (px, py, a) =>
      daar(g, px, py, a, () =>
        vorm(g, k2(o), [
          [0, -8],
          [19, 0],
          [0, 8],
        ]),
      ),
    );
    langs(x, y, r, [0], (px, py) => rond(g, HEX.KORAAL, px, py, 8));
  }),
  vlammen: echt('Vlammenboog', (g, x, y, r, o) =>
    langs(x, y, r, [-0.8, -0.5, -0.2, 0.2, 0.5, 0.8], (px, py, a, i) =>
      daar(g, px, py, a, () =>
        vlak(
          g,
          i % 2 ? HEX.ZON : k2(o),
          () => {
            g.moveTo(-3, -7);
            g.quadraticCurveTo(10, -9, 20, 2);
            g.quadraticCurveTo(8, 2, -3, 7);
            g.closePath();
          },
          3,
        ),
      ),
    ),
  ),
  pegels: echt('IJspegelboog', (g, x, y, r) =>
    langs(x, y, r, [-0.8, -0.55, -0.3, 0.3, 0.55, 0.8], (px, py, a, i) =>
      daar(g, px, py, a, () =>
        vorm(
          g,
          i % 2 ? HEX.CREAM : '#bfe0ff',
          [
            [0, -5],
            [14 + (i % 3) * 5, 0],
            [0, 5],
          ],
          3,
        ),
      ),
    ),
  ),
  slang: echt(
    'Slangenboog',
    (g, x, y, r, o) => {
      langs(x, y, r, [-0.6, -0.3, 0, 0.3, 0.6], (px, py) => rond(g, k2(o), px, py, 3.5, 3.5, 0));
      const [px, py] = op(x, y, r, -1);
      rond(g, k1(o), px, py - 4, 11, 9);
      rond(g, HEX.INK, px - 4, py - 6, 2.4, 2.4, 0);
      lijn(g, HEX.KORAAL, 3, [
        [px - 10, py - 3],
        [px - 19, py - 1],
      ]);
    },
    { dik: 11 },
  ),
  blad: echt('Bladerboog', (g, x, y, r, o) =>
    langs(
      x,
      y,
      r,
      [-0.8, -0.45, 0.45, 0.8],
      (px, py, a, i) => rond(g, i % 2 ? k2(o) : '#4fae5a', px, py, 13, 6, 3.5, a + 0.5),
      10,
    ),
  ),
  rozen: echt('Rozenboog', (g, x, y, r, o) => {
    langs(x, y, r, [-0.62, 0.62], (px, py, a) => rond(g, '#4fae5a', px, py, 10, 5, 3, a), 8);
    langs(x, y, r, [-0.85, 0, 0.85], (px, py) => {
      rond(g, k2(o), px, py, 9);
      lijn(g, HEX.INK, 2, () => g.arc(px, py, 4, 0, 4.6));
    });
  }),
  maan: echt('Maanboog', (g, x, y, r, o) => {
    const [ax, ay] = op(x, y, r, -1),
      [bx, by] = op(x, y, r, 1);
    vlak(g, k1(o), () => {
      g.moveTo(ax, ay);
      g.quadraticCurveTo(x - r * 1.25, y, bx, by);
      g.quadraticCurveTo(x - r * 0.35, y, ax, ay);
    });
    rond(g, k2(o), x - r * 0.52, y, 6, 6, 3);
  }),
  zon: echt('Boog van de zonsopgang', (g, x, y, r, o) => {
    const [px, py] = op(x, y, r, 0);
    vorm(g, k2(o), sterPunten(px, py, 9, 21, 12));
    rond(g, HEX.CREAM, px, py, 7, 7, 3);
  }),
  sterren: echt('Sterrenboog', (g, x, y, r, o) =>
    langs(x, y, r, [-0.9, -0.45, 0, 0.45, 0.9], (px, py, a, i) =>
      vorm(g, k2(o), sterPunten(px, py, 5, i % 2 ? 8 : 12, i % 2 ? 3.5 : 5), 3),
    ),
  ),
  schedels: echt('Schedelboog', (g, x, y, r) => {
    const [px, py] = op(x, y, r, 0);
    blok(g, HEX.CREAM, px - 6, py + 4, 12, 10);
    rond(g, HEX.CREAM, px, py - 3, 14, 12);
    for (const s of [-5, 5]) rond(g, HEX.INK, px + s, py - 3, 3.4, 4, 0);
  }),
  tandwiel: echt('Machineboog', (g, x, y, r, o) =>
    langs(x, y, r, [-0.92, 0, 0.92], (px, py, a, i) => {
      vorm(g, k2(o), sterPunten(px, py, 8, i === 1 ? 17 : 12, i === 1 ? 12 : 8), 3.5);
      rond(g, HEX.INK, px, py, 4, 4, 0);
    }),
  ),
  botten: echt(
    'Bottenboog',
    (g, x, y, r) => {
      for (const s of EINDEN) {
        const [px, py] = op(x, y, r, s);
        for (const d of [-6, 6]) rond(g, '#f1ead6', px + d, py + s * 3, 7);
      }
    },
    { kleur: '#f1ead6', dik: 10 },
  ),
  oog: echt('Boog van het Oog', (g, x, y, r, o) => {
    const [px, py] = op(x, y, r, 0);
    rond(g, HEX.CREAM, px, py, 11, 18);
    rond(g, k2(o), px, py, 7, 8, 3);
    rond(g, HEX.INK, px, py, 2.5, 6, 0);
  }),
  hoekig: echt('Vouwboog', null, {
    dik: 8,
    lijf(g, x, y, r) {
      [-1, -0.5, 0, 0.5, 1].forEach((f, i) => g[i ? 'lineTo' : 'moveTo'](...op(x, y, r, f, i % 2 ? 9 : -2).slice(0, 2)));
    },
  }),
  golf: echt('Golvenboog', null, {
    dik: 8,
    lijf(g, x, y, r) {
      for (let i = 0; i <= 40; i++) {
        const f = -1 + i / 20;
        g[i ? 'lineTo' : 'moveTo'](...op(x, y, r, f, Math.sin(f * 12) * 5).slice(0, 2));
      }
    },
  }),
  krul: echt('Krulboog', null, {
    dik: 7,
    lijf(g, x, y, r) {
      kromme(g, x, y, r)();
      for (const s of EINDEN) {
        const [px, py] = op(x, y, r, s);
        g.moveTo(px, py);
        g.arc(px - 8, py, 8, 0, s * 4.6, s < 0);
      }
    },
  }),
  speer: echt('Speerpuntboog', (g, x, y, r, o) => {
    for (const s of EINDEN) {
      const [px, py] = op(x, y, r, s);
      vorm(g, k2(o), [
        [px - 8, py],
        [px + 3, py + s * 26],
        [px + 8, py - s * 2],
      ]);
    }
  }),
  kabel: echt(
    'Katrolboog',
    (g, x, y, r, o) => {
      for (const s of EINDEN) {
        const [px, py] = op(x, y, r, s);
        rond(g, k2(o), px, py, 10);
        rond(g, HEX.INK, px, py, 3, 3, 0);
      }
      langs(x, y, r, [0], (px, py) => blok(g, '#3a3550', px - 6, py - 14, 13, 28, 4));
    },
    { dik: 11 },
  ),

  augurk: grap('Gekromde augurk', '#5f9a3c', 20, (g, x, y, r) =>
    langs(x, y, r, [-0.8, -0.5, -0.2, 0.1, 0.4, 0.7], (px, py, a, i) => rond(g, '#a5c94a', px, py, 2.8, 2.8, 0), 3),
  ),
  worst: grap('Rookworst', '#b0453a', 19, (g, x, y, r) => {
    langs(x, y, r, [-0.5, 0, 0.5], (px, py, a) =>
      daar(g, px, py, a, () =>
        lijn(g, '#e08a7a', 3, [
          [-5, -6],
          [6, 4],
        ]),
      ),
    );
    for (const s of EINDEN) rond(g, '#e0b06a', ...op(x, y, r, s).slice(0, 2), 5, 5, 3);
  }),
  hoefijzer: grap('Hoefijzer', '#8d93a6', 16, (g, x, y, r) =>
    langs(x, y, r, [-0.8, -0.5, -0.2, 0.2, 0.5, 0.8], (px, py) => rond(g, HEX.INK, px, py, 2.6, 2.6, 0)),
  ),
  pizza: grap('Pizzakorst', '#d99a4a', 19, (g, x, y, r) =>
    langs(x, y, r, [-0.7, -0.35, 0, 0.35, 0.7], (px, py, a, i) => rond(g, i % 2 ? HEX.KORAAL : HEX.ZON, px, py, 5, 5, 2.5), -4),
  ),
  donut: grap('Halve donut', '#e0a04e', 23, (g, x, y, r) => {
    lijn(g, HEX.BUBBLEGUM, 13, kromme(g, x, y, r));
    langs(x, y, r, [-0.8, -0.5, -0.2, 0.15, 0.45, 0.75], (px, py, a, i) =>
      daar(g, px, py, a + i, () =>
        lijn(g, [HEX.ZON, HEX.MINT, HEX.CREAM][i % 3], 3.5, [
          [-3, 0],
          [3, 0],
        ]),
      ),
    );
  }),
  meloen: grap('Schil van een meloen', '#4fae5a', 17, (g, x, y, r) => {
    lijn(g, HEX.CREAM, 5, () => g.arc(x + r * 0.55, y, r - 5, Math.PI - KROM, Math.PI + KROM));
    langs(x, y, r, [-0.6, -0.2, 0.2, 0.6], (px, py) => rond(g, '#2f6b4f', px, py, 2.5, 5, 0), 4);
  }),
  tuinslang: grap('Eind tuinslang', '#38c789', 11, (g, x, y, r) => {
    const [px, py] = op(x, y, r, 1);
    blok(g, HEX.ZON, px - 7, py - 3, 14, 13);
    for (const d of [-5, 0, 5]) rond(g, '#9fd8ff', px + d, py + 18 + Math.abs(d), 2.5, 4, 2);
  }),
  katapult: grap('Vork met een elastiekje', '#c9d2e3', 7, null, {
    lijf(g, x, y, r) {
      const gx = x - r * 0.45;
      for (const s of EINDEN) {
        const [px, py] = op(x, y, r, s);
        g.moveTo(px, py);
        g.lineTo(gx + 10, y + s * 12);
      }
      g.moveTo(gx + 10, y - 12);
      g.lineTo(gx + 10, y + 12);
      for (const d of [-9, 0, 9]) {
        g.moveTo(gx + 10, y + d);
        g.lineTo(gx - 14, y + d);
      }
    },
  }),
  ski: grap('Doorgebogen ski', '#ff5757', 12, (g, x, y, r) => {
    langs(x, y, r, [0], (px, py) => blok(g, '#3a3f4b', px - 7, py - 13, 15, 26, 3));
    const [px, py] = op(x, y, r, -1);
    buis(
      g,
      '#ff5757',
      9,
      () => {
        g.moveTo(px, py);
        g.quadraticCurveTo(px + 6, py - 14, px - 8, py - 17);
      },
      8,
    );
  }),
  koptelefoon: grap('Koptelefoon', '#3a3550', 12, (g, x, y, r) => {
    for (const s of EINDEN) {
      const [px, py] = op(x, y, r, s);
      blok(g, HEX.KORAAL, px - 13, py - 11, 26, 22, 9);
      blok(g, HEX.INK, px - 5, py - 9, 10, 18, 5, 0);
    }
  }),
  rups: grap('Slapende rups', '#6fd13f', 6, (g, x, y, r) => {
    langs(x, y, r, [1, 0.72, 0.44, 0.16, -0.12, -0.4, -0.68], (px, py, a, i) =>
      rond(g, i % 2 ? '#8fe35f' : '#6fd13f', px, py, 12),
    );
    const [px, py] = op(x, y, r, -0.98);
    rond(g, '#ff9a3c', px, py, 14);
    for (const s of [-5, 5]) lijn(g, HEX.INK, 3, () => g.arc(px + s, py - 1, 3, 0.2, 2.9));
  }),
  taco: grap('Taco', '#e8b84a', 21, (g, x, y, r) => {
    langs(
      x,
      y,
      r,
      [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75],
      (px, py, a, i) => rond(g, ['#4fae5a', HEX.KORAAL, HEX.CREAM][i % 3], px, py, 7, 7, 3),
      -9,
    );
  }),
  snoepstok: grap('Zuurstok', '#fffefb', 14, (g, x, y, r) =>
    langs(x, y, r, [-0.85, -0.55, -0.25, 0.05, 0.35, 0.65, 0.92], (px, py, a) =>
      daar(g, px, py, a, () =>
        lijn(g, HEX.KORAAL, 6, [
          [-6, -5],
          [6, 5],
        ]),
      ),
    ),
  ),
  beugel: grap('Beugel van de tandarts', '#8d93a6', 5, (g, x, y, r) =>
    langs(x, y, r, [-0.84, -0.5, -0.17, 0.17, 0.5, 0.84], (px, py, a) => {
      daar(g, px, py, a, () => {
        blok(g, HEX.CREAM, -8, -8, 17, 16, 5);
        blok(g, '#8d93a6', -3, -3, 6, 6, 1, 2);
      });
    }),
  ),
  rail: grap('Bocht van een treinbaan', '#5d6b7a', 5, (g, x, y, r) => {
    langs(x, y, r, [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9], (px, py, a) =>
      daar(g, px, py, a, () => blok(g, '#8a5a3c', -9, -3, 24, 6, 1, 3)),
    );
    for (const uit of [0, 9]) lijn(g, '#c9d2e3', 4, () => g.arc(x + r * 0.55, y, r + uit, Math.PI - KROM, Math.PI + KROM));
  }),
  wenkbrauw: grap('Wenkbrauw van een reus', '#6b4a32', 15, (g, x, y, r) =>
    langs(
      x,
      y,
      r,
      [-0.95, -0.7, -0.45, -0.2, 0.05, 0.3, 0.55, 0.8],
      (px, py, a) =>
        daar(g, px, py, a, () =>
          lijn(g, HEX.INK, 4, [
            [0, 0],
            [14, -7],
          ]),
        ),
      4,
    ),
  ),
  handvat: grap('Hengsel van een emmer', '#c9d2e3', 5, (g, x, y, r, o) => {
    langs(x, y, r, [0], (px, py) => blok(g, k2(o), px - 7, py - 19, 14, 38, 7));
    for (const s of EINDEN) rond(g, '#8d93a6', ...op(x, y, r, s).slice(0, 2), 6);
  }),
  sikkelmaan: grap('Afgeknipte teennagel', '#f1ead6', 7, null, {
    lijf(g, x, y, r) {
      g.arc(x + r * 0.55, y, r, Math.PI - KROM, Math.PI + KROM);
      g.moveTo(...op(x, y, r, 0.8, 4).slice(0, 2));
      g.arc(x + r * 0.55, y, r + 4, Math.PI - KROM * 0.8, Math.PI + KROM * 0.8);
    },
  }),
  trekpop: grap('Lachende mond', '#ff5757', 17, (g, x, y, r) => {
    langs(x, y, r, [-0.66, -0.33, 0, 0.33, 0.66], (px, py, a) =>
      daar(g, px, py, a, () => blok(g, HEX.CREAM, -7, -8, 10, 16, 3, 3)),
    );
  }),
};
