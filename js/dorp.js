// Het dorp op het eiland: een plein met de put en het kampvuur, huizen in een kring eromheen, kramen, en een weitje voor de dieren.
import { THREE, vorm, doos, cil, kegel } from './render.js';
import { K, TAU, zaad, stuur } from './basis.js';
import { hoogte } from './wereld/land.js';
import { zet } from './wereld/bouwen.js';
import { rondToe } from './wereld/botsing.js';
import { leegtes, plantPlat } from './wereld/begroeiing.js';
import { P } from './plekken.js';
import { ding } from './dingen.js';
import { stadPlaatje } from './stadplaatjes.js';
// een plat plaatje op de grond; geeft de hoogte van de grond terug, net als zet()
const plat = (soort, x, z, maat, kl, kl2) => {
  const h = hoogte(x, z);
  stadPlaatje(soort, x, h, z, maat, kl, kl2);
  return h;
};

const HOUT = 0x8a5a3c,
  DONKER = 0x5e3d2a;
// gebouwen (vast in het landschap)
// een huis: de voordeur zit aan de kant van +z. Met luifel, twee ramen met luiken, een bloembak en een schoorsteen.
function huis(x, z, rot = 0, muur = K.CREAM, dak = K.KORAAL, sch = 1) {
  const h = plat('huis', x, z, 8.6 * sch, muur, dak);
  rondToe(x, z, 2.6 * sch, h + 7 * sch);
  leegtes.push([x, z, 5 * sch]);
  return h;
}
function kraam(x, z, kl, rot = 0) {
  const h = plat('marktkraam', x, z, 4.6, kl);
  rondToe(x, z, 1.7, h + 2.5);
  leegtes.push([x, z, 4]);
}

// ------------------------------------------------------------------ onderdelen van het plein en het weitje
const STRAAT = 0xe9dfc4,
  STRAAT2 = 0xd9cba6;
const pleinGeo = vorm([
  [cil(10, 10, 0.07, 32), STRAAT2, 0],
  [cil(9.2, 9.2, 0.09, 32), STRAAT, 0],
  [cil(4.2, 4.2, 0.11, 24), STRAAT2, 0],
  [cil(3.5, 3.5, 0.13, 24), STRAAT, 0],
]);
// een slinger van vlaggetjes tussen twee palen, langs de x-as
const slingerGeo = len => {
  const n = Math.max(1, Math.floor(len / 0.9));
  return vorm([
    [doos(len, 0.05, 0.05, 0, 3.3, 0), DONKER, 0],
    ...Array.from({ length: n }, (_, i) => {
      const x = -len / 2 + ((i + 0.5) * len) / n;
      return [
        new THREE.ConeGeometry(0.3, 0.55, 3)
          .rotateX(Math.PI)
          .scale(1, 1, 0.15)
          .translate(x, 3.0 - Math.sin(((i + 0.5) / n) * Math.PI) * 0.25, 0),
        [K.KORAAL, K.ZON, K.BLAUW, K.MINT, K.BUBBLEGUM][i % 5],
        0,
      ];
    }),
  ]);
};
// een welkomstboog over de weg
const boogGeo = vorm([
  [cil(0.3, 0.36, 4.6, 6, -3, 0, 0), HOUT],
  [cil(0.3, 0.36, 4.6, 6, 3, 0, 0), HOUT],
  [doos(7.4, 0.5, 0.5, 0, 4.5, 0), DONKER],
  [doos(4.4, 1.1, 0.16, 0, 3.3, 0), K.KORAAL],
  [doos(3.6, 0.5, 0.2, 0, 3.6, 0), K.CREAM, 0],
  [kegel(0.36, 0.7, 6, -3, 4.6, 0), K.ZON],
  [kegel(0.36, 0.7, 6, 3, 4.6, 0), K.ZON],
]);
const hekPaalGeo = vorm([
  [cil(0.13, 0.15, 1.15, 5), HOUT],
  [kegel(0.15, 0.22, 5, 0, 1.15, 0), DONKER, 0],
]);
const hekLatGeo = len =>
  vorm([
    [doos(len, 0.14, 0.08, 0, 0.45, 0), 0xb07a48],
    [doos(len, 0.14, 0.08, 0, 0.85, 0), 0xb07a48],
  ]);
// een ring: n dingen op straal r rond het midden, f(x, z, hoek, i)
const ring = (c, r, n, f, start = 0) => {
  for (let i = 0; i < n; i++) {
    const a = start + (i / n) * TAU;
    f(c[0] + Math.sin(a) * r, c[1] + Math.cos(a) * r, a, i);
  }
};
// een lijn dingen tussen twee punten, gedraaid langs de lijn (voor slingers en hekken)
const langs = (ax, az, bx, bz, geo, y) =>
  zet(geo(Math.hypot(bx - ax, bz - az)), (ax + bx) / 2, (az + bz) / 2, Math.atan2(-(bz - az), bx - ax), 1, y);

// ------------------------------------------------------------------ het dorp inrichten
export function richtDorpIn() {
  const r = zaad(99),
    D = P.dorp,
    bij = (dx, dz) => [D[0] + dx, D[1] + dz];
  leegtes.push([D[0], D[1], 37]); // in het dorp groeit niets vanzelf: de bomen staan waar ze horen
  // ---- het plein: klinkers, de put in het midden, lantaarns met slingers eromheen
  zet(pleinGeo, D[0], D[1]);
  {
    const h = plat('put', D[0], D[1], 4.2);
    rondToe(D[0], D[1], 1.3, h + 2);
  }
  {
    const palen = [];
    ring(
      D,
      10.6,
      8,
      (x, z) => {
        const h = plat('lantaarn', x, z, 3.6);
        rondToe(x, z, 0.28, h + 3.8);
        palen.push([x, z]);
      },
      TAU / 16,
    );
    palen.forEach(([x, z], i) => {
      const [bx, bz] = palen[(i + 1) % palen.length];
      langs(x, z, bx, bz, slingerGeo);
    });
  }
  for (const graden of [18, 150, 212, 262]) {
    const a = (graden * Math.PI) / 180,
      x = D[0] + Math.sin(a) * 12.8,
      z = D[1] + Math.cos(a) * 12.8,
      h = plat('perk', x, z, 3.4);
    rondToe(x, z, 1.6, h + 0.9);
  } // bloemperken, tussen de wegen en de kramen
  for (const a of [2.5, 4.05, 5.55]) {
    const x = D[0] + Math.sin(a) * 8.3,
      z = D[1] + Math.cos(a) * 8.3,
      h = plat('bank', x, z, 2.5);
    rondToe(x, z, 0.9, h + 0.9);
  }
  // het kampvuur: uitrusten en bewaren
  {
    const [x, z] = bij(4, -4);
    leegtes.push([x, z, 4]);
    ding({
      id: 'vuur_dorp',
      x,
      z,
      plaatje: 'vuur',
      maat: 2.6,
      scherp: 2,
      bots: 0.8,
      botsHoog: 0.9,
      tekst: 'Rusten bij het kampvuur',
      r: 3.2,
      doe: () => stuur('rust'),
    });
  }
  // ---- huizen in een kring om het plein, met de voordeur naar het midden
  const HUIZEN = [
    [8, K.CREAM, K.KORAAL, 1],
    [104, 0xf6e7b0, K.BLAUW, 1.1],
    [152, 0xf9d9c0, 0x2f6b4f, 1],
    [-165, K.CREAM, 0x7a4fc4, 1.05],
    [-92, 0xf6e7b0, K.KORAAL, 1],
    [-62, 0xf9d9c0, K.BLAUW, 1.1],
  ];
  for (const [graden, muur, dak, sch] of HUIZEN) {
    const a = (graden * Math.PI) / 180;
    huis(D[0] + Math.sin(a) * 33, D[1] + Math.cos(a) * 33, a + Math.PI, muur, dak, sch);
  }
  // ---- kramen aan het plein, vaten bij de markt
  kraam(D[0] + 11, D[1] + 8, K.KORAAL, -0.6);
  kraam(D[0] - 12, D[1] + 6, K.MINT, 0.7);
  kraam(D[0] + 14, D[1] - 6, K.ZON, -1.2);
  for (let i = 0; i < 5; i++) {
    const x = D[0] + 18 + r() * 4,
      z = D[1] - 6 + i * 1.4;
    r();
    plat('ton', x, z, 1.7);
  }
  // ---- een welkomstboog over de weg naar het noorden, wegwijzers naar de vlotten
  {
    const [x, z] = bij(0, -34),
      h = zet(boogGeo, x, z);
    rondToe(x - 3, z, 0.4, h + 5);
    rondToe(x + 3, z, 0.4, h + 5);
  }
  plat('wijzer', D[0] - 11, D[1] + 30, 3);
  plat('wijzer', D[0] + 33, D[1] + 13, 3);
  // ---- bomen en struiken op vaste plekken tussen de huizen
  for (const [dx, dz, soort, sch] of [
    [-24, 26, 'boom', 1.1],
    [27, -24, 'bloesem', 1.1],
    [-33, -14, 'boom', 1],
    [24, 36, 'boom', 0.9],
    [-20, -31, 'bloesem', 1],
    [35, 4, 'struik', 1.2],
    [-34, 8, 'struik', 1.1],
    [9, -36, 'struik', 1],
    [-6, 35, 'struik', 1.1],
    [18, -33, 'boom', 1],
    [-30, 22, 'bloesem', 0.9],
  ]) {
    const [x, z] = bij(dx, dz),
      h = hoogte(x, z);
    plantPlat(null, soort, Math.floor(r() * 3), x, h, z, sch);
    r();
    if (soort !== 'struik') rondToe(x, z, 0.5 * sch, h + 3);
  }
  // ---- het weitje: een rond hek met een opening naar het plein, een trog en wat hooi
  {
    const W = bij(21, 25),
      RW = 7.2,
      n = 28,
      palen = [];
    ring(W, RW, n, (x, z, a, i) => {
      if (i === 19 || i === 20) return palen.push(null);
      zet(hekPaalGeo, x, z, a);
      palen.push([x, z]);
    }); // de opening wijst naar het plein
    palen.forEach((p, i) => {
      const q = palen[(i + 1) % n];
      if (!p || !q) return;
      langs(p[0], p[1], q[0], q[1], hekLatGeo);
      for (let k = 0; k <= 2; k++)
        rondToe(p[0] + ((q[0] - p[0]) * k) / 2, p[1] + ((q[1] - p[1]) * k) / 2, 0.42, hoogte(p[0], p[1]) + 1.15);
    });
    leegtes.push([W[0], W[1], RW + 1]);
    plat('trog', W[0] + 3.5, W[1] - 2.5, 2.4);
    for (let i = 0; i < 3; i++) {
      plat('hooi', W[0] - 3.5 + i * 0.4, W[1] + 3 + i * 1.3, 2);
      r();
    }
  }
  // oefenveld
  for (let i = 0; i < 3; i++) {
    plat('hooi', P.oefenveld[0] - 6 + i * 2, P.oefenveld[1] + 7, 2);
    r();
  }
}
