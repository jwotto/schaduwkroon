// Water, wolken en licht, en wat er elk beeldje in de wereld gebeurt.

import { THREE, scene, verf, samen, bol, uniforms, ZICHT, grof } from '../render.js';
import { K, klem, zaad } from '../basis.js';
import { LAND, VIJVERS } from '../plekken.js';
import { CEL, STUK, STUKKEN, KERKER_X } from './land.js';
import { bewegers } from './botsing.js';
import { stukken, stukSleutel, stukVan, los, bouwLos, bouwStuk } from './stukken.js';

uniforms.uZone.value.set(LAND.c[0], LAND.c[1], LAND.R);

// ------------------------------------------------------------------ water en lucht
const water = new THREE.Mesh(
  new THREE.PlaneGeometry(1500, 1500).rotateX(-Math.PI / 2),
  new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uA: { value: new THREE.Color(K.BLAUW) }, uB: { value: new THREE.Color(0x3f8cf0) } },
    vertexShader:
      'varying vec2 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 vW; uniform float uT; uniform vec3 uA; uniform vec3 uB;
    void main() { float g = sin(vW.y * 0.55 + sin(vW.x * 0.16 + uT * 0.6) * 2.2 + uT * 0.9); gl_FragColor = vec4(g > 0.93 ? uB : uA, 1.0);
    #include <colorspace_fragment>
    }`,
  }),
);
water.position.y = -0.35;
scene.add(water);
export function maakVijvers() {
  for (const v of VIJVERS) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(v.r * 0.93, 22).rotateX(-Math.PI / 2), water.material);
    m.position.set(v.p[0], v.waterY, v.p[1]);
    scene.add(m);
  }
}
const wolken = new THREE.Group();
scene.add(wolken);
{
  const r = zaad(77),
    wolk = () =>
      samen([0, 1, 2].map(i => verf(bol(7 + r() * 5, 1, i * 9 - 9, r() * 3, r() * 4).scale(1.3, 0.55, 1), K.CREAM, true)));
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(wolk(), new THREE.MeshBasicMaterial({ vertexColors: true }));
    m.position.set((r() - 0.5) * 700, 95 + r() * 40, (r() - 0.5) * 700);
    m.userData.v = 1 + r() * 2;
    wolken.add(m);
  }
}
const luchtDoel = new THREE.Color(),
  GRIJS = new THREE.Color(0x8d93a6);
export const grijs = [0]; // hoe grauw de stad is (1 = helemaal); de echte waarde schuift er rustig naartoe
export let zichtFactor = grof ? 0.72 : 1;

// elke beeldje: stukken land bouwen/tonen, lucht kleuren, platforms bewegen
let bouwBeurt = 0;
export function werkWereld(cam, speler, dt, tijd, kerkerLucht) {
  if (los.length) bouwLos(); // losse kerkeronderdelen (platforms, balken, stekelplaten, fakkels) in één keer tekenen
  const [ci, cj] = stukVan(cam.x, cam.z),
    bereik = Math.ceil((ZICHT.ver * zichtFactor) / (STUK * CEL)) + 1;
  let gebouwd = 0;
  for (const st of stukken.values()) {
    const zicht = Math.hypot(st.x - cam.x, st.z - cam.z) < ZICHT.ver * zichtFactor + STUK * CEL * 0.75;
    if (st.grond) st.grond.visible = zicht;
    if (st.spul) st.spul.visible = zicht;
    if (st.groen) st.groen.visible = zicht;
  }
  if (cam.x < KERKER_X)
    for (let ring = 0; ring <= bereik && gebouwd < (bouwBeurt ? 1 : 99); ring++)
      for (let a = -ring; a <= ring && gebouwd < (bouwBeurt ? 1 : 99); a++)
        for (const [di, dj] of ring
          ? [
              [a, -ring],
              [a, ring],
              [-ring, a],
              [ring, a],
            ]
          : [[0, 0]]) {
          const i = ci + di,
            j = cj + dj;
          if (i < 0 || j < 0 || i >= STUKKEN || j >= STUKKEN) continue;
          const st = stukken.get(stukSleutel(i, j));
          if (!st || !st.klaar) {
            bouwStuk(i, j);
            gebouwd++;
            if (bouwBeurt && gebouwd) break;
          }
        }
  bouwBeurt = 1;
  uniforms.uVer.value.set(ZICHT.dichtbij * zichtFactor, ZICHT.ver * zichtFactor);
  water.material.uniforms.uT.value = tijd;
  water.position.x = Math.round(cam.x / 50) * 50;
  water.position.z = Math.round(cam.z / 50) * 50;
  water.visible = cam.x < KERKER_X;
  for (const w of wolken.children) {
    w.position.x += w.userData.v * dt;
    if (w.position.x > 400) w.position.x = -400;
  }
  wolken.visible = cam.x < KERKER_X;
  // lucht: kleur van het gebied, grijzer zolang het verstomd is
  uniforms.uGrijs.value += klem(grijs[0] - uniforms.uGrijs.value, -dt * 0.4, dt * 0.4);
  luchtDoel.setHex(kerkerLucht ?? LAND.lucht);
  if (kerkerLucht == null) luchtDoel.lerp(GRIJS, uniforms.uGrijs.value * 0.6);
  scene.background.lerp(luchtDoel, Math.min(1, dt * 1.6));
  for (const b of bewegers) if (b.werk) b.werk(b, tijd, dt);
}
