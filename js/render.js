// Tekenen: renderer, camera, het ene materiaal met inktrand, en hulpjes om vormen te bouwen.
// Zelfde aanpak als Botto werkt zich omhoog: geen lampen, vlakschaduw in de vertexkleuren, inktrand als
// binnenstebuiten-kopie die een vast aantal schermpixels naar buiten wordt geduwd.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, klem, tint } from './basis.js';

export const grof = matchMedia('(pointer:coarse)').matches;
export const renderer = new THREE.WebGLRenderer({ antialias: !grof, powerPreference: 'high-performance' });
const PR_MAX = Math.min(devicePixelRatio, grof ? 1.5 : 2),
  PR_MIN = Math.min(1, PR_MAX) * 0.6;
let prNu = PR_MAX,
  fEma = 1 / 60,
  fT = 0,
  goedT = 0;
renderer.setPixelRatio(PR_MAX);
export const scene = new THREE.Scene();
scene.background = new THREE.Color(K.BLAUW);
export const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.4, 420);
export const ZICHT = { dichtbij: 150, ver: 205 }; // vanaf hier lost de wereld in stippels op in de lucht

const DIK = 1.5;
const DITHER = `
float bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float dither() { return bayer4(floor(gl_FragCoord.xy / 3.0)) + 0.03125; }`;
export const uniforms = {
  uDik: { value: DIK },
  uRes: { value: new THREE.Vector2(1, 1) },
  uVer: { value: new THREE.Vector2(ZICHT.dichtbij, ZICHT.ver) },
  uZone: { value: new THREE.Vector3(0, 0, 1) },
  uGrijs: { value: 0 },
}; // uGrijs: hoe grauw de stad nog is (alleen rond het eiland, niet in de kerkers)

function metVerte(sh) {
  // in de verte oplossen in een pixelpatroon (nooit half doorzichtig)
  sh.uniforms.uVer = uniforms.uVer;
  sh.uniforms.uZone = uniforms.uZone;
  sh.uniforms.uGrijs = uniforms.uGrijs;
  sh.vertexShader =
    'varying float vVer;\nvarying float vGrijs;\nuniform vec3 uZone;\nuniform float uGrijs;\n' +
    sh.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
  vVer = -mvPosition.z;
  { vec4 wp4 = modelMatrix * vec4(transformed, 1.0); vGrijs = distance(wp4.xz, uZone.xy) / uZone.z < 2.0 ? uGrijs : 0.0; }`,
    );
  sh.fragmentShader =
    'varying float vVer;\nvarying float vGrijs;\nuniform vec2 uVer;\n' +
    DITHER +
    '\n' +
    sh.fragmentShader
      .replace('void main() {', 'void main() {\n  if (vVer > uVer.x && dither() < (vVer - uVer.x) / (uVer.y - uVer.x)) discard;')
      .replace(
        '#include <tonemapping_fragment>',
        `{ float l = dot(gl_FragColor.rgb, vec3(0.3, 0.55, 0.15)); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(l * 0.85 + 0.06), vGrijs * 0.85); }
  #include <tonemapping_fragment>`,
      );
}
// alles met een inktrand
export const MAT = new THREE.MeshBasicMaterial({
  vertexColors: true,
  polygonOffset: true,
  polygonOffsetFactor: 1,
  polygonOffsetUnits: 1,
});
MAT.onBeforeCompile = sh => {
  metVerte(sh);
  // alleen wat tegen de camera aan zit (een boomkruin) lost op. Vloeren en muren blijven dicht: door een vloer heen kijken wil je nooit
  sh.fragmentShader = sh.fragmentShader.replace(
    'void main() {',
    'void main() {\n  if (vVer < 1.6 && dither() > (vVer - 0.6)) discard;',
  );
  sh.uniforms.uDik = uniforms.uDik;
  sh.uniforms.uRes = uniforms.uRes;
  sh.vertexShader =
    'attribute vec3 rn;\nuniform float uDik;\nuniform vec2 uRes;\n' +
    sh.vertexShader.replace(
      'vVer = -mvPosition.z;',
      `vVer = -mvPosition.z;
  float rl = length(rn);
  if (rl > 0.0) {
    vec4 c2 = projectionMatrix * modelViewMatrix * vec4(transformed + rn / rl * 0.05, 1.0);
    vec2 d = (c2.xy / c2.w - gl_Position.xy / gl_Position.w) * uRes;
    // de rand is in de wereld ongeveer 5 cm dik, net als de inktlijn van de platte plaatjes: dichtbij dus dik, ver weg nooit dunner dan een haarlijn
    float pxDik = clamp(0.05 * projectionMatrix[1][1] * uRes.y * 0.5 / max(gl_Position.w, 0.1), uDik * 0.8, uDik * 4.5);
    if (dot(d, d) > 1e-12) gl_Position.xy += normalize(d) / uRes * 2.0 * pxDik * rl * 0.5 * gl_Position.w;
  }`,
    );
};
MAT.customProgramCacheKey = () => 'inkt';
// de grond: geen inktrand
export const MAT_GROND = new THREE.MeshBasicMaterial({ vertexColors: true });
MAT_GROND.onBeforeCompile = metVerte;
MAT_GROND.customProgramCacheKey = () => 'grond';
// half zichtbaar met een pixelpatroon (schaduwen, waarschuwcirkels)
export function ditherMat(kleur, a) {
  const m = new THREE.MeshBasicMaterial({
    color: kleur,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const u = { value: a };
  m.userData.dither = u;
  m.onBeforeCompile = sh => {
    sh.uniforms.uDA = u;
    sh.fragmentShader =
      'uniform float uDA;\n' +
      DITHER +
      '\n' +
      sh.fragmentShader.replace('void main() {', 'void main() {\n  if (dither() > uDA) discard;');
  };
  m.customProgramCacheKey = () => 'dither';
  return m;
}

export function maat() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 64 : 55;
  camera.updateProjectionMatrix();
  const pr = renderer.getPixelRatio();
  uniforms.uRes.value.set(innerWidth * pr, innerHeight * pr);
  uniforms.uDik.value = DIK * klem(Math.min(innerWidth, innerHeight) / 820, 0.6, 1.6) * pr;
}
addEventListener('resize', maat);
maat();
// zelfregelende scherpte: haalt het apparaat geen 45 beelden per seconde, dan met minder pixels tekenen
export function stuurKwaliteit(ruw) {
  if (ruw > 0.5) return;
  fEma += (ruw - fEma) * 0.05;
  fT += ruw;
  if (fT < 1) return;
  fT = 0;
  let nieuw = prNu;
  if (fEma > 1 / 42) {
    nieuw = Math.max(PR_MIN, prNu * 0.85);
    goedT = 0;
  } else if (fEma < 1 / 56) {
    goedT += 1;
    if (goedT >= 8) {
      nieuw = Math.min(PR_MAX, prNu + 0.15);
      goedT = 0;
    }
  } else goedT = 0;
  if (Math.abs(nieuw - prNu) > 0.01) {
    prNu = nieuw;
    renderer.setPixelRatio(prNu);
    maat();
  }
}
export const fps = () => Math.round(1 / fEma);

// ------------------------------------------------------------------ vormen bouwen
const LICHT = new THREE.Vector3(0.45, 0.75, 0.5).normalize();
const tc = new THREE.Color(),
  va = new THREE.Vector3(),
  vb = new THREE.Vector3(),
  vc = new THREE.Vector3(),
  vn = new THREE.Vector3();
function schoon(g) {
  g = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'color' && k !== 'rn') g.deleteAttribute(k);
  return g;
}
// schaduwtrap per vlak (PS1-stijl): boven licht, zijkanten in twee tinten, onder donker
export function schaduw(ny, nx, nz) {
  const d = nx * LICHT.x + ny * LICHT.y + nz * LICHT.z;
  return d > 0.72 ? 1 : d > 0.35 ? 0.9 : d > 0 ? 0.8 : d > -0.4 ? 0.7 : 0.6;
}
// kleur per driehoek: f is een kleur of een functie (driehoeknummer, middelpunt, normaal) => kleur; vlak = zonder schaduwtrap
export function verf(g, f, vlak = false) {
  g = schoon(g);
  const p = g.attributes.position.array,
    n = p.length / 3,
    c = new Float32Array(n * 3),
    m = new THREE.Vector3();
  for (let t = 0; t < n / 3; t++) {
    const i = t * 9;
    va.fromArray(p, i);
    vb.fromArray(p, i + 3);
    vc.fromArray(p, i + 6);
    vn.subVectors(vb, va).cross(vc.sub(va)).normalize();
    m.set((p[i] + p[i + 3] + p[i + 6]) / 3, (p[i + 1] + p[i + 4] + p[i + 7]) / 3, (p[i + 2] + p[i + 5] + p[i + 8]) / 3);
    const kl = typeof f === 'function' ? f(t, m, vn) : f;
    tc.setHex(vlak ? kl : tint(kl, schaduw(vn.y, vn.x, vn.z)));
    for (let k = 0; k < 3; k++) c.set([tc.r, tc.g, tc.b], (t * 3 + k) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  if (!g.attributes.rn) g.setAttribute('rn', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  return g;
}
function keer(g) {
  for (const a of Object.values(g.attributes)) {
    const s = a.itemSize,
      arr = a.array;
    for (let t = 0; t < a.count; t += 3)
      for (let k = 0; k < s; k++) {
        const x = arr[(t + 1) * s + k];
        arr[(t + 1) * s + k] = arr[(t + 2) * s + k];
        arr[(t + 2) * s + k] = x;
      }
  }
  return g;
}
// inktrand: zelfde vorm binnenstebuiten, met gladde normalen als duwrichting
export function rand_(g, f = 2) {
  g = verf(g, K.INK, true);
  const p = g.attributes.position.array,
    n = p.length / 3,
    som = new Map();
  const sleutel = i => `${Math.round(p[i * 3] * 200)},${Math.round(p[i * 3 + 1] * 200)},${Math.round(p[i * 3 + 2] * 200)}`;
  for (let t = 0; t < n; t += 3) {
    va.fromArray(p, t * 3);
    vb.fromArray(p, t * 3 + 3);
    vc.fromArray(p, t * 3 + 6);
    vn.subVectors(vb, va).cross(vc.sub(va)).normalize();
    for (let k = 0; k < 3; k++) {
      const s = sleutel(t + k);
      const v = som.get(s) || new THREE.Vector3();
      v.add(vn);
      som.set(s, v);
    }
  }
  const rn = g.attributes.rn.array;
  for (let i = 0; i < n; i++) {
    const v = som.get(sleutel(i)).clone().normalize().multiplyScalar(f);
    rn.set([v.x, v.y, v.z], i * 3);
  }
  return keer(g);
}
export const samen = l => mergeGeometries(l);
// een vorm met kleur én inktrand (lijst van [geometrie, kleur of functie, randdikte?])
export function vorm(delen) {
  const uit = [];
  for (const [g, kl, dik] of delen) {
    uit.push(verf(g.clone(), kl));
    if (dik !== 0) uit.push(rand_(g, dik ?? 2));
  }
  return samen(uit);
}
export const doos = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
export const cil = (r1, r2, h, n = 7, x = 0, y = 0, z = 0) => new THREE.CylinderGeometry(r1, r2, h, n).translate(x, y + h / 2, z);
export const kegel = (r, h, n = 6, x = 0, y = 0, z = 0) => new THREE.ConeGeometry(r, h, n).translate(x, y + h / 2, z);
export const bol = (r, det = 1, x = 0, y = 0, z = 0) => new THREE.IcosahedronGeometry(r, det).translate(x, y, z);

// een recht prisma (een veelhoek van [x, z]-punten, van y0 tot y1), voor schuine muren
export function prisma(pt, y0, y1) {
  const n = pt.length,
    pos = [],
    cx = pt.reduce((a, p) => a + p[0], 0) / n,
    cz = pt.reduce((a, p) => a + p[1], 0) / n,
    cy = (y0 + y1) / 2;
  const drie = (a, b, c_) => {
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = c_[0] - a[0],
      vy = c_[1] - a[1],
      vz = c_[2] - a[2],
      nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    const naarBuiten =
      nx * ((a[0] + b[0] + c_[0]) / 3 - cx) + ny * ((a[1] + b[1] + c_[1]) / 3 - cy) + nz * ((a[2] + b[2] + c_[2]) / 3 - cz) > 0;
    pos.push(...a, ...(naarBuiten ? b : c_), ...(naarBuiten ? c_ : b));
  };
  for (let i = 1; i < n - 1; i++) {
    drie([pt[0][0], y1, pt[0][1]], [pt[i][0], y1, pt[i][1]], [pt[i + 1][0], y1, pt[i + 1][1]]);
    drie([pt[0][0], y0, pt[0][1]], [pt[i][0], y0, pt[i][1]], [pt[i + 1][0], y0, pt[i + 1][1]]);
  }
  for (let i = 0; i < n; i++) {
    const a = pt[i],
      b = pt[(i + 1) % n];
    drie([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]]);
    drie([a[0], y0, a[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  return g;
}

// plaatje op een canvas dat in de wereld naar de camera kijkt
// Een plat plaatje staat rechtop naar de camera gedraaid, dus de onderkant zou een stukje in de vloer steken. Daarom telt het voor de diepte
// een halve meter dichterbij: voeten staan zo altijd bovenop de vloer
export function opVloer(mat) {
  mat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace(
      'gl_Position = projectionMatrix * mvPosition;',
      `gl_Position = projectionMatrix * mvPosition;
  { vec4 v = projectionMatrix * (mvPosition + vec4(0.0, 0.0, min(0.5, -mvPosition.z * 0.3), 0.0)); gl_Position.z = v.z / v.w * gl_Position.w; }`,
    );
  };
  mat.customProgramCacheKey = () => 'opvloer';
  return mat;
}
export function maakPlaatje(w, h, breed, hoog, voetY) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  const sp = new THREE.Sprite(opVloer(new THREE.SpriteMaterial({ map: tex, alphaTest: 0.4, side: THREE.DoubleSide })));
  sp.center.set(0.5, 1 - voetY / h);
  sp.scale.set(breed, hoog, 1);
  return { cv, g: cv.getContext('2d'), tex, sp };
}
export const schaduwGeo = new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2);
export const schaduwMat = ditherMat(K.INK, 0.5);
export { THREE };
