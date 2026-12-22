// Een kamer als los eiland: een hekje langs de rand in plaats van hoge muren, en rots eronder. De plattegrond blijft hetzelfde:
// een # die vastzit aan de buitenkant is hier geen muur maar lucht, met een hek op de grens met de vloer.
// Je loopt er niet overheen (een onzichtbare botsdoos met hek: true), maar de camera, pijlen en blikken gaan er gewoon overheen.
import { doos, vorm, verf } from '../render.js';
import { tint } from '../basis.js';
import { doosToe } from './botsing.js';
import { HEKKEN } from '../inhoud/hekken.js';

const BUITEN = 0.25; // zo ver staat het hek buiten de vloer
const isVloer = c => c !== undefined && c !== '#' && c !== ' ';

// welke tegels horen bij de buitenkant: elke # die via andere # aan de rand vastzit
export function buitenkant(kaart) {
  const H = kaart.length,
    W = kaart[0].length,
    uit = new Set(),
    rij = [];
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) if ((i === 0 || j === 0 || i === W - 1 || j === H - 1) && kaart[j][i] === '#') rij.push([i, j]);
  while (rij.length) {
    const [i, j] = rij.pop(),
      s = i + ',' + j;
    if (kaart[j]?.[i] !== '#' || uit.has(s)) continue;
    uit.add(s);
    rij.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
  return uit;
}

// half: tegels met een schuine rand, 'i,j' -> [si, sj] (de kant die lucht is). dicht = false: alleen een stenen rand en geen botsdoos, je kunt eraf vallen
export function bouwHek({ kaart, x: ox, z: oz, y: oy, T, kl, half, dicht }) {
  const buiten = buitenkant(kaart),
    H = kaart.length,
    W = kaart[0].length,
    delen = [];
  const is = (i, j) => buiten.has(Math.max(0, Math.min(W - 1, i)) + ',' + Math.max(0, Math.min(H - 1, j)));
  if (dicht) {
    // de botsdozen: alleen waar vloer naast ligt. Boven een afgrond mag je er gewoon naast springen
    for (const s of buiten) {
      const [i, j] = s.split(',').map(Number);
      let naast = false;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) naast ||= isVloer(kaart[j + b]?.[i + a]);
      if (naast)
        doosToe({
          minX: ox + i * T,
          maxX: ox + (i + 1) * T,
          minY: oy - 1,
          maxY: oy + 14,
          minZ: oz + j * T,
          maxZ: oz + (j + 1) * T,
          muur: true,
          hek: true,
        });
    }
  }
  // de randen tussen vloer en lucht, als lijntjes tussen hoekpunten
  const randen = [];
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      if (!isVloer(kaart[j][i])) continue;
      const h = half.get(i + ',' + j);
      if (h) randen.push(h[0] === h[1] ? [i + 1, j, i, j + 1] : [i, j, i + 1, j + 1]);
      for (const [di, dj, r] of [
        [1, 0, [i + 1, j, i + 1, j + 1]],
        [-1, 0, [i, j, i, j + 1]],
        [0, 1, [i, j + 1, i + 1, j + 1]],
        [0, -1, [i, j, i + 1, j]],
      ])
        if (buiten.has(i + di + ',' + (j + dj)) && !(h && (h[0] === di || h[1] === dj) && (di ? h[0] === di : h[1] === dj)))
          randen.push(r);
    }
  // elk hoekpunt schuift een stukje naar buiten, dus nooit in de vloer. Op de grens met de volgende kamer juist een stukje naar binnen
  const punt = (a, b) => {
    let nx = 0,
      nz = 0;
    for (const [p, q] of [
      [-1, -1],
      [0, -1],
      [-1, 0],
      [0, 0],
    ])
      if (is(a + p, b + q)) {
        nx += p ? -1 : 1;
        nz += q ? -1 : 1;
      }
    const naad = (n, tot) => (n === 0 ? 0.4 : n === tot ? -0.4 : 0);
    return [ox + a * T + (naad(a, W) || Math.sign(nx) * BUITEN), oz + b * T + (naad(b, H) || Math.sign(nz) * BUITEN)];
  };
  const stijl = HEKKEN[kl.platstijl || 'tegel'],
    gehad = new Set();
  for (const [a, b, c, d] of randen) {
    const p = punt(a, b),
      q = punt(c, d),
      lang = Math.hypot(q[0] - p[0], q[1] - p[1]) - 0.5,
      rot = -Math.atan2(q[1] - p[1], q[0] - p[0]);
    const leg = (g, y) => g.rotateY(rot).translate((p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2);
    delen.push([leg(doos(lang, 0.9, 0.5, 0, -0.78, 0), oy), stijl.rand(kl), 1.6]);
    if (!dicht) continue; // zonder hek zie je alleen de stenen rand
    for (const [g, kleur, dik] of stijl.stuk(kl, lang)) delen.push([leg(g, oy + 0.12), kleur, dik]);
    for (const [i, j, [x, z]] of [
      [a, b, p],
      [c, d, q],
    ]) {
      if (gehad.has(i + ',' + j)) continue;
      gehad.add(i + ',' + j);
      delen.push([doos(0.62, 1.06, 0.62, x, oy - 0.88, z), stijl.rand(kl), 1.6]);
      for (const [g, kleur, dik] of stijl.paal(kl)) delen.push([g.translate(x, oy + 0.18, z), kleur, dik]);
    }
  }
  const lagen = rots(kaart, ox, oz, oy, T, kl);
  return [...(delen.length ? [vorm(delen)] : []), ...lagen];
}
// de rots onder het eiland: hoe verder van de rand, hoe dieper
function rots(kaart, ox, oz, oy, T, kl) {
  const diep = kaart.map(r => [...r].map(c => (isVloer(c) ? 9 : 0))),
    uit = [];
  for (let keer = 0; keer < 3; keer++)
    for (let j = 0; j < diep.length; j++)
      for (let i = 0; i < diep[0].length; i++)
        if (diep[j][i])
          diep[j][i] = Math.min(
            diep[j][i],
            1 + Math.min(diep[j - 1]?.[i] ?? 0, diep[j + 1]?.[i] ?? 0, diep[j][i - 1] ?? 0, diep[j][i + 1] ?? 0),
          );
  for (const [laag, y, h] of [
    [2, -3, 1.8],
    [3, -5.2, 2.2],
    [4, -8, 2.8],
  ])
    diep.forEach((r, j) => {
      let start = -1;
      for (let i = 0; i <= r.length; i++) {
        const mee = r[i] >= laag;
        if (mee && start < 0) start = i;
        if (!mee && start >= 0) {
          const lang = (i - start) * T;
          uit.push(
            verf(doos(lang, h, T, ox + start * T + lang / 2, oy + y, oz + (j + 0.5) * T), tint(kl.muur, 1.1 - laag * 0.1)),
          );
          start = -1;
        }
      }
    });
  return uit;
}
// het hekje dat dichtklapt in een deuropening: spijlen, dwars op de looprichting. langsX = de spijlen staan naast elkaar langs de x-as
export function poortVorm(kl, T, langsX) {
  const delen = [
    [doos(T - 0.1, 0.2, 0.22, 0, 0.5, 0), kl.rand],
    [doos(T - 0.1, 0.2, 0.22, 0, 1.7, 0), kl.rand],
  ];
  for (let i = 0; i < 6; i++) delen.push([doos(0.24, 2.3, 0.3, (i - 2.5) * (T / 6), 0, 0), tint(kl.rand, 0.8)]);
  const g = vorm(delen);
  return langsX ? g : g.rotateY(Math.PI / 2);
}
