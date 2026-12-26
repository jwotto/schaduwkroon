// Pijlen, ballen en andere dingen die door de lucht vliegen.

import { THREE, scene, MAT, vorm, doos, kegel } from '../render.js';
import { K } from '../basis.js';
import { puntVast } from '../wereld/botsing.js';
import { G, som } from '../staat.js';
import { v3, stoot } from './effecten.js';
import { voorSpeler } from './held.js';
import { moment } from './schade.js';
import { watRaakt } from '../vijanden/raakbeeld.js';

// ------------------------------------------------------------------ projectielen
const pijlGeo = vorm([
  [doos(0.07, 0.07, 1.3, 0, -0.035, 0), 0x8a5a3c, 0],
  [
    kegel(0.13, 0.36, 4)
      .rotateX(Math.PI / 2)
      .translate(0, 0, 0.8),
    K.CREAM,
    1.5,
  ],
  [doos(0.3, 0.02, 0.3, 0, 0, -0.6), K.KORAAL, 0],
]);
const balGeo = new THREE.IcosahedronGeometry(1, 1);
const balMat = {};
const balKleur = {
  vuur: 0xff9a3c,
  gif: 0x6fd13f,
  web: 0xf3f1ea,
  bliksem: 0xfff069,
  veer: 0xc9c4d4,
  zand: 0xe8b84a,
  vloek: 0x9a6bff,
  schaduw: 0x7a4fc4,
  zwachtel: 0xd9cfae,
  licht: 0xfff069,
  ijs: 0x9fd8ff,
  steen: 0x8d93a6,
  pijl: 0xfffefb,
};
const matBal = s => (balMat[s] ||= new THREE.MeshBasicMaterial({ color: balKleur[s] ?? K.KORAAL }));
export const projectielen = [];
export const koepels = []; // houden schoten van monsters tegen: { r, pos(), aan() }
// o: { pos, richting (Vector3, lengte 1), snel, van: 'speler'|'vijand'|'makker', soort, r, schade, bereik, door, zwaar, raak(p, doel), eind(p), doel (volgt) }
export function projectiel(o) {
  const p = { r: 0.35, bereik: 70, afgelegd: 0, ...o, geraakt: new Set(), mis: new Set() };
  p.pos = o.pos.clone();
  p.v = o.richting.clone().multiplyScalar(o.snel);
  if (o.soort === 'pijl') {
    p.mesh = new THREE.Mesh(pijlGeo, MAT);
    p.mesh.scale.setScalar(o.groot || 1);
  } else {
    p.mesh = new THREE.Mesh(balGeo, matBal(o.soort));
    p.mesh.scale.setScalar(o.groot || p.r);
  }
  p.mesh.position.copy(p.pos);
  scene.add(p.mesh);
  projectielen.push(p);
  return p;
}
// nog zo een, een stukje opzij gedraaid
const kopie = (p, hoek) =>
  projectiel({
    ...p,
    geraakt: undefined,
    mesh: undefined,
    afgelegd: 0,
    snel: p.v.length(),
    richting: p.v.clone().normalize().applyAxisAngle(THREE.Object3D.DEFAULT_UP, hoek),
  });
const pv = v3(),
  pw = v3();
export function werkProjectielen(dt) {
  const sp = G.speler;
  for (let i = projectielen.length - 1; i >= 0; i--) {
    const p = projectielen[i];
    let weg = false;
    if (p.doel && !p.doel.dood) {
      pv.copy(p.doel.pos);
      pv.y += (p.doel.def?.hoog || 2) * 0.55;
      pv.sub(p.pos).normalize();
      p.v.copy(pv.multiplyScalar(p.snel));
    }
    if (p.zwaar) p.v.y -= p.zwaar * dt;
    const stap = p.v.length() * dt,
      n = Math.max(1, Math.ceil(stap / 0.7));
    for (let s = 0; s < n && !weg; s++) {
      p.pos.addScaledVector(p.v, dt / n);
      p.afgelegd += stap / n;
      if (p.van === 'vijand' && koepels.some(k => k.aan() && p.pos.distanceTo(k.pos()) < k.r)) {
        weg = true;
        stoot(p.pos, 6, [K.BLAUW, K.CREAM], 3, 2, 0.6);
      } else if (p.van === 'vijand') {
        if (
          !sp.dood &&
          Math.hypot(p.pos.x - sp.pos.x, p.pos.z - sp.pos.z) < p.r + 0.5 &&
          p.pos.y > sp.pos.y - 0.2 &&
          p.pos.y < sp.pos.y + (sp.buk ? 1.15 : 2.2) * (1 + som('raakhoogte'))
        ) {
          if (sp.blokt && voorSpeler(p.pos.x, p.pos.z) && moment('kogel', { p, kopie }).ja) continue;
          if (p.raak) p.raak(p, sp);
          weg = true;
        } else
          for (const h of G.anderen)
            if (
              !h.dood &&
              Math.hypot(p.pos.x - h.pos.x, p.pos.z - h.pos.z) < p.r + 0.5 &&
              p.pos.y > h.pos.y - 0.2 &&
              p.pos.y < h.pos.y + 2.2
            ) {
              p.raak?.(p, h);
              weg = true;
              break;
            }
      } else {
        for (const v of G.vijanden) {
          if (v.dood || v.weg || p.geraakt.has(v) || p.mis.has(v) || v.onder) continue;
          const dy = p.pos.y - v.pos.y,
            h = v.zichtH || v.def.hoog * (v.schaal || 1),
            // een schot dat je zelf richt gaat precies op het plaatje; de rest (golven, zoekende schoten) op een ruime ton eromheen
            gericht = p.van === 'speler' && !p.doel && p.r < 0.8 && v.beeld,
            rr = Math.max(v.def.r * (v.schaal || 1) * 1.15 + p.r, gericht ? v.b * 0.4 : 0);
          if (dy < -0.4 || dy > h + 0.4) continue;
          if (Math.hypot(p.pos.x - v.pos.x, p.pos.z - v.pos.z) < rr) {
            const waar = gericht ? watRaakt(v, p.pos, p.v, p.r * 0.5) : 'lijf';
            if (!waar) {
              p.mis.add(v); // eroverheen of ernaast
              continue;
            }
            p.geraakt.add(v);
            p.kop = waar === 'kop';
            if (p.raak) p.raak(p, v);
            if (!p.door) weg = true;
            break;
          }
        }
      }
      if (!weg && (p.afgelegd > p.bereik || puntVast(p.pos.x, p.pos.y, p.pos.z))) {
        weg = true;
        if (p.soort === 'pijl') stoot(p.pos, 3, K.CREAM, 2, 2, 0.6);
      }
    }
    p.mesh.position.copy(p.pos);
    if (p.soort === 'pijl') {
      pw.copy(p.pos).add(p.v);
      p.mesh.lookAt(pw);
    } else {
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 4;
    }
    if (p.spoor && Math.random() < (p.soort === 'pijl' && p.spoor === K.CREAM ? 0.3 : 0.5))
      stoot(p.pos, 1, p.spoor, 0.5, 0.5, p.soort === 'pijl' && p.spoor === K.CREAM ? 0.4 : 0.6, 0.2);
    if (weg) {
      if (p.eind) p.eind(p);
      scene.remove(p.mesh);
      projectielen.splice(i, 1);
    }
  }
}
export function wisProjectielen() {
  for (const p of projectielen) scene.remove(p.mesh);
  projectielen.length = 0;
}
