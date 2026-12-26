// Routekaart voor monsters. Een rooster rond de speler met per vakje het aantal stappen naar de speler over de vloer waar een monster kan lopen.
// Een monster dat niet recht op je af kan (een muur, een zuil, een gat, lava, een bocht in de gang) vraagt hier de volgende stap en loopt er zo omheen.
// De kaart wordt alleen bijgewerkt als een monster erom vraagt, hooguit een paar keer per tel.
import { G } from './staat.js';
import { grond, botstMuur } from './wereld/botsing.js';

const R = 32,
  N = 2 * R + 1,
  OP = 1.5,
  AF = 3.5,
  DIK = 0.45; // straal in vakjes van 1 m, hoe hoog een monster opstapt, hoe diep het afstapt, hoe breed het is
const rij = new Int32Array(N * N);
// elke speler zijn eigen kaart, want elk monster loopt naar zijn eigen prooi
const kaarten = new WeakMap();
const nieuweKaart = () => ({
  stappen: new Int16Array(N * N),
  hoog: new Float32Array(N * N),
  vakjes: new Map(), // onthouden vloerhoogte en of het vakje dicht is, wordt om de anderhalve tel vergeten (deuren gaan dicht, zuilen breken)
  ocx: 0, // het midden van het rooster
  ocz: 0,
  kaartT: -9,
  vergeetT: -9,
  px: 1e9, // waar de speler toen stond
  pz: 1e9,
});

function vakje({ vakjes }, cx, cz, y) {
  const sleutel = (cx + 50000) * 100000 + cz + 50000;
  let c = vakjes.get(sleutel);
  if (!c) {
    const gd = grond(cx, cz, y + OP, OP);
    c = { g: gd.y, dicht: !!gd.doos?.schade || gd.y < y - 12 || gd.y < -40 || !!botstMuur(cx, cz, gd.y, DIK) };
    vakjes.set(sleutel, c);
  }
  return c;
}
const plek = (k, cx, cz) => {
  const i = cx - k.ocx + R,
    j = cz - k.ocz + R;
  return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i;
};

// de kaart van deze speler, bijgewerkt als dat nodig is
function kaartVan(sp) {
  if (!kaarten.has(sp)) kaarten.set(sp, nieuweKaart());
  const kaart = kaarten.get(sp),
    { stappen, hoog } = kaart;
  if (G.tijd - kaart.kaartT < 0.35 && Math.hypot(sp.pos.x - kaart.px, sp.pos.z - kaart.pz) < 1.2) return kaart;
  if (G.tijd - kaart.vergeetT > 1.5 || G.tijd < kaart.vergeetT) {
    kaart.vakjes.clear();
    kaart.vergeetT = G.tijd;
  }
  const y0 = grond(sp.pos.x, sp.pos.z, sp.pos.y + 0.3, 0.6).y;
  if (sp.pos.y - y0 > 5 && kaart.kaartT > 0 && G.tijd - kaart.kaartT < 3) return kaart; // de speler hangt boven een gat: de oude kaart blijft even gelden
  kaart.kaartT = G.tijd;
  kaart.px = sp.pos.x;
  kaart.pz = sp.pos.z;
  const ocx = (kaart.ocx = Math.round(sp.pos.x)),
    ocz = (kaart.ocz = Math.round(sp.pos.z));
  stappen.fill(-1);
  let kop = 0,
    staart = 0;
  const begin = plek(kaart, ocx, ocz);
  stappen[begin] = 0;
  hoog[begin] = y0;
  rij[staart++] = begin;
  while (kop < staart) {
    const p = rij[kop++],
      i = p % N,
      j = (p - i) / N,
      n = stappen[p] + 1,
      gB = hoog[p];
    for (let k = 0; k < 4; k++) {
      const i2 = i + (k === 0) - (k === 1),
        j2 = j + (k === 2) - (k === 3);
      if (i2 < 0 || j2 < 0 || i2 >= N || j2 >= N) continue;
      const q = j2 * N + i2;
      if (stappen[q] >= 0) continue;
      const c = vakje(kaart, i2 - R + ocx, j2 - R + ocz, gB);
      if (c.dicht || gB - c.g > OP || c.g - gB > AF) continue; // het monster loopt van dit vakje naar het vorige
      stappen[q] = n;
      hoog[q] = c.g;
      rij[staart++] = q;
    }
  }
  return kaart;
}
const stap = (k, cx, cz) => {
  const p = plek(k, cx, cz);
  return p < 0 ? -1 : k.stappen[p];
};

// kan een monster in een rechte lijn naar deze speler lopen?
export function loopVrij(x, z, sp) {
  const kaart = kaartVan(sp),
    { stappen, hoog } = kaart,
    dx = sp.pos.x - x,
    dz = sp.pos.z - z,
    d = Math.hypot(dx, dz),
    n = Math.ceil(d / 0.7);
  let vorig = null;
  for (let i = 0; i <= n; i++) {
    const u = n ? i / n : 0,
      p = plek(kaart, Math.round(x + dx * u), Math.round(z + dz * u));
    if (p < 0 || stappen[p] < 0) {
      if (i === 0) continue;
      return false;
    }
    if (vorig !== null && Math.abs(hoog[p] - vorig) > OP) return false;
    vorig = hoog[p];
  }
  return true;
}
// het punt waar een monster nu heen moet lopen om bij de speler te komen (twee vakjes vooruit op de kortste weg), of null als er geen weg is
export function routeStap(x, z, sp) {
  const kaart = kaartVan(sp);
  let cx = Math.round(x),
    cz = Math.round(z),
    nu = stap(kaart, cx, cz);
  if (nu < 0) {
    let best = -1;
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const s = stap(kaart, cx + a, cz + b);
        if (s >= 0 && (best < 0 || s < best)) {
          best = s;
          nu = s;
          var bx = cx + a,
            bz = cz + b;
        }
      }
    if (best < 0) return null;
    return [bx, bz];
  }
  for (let keer = 0; keer < 2 && nu > 0; keer++) {
    let best = nu,
      bx = cx,
      bz = cz;
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        if (!a && !b) continue;
        const s = stap(kaart, cx + a, cz + b);
        if (s < 0 || s >= best) continue;
        if (a && b && (stap(kaart, cx + a, cz) < 0 || stap(kaart, cx, cz + b) < 0)) continue;
        best = s;
        bx = cx + a;
        bz = cz + b;
      }
    if (best === nu) break;
    cx = bx;
    cz = bz;
    nu = best;
  }
  return [cx, cz];
}
