// Bouwstenen voor huizen en kerkers: platforms, blokken en hoe je iets neerzet.

import { THREE, scene, MAT, vorm, doos, kegel } from '../render.js';
import { K, tint } from '../basis.js';
import { zeeFilter, inZee, hoogte } from './land.js';
import { doosToe } from './botsing.js';
import { bouw } from './stukken.js';
import { m4, q4, s4, p4, OP } from './begroeiing.js';

// ------------------------------------------------------------------ bouwstenen voor de kaart
const plaats = (g, x, y, z, rot = 0, sch = 1) =>
  g.clone().applyMatrix4(m4.compose(p4.set(x, y, z), q4.setFromAxisAngle(OP, rot), s4.setScalar(sch)));
export function zet(geo, x, z, rot = 0, sch = 1, y) {
  const h = y ?? hoogte(x, z);
  if (zeeFilter && y === undefined && inZee(x, z)) return h;
  bouw(x, z, plaats(geo, x, h, z, rot, sch));
  return h;
}
// een blok waar je op kunt staan (boven op y), met een rotspunt eronder als het zweeft
// De bovenkant van een platform per thema: dunne plakjes binnen de rand van het blok. Alleen om naar te kijken, je staat er net zo op.
// Regel: twee vlakken liggen nooit op dezelfde hoogte over elkaar heen, anders flikkeren ze door elkaar. Daarom heeft elk plakje een laag (1, 2, 3).
// Een plakje is een kleurvlak met een iets groter inktvlak er net onder, en krijgt dus geen eigen inktrand (dikte 0).
const LAAG = 0.012,
  LIJN = 0.05;
const plak = (w, d, x, z, kleur, laag = 1, lijn = LIJN) => [
  ...(lijn ? [[doos(w + lijn * 2, 0.1 + LAAG * (laag * 2 - 1), d + lijn * 2, x, -0.1, z), K.INK, 0]] : []),
  [doos(w, 0.1 + LAAG * laag * 2, d, x, -0.1, z), kleur, 0],
];
export const PLATSTIJL = {
  stam: (w, d, kl) => {
    const lang = w >= d,
      n = 3,
      uit = [],
      L = (lang ? w : d) - 1;
    for (let a = 1; a < n; a++)
      uit.push(
        ...(lang
          ? plak(L, 0.12, 0, -d / 2 + (d * a) / n, tint(kl, 0.62), 1, 0)
          : plak(0.12, L, -w / 2 + (w * a) / n, 0, tint(kl, 0.62), 1, 0)),
      );
    for (const s_ of [-1, 1])
      uit.push(
        ...(lang
          ? plak(0.24, d - 0.12, s_ * (w / 2 - 0.2), 0, tint(kl, 1.25))
          : plak(w - 0.12, 0.24, 0, s_ * (d / 2 - 0.2), tint(kl, 1.25))),
      );
    return uit;
  }, // boomstam: nerven en lichte kopse kanten
  ijs: (w, d, kl) => [
    ...plak(w * 0.78, d * 0.78, 0, 0, K.CREAM),
    ...plak(w * 0.3, 0.1, w * 0.12, d * 0.1, tint(kl, 0.8), 2, 0),
    ...plak(0.1, d * 0.28, -w * 0.15, -d * 0.12, tint(kl, 0.8), 2, 0),
  ], // ijsschots: sneeuw erop, met een scheur
  rails: (w, d, kl) => {
    const lang = w >= d,
      uit = [],
      L = lang ? w : d,
      B = lang ? d : w;
    for (let a = 0.5; a < L; a += 1)
      uit.push(...(lang ? plak(0.22, B * 0.7, -w / 2 + a, 0, tint(kl, 0.6)) : plak(B * 0.7, 0.22, 0, -d / 2 + a, tint(kl, 0.6))));
    for (const s_ of [-1, 1])
      uit.push(
        ...(lang ? plak(w - 0.12, 0.12, 0, s_ * B * 0.22, 0x8d93a6, 3) : plak(0.12, d - 0.12, s_ * B * 0.22, 0, 0x8d93a6, 3)),
      );
    return uit;
  }, // mijnspoor: dwarsliggers en twee rails
  tegel: (w, d, kl) => [
    ...plak(w - 0.5, d - 0.5, 0, 0, tint(kl, 0.78), 1),
    ...plak(w - 0.9, d - 0.9, 0, 0, kl, 2, 0),
    ...plak(Math.min(w, d) * 0.28, Math.min(w, d) * 0.28, 0, 0, tint(kl, 1.3), 3),
  ], // ingelegde tegel
  bot: (w, d, kl) => [
    ...plak(w * 0.7, 0.26, 0, 0, tint(kl, 0.62), 1),
    ...plak(0.26, d * 0.7, 0, 0, tint(kl, 0.62), 2, 0),
    ...plak(0.5, 0.5, 0, 0, tint(kl, 0.45), 3),
  ], // gekruiste botten
  stip: (w, d, kl) =>
    [
      [-0.25, -0.2, 0.5],
      [0.22, 0.12, 0.7],
      [-0.05, 0.3, 0.38],
      [0.3, -0.3, 0.34],
    ].flatMap(([fx, fz, r], i) => plak(r, r, w * fx, d * fz, K.CREAM, 1 + (i % 3))), // paddenstoelstippen
  zand: (w, d, kl) =>
    [-0.28, 0, 0.28].flatMap((f, a) => plak(w * 0.6, 0.12, (a % 2 ? 0.1 : -0.1) * w, d * f, tint(kl, 0.8), 1, 0)), // ribbels in het zand
};
export function platform(x, y, z, w, d, kleur = K.MINT, o = {}) {
  // met een bies erop is het blok zelf rondom een stukje smaller: samen blijven ze binnen w bij d, zodat de bies nooit in een muur, vloer of buurman steekt
  const h = o.h ?? 0.8,
    B = o.rand ? 0.15 : 0,
    wk = w - 2 * B,
    dk = d - 2 * B,
    delen = [[doos(wk, h, dk, 0, -h, 0), (t, m, n) => (n.y > 0.5 ? kleur : tint(kleur, 0.8))]];
  if (o.rand)
    for (const [bw, bd, bx, bz] of [
      [w, B, 0, d / 2 - B / 2],
      [w, B, 0, -d / 2 + B / 2],
      [B, dk, w / 2 - B / 2, 0],
      [B, dk, -w / 2 + B / 2, 0],
    ])
      delen.push([doos(bw, 0.3, bd, bx, -0.3, bz), K.CREAM]); // lichte bies: deze rand kun je vastpakken
  if (o.stijl && PLATSTIJL[o.stijl] && w > 1.2 && d > 1.2) delen.push(...PLATSTIJL[o.stijl](wk, dk, kleur));
  if (o.punt !== false && !o.los)
    delen.push([
      kegel(Math.min(w, d) * 0.42, Math.min(w, d) * 0.6, 4)
        .rotateX(Math.PI)
        .rotateY(Math.PI / 4)
        .translate(0, -h - Math.min(w, d) * 0.3, 0),
      o.puntKleur ?? K.KORAAL,
    ]);
  const geo = vorm(delen),
    b = {
      minX: x - w / 2,
      maxX: x + w / 2,
      minY: y - h,
      maxY: y,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      veer: o.veer,
      los: o.los,
      rand: o.rand,
      muur: o.muur,
      w,
      d,
      h,
    };
  if (o.los) {
    // beweegt: eigen mesh
    const mesh = new THREE.Mesh(geo, MAT);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    b.mesh = mesh;
    b.x0 = x;
    b.y0 = y;
    b.z0 = z;
    b.zetPos = (nx, ny, nz) => {
      b.dx = nx - mesh.position.x;
      b.dy = ny - mesh.position.y;
      b.dz = nz - mesh.position.z;
      mesh.position.set(nx, ny, nz);
      b.minX = nx - w / 2;
      b.maxX = nx + w / 2;
      b.minY = ny - h;
      b.maxY = ny;
      b.minZ = nz - d / 2;
      b.maxZ = nz + d / 2;
    };
    b.werk = o.werk;
  } else bouw(x, z, plaats(geo, x, y, z));
  return doosToe(b);
}
// onzichtbaar botsblok rond een bouwsel
export const blok = (x, z, w, d, y0, y1, extra) =>
  doosToe({ minX: x - w / 2, maxX: x + w / 2, minY: y0, maxY: y1, minZ: z - d / 2, maxZ: z + d / 2, ...extra });

// een los blok dat aan en uit kan (deur, hek) of gevaarlijk is
export function losBlok(x, y, z, w, h, d, kleur, o = {}) {
  const mesh = new THREE.Mesh(vorm([[doos(w, h, d), kleur]]), MAT);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  const b = doosToe({
    minX: x - w / 2,
    maxX: x + w / 2,
    minY: y,
    maxY: y + h,
    minZ: z - d / 2,
    maxZ: z + d / 2,
    los: true,
    mesh,
    ...o,
  });
  b.zet = aan => {
    b.aan = aan;
    mesh.visible = aan;
  };
  return b;
}
