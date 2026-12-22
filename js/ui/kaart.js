// De kaart.

import { HEX, TAU, klem } from '../basis.js';
import { hoogte } from '../wereld/land.js';
import { LAND, WERELD, P, WEGEN } from '../plekken.js';
import { G } from '../staat.js';
import { groei, vlotPlek, opSchild } from '../schildpad.js';
import { toon, kaartEl, meldScherm } from './scherm.js';

// ------------------------------------------------------------------ kaart
export let kaartBeeld = null;
export function maakKaartBeeld() {
  const n = 360,
    cv = document.createElement('canvas');
  cv.width = cv.height = n;
  const g = cv.getContext('2d'),
    img = g.createImageData(n, n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * 2 * WERELD - WERELD,
        z = ((j + 0.5) / n) * 2 * WERELD - WERELD,
        h = hoogte(x, z),
        zo = LAND;
      let kl = h < -0.3 ? 0x0061e0 : opSchild(x, z) && h < 2.5 ? 0xb8935f : h < 0.9 ? zo.strand : zo.gras[(i + j) % 2];
      const sch = h < -0.3 ? 1 : klem(1 + (hoogte(x - 3, z - 3) - h) * 0.06, 0.72, 1.18),
        o = (j * n + i) * 4;
      img.data[o] = Math.min(255, ((kl >> 16) & 255) * sch);
      img.data[o + 1] = Math.min(255, ((kl >> 8) & 255) * sch);
      img.data[o + 2] = Math.min(255, (kl & 255) * sch);
      img.data[o + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  g.strokeStyle = '#f6e7b0';
  g.lineWidth = 1.6;
  g.lineJoin = 'round';
  // wegen in kleine stukjes, alleen waar land is (rond Bottopia is de rest zee)
  const kp = v => ((v + WERELD) / (2 * WERELD)) * n;
  for (const w of WEGEN)
    for (let i = 0; i < w.length - 1; i++) {
      const [ax, az] = w[i],
        [bx, bz] = w[i + 1],
        st = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3));
      for (let k = 0; k < st; k++) {
        const x1 = ax + ((bx - ax) * k) / st,
          z1 = az + ((bz - az) * k) / st,
          x2 = ax + ((bx - ax) * (k + 1)) / st,
          z2 = az + ((bz - az) * (k + 1)) / st;
        if (hoogte(x1, z1) < 0.5 || hoogte(x2, z2) < 0.5) continue;
        g.beginPath();
        g.moveTo(kp(x1), kp(z1));
        g.lineTo(kp(x2), kp(z2));
        g.stroke();
      }
    }
  kaartBeeld = cv;
}
// de kaart van Bottopia: het eiland op de schildpad van dichtbij, met de vlotten en de vaste plekken
function kaartBottopia() {
  const k = kaartEl();
  k.innerHTML = `<h1>KAART VAN BOTTOPIA</h1><canvas id="grotekaart" width="900" height="900"></canvas><div class="legenda"><span><i style="background:var(--mint)"></i>jij</span><span><i style="background:var(--zon)"></i>missiebord</span><span><i style="background:#b8935f"></i>vlot</span></div>`;
  toon('kaart', k);
  const cv = k.querySelector('canvas'),
    g = cv.getContext('2d'),
    n = 900,
    D = P.dorp,
    V = 42 + 3 * groei() + 46,
    pps = 360 / (2 * WERELD);
  const nk = (x, z) => [((x - D[0] + V) / (2 * V)) * n, ((z - D[1] + V) / (2 * V)) * n],
    sch = n / (2 * V);
  g.fillStyle = '#0061e0';
  g.fillRect(0, 0, n, n);
  g.imageSmoothingEnabled = false;
  g.drawImage(kaartBeeld, (D[0] - V + WERELD) * pps, (D[1] - V + WERELD) * pps, 2 * V * pps, 2 * V * pps, 0, 0, n, n);
  const tekst = (t, x, y, kl = HEX.CREAM, maat = 22) => {
    g.font = `700 ${maat}px Fredoka, sans-serif`;
    g.textAlign = 'center';
    g.lineJoin = 'round';
    g.lineWidth = maat / 4;
    g.strokeStyle = HEX.INK;
    g.strokeText(t, x, y);
    g.fillStyle = kl;
    g.fillText(t, x, y);
  };
  for (const [naam, label] of [
    ['plankW', ''],
    ['plankO', ''],
    ['boerderij', 'Boerderijvlot'],
    ['steiger', 'Visvlot'],
  ]) {
    const v = vlotPlek(naam),
      [x, y] = nk(v.x - v.w / 2, v.z - v.d / 2);
    g.fillStyle = label ? '#b8935f' : '#8a6f4d';
    g.strokeStyle = HEX.INK;
    g.lineWidth = 3;
    g.fillRect(x, y, v.w * sch, v.d * sch);
    g.strokeRect(x, y, v.w * sch, v.d * sch);
    if (label) tekst(label, x + (v.w * sch) / 2, y + v.d * sch + 26);
  }
  {
    const [x, y] = nk(D[0] + 5, D[1] + 9);
    g.beginPath();
    g.arc(x, y, 10, 0, TAU);
    g.fillStyle = HEX.ZON;
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = HEX.INK;
    g.stroke();
    tekst('Missiebord', x, y + 32);
  }
  {
    const [x, y] = nk(P.oefenveld[0], P.oefenveld[1] + 2);
    tekst('Oefenveld', x, y);
  }
  {
    const [x, y] = nk(D[0], D[1] - V + 14);
    tekst('kop van de schildpad', x, y, '#8fe3b8', 20);
  }
  const sp = G.speler,
    [px, pz] = G.kerker ? nk(D[0], D[1]) : nk(sp.pos.x, sp.pos.z);
  g.save();
  g.translate(px, pz);
  g.rotate(-G.cam.yaw + Math.PI);
  g.beginPath();
  g.moveTo(0, -17);
  g.lineTo(12, 13);
  g.lineTo(0, 6);
  g.lineTo(-12, 13);
  g.closePath();
  g.fillStyle = HEX.MINT;
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = HEX.INK;
  g.stroke();
  g.restore();
  k.querySelector('.legenda').insertAdjacentHTML(
    'afterend',
    `<div class="kaartquests"><span>${G.kerker ? 'Je bent op expeditie. De schildpad wacht op je.' : 'Het eiland groeit met elke bewoner en elk niveau van het stadhuis.'}</span></div>`,
  );
}
export const kaartScherm = kaartBottopia;

meldScherm('kaart', kaartScherm);
