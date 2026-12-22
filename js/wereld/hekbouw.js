// Een kamer als los eiland: een hekje langs de rand in plaats van hoge muren, en rots eronder. De plattegrond blijft hetzelfde:
// een # die vastzit aan de buitenkant is hier geen muur maar lucht, met een hek op de grens met de vloer.
// Je loopt er niet overheen (een onzichtbare botsdoos met hek: true), maar de camera, pijlen en blikken gaan er gewoon overheen.
import { THREE, doos, vorm, verf } from '../render.js';
import { HEX, hex, tint } from '../basis.js';
import { doosToe } from './botsing.js';
import { HEKKEN } from '../inhoud/hekken.js';

const BUITEN = 0.25; // zo ver staat het hek buiten de vloer
const isVloer = c => c !== undefined && c !== '#' && c !== ' ';

// welke tegels horen bij de buitenkant: elke # die via andere # aan de rand vastzit
export function buitenkant(kaart) {
  const H = kaart.length,
    W = kaart[0].length,
    uit = new Set(),
    rij = [];
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) if ((i === 0 || j === 0 || i === W - 1 || j === H - 1) && kaart[j][i] === '#') rij.push([i, j]);
  while (rij.length) {
    const [i, j] = rij.pop(),
      s = i + ',' + j;
    if (kaart[j]?.[i] !== '#' || uit.has(s)) continue;
    uit.add(s);
    rij.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
  return uit;
}

// half: tegels met een schuine rand, 'i,j' -> [si, sj] (de kant die lucht is). dicht = false: alleen een stenen rand en geen botsdoos, je kunt eraf vallen
export function bouwHek({ kaart, x: ox, z: oz, y: oy, T, kl, half, dicht }) {
  const buiten = buitenkant(kaart),
    H = kaart.length,
    W = kaart[0].length,
    delen = [],
    hek = platHek(oy + 0.12);
  const is = (i, j) => buiten.has(Math.max(0, Math.min(W - 1, i)) + ',' + Math.max(0, Math.min(H - 1, j)));
  if (dicht) {
    // de botsdozen: alleen waar vloer naast ligt. Boven een afgrond mag je er gewoon naast springen
    for (const s of buiten) {
      const [i, j] = s.split(',').map(Number);
      let naast = false;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) naast ||= isVloer(kaart[j + b]?.[i + a]);
      if (naast)
        doosToe({
          minX: ox + i * T,
          maxX: ox + (i + 1) * T,
          minY: oy - 1,
          maxY: oy + 14,
          minZ: oz + j * T,
          maxZ: oz + (j + 1) * T,
          muur: true,
          hek: true,
        });
    }
  }
  // de randen tussen vloer en lucht, als lijntjes tussen hoekpunten
  const randen = [];
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      if (!isVloer(kaart[j][i])) continue;
      const h = half.get(i + ',' + j);
      if (h) randen.push(h[0] === h[1] ? [i + 1, j, i, j + 1] : [i, j, i + 1, j + 1]);
      for (const [di, dj, r] of [
        [1, 0, [i + 1, j, i + 1, j + 1]],
        [-1, 0, [i, j, i, j + 1]],
        [0, 1, [i, j + 1, i + 1, j + 1]],
        [0, -1, [i, j, i + 1, j]],
      ])
        if (buiten.has(i + di + ',' + (j + dj)) && !(h && (h[0] === di || h[1] === dj) && (di ? h[0] === di : h[1] === dj)))
          randen.push(r);
    }
  // elk hoekpunt schuift een stukje naar buiten, dus nooit in de vloer. Op de grens met de volgende kamer juist een stukje naar binnen
  const punt = (a, b) => {
    let nx = 0,
      nz = 0;
    for (const [p, q] of [
      [-1, -1],
      [0, -1],
      [-1, 0],
      [0, 0],
    ])
      if (is(a + p, b + q)) {
        nx += p ? -1 : 1;
        nz += q ? -1 : 1;
      }
    const naad = (n, tot) => (n === 0 ? 0.4 : n === tot ? -0.4 : 0);
    return [ox + a * T + (naad(a, W) || Math.sign(nx) * BUITEN), oz + b * T + (naad(b, H) || Math.sign(nz) * BUITEN)];
  };
  const stijl = HEKKEN[kl.platstijl || 'tegel'],
    gehad = new Set();
  for (const [a, b, c, d] of randen) {
    const p = punt(a, b),
      q = punt(c, d),
      lang = Math.hypot(q[0] - p[0], q[1] - p[1]),
      rot = -Math.atan2(q[1] - p[1], q[0] - p[0]);
    delen.push([
      doos(lang - 0.5, 0.9, 0.5, 0, -0.78, 0)
        .rotateY(rot)
        .translate((p[0] + q[0]) / 2, oy, (p[1] + q[1]) / 2),
      stijl.rand(kl),
      1.6,
    ]);
    if (!dicht) continue; // zonder hek zie je alleen de stenen rand
    hek.stuk(p, q);
    for (const [i, j, [x, z]] of [
      [a, b, p],
      [c, d, q],
    ]) {
      if (gehad.has(i + ',' + j)) continue;
      gehad.add(i + ',' + j);
      delen.push([doos(0.62, 1.06, 0.62, x, oy - 0.88, z), stijl.rand(kl), 1.6]);
      hek.paal(x, z);
    }
  }
  const lagen = rots(kaart, ox, oz, oy, T, kl);
  return { vast: [...(delen.length ? [vorm(delen)] : []), ...lagen], hek: hek.mesh(kl) };
}
// de rots onder het eiland: hoe verder van de rand, hoe dieper
function rots(kaart, ox, oz, oy, T, kl) {
  const diep = kaart.map(r => [...r].map(c => (isVloer(c) ? 9 : 0))),
    uit = [];
  for (let keer = 0; keer < 3; keer++)
    for (let j = 0; j < diep.length; j++)
      for (let i = 0; i < diep[0].length; i++)
        if (diep[j][i])
          diep[j][i] = Math.min(
            diep[j][i],
            1 + Math.min(diep[j - 1]?.[i] ?? 0, diep[j + 1]?.[i] ?? 0, diep[j][i - 1] ?? 0, diep[j][i + 1] ?? 0),
          );
  for (const [laag, y, h] of [
    [2, -3, 1.8],
    [3, -5.2, 2.2],
    [4, -8, 2.8],
  ])
    diep.forEach((r, j) => {
      let start = -1;
      for (let i = 0; i <= r.length; i++) {
        const mee = r[i] >= laag;
        if (mee && start < 0) start = i;
        if (!mee && start >= 0) {
          const lang = (i - start) * T;
          uit.push(
            verf(doos(lang, h, T, ox + start * T + lang / 2, oy + y, oz + (j + 0.5) * T), tint(kl.muur, 1.1 - laag * 0.1)),
          );
          start = -1;
        }
      }
    });
  return uit;
}

// ------------------------------------------------------------------ de getekende hekjes
// Alle stukken en palen van een kamer zitten in één vorm met één tekening: links het stuk, rechts de paal. Een stuk staat langs de rand,
// een paal draait altijd naar je toe (mid = zijn voet, de rest rekent de videokaart uit)
const HOOG = 1.45,
  STUK_U = 384 / 512;
function platHek(y) {
  const pos = [],
    mid = [],
    uv = [],
    vlak = (punten, m, u0, u1) => {
      for (const n of [0, 1, 2, 2, 1, 3]) {
        pos.push(...punten[n]);
        mid.push(...m);
        uv.push(n % 2 ? u1 : u0, n > 1 ? 1 : 0);
      }
    };
  return {
    stuk: (p, q) =>
      vlak(
        [
          [p[0], y, p[1]],
          [q[0], y, q[1]],
          [p[0], y + HOOG, p[1]],
          [q[0], y + HOOG, q[1]],
        ],
        [0, 0, 0, 0],
        0.002,
        STUK_U - 0.002,
      ),
    paal: (x, z) =>
      vlak(
        [
          [-HOOG / 2, 0, 0],
          [HOOG / 2, 0, 0],
          [-HOOG / 2, HOOG, 0],
          [HOOG / 2, HOOG, 0],
        ],
        [x, y, z, 1],
        STUK_U + 0.002,
        0.998,
      ),
    mesh(kl) {
      if (!pos.length) return null;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('mid', new THREE.Float32BufferAttribute(mid, 4));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      const m = new THREE.Mesh(g, hekMateriaal(kl));
      m.matrixAutoUpdate = false;
      m.frustumCulled = false;
      return m;
    },
  };
}
const INK_DIK = 7;
const kwast = g => ({
  g,
  vorm(pad, kleur, dik = INK_DIK) {
    g.beginPath();
    pad();
    if (dik) {
      g.strokeStyle = HEX.INK;
      g.lineWidth = dik * 2;
      g.stroke();
    }
    g.fillStyle = kleur;
    g.fill();
  },
  lijn(punten, kleur, dik, rand = INK_DIK) {
    for (const [k, b] of [
      [HEX.INK, dik + rand * 2],
      [kleur, dik],
    ]) {
      if (b === dik && k === HEX.INK) continue;
      g.beginPath();
      punten.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.strokeStyle = k;
      g.lineWidth = b;
      g.stroke();
    }
  },
  veel: pts => () => {
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  },
});
function plaat(b, h, teken) {
  const cv = document.createElement('canvas');
  cv.width = b;
  cv.height = h;
  const g = cv.getContext('2d');
  g.lineJoin = g.lineCap = 'round';
  teken(kwast(g));
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
const kleuren = kl => ({ rand: hex(kl.rand), licht: hex(tint(kl.rand, 1.15)), muur: hex(kl.muur), beweeg: hex(kl.beweeg) });
const materialen = new Map();
function hekMateriaal(kl) {
  const stijl = kl.platstijl || 'tegel',
    k = kleuren(kl),
    sleutel = stijl + Object.values(k);
  if (materialen.has(sleutel)) return materialen.get(sleutel);
  const m = new THREE.MeshBasicMaterial({
    map: plaat(512, 128, t => {
      t.g.save();
      t.g.beginPath();
      t.g.rect(0, 0, 384, 128);
      t.g.clip();
      HEKKEN[stijl].stuk(t, k);
      t.g.restore();
      t.g.translate(384, 0);
      HEKKEN[stijl].paal(t, k);
    }),
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });
  m.onBeforeCompile = sh => {
    sh.vertexShader =
      'attribute vec4 mid;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        `vec3 transformed = position;
        if (mid.w > 0.5) {
          vec3 naar = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));
          transformed = mid.xyz + naar * position.x + vec3(0.0, position.y, 0.0) + normalize(cross(naar, vec3(0.0, 1.0, 0.0))) * -0.04;
        }`,
      );
  };
  m.customProgramCacheKey = () => 'hek';
  materialen.set(sleutel, m);
  return m;
}
// het poortje dat dichtklapt in een deuropening, ook plat getekend. langsX = het staat langs de x-as
export function maakPoort(kl, T, langsX) {
  const k = kleuren(kl),
    sleutel = 'poort' + Object.values(k);
  let m = materialen.get(sleutel);
  if (!m)
    materialen.set(
      sleutel,
      (m = new THREE.MeshBasicMaterial({
        map: plaat(384, 256, t => {
          for (let i = 0; i < 6; i++) {
            const x = 32 + i * 64;
            t.vorm(
              t.veel([
                [x - 15, 254],
                [x - 15, 46],
                [x, 16],
                [x + 15, 46],
                [x + 15, 254],
              ]),
              k.licht,
              8,
            );
          }
          for (const y of [84, 186]) t.vorm(() => t.g.roundRect(6, y, 372, 24, 4), k.rand, 8);
          t.vorm(() => t.g.arc(192, 140, 26, 0, Math.PI * 2), HEX.ZON, 8);
          t.vorm(() => t.g.arc(192, 136, 7, 0, Math.PI * 2), HEX.INK, 0);
          t.vorm(() => t.g.rect(188, 138, 8, 14), HEX.INK, 0);
        }),
        alphaTest: 0.5,
        side: THREE.DoubleSide,
      })),
    );
  const g = new THREE.PlaneGeometry(T, 2.6).translate(0, 1.3, 0);
  return { geometry: langsX ? g : g.rotateY(Math.PI / 2), material: m };
}
