// Hoe een monster eruitziet: zijn plaatje, hoogte en de tekening elk beeldje.

import { REACTIES } from '../inhoud/reacties.js';
import { THREE } from '../render.js';
import { TAU, hoekVerschil, HEX } from '../basis.js';
import { grond } from '../wereld/botsing.js';
import { G } from '../staat.js';
import { MONSTERS } from '../inhoud/monsters/index.js';

// ------------------------------------------------------------------ plaatjes: per soort en stand één keer getekend
const cache = new Map();
export function houdingVan(stand, fase, groot) {
  const p = { loop: 0, adem: 0.2, aanval: 0, pijn: 0, lw: groot ? 5 : 6, fase },
    [soort, nr] = stand.split(':');
  if (soort === 'adem') p.adem = [0.2, 0.7][+nr];
  if (soort === 'loop') p.loop = [0.01, 0.25, 0.5, 0.75][+nr];
  if (soort === 'aanval') p.aanval = [0.2, 0.5, 0.8][+nr];
  if (soort === 'pijn') p.pijn = 1;
  return p;
}
export function beeld(soort, rug, stand, fase, groot) {
  const sleutel = `${soort}|${rug ? 1 : 0}|${stand}|${fase}`;
  let tex = cache.get(sleutel);
  if (tex) return tex;
  const maat = groot ? 448 : 256,
    cv = document.createElement('canvas');
  cv.width = cv.height = maat;
  const g = cv.getContext('2d');
  g.scale(maat / 256, maat / 256);
  const p = { ...houdingVan(stand, fase, groot), rug };
  const m = MONSTERS[soort].tekening;
  try {
    if (m) m.teken(g, p);
    else nood(g, soort);
  } catch (e) {
    nood(g, soort);
  }
  tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  cache.set(sleutel, tex);
  return tex;
}
function nood(g, soort) {
  // staat het plaatje er nog niet: een bolletje met ogen
  g.fillStyle = HEX.INK;
  g.beginPath();
  g.ellipse(128, 170, 78, 76, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#9a6bff';
  g.beginPath();
  g.ellipse(128, 170, 70, 68, 0, 0, TAU);
  g.fill();
  g.fillStyle = HEX.CREAM;
  for (const x of [100, 156]) {
    g.beginPath();
    g.arc(x, 156, 14, 0, TAU);
    g.fill();
  }
  g.fillStyle = HEX.INK;
  for (const x of [102, 158]) {
    g.beginPath();
    g.arc(x, 158, 6, 0, TAU);
    g.fill();
  }
}

// ------------------------------------------------------------------ een vijand maken en weghalen
// hoe hoog een monster getekend is, in meters (de bovenkant van het plaatje, niet de opgegeven hoogte): daar hangen naamplaatjes aan en daar
// mikt de richthulp op. Of een schot echt raakt staat in raakbeeld.js. Wordt per tekening één keer gemeten.
const zichtCache = {};
export function zichtHoogte(plaatje, m) {
  if (zichtCache[plaatje]) return zichtCache[plaatje];
  let h = m.h * 0.75;
  try {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.scale(0.5, 0.5);
    m.teken(g, { loop: 0, adem: 0.2, aanval: 0, pijn: 0, rug: false, lw: 6, fase: 0 });
    const px = g.getImageData(0, 0, 128, 128).data;
    let top = -1;
    for (let y = 0; y < 128 && top < 0; y++)
      for (let x = 0; x < 128; x += 2)
        if (px[(y * 128 + x) * 4 + 3] > 40) {
          top = y;
          break;
        }
    if (top >= 0 && top < 118) h = ((120 - top) / 128) * m.h;
  } catch (e) {
    /* geen tekening: dan de schatting */
  }
  return (zichtCache[plaatje] = h);
}
export function tekenVijand(v, dt, loopt) {
  const cam = G.camPos,
    def = v.def;
  if (loopt) v.loop = (v.loop + dt * Math.max(1.2, def.snel * 0.33)) % 1;
  const naarCam = Math.atan2(cam.x - v.pos.x, cam.z - v.pos.z),
    dh = hoekVerschil(v.richting, naarCam),
    rug = Math.cos(dh) < -0.25;
  let stand = 'adem:' + (Math.floor(G.tijd * 1.6 + v.loop * 7) % 2);
  if (v.pijnT > 0) stand = 'pijn:0';
  else if (v.staat === 'aanval' && v.aanval) {
    const u = v.aanval.t / (v.aanval.a.wind + 0.3);
    stand = 'aanval:' + (u < 0.75 ? 0 : u < 1.05 ? 1 : 2);
  } else if (loopt) stand = 'loop:' + Math.floor(v.loop * 4);
  const fase = def.reactie ? (REACTIES[def.reactie].fase?.(v, G.tijd) ?? 0) : def.baas ? v.fase : 0,
    groot = def.baas || def.elite,
    tex = beeld(v.plaatje, rug, stand, fase, groot);
  v.beeld = { soort: v.plaatje, rug, houding: houdingVan(stand, fase, groot) }; // wat je nu ziet: daar telt een schot op (raakbeeld.js)
  if (v.sp.material.map !== tex) v.sp.material.map = tex;
  const kant = -Math.sin(dh) * (rug ? -1 : 1) >= 0 ? 1 : -1;
  v.popT -= dt;
  const pop = v.popT > 0 ? v.popT / 0.16 : 0;
  if (!v.dood) v.sp.scale.set(v.b * kant * (1 + 0.14 * pop), v.h * (1 - 0.12 * pop), 1);
  v.sp.position.copy(v.pos);
  if (v.zakT > 0) v.sp.position.y += v.zakT * v.zakT * 9; // een spin zakt aan zijn draad van het plafond
  v.sp.material.color.setHex(
    v.pijnT > 0.1
      ? 0xff9090
      : v.bevroren > 0
        ? 0x9fd0ff
        : v.verdoofd > 0
          ? 0xfff7a8
          : v.merk > 0
            ? 0xfff069
            : v.gif?.t > 0
              ? 0xc4f0a8
              : v.brand?.t > 0
                ? 0xffc890
                : 0xffffff,
  );
  const gy = def.vlieg ? grond(v.pos.x, v.pos.z, v.pos.y + 0.5, 1).y : v.pos.y;
  v.schaduw.position.set(v.pos.x, gy + 0.07, v.pos.z);
}
