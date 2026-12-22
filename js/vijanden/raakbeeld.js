// Raakt een schot het monster zoals je het ziet? Per plaatje wordt één keer onthouden waar het monster zit en waar zijn kop zit.
import { MONSTERS } from '../inhoud/monsters/index.js';
import { zetKopMeter } from '../inhoud/monsters/verf.js';
import { camera, THREE } from '../render.js';

const N = 128, // het plaatje van 256 op halve grootte
  VOET = 245 / 256, // daar staat het monster op de vloer (zie maken.js)
  cache = new Map();
// o: { soort, rug, houding } zoals beeld.js het tekent. Geeft { lijf, kop }: per punt 1 of 0
export function raakbeeld({ soort, rug, houding }) {
  const sleutel = soort + JSON.stringify([!!rug, houding]);
  if (cache.has(sleutel)) return cache.get(sleutel);
  const cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const g = cv.getContext('2d', { willReadFrequently: true }),
    foto = () => g.getImageData(0, 0, N, N).data,
    kop = new Uint8Array(N * N),
    lijf = new Uint8Array(N * N);
  let voor = null,
    na = null,
    gewezen = null; // met kopRond aangewezen
  g.scale(N / 256, N / 256);
  zetKopMeter({
    voor: () => (voor = foto()),
    na() {
      na = foto();
      for (let i = 0; i < N * N; i++)
        if ([0, 1, 2, 3].some(k => Math.abs(na[i * 4 + k] - voor[i * 4 + k]) > 8) && na[i * 4 + 3] > 100) kop[i] = 1;
    },
    rond(van, x, y, rx, ry) {
      if (!gewezen) {
        gewezen = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        gewezen.canvas.width = gewezen.canvas.height = N;
      }
      gewezen.setTransform(van.getTransform());
      gewezen.beginPath();
      gewezen.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      gewezen.fill();
    },
  });
  try {
    MONSTERS[soort].tekening?.teken(g, { ...houding, rug });
  } finally {
    zetKopMeter(null);
  }
  const eind = foto();
  let boven = N,
    onder = 0;
  for (let i = 0; i < N * N; i++) {
    if (eind[i * 4 + 3] > 100) {
      lijf[i] = 1;
      boven = Math.min(boven, (i / N) | 0);
      onder = Math.max(onder, (i / N) | 0);
    }
    // wat er na de kop overheen is getekend (een arm, een schild) hoort niet meer bij de kop
    if (kop[i] && [0, 1, 2].some(k => Math.abs(eind[i * 4 + k] - na[i * 4 + k]) > 8)) kop[i] = 0;
  }
  if (gewezen) {
    const px = gewezen.getImageData(0, 0, N, N).data;
    for (let i = 0; i < N * N; i++) if (px[i * 4 + 3] > 100 && lijf[i]) kop[i] = 1;
  } else if (!na)
    // geen kop aangewezen (een slijm, een oven): dan het bovenste deel van zijn lijf
    for (let i = 0; i < N * N; i++) kop[i] = lijf[i] && ((i / N) | 0) < boven + (onder - boven) * 0.42 ? 1 : 0;
  const uit = { lijf, kop };
  cache.set(sleutel, uit);
  return uit;
}
const bij = (vlak, x, y, rx, ry) => {
  for (let j = Math.floor(y - ry); j <= Math.ceil(y + ry); j++)
    for (let i = Math.floor(x - rx); i <= Math.ceil(x + rx); i++)
      if (i >= 0 && j >= 0 && i < N && j < N && vlak[j * N + i] && ((i - x) / (rx + 0.5)) ** 2 + ((j - y) / (ry + 0.5)) ** 2 <= 1)
        return true;
  return false;
};
const rechts = new THREE.Vector3(),
  op = new THREE.Vector3(),
  uitBeeld = new THREE.Vector3(),
  plek = new THREE.Vector3();
// een schot op plek p met snelheid r komt bij monster v aan. Geeft 'kop', 'lijf' of null (ernaast of erover)
export function watRaakt(v, p, r, ruim) {
  camera.matrixWorld.extractBasis(rechts, op, uitBeeld);
  plek.copy(p).sub(v.sp.position);
  // naar het vlak van het plaatje: daar ging het kruisje ook doorheen
  const recht = r.dot(uitBeeld) / r.length();
  if (Math.abs(recht) > 0.35) plek.addScaledVector(r, -plek.dot(uitBeeld) / r.dot(uitBeeld));
  const { x: b, y: h } = v.sp.scale,
    x = (plek.dot(rechts) / b + 0.5) * N,
    y = (VOET - plek.dot(op) / h) * N,
    pm = N / Math.abs(b),
    ph = N / h,
    { kop, lijf } = raakbeeld(v.beeld);
  if (bij(kop, x, y, 0.07 * pm, 0.07 * ph)) return 'kop';
  if (bij(lijf, x, y, ruim * pm, ruim * ph)) return 'lijf';
  // de kern van het lijf is altijd raak, ook als je net tussen zijn benen door schiet
  const uitMidden = Math.abs(plek.dot(rechts)),
    hoogte = plek.dot(op);
  return uitMidden < v.def.r * (v.schaal || 1) * 0.8 && hoogte > -0.4 && hoogte < (v.zichtH || v.def.hoog) * 0.55 ? 'lijf' : null;
}
