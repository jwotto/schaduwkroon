// Stukken vloer die kunnen wegzakken: eerst trillen, dan vallen, en na een tijdje weer omhoog.
import { TAU, K, kies, rnd, stuur, op, tint } from '../../basis.js';
import { G } from '../../staat.js';
import { stoot, v3 } from '../../spel/effecten.js';
import { TG, U } from '../../expeditie/tegels.js';
import { E } from '../../expeditie/stand.js';
import { sfx } from '../../geluid.js';

const TRIL = 1.3, // zo lang waarschuwt hij
  VAL = 0.8,
  SPLEET = 0.08; // tussen twee schollen, anders flikkeren de zijkanten
export const SCHOLLEN = {
  // k.schol(i, j, { bi, bj, fase }): een stuk van bi bij bj tegels met (i, j) als eerste tegel. In de plattegrond hoort daar een gat (' ') te zitten.
  // fase: 1 of 2 = zakt weg als de baas zo boos is en blijft weg. Zonder fase laat k.schotsen() er af en toe een vallen
  schol: {
    zet(k, i, j, { bi = 1, bj = 1, fase } = {}) {
      const kl = k.c.kl,
        b = k.blok(
          U(i) + ((bi - 1) * TG) / 2,
          U(j) + ((bj - 1) * TG) / 2,
          0,
          bi * TG - SPLEET,
          bj * TG - SPLEET,
          tint(kl.vloer[(i + j) % 2], 1.12),
          { h: 1.2, los: true, punt: false },
        ),
        o = { b, k, fase, stand: 'vast', t: 0, f: rnd(TAU) };
      (k.schollen ||= []).push(o);
      return o;
    },
    werk(o, dt, t) {
      const { b, k } = o,
        zet = (dy, scheef = 0) => b.zetLok(scheef * Math.sin(t * 60 + o.f), dy, scheef * Math.cos(t * 47 + o.f));
      if (o.stand === 'vast') return;
      o.t += dt;
      if (o.stand === 'tril') {
        zet(0, 0.06);
        if (Math.random() < dt * 14)
          stoot(v3(rnd(b.minX, b.maxX), k.y + 0.1, rnd(b.minZ, b.maxZ)), 1, [k.c.kl.rand, K.CREAM], 1.5, 2, 0.8);
        if (o.t > TRIL) {
          Object.assign(o, { stand: 'val', t: 0 });
          b.aan = false;
          sfx('puin', { vol: 0.5 });
        }
      } else if (o.stand === 'val') {
        zet(-o.t * o.t * 26);
        if (o.t > VAL) {
          Object.assign(o, { stand: 'weg', t: 0 });
          b.mesh.visible = false;
        }
      } else if (o.stand === 'weg') {
        if (o.t > o.terug || k.schoon) {
          Object.assign(o, { stand: 'op', t: 0 });
          b.mesh.visible = true;
        }
      } else if (o.stand === 'op') {
        const u = Math.min(1, o.t / 0.7);
        zet(-16 * (1 - u) ** 2);
        if (u >= 1) {
          o.stand = 'vast';
          b.aan = true;
          zet(0);
          stuur('schud', 0.06);
        }
      }
    },
  },
  // laat om de paar tellen een schol vallen zolang er gevochten wordt, nooit meer dan de helft tegelijk
  schotsen: {
    zet: (k, tussen = 4.5) => ({ k, tussen, na: 0 }),
    werk(o, dt, t) {
      const { k } = o;
      if (!k.actief || k.schoon || E.kamerNu !== k.nr) return;
      o.na ||= t + 4;
      if (t < o.na) return;
      o.na = t + o.tussen * rnd(0.7, 1.3);
      const staat = k.schollen.filter(s => s.stand === 'vast');
      if (staat.length > k.schollen.length / 2) laatZakken(kies(staat), 6);
    },
  },
};
export function laatZakken(o, terug) {
  if (o.stand !== 'vast') return;
  Object.assign(o, { stand: 'tril', t: 0, terug });
  sfx('barst', { vol: 0.5 });
}
// een baas die bozer wordt breekt zijn eigen vloer
op('baasFase', (v, f) => {
  const k = E?.kamers[v.kamer];
  if (!k?.schollen || G.kerker !== 'expeditie') return;
  const mee = k.schollen.filter(s => s.fase === f);
  if (!mee.length) return;
  for (const s of mee) laatZakken(s, Infinity);
  stuur('melding', 'De vloer breekt!');
  stuur('schud', 0.4);
});
