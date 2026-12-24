// Kerkers uit een plattegrond van letters.

import { THREE, scene, MAT, verf, rand_, samen, doos, prisma } from '../render.js';
import { tint } from '../basis.js';
import { kerkerGebieden } from './land.js';
import { vanger, doosToe } from './botsing.js';
import { buitenkant, bouwHek } from './hekbouw.js';

// ------------------------------------------------------------------ kerkers uit een plattegrond van letters
// # muur, . vloer, spatie = afgrond, andere tekens = vloer met een merkteken (de aanroeper krijgt de plekken terug)
// welke van de twee vloerkleuren een tegel krijgt. Elk thema heeft een eigen patroon, zodat niet elke kerker een dambord is
const wissel = (i, j) => {
  const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return h - Math.floor(h);
};
const patroon = (soort, i, j) =>
  soort === 'planken'
    ? i % 2
    : soort === 'banen'
      ? j % 2
      : soort === 'keien'
        ? +(wissel(i, j) < 0.45)
        : soort === 'effen'
          ? +(wissel(i, j) < 0.12)
          : soort === 'ruit'
            ? ((i >> 1) + (j >> 1)) % 2
            : soort === 'kruis'
              ? +(i % 3 === 0 || j % 3 === 0)
              : (i + j) % 2;
export function bouwKerker(def) {
  const T = def.tegel || 4,
    ox = def.x,
    oz = def.z,
    oy = def.y ?? 10,
    rijen = def.kaart,
    merken = {},
    MH = def.muurHoog || 2.8;
  const vloer = [],
    muur = [],
    eiland = def.eiland, // { dicht }: hekjes in plaats van buitenmuren, zie hekbouw.js
    buiten = eiland ? buitenkant(rijen) : null,
    half = def.half || new Map();
  const kl = def.kleuren; // { vloer: [a, b], muur, rand }
  rijen.forEach((rij, j) => {
    let start = -1,
      soort = null;
    const sluit = i => {
      if (start < 0) return;
      const x0 = ox + start * T,
        x1 = ox + i * T,
        z0 = oz + j * T,
        z1 = z0 + T;
      if (soort === '#') {
        muur.push(doos(x1 - x0, MH, T, (x0 + x1) / 2, oy, z0 + T / 2));
        doosToe({ minX: x0, maxX: x1, minY: oy - 1, maxY: oy + MH, minZ: z0, maxZ: z1, muur: true });
      } else if (soort === '^') doosToe({ minX: x0, maxX: x1, minY: oy - 1.2, maxY: oy - 0.2, minZ: z0, maxZ: z1, schade: 0.1 });
      else doosToe({ minX: x0, maxX: x1, minY: oy - 1.2, maxY: oy, minZ: z0, maxZ: z1 });
      start = -1;
    };
    for (let i = 0; i <= rij.length; i++) {
      const c = rij[i] ?? ' ',
        s = buiten?.has(i + ',' + j) ? null : c === '#' ? '#' : c === ' ' ? null : c === '^' ? '^' : '.';
      if (s !== soort) {
        sluit(i);
        soort = s;
        if (s) start = i;
      }
      if (s === '^') vloer.push([ox + i * T + T / 2, oz + j * T + T / 2, 2]);
      if (s === '.') {
        if (!half.has(i + ',' + j)) vloer.push([ox + i * T + T / 2, oz + j * T + T / 2, patroon(kl.patroon, i, j)]);
        if (c !== '.') (merken[c] ||= []).push([ox + i * T + T / 2, oz + j * T + T / 2]);
      }
    }
  });
  const delen = [];
  for (const [x, z, c] of vloer)
    delen.push(
      c === 2
        ? verf(doos(T, 1, T, x, oy - 1.2, z), (t, m, n) => (n.y > 0.5 ? kl.lava || 0xff7a3c : 0xc2452e), true)
        : verf(doos(T, 1.2, T, x, oy - 1.2, z), (t, m, n) => (n.y > 0.5 ? kl.vloer[c] : tint(kl.vloer[c], 0.7)), true),
    );
  if (muur.length) {
    const m = samen(muur);
    delen.push(verf(m.clone(), (t, mm, n) => (n.y > 0.5 ? kl.rand : kl.muur)));
    delen.push(rand_(m, 1.5));
  }
  for (const [s, [si, sj]] of half) {
    // een halve tegel langs een schuine rand
    const [i, j] = s.split(',').map(Number),
      pt = (a, b) => [ox + (i + 0.5 + a * 0.5) * T, oz + (j + 0.5 + b * 0.5) * T],
      kleur = kl.vloer[patroon(kl.patroon, i, j)];
    delen.push(
      verf(
        prisma([pt(-si, -sj), pt(-si, sj), pt(si, -sj)], oy - 1.2, oy),
        (t, m, n) => (n.y > 0.5 ? kleur : tint(kleur, 0.7)),
        true,
      ),
    );
  }
  let zetHek = null; // zet het hekje neer als de kamer af is, zie bouwHek
  if (eiland) {
    const e = bouwHek({ kaart: rijen, x: ox, z: oz, y: oy, T, kl, half, dicht: eiland.dicht });
    delen.push(...e.vast);
    zetHek = e.zetHek;
  }
  const mesh = new THREE.Mesh(samen(delen), MAT);
  mesh.matrixAutoUpdate = false;
  mesh.frustumCulled = false;
  scene.add(mesh);
  const gebied = {
    exp: !!vanger,
    minX: ox - 20,
    maxX: ox + rijen[0].length * T + 20,
    minZ: oz - 20,
    maxZ: oz + rijen.length * T + 20,
    lucht: def.lucht,
    y: oy,
    mesh,
    naam: def.naam,
  };
  kerkerGebieden.push(gebied);
  return { merken, gebied, y: oy, T, zetHek };
}
