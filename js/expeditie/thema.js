// Wat een thema aan een kamer toevoegt: decor langs de muur en dingen op de vloer.
import { plat, zetVloerding, VLOERGEDRAG } from '../inhoud/vloerdingen.js';
import { zaad } from '../basis.js';
import { G } from '../staat.js';
import { grond, zitVast } from '../wereld/botsing.js';
const HANGT = ['decor_web', 'decor_ketting', 'decor_pegel', 'decor_wortel']; // hangt aan een muur
function themaDecor(E, k, c) {
  // op een eiland is er geen muur om iets aan te hangen: alleen wat op de grond kan staan
  const lijst = k.eiland
    ? c.kl.decor?.filter(d => !HANGT.includes(d[0])).map(([naam, maat, , ...kl]) => [naam, maat, 0, ...kl])
    : c.kl.decor;
  if (!lijst?.length || !k.vloer || k.def.soort === 'platform') return;
  const r = zaad(k.nr * 977 + (E.m.zaad || 1)),
    w = k.w,
    h = k.h,
    rand = []; // eigen toeval: het decor verschuift de kerker zelf niet
  const vrij = (i, j) => {
      const [x, z] = k.p(i, j);
      return !zitVast(x, z, k.y, 0.3) && Math.abs(grond(x, z, k.y + 1, 1.5).y - k.y) < 0.3;
    },
    muur = (i, j) => {
      const [x, z] = k.p(i, j);
      return zitVast(x, z, k.y, 0.3) && zitVast(x, z, k.y + 3, 0.3);
    };
  for (let i = 0; i < w; i++)
    for (let j = 0; j < h; j++)
      if (vrij(i, j))
        for (const [di, dj] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          if (muur(i + di, j + dj)) {
            rand.push([i, j, di, dj]);
            break;
          } // vloertegels met een hoge muur ernaast
  const n = Math.min(7, 2 + Math.floor((w + h) / 5)),
    staat = [];
  for (let a = 0, poging = 0; a < n && poging < 60 && rand.length; poging++) {
    const [i, j, di, dj] = rand[Math.floor(r() * rand.length)],
      d = lijst[Math.floor(r() * lijst.length)];
    const [x0, z0] = k.p(i, j),
      [x1, z1] = k.p(i + di, j + dj),
      zij = (r() - 0.5) * 1.6,
      x = x0 + (x1 - x0) * 0.36 + (dj ? zij : 0),
      z = z0 + (z1 - z0) * 0.36 + (di ? zij : 0);
    if (
      zitVast(x, z, k.y, 0.25) ||
      Math.abs(grond(x, z, k.y + 1, 1.5).y - k.y) > 0.3 ||
      staat.some(p => Math.hypot(p[0] - x, p[1] - z) < 4) ||
      Math.hypot(x - k.begin[0], z - k.begin[1]) < 6
    )
      continue; // tegen de muur, op de vloer, niet voor de deur
    staat.push([x, z]);
    a++;
    plat(E, d[0], x, k.y + d[2], z, d[1], d[3], d[4]);
  }
}
export function themaBouw(E, k, c) {
  themaDecor(E, k, c);
  const mech = c.kl.mech;
  E.zones ||= [];
  if (k.def.eigenDingen) {
    for (const [naam, i, j, o2] of k.def.eigenDingen) {
      const [x, z] = k.p(i, j);
      zetVloerding(E, k, c, naam, x, z, o2);
    }
    return;
  }
  if (!mech || !['gevecht', 'gang', 'eind'].includes(k.def.soort)) return;
  const n = k.def.soort === 'gang' ? (c.r() < 0.6 ? 1 : 0) : 2 + (c.r() < 0.5 ? 1 : 0) + (k.w * k.h > 110 ? 1 : 0),
    bezet = [];
  for (let a = 0, poging = 0; a < n && poging < 40; poging++) {
    const naam = c.rk(mech.filter(m => m !== 'glad'));
    if (!naam) break;
    const i = c.ri(2, k.w - 3),
      j = c.ri(1, k.h - 2),
      [x, z] = k.p(i, j);
    if (
      !k.vloer(i, j) ||
      grond(x, z, k.y + 1, 1.5).doos?.los || // niet op iets wat beweegt
      Math.abs(grond(x, z, k.y + 1, 1.5).y - k.y) > 0.3 ||
      bezet.some(b => Math.hypot(b[0] - x, b[1] - z) < 7) ||
      Math.hypot(x - k.begin[0], z - k.begin[1]) < 5
    )
      continue;
    bezet.push([x, z]);
    a++;
    zetVloerding(E, k, c, naam, x, z);
  }
}
// elk beeldje. hulp = { raakMonsters, roep } uit verloop.js
export function themaWerk(E, dt, t, hulp) {
  const sp = G.speler,
    kNu = E.kamers[E.kamerNu];
  G.glad = !!(E.c.kl.mech?.includes('glad') && kNu && ['gevecht', 'gang', 'eind'].includes(kNu.def.soort));
  if (!E.zones) return;
  for (const o of E.zones) {
    if (o.uit || Math.abs(o.k.nr - E.kamerNu) > 1) continue;
    const d = Math.hypot(sp.pos.x - o.x, sp.pos.z - o.z),
      opVloer = sp.pos.y < o.y + 1 && sp.pos.y > o.y - 1;
    VLOERGEDRAG[o.s.kind].werk(o, { E, d, opVloer, vij: o.k.vijanden, t, hulp });
  }
}
