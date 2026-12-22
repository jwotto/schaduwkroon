// Alles wat spat, flitst en knalt: deeltjes, ringen, bollen en getallen boven hoofden.

import { THREE, scene, maakPlaatje, ditherMat } from '../render.js';
import { ZOOL } from '../poppetjes/mens.js';
import { K, TAU, rnd, stuur, op, kies } from '../basis.js';

export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------ deeltjes (één InstancedMesh)
const ND = 700,
  deelMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), new THREE.MeshBasicMaterial(), ND);
deelMesh.frustumCulled = false;
scene.add(deelMesh);
const D = Array.from({ length: ND }, () => ({ p: v3(), v: v3(), l: 0, max: 1, s: 1, zw: 1 }));
const dm = new THREE.Matrix4(),
  dq = new THREE.Quaternion(),
  ds = v3(),
  dc = new THREE.Color();
let dNr = 0;
export function stoot(pos, n, kleuren, kracht = 4, omhoog = 3, grootte = 1, zw = 1) {
  if (!Array.isArray(kleuren)) kleuren = [kleuren];
  n = Math.ceil(n * 1.7);
  for (let i = 0; i < n; i++) {
    const d = D[(dNr = (dNr + 1) % ND)],
      a = rnd(TAU),
      k = rnd(0.3, 1) * kracht;
    d.p.copy(pos);
    d.v.set(Math.cos(a) * k, rnd(0.2, 1) * omhoog, Math.sin(a) * k);
    d.l = d.max = rnd(0.45, 1.0);
    d.s = grootte * rnd(1.0, 2.1);
    d.zw = zw;
    deelMesh.setColorAt(dNr, dc.setHex(kies(kleuren)));
  }
  if (deelMesh.instanceColor) deelMesh.instanceColor.needsUpdate = true;
}
export function werkDeeltjes(dt) {
  for (let i = 0; i < ND; i++) {
    const d = D[i];
    if (d.l > 0) {
      d.l -= dt;
      d.v.y -= 16 * d.zw * dt;
      d.p.addScaledVector(d.v, dt);
      ds.setScalar(d.l > 0 ? d.s * Math.min(1, (d.l / d.max) * 2) : 0);
    } else ds.setScalar(0);
    deelMesh.setMatrixAt(i, dm.compose(d.p, dq, ds));
  }
  deelMesh.instanceMatrix.needsUpdate = true;
  werkFx(dt);
}
export const getal = (pos, tekst, soort = '') => stuur('getal', pos, tekst, soort);
// een ring die over de grond uitdijt, of een bol die opzwelt en oplost in stippels
export const fxRing = new THREE.RingGeometry(0.78, 1, 36).rotateX(-Math.PI / 2),
  fxBol = new THREE.IcosahedronGeometry(1, 1),
  fxLijst = [];
export function ring(pos, r, kleur = K.CREAM, duur = 0.45, y = 0.25) {
  const m = new THREE.Mesh(fxRing, ditherMat(kleur, 1));
  m.position.set(pos.x, pos.y + y, pos.z);
  m.renderOrder = 3;
  scene.add(m);
  fxLijst.push({ m, r, duur, t: 0 });
}
export function flits(pos, r, kleur = K.ZON, duur = 0.28) {
  const m = new THREE.Mesh(fxBol, ditherMat(kleur, 1));
  m.position.copy(pos);
  scene.add(m);
  fxLijst.push({ m, r, duur, t: 0, bol: true });
}
// een zuil van licht die uit de grond schiet, een streep van a naar b, en een koepel over de grond: de grote gebaren van de klappers
const fxZuil = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true).translate(0, 0.5, 0),
  fxStreep = new THREE.BoxGeometry(1, 1, 1),
  fxKoepel = new THREE.IcosahedronGeometry(1, 2);
function fx(geo, kleur, duur, zet) {
  const m = new THREE.Mesh(geo, ditherMat(kleur, 1));
  m.material.side = THREE.DoubleSide;
  scene.add(m);
  fxLijst.push({ m, duur, t: 0, zet });
  zet(m, 0);
  return m;
}
export function zuil(pos, r, hoog, kleur = K.ZON, duur = 0.5) {
  fx(fxZuil, kleur, duur, (m, u) => {
    const dik = r * (1 - u * u);
    m.scale.set(Math.max(0.01, dik), Math.max(0.01, hoog * (1 - (1 - u) ** 3)), Math.max(0.01, dik));
    m.material.userData.dither.value = 0.75 - u * 0.6;
  }).position.copy(pos);
}
export function streep(a, b, dik, kleur = K.ZON, duur = 0.3) {
  const lang = a.distanceTo(b);
  if (lang < 0.1) return;
  const m = fx(fxStreep, kleur, duur, (mm, u) => {
    const d = Math.max(0.01, dik * (1 - u));
    mm.scale.set(d, d, lang);
    mm.material.userData.dither.value = 1 - u * 0.6;
  });
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.lookAt(b);
}
export function koepel(pos, r, kleur = K.BLAUW, duur = 0.5) {
  fx(fxKoepel, kleur, duur, (m, u) => {
    m.scale.setScalar(r * Math.min(1, 0.6 + u * 1.6));
    m.material.userData.dither.value = 0.34 * (1 - u);
  }).position.copy(pos);
}
function werkFx(dt) {
  for (let i = fxLijst.length - 1; i >= 0; i--) {
    const f = fxLijst[i];
    f.t += dt;
    const u = Math.min(1, f.t / f.duur),
      e = 1 - (1 - u) * (1 - u);
    if (f.zet) f.zet(f.m, u);
    else {
      f.m.scale.setScalar(Math.max(0.01, f.r * (f.bol ? 0.3 + 0.7 * e : e)));
      f.m.material.userData.dither.value = f.bol ? 1 - u * u : 1 - u * 0.75;
    }
    if (u >= 1) {
      scene.remove(f.m);
      f.m.material.dispose();
      fxLijst.splice(i, 1);
    }
  }
}

// ------------------------------------------------------------------ de speler
// het doek is ruim groter dan het poppetje (marge 112 rondom), zodat een salto, duik of zwaai nergens wordt afgeknipt
export const PM = 112;
export const plaatje = maakPlaatje(
  256 + 2 * PM,
  320 + 2 * PM,
  (2.32 * (256 + 2 * PM)) / 256,
  (2.9 * (320 + 2 * PM)) / 320,
  ZOOL + PM,
);

// ------------------------------------------------------------------ een schaduw van jezelf, die even blijft staan
op('schaduwbeeld', (pos, duur) => {
  const p = maakPlaatje(plaatje.g.canvas.width, plaatje.g.canvas.height, plaatje.sp.scale.x, plaatje.sp.scale.y, ZOOL + PM),
    { g } = p;
  g.drawImage(plaatje.g.canvas, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#3a3550';
  g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  p.tex.needsUpdate = true;
  p.sp.position.copy(pos);
  scene.add(p.sp);
  setTimeout(() => {
    scene.remove(p.sp);
    p.tex.dispose();
    p.sp.material.dispose();
    stoot(v3(pos.x, pos.y + 1, pos.z), 10, 0x3a3550, 3, 3);
  }, duur * 1000);
});
