// Gevaar op de grond: rode cirkels, kegels en banen die na een tel toeslaan, plassen en golven.

import { THREE, scene, ditherMat } from '../render.js';
import { K, hoekVerschil, richt } from '../basis.js';
import { hoogte } from '../wereld/land.js';
import { grond } from '../wereld/botsing.js';
import { sfx } from '../geluid.js';

// ------------------------------------------------------------------ gevaar op de grond (waarschuwing, daarna de klap)
const cirkelGeo = new THREE.CircleGeometry(1, 30).rotateX(-Math.PI / 2),
  lijnGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5);
const ringGeo = new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2);
const matRand = { vijand: ditherMat(K.KORAAL, 0.4), speler: ditherMat(K.MINT, 0.4), makker: ditherMat(K.ZON, 0.4) },
  matVul = { vijand: ditherMat(K.KORAAL, 0.8), speler: ditherMat(K.MINT, 0.75), makker: ditherMat(K.ZON, 0.75) };
const matPlas = {
  vuur: ditherMat(0xff9a3c, 0.8),
  gif: ditherMat(0x6fd13f, 0.8),
  schaduw: ditherMat(0x7a4fc4, 0.8),
  ijs: ditherMat(0x9fd8ff, 0.8),
};
export const gevaren = [],
  golven = [];
export const grondY = (x, z, y) => grond(x, z, (y ?? hoogte(x, z)) + 1.5, 2).y;
// o: { vorm: 'cirkel'|'lijn'|'kegel', x, z, y?, r | lang+breed | lang+hoek(half), richting, wind, van, raak(g), blijf, tik(g), plas: soort, volg: ding }
export function gevaar(o) {
  const g = { van: 'vijand', wind: 0.8, t: 0, blijf: 0, ...o };
  const y = grondY(g.x, g.z, g.y) + 0.14;
  let geo = cirkelGeo;
  if (g.vorm === 'lijn') geo = lijnGeo;
  if (g.vorm === 'kegel') {
    geo = new THREE.CircleGeometry(1, 14, -Math.PI / 2 - g.hoek, g.hoek * 2).rotateX(-Math.PI / 2);
    g.eigenGeo = geo;
  }
  g.rand = new THREE.Mesh(geo, matRand[g.van]);
  g.vul = new THREE.Mesh(geo, matVul[g.van]);
  for (const m of [g.rand, g.vul]) {
    m.position.set(g.x, y, g.z);
    m.rotation.y = g.richting || 0;
    m.renderOrder = 2;
    scene.add(m);
  }
  g.vul.position.y += 0.03;
  const sch = (m, f) =>
    g.vorm === 'lijn' ? m.scale.set(g.breed, 1, g.lang * f) : m.scale.setScalar((g.vorm === 'kegel' ? g.lang : g.r) * f);
  g.schaal = sch;
  sch(g.rand, 1);
  sch(g.vul, 0.01);
  gevaren.push(g);
  if (g.van === 'vijand' && g.wind > 0.3) sfx('waarschuw', { vol: 0.35 });
  return g;
}
// zit een punt in het gevaar?
export function inGevaar(g, x, z, marge = 0) {
  const dx = x - g.x,
    dz = z - g.z;
  if (g.vorm === 'lijn') {
    const [sx, sz] = richt(g.richting),
      langs = dx * sx + dz * sz,
      dwars = Math.abs(dx * sz - dz * sx);
    return langs > -marge && langs < g.lang + marge && dwars < g.breed / 2 + marge;
  }
  if (g.vorm === 'kegel') {
    const d = Math.hypot(dx, dz);
    return d < g.lang + marge && Math.abs(hoekVerschil(g.richting, Math.atan2(dx, dz))) < g.hoek + marge / Math.max(d, 1);
  }
  return dx * dx + dz * dz < (g.r + marge) ** 2;
}
export function werkGevaren(dt) {
  for (let i = gevaren.length - 1; i >= 0; i--) {
    const g = gevaren[i];
    g.t += dt;
    if (g.volg) {
      g.x = g.volg.pos.x;
      g.z = g.volg.pos.z;
      if (g.volgRichting) g.richting = g.volg.richting;
      for (const m of [g.rand, g.vul]) {
        m.position.x = g.x;
        m.position.z = g.z;
        m.rotation.y = g.richting || 0;
      }
    }
    if (!g.gedaan) {
      g.schaal(g.vul, Math.min(1, g.t / g.wind));
      if (g.t >= g.wind) {
        g.gedaan = true;
        if (g.raak) g.raak(g);
        if (g.blijf > 0 && g.plas) {
          g.vul.material = matPlas[g.plas] || matPlas.vuur;
          g.rand.visible = false;
        }
        g.tikT = 0;
      }
    } else if (g.blijf > 0) {
      g.tikT += dt;
      if (g.tikT >= 0.5) {
        g.tikT -= 0.5;
        if (g.tik) g.tik(g);
      }
    }
    if ((g.gedaan && g.t >= g.wind + g.blijf) || g.weg) {
      scene.remove(g.rand, g.vul);
      if (g.eigenGeo) g.eigenGeo.dispose();
      gevaren.splice(i, 1);
    }
  }
  for (let i = golven.length - 1; i >= 0; i--) {
    const w = golven[i];
    const oud = w.r;
    w.r += w.snel * dt;
    w.mesh.scale.setScalar(w.r);
    if (w.raak) w.raak(w, oud);
    if (w.r >= w.max) {
      scene.remove(w.mesh);
      golven.splice(i, 1);
    }
  }
}
// schokgolf: een ring die over de grond uitdijt (spring eroverheen)
export function golf(x, z, y, o) {
  const w = { x, z, y, r: 0.5, snel: 10, max: 15, van: 'vijand', ...o };
  w.mesh = new THREE.Mesh(ringGeo, matVul[w.van]);
  w.mesh.position.set(x, grondY(x, z, y) + 0.2, z);
  w.mesh.renderOrder = 2;
  scene.add(w.mesh);
  golven.push(w);
  return w;
}
export function wisGevaren() {
  for (const g of gevaren) g.weg = true;
  for (const w of golven) w.r = w.max;
}
