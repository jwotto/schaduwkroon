// Richten: op wie mik je, en vastzetten op een doelwit.

import { THREE, scene, camera, kegel } from '../render.js';
import { K, hoekVerschil, richt } from '../basis.js';
import { puntVast } from '../wereld/botsing.js';
import { G } from '../staat.js';
import { I } from '../invoer.js';
import { v3 } from './effecten.js';
import { grondY } from './gevaar.js';

export function dichtsteVoor(ver, rondom) {
  const sp = G.speler;
  let best = null,
    bs = 1e9;
  for (const v of G.vijanden) {
    if (v.dood || v.weg || v.onder || v.def.dier || (v.def.pop && rondom)) continue;
    const d = v.pos.distanceTo(sp.pos);
    if (d > ver) continue;
    const hk = Math.abs(hoekVerschil(G.cam.yaw, Math.atan2(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z)));
    if (!rondom && hk > 1.0) continue;
    const sc = d + hk * 12;
    if (sc < bs) {
      bs = sc;
      best = v;
    }
  }
  return best;
}
const vastMesh = new THREE.Mesh(kegel(0.32, 0.6, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: K.ZON }));
vastMesh.visible = false;
scene.add(vastMesh);

// ------------------------------------------------------------------ richten: waar kijkt het kruisje naar?
export const camR = v3(),
  camD = v3(),
  tmp = v3(),
  tmp2 = v3();
export function werkRichten() {
  const R = G.richt;
  camera.getWorldDirection(camD);
  camR.copy(camera.position);
  let besteT = 95,
    vlakT = 95,
    langsT = 95, // het dichtste monster waar je vlak overheen of langs richt
    vijand = null,
    hulp = null,
    hulpHoek = I.hulp;
  for (const v of G.vijanden) {
    if (v.dood || v.weg || v.onder || (v.def.dier && false)) continue;
    const h = v.zichtH || v.def.hoog * (v.schaal || 1);
    tmp.set(v.pos.x, v.pos.y + h * 0.55, v.pos.z).sub(camR);
    const t = tmp.dot(camD);
    if (t < 1 || t > 95) continue;
    const opzij = Math.abs(tmp.x * camD.z - tmp.z * camD.x) / (Math.hypot(camD.x, camD.z) || 1);
    if (opzij < (v.b || 2) * 0.5 + 0.6) langsT = Math.min(langsT, tmp2.copy(v.pos).sub(camR).dot(camD));
    const d = Math.sqrt(Math.max(0, tmp.lengthSq() - t * t)),
      rad = Math.max(v.def.r * (v.schaal || 1), h * 0.45);
    if (d < rad && t < besteT) {
      besteT = t;
      vijand = v;
      vlakT = tmp.copy(v.pos).sub(camR).dot(camD); // zo ver weg staat zijn plaatje: daar gaat je schot precies door het kruisje
    } else if (d / t < hulpHoek && t < 60 && !v.def.dier) {
      hulpHoek = d / t;
      hulp = v;
    }
  }
  // de grond of een muur
  let grondT = 95;
  for (let t = 2; t < 95; t += 1.3) {
    tmp.copy(camR).addScaledVector(camD, t);
    if (puntVast(tmp.x, tmp.y, tmp.z)) {
      grondT = t - 0.9;
      break;
    }
  }
  if (vijand && grondT < besteT - 1.5) vijand = null;
  if (!vijand && hulp) {
    const h = hulp.zichtH || hulp.def.hoog * (hulp.schaal || 1);
    tmp.set(hulp.pos.x, hulp.pos.y + h * 0.6, hulp.pos.z);
    if (tmp.distanceTo(camR) < grondT + 2) {
      vijand = hulp;
      R.punt = (R.punt || v3()).copy(tmp);
      R.hulp = true;
    }
  } else R.hulp = false;
  // Je pijl vertrekt vanaf je schouder, niet vanaf het kruisje. Daarom mik je op de afstand van het monster, ook als je erlangs richt:
  // zo gaat een schot boven zijn hoofd er ook echt overheen
  if (!R.hulp || !vijand)
    R.punt = (R.punt || v3()).copy(camR).addScaledVector(camD, Math.max(1, vijand ? vlakT : Math.min(grondT, langsT)));
  {
    const v = G.vastDoel && !G.vastDoel.dood && !G.vastDoel.weg ? G.vastDoel : null;
    vastMesh.visible = !!v;
    if (v) {
      const h = v.zichtH || v.def.hoog * (v.schaal || 1);
      vastMesh.position.set(v.pos.x, v.pos.y + h + 0.9 + Math.sin(G.tijd * 5) * 0.12, v.pos.z);
      vastMesh.rotation.y = G.tijd * 3;
      vijand = v;
      R.punt.set(v.pos.x, v.pos.y + h * 0.6, v.pos.z);
      R.hulp = true;
    }
  }
  R.vijand = vijand;
  // plek op de grond voor gerichte krachten (niet verder dan 30 m van de speler)
  const sp = G.speler;
  R.grond ||= v3();
  if (vijand) R.grond.set(vijand.pos.x, 0, vijand.pos.z);
  else R.grond.copy(R.punt);
  tmp.set(R.grond.x - sp.pos.x, 0, R.grond.z - sp.pos.z);
  const d = tmp.length();
  if (d > 30) {
    tmp.multiplyScalar(30 / d);
    R.grond.set(sp.pos.x + tmp.x, 0, sp.pos.z + tmp.z);
  }
  R.grond.y = grondY(R.grond.x, R.grond.z, Math.max(sp.pos.y, R.punt.y));
}
// richting van de speler (boog, staf) naar het richtpunt
export const mond = v3(),
  schietRicht = v3();
export function mik(spreidH = 0, spreidV = 0) {
  const sp = G.speler;
  mond.set(sp.pos.x, sp.pos.y + 1.55, sp.pos.z);
  schietRicht.copy(G.richt.punt).sub(mond);
  if (!G.richt.vijand && schietRicht.length() < 3.5) camera.getWorldDirection(schietRicht);
  schietRicht.normalize();
  if (spreidH || spreidV) {
    schietRicht.applyAxisAngle(THREE.Object3D.DEFAULT_UP, spreidH);
    schietRicht.y += spreidV;
    schietRicht.normalize();
  }
  return schietRicht;
}

export const beweegRichting = () => {
  const [fx, fz] = richt(G.cam.yaw),
    l = Math.hypot(I.x, I.z) || 1;
  return [(fx * I.z - fz * I.x) / l, (fz * I.z + fx * I.x) / l];
};
