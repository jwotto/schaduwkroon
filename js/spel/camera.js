// De camera achter de speler.

import { camera } from '../render.js';
import { lerp, rnd, op, richt } from '../basis.js';
import { puntVast } from '../wereld/botsing.js';
import { G } from '../staat.js';
import { v3 } from './effecten.js';
import { tmp } from './richten.js';

// ------------------------------------------------------------------ camera (over de schouder)
const camDoel = v3(),
  camRicht = v3();
let schud = 0;
op('schud', s => {
  schud = Math.max(schud, s);
});
export function werkCamera(dt) {
  const sp = G.speler,
    cam = G.cam,
    z = cam.zoom,
    [fx, fz] = richt(cam.yaw),
    schouder = lerp(0.95, 1.15, z);
  camDoel.set(sp.pos.x - fz * -schouder * -1, sp.pos.y + 2.05, sp.pos.z + fx * -schouder * -1);
  // rechts van (sin, cos) is (-cos, sin)
  camDoel.set(sp.pos.x + -fz * schouder, sp.pos.y + 2.05, sp.pos.z + fx * schouder);
  camRicht.set(fx * Math.cos(cam.pitch), -Math.sin(cam.pitch), fz * Math.cos(cam.pitch));
  // hoe ver de camera achter je kan staan: zoek precies waar de lijn iets raakt (dunne palen tellen niet mee)
  const wens = lerp(cam.afstand, 4.2, z);
  const vrijLangs = (rx, ry, rz) => {
    const vast_ = s => puntVast(camDoel.x - rx * s, camDoel.y - ry * s - 0.35, camDoel.z - rz * s, 0.9);
    for (let s = 0.5; s <= wens; s += 0.3)
      if (vast_(s)) {
        let a = s - 0.3,
          b = s;
        for (let i = 0; i < 5; i++) {
          const m = (a + b) / 2;
          if (vast_(m)) b = m;
          else a = m;
        }
        return Math.max(0.9, a - 0.45);
      }
    return wens;
  };
  let vrij = vrijLangs(camRicht.x, camRicht.y, camRicht.z);
  // voelsprieten links en rechts: komt er een muur aan terwijl je draait, dan schuift de camera al een stukje naar je toe voordat hij erin zou zitten
  for (const [hoek, ruimte] of [
    [0.22, 0.9],
    [-0.22, 0.9],
    [0.45, 1.9],
    [-0.45, 1.9],
  ]) {
    const c = Math.cos(hoek),
      sn = Math.sin(hoek);
    vrij = Math.min(vrij, vrijLangs(camRicht.x * c - camRicht.z * sn, camRicht.y, camRicht.x * sn + camRicht.z * c) + ruimte);
  }
  // rustig bewegen in plaats van springen: vlot naar je toe als er iets tussen komt, langzaam weer terug. Dat voorkomt het hakkelen langs muren.
  if (dt <= 0 || camAfst == null) camAfst = vrij;
  else if (vrij < camAfst)
    camAfst = Math.min(lerp(camAfst, vrij, Math.min(1, dt * 11)), vrijLangs(camRicht.x, camRicht.y, camRicht.z) + 0.25);
  else camAfst = lerp(camAfst, vrij, Math.min(1, dt * 2.2));
  const afst = camAfst;
  camera.position.copy(camDoel).addScaledVector(camRicht, -afst);
  if (schud > 0) {
    schud -= dt;
    camera.position.x += rnd(-1, 1) * schud * 0.8;
    camera.position.y += rnd(-1, 1) * schud * 0.8;
  }
  tmp.copy(camDoel).addScaledVector(camRicht, 30);
  camera.lookAt(tmp);
  const fov = (camera.aspect < 1 ? 64 : 55) * lerp(1, 0.68, z);
  if (Math.abs(camera.fov - fov) > 0.1) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.updateMatrixWorld();
}

let camAfst = null; // de afstand van de camera zoals die nu is, schuift rustig naar wat vrij is
export const cameraNu = () => {
  werkCamera(0);
}; // na een sprong naar een andere plek: de camera meteen mee, ook als het spel stilstaat
