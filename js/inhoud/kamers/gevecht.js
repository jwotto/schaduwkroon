// Gevechtskamers: de vormen, en de arena die er één van kiest.
import { TG, U, hoekSoort } from '../../expeditie/tegels.js';

// ------------------------------------------------------------------ vormen van een gevechtskamer
// elke vorm geeft: w, h, hoek, een eigen teken(i, j) voor muren en gaten, en soms een verhoging
const VORMEN = {
  recht: c => ({ w: 9 + 2 * c.ri(0, 1), h: 9 + 2 * c.ri(0, 1) }),
  achthoek: c => ({ w: 11, h: 11, hoek: 3 }),
  rond: c => ({ w: 13, h: 13, hoek: 4 }),
  lang: c => ({ w: 13 + 2 * c.ri(0, 1), h: 7, hoek: 2 }),
  // een kruis: vier dichte hoeken
  kruis: c => ({ w: 13, h: 13, hoek: 0, muur: (i, j) => (i < 4 || i > 8) && (j < 4 || j > 8) }),
  // twee zalen met een nauwe doorgang ertussen
  zandloper: c => ({ w: 15, h: 9, hoek: 2, muur: (i, j) => i === 7 && (j < 3 || j > 5) }),
  // een verhoogd podium in het midden, met trappen
  podium: c => ({ w: 11, h: 11, hoek: 2, podium: true }),
  // de achterste helft ligt hoger
  terras: c => ({ w: 11 + 2 * c.ri(0, 1), h: 9, hoek: 1, terras: true }),
  // vechten op eilanden: een kruis van loopbruggen met vijf eilanden, alles eromheen is afgrond
  eilandjes: c => ({
    w: 13,
    h: 11,
    open: true,
    hoek: 0,
    gat: (i, j) =>
      !(
        (j >= 4 && j <= 6 && (i <= 3 || (i >= 5 && i <= 7) || i >= 9)) ||
        j === 5 ||
        (i === 6 && j >= 1 && j <= 9) ||
        ((j <= 2 || j >= 8) && i >= 5 && i <= 7 && j >= 1 && j <= 9)
      ),
  }),
  // een vast midden met losse schotsen eromheen, die tijdens het gevecht wegzakken en weer bovenkomen
  schotsen: c => ({
    w: 13,
    h: 11,
    open: true,
    hoek: 0,
    schollen: [
      [3, 1, 2, 2],
      [5, 1, 3, 2],
      [8, 1, 2, 2],
      [3, 8, 2, 2],
      [5, 8, 3, 2],
      [8, 8, 2, 2],
      [2, 3, 2, 1],
      [2, 7, 2, 1],
      [9, 3, 2, 1],
      [9, 7, 2, 1],
    ],
    gat: (i, j) =>
      !(j === 5 || (i >= 4 && i <= 8 && j >= 3 && j <= 7) || ((i <= 3 || i >= 9) && j >= 4 && j <= 6 && i > 0 && i < 12)),
  }),
  // geen muren: een plateau boven de afgrond
  plateau: c => ({
    w: 11,
    h: 11,
    open: true,
    hoek: 0,
    gat: (i, j) => {
      const d = Math.min(i - 1, 9 - i) + Math.min(j - 1, 9 - j);
      return d < 2;
    },
  }),
};

export const GEVECHT = {
  arena: {
    maak(c) {
      const vormen = ['recht', 'achthoek', 'rond', 'lang', 'kruis', 'zandloper', 'podium', 'terras'];
      if (c.gevaar >= 2) vormen.push('plateau', 'eilandjes', 'schotsen', 'schotsen');
      const naam = c.rk(vormen),
        V = VORMEN[naam](c),
        { w, h } = V,
        mid = (h - 1) / 2,
        zuil = new Set(),
        gat = new Set();
      const dicht = (i, j) =>
        V.muur?.(i, j) ||
        V.gat?.(i, j) ||
        hoekSoort({ w, h, hoek: V.hoek, open: V.open }, i, j) ||
        (V.podium && Math.abs(i - (w - 1) / 2) <= 2.5 && Math.abs(j - mid) <= 1.5) ||
        (V.terras && i >= w - 6); // geen zuil of gat in een schuine hoek, een podium, een terras of een trap
      const kanStaan = (i, j) =>
        i > 0 &&
        j > 0 &&
        i < w - 1 &&
        j < h - 1 &&
        !V.muur?.(i, j) &&
        !V.gat?.(i, j) &&
        !zuil.has(i + ',' + j) &&
        !gat.has(i + ',' + j);
      if (!V.open)
        for (let n = c.ri(1, 4); n > 0; n--) {
          const i = c.ri(3, w - 4),
            j = c.ri(2, h - 3);
          if (j !== mid && !dicht(i, j)) zuil.add(i + ',' + j);
        }
      if (c.r() < 0.35)
        for (let n = c.ri(1, 3); n > 0; n--) {
          const i = c.ri(3, w - 4),
            j = c.ri(2, h - 3);
          if (j !== mid && !dicht(i, j) && !zuil.has(i + ',' + j)) gat.add(i + ',' + j);
        }
      const balkon =
        c.gevaar >= 2 &&
        c.r() < 0.6 &&
        !V.podium &&
        !V.terras &&
        !V.open &&
        naam !== 'lang' &&
        naam !== 'kruis' &&
        naam !== 'zandloper' &&
        (V.hoek ?? 1) < 3; // in een ruim afgeschuinde hoek zou het balkon in de muur zitten
      return {
        w,
        h,
        rIn: mid,
        rOut: mid,
        uitY: V.terras ? 1.5 : 0,
        soort: 'gevecht',
        slot: true,
        vorm: naam,
        hoek: V.hoek,
        rechtEind: !!(V.terras || balkon),
        open: V.open,
        teken: (i, j) => (V.muur?.(i, j) ? '#' : V.gat?.(i, j) || gat.has(i + ',' + j) ? ' ' : '.'),
        bouw(k) {
          for (const [i, j, bi, bj] of V.schollen || []) k.schol(i, j, { bi, bj });
          if (V.schollen) k.schotsen();
          for (const s_ of zuil) {
            const [i, j] = s_.split(',').map(Number);
            k.zuil(i, j);
          }
          const hoogOp = new Map(),
            trap = new Set(); // tegels die hoger liggen (podium, terras): wat daar staat komt erbovenop. Op een trap staat niets
          if (V.podium) {
            const ci = (w - 1) / 2;
            k.plat(ci, mid, 1.5, 3, 3, { rand: true });
            for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) hoogOp.set(ci + a + ',' + (mid + b), 1.5);
            k.trap(ci - 2, mid, 1, 1.5, 3);
            k.trap(ci + 2, mid, -1, 1.5, 3);
            for (const b of [-1, 0, 1]) {
              trap.add(ci - 2 + ',' + (mid + b));
              trap.add(ci + 2 + ',' + (mid + b));
            }
          }
          if (V.terras) {
            for (let i = w - 5; i < w - 1; i++) for (let j = 1; j < h - 1; j++) hoogOp.set(i + ',' + j, 1.5);
            k.plat(w - 3.5, mid, 1.5, 4, h - 2, {});
            k.trap(w - 6, 2, 1, 1.5, 2);
            k.trap(w - 6, h - 3, 1, 1.5, 2);
            for (const j of [1, 2, 3, h - 4, h - 3, h - 2]) trap.add(w - 6 + ',' + j);
          }
          const vrij = [];
          for (let i = 3; i < w - 1; i++)
            for (let j = 1; j < h - 1; j++) if (kanStaan(i, j) && k.vloer(i, j) && !trap.has(i + ',' + j)) vrij.push([i, j]);
          const pak = () => vrij.splice(Math.floor(c.r() * vrij.length), 1)[0] || [w - 3, mid];
          const op = (i, j) => hoogOp.get(i + ',' + j) || 0;
          if (balkon)
            for (const j of [1.5, h - 2.5]) {
              k.blok(U(w - 2.5), U(j), 2.9, 2 * TG - 0.1, 2 * TG - 0.1, c.kl.plat, { h: 2.9, punt: false, rand: true });
              k.vijand(c.rk(c.W.schut), w - 2.5, j, { meteen: true, y: k.y + 3.5 });
            }
          const n = Math.min(
            12,
            3 + Math.ceil(Math.min(9, c.gevaar) * 0.75) + (k.nr > 3 && c.gevaar > 3 ? 1 : 0) + (c.regel('extraVijanden') || 0),
          ); // loopt rustig op: gevaar 1 vier, gevaar 4 zes of zeven, gevaar 8 negen of tien
          for (let a = 0; a < n; a++) {
            const [i, j] = pak(),
              x = c.r();
            k.vijand(
              c.jacht && c.r() < 0.6 ? c.jacht : x < 0.6 ? c.rk(c.W.zwak) : x < 0.85 ? c.rk(c.W.schut) : c.rk(c.W.sterk),
              i,
              j,
              { y: k.y + op(i, j) + 1 },
            );
          }
          if (c.gevaar >= 3 && c.r() < (c.gevaar === 3 ? 0.15 : 0.4)) {
            const [i, j] = pak();
            k.vijand(c.W.elite, i, j, { schaal: 1.1, y: k.y + op(i, j) + 1 });
          } else if (k.nr > 1 && c.r() < 0.3) {
            const [i, j] = pak();
            k.vijand(c.rk(c.W.zwak), i, j, {
              y: k.y + op(i, j) + 1,
              schaal: 1.45,
              hpF: 2.6,
              kampioen: true,
              naam:
                c.rk(['Dikke', 'Boze', 'Stinkende', 'Chagrijnige', 'Schele', 'Ongewassen', 'Luidruchtige']) +
                ' ' +
                c.rk(['Henk', 'Truus', 'Kevin', 'Sjaak', 'Bep', 'Ronnie', 'Greet']),
            });
          } // een kampioen: groot, taai, met een naam en extra buit
          if (c.r() < 0.5) {
            const [i, j] = pak();
            k.stofKrat(i, j, op(i, j));
          }
          for (let a = c.ri(2, 5); a > 0; a--) {
            const [i, j] = pak();
            k.pot(i, j, false, op(i, j));
          }
          for (let a = c.ri(0, 2); a > 0; a--) {
            const [i, j] = pak();
            k.pot(i, j, true, op(i, j));
          }
        },
      };
    },
  },
};
