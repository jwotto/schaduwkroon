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

// ------------------------------------------------------------------ hoe hoog staat het hek
// Ligt er een verhoging tegen de rand (terras, balkon, trap), dan staat het hek daar bovenop. Langs een trap loopt het schuin mee.
// lijn: { langs: 0 of 1 (de as waar hij langs loopt), dwars (net binnen de rand), van, tot }. Geeft rechte stukken [t0, h0, t1, h1]
const NET = 0.3, // zo ver binnen de rand kijken we wat er ligt
  TREE = 0.7, // hoger dan dit is geen traptree meer
  DIEP = 1.5; // en dieper ook niet
function hoogtes({ langs, dwars, van, tot }, blokken) {
  const op = blokken
    .map(b =>
      langs ? { a: b.minZ, b: b.maxZ, c: b.minX, d: b.maxX, h: b.top } : { a: b.minX, b: b.maxX, c: b.minZ, d: b.maxZ, h: b.top },
    )
    .filter(b => dwars > b.c && dwars < b.d && b.b > van && b.a < tot);
  const knip = [van, tot, ...op.flatMap(b => [b.a, b.b])].filter(t => t >= van && t <= tot).sort((a, b) => a - b),
    vlak = []; // [t0, t1, h]
  for (let n = 1; n < knip.length; n++) {
    const [t0, t1] = [knip[n - 1], knip[n]];
    if (t1 - t0 < 0.12) continue; // een kiertje naast een blok telt niet
    const m = (t0 + t1) / 2,
      h = Math.max(0, ...op.filter(b => m > b.a && m < b.b).map(b => b.h)),
      v = vlak[vlak.length - 1];
    if (v && Math.abs(v[2] - h) < 0.01) v[1] = t1;
    else vlak.push([v ? v[1] : van, t1, h]);
  }
  vlak[vlak.length - 1][1] = tot;
  // de sprongen in hoogte. Een rij kleine sprongen in dezelfde richting is een trap: daar gaat een schuine lijn over de neuzen van de treden
  const punten = [[van, vlak[0][2]]];
  for (let n = 1; n < vlak.length;) {
    const stap = i => vlak[i][2] - vlak[i - 1][2],
      op_ = stap(n) > 0;
    let e = n;
    if (Math.abs(stap(n)) <= TREE)
      while (e + 1 < vlak.length && vlak[e][1] - vlak[e][0] < DIEP && stap(e + 1) > 0 === op_ && Math.abs(stap(e + 1)) <= TREE)
        e++;
    const t0 = vlak[n][0],
      t1 = vlak[e][0],
      h0 = vlak[n - 1][2],
      h1 = vlak[e][2];
    if (e === n) punten.push([t0, h0], [t0, h1]);
    else {
      const helling = Math.abs(h1 - h0) / (e - n + 1) / ((t1 - t0) / (e - n)),
        uitloop = Math.abs(op_ ? stap(n) : stap(e)) / helling;
      if (op_) punten.push([Math.max(t0 - uitloop, vlak[n - 1][0]), h0], [t1, h1]);
      else punten.push([t0, h0], [Math.min(t1 + uitloop, vlak[e][1]), h1]);
    }
    n = e + 1;
  }
  punten.push([tot, vlak[vlak.length - 1][2]]);
  return punten
    .slice(1)
    .map((p, n) => [...punten[n], ...p])
    .filter(s => s[2] - s[0] > 0.01);
}

// half: tegels met een schuine rand, 'i,j' -> [si, sj] (de kant die lucht is). dicht = false: alleen een stenen rand en geen botsdoos, je kunt eraf vallen
// Geeft { vast, zetHek }. zetHek(blokken, drempel) maakt het hek zelf en komt pas als de kamer af is, want dan pas is bekend wat er tegen de rand ligt.
// blokken: { minX, maxX, minZ, maxZ, top } met top boven de vloer. drempel: de tegel [i, j] van een hoge uitgang, of niets
export function bouwHek({ kaart, x: ox, z: oz, y: oy, T, kl, half, dicht }) {
  const buiten = buitenkant(kaart),
    H = kaart.length,
    W = kaart[0].length,
    delen = [];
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
  const randenVan = (i, j) => {
      const h = half.get(i + ',' + j),
        randen = [];
      if (h) randen.push([...(h[0] === h[1] ? [i + 1, j, i, j + 1] : [i, j, i + 1, j + 1]), 0, 0]);
      for (const [di, dj, r] of [
        [1, 0, [i + 1, j, i + 1, j + 1]],
        [-1, 0, [i, j, i, j + 1]],
        [0, 1, [i, j + 1, i + 1, j + 1]],
        [0, -1, [i, j, i + 1, j]],
      ])
        if (buiten.has(i + di + ',' + (j + dj)) && !(h && (h[0] === di || h[1] === dj) && (di ? h[0] === di : h[1] === dj)))
          randen.push([...r, di, dj]);
      return randen;
    },
    randen = kaart.flatMap((rij, j) => [...rij].flatMap((c, i) => (isVloer(c) ? randenVan(i, j) : [])));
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
  // de stenen rand waar het hek op staat, van p naar q (schuin als de hoogtes verschillen), en het blokje onder een paal
  const balk = (p, q, hp, hq) => {
      const vlak = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [
        doos(Math.hypot(vlak, hq - hp) - 0.5, 0.9, 0.5, 0, -0.78, 0)
          .rotateZ(Math.atan2(hq - hp, vlak))
          .rotateY(-Math.atan2(q[1] - p[1], q[0] - p[0]))
          .translate((p[0] + q[0]) / 2, oy + (hp + hq) / 2, (p[1] + q[1]) / 2),
        stijl.rand(kl),
        1.6,
      ];
    },
    // op een lage verhoging begint het blokje pas boven dat van de vloer, anders steken ze door elkaar
    voet = (x, z, h) => {
      const onder = h > 0.01 ? Math.max(h - 0.88, 0.19) : -0.88;
      return [doos(0.62, h + 0.18 - onder, 0.62, x, oy + onder, z), stijl.rand(kl), 1.6];
    };
  for (const [a, b, c, d] of randen) {
    const p = punt(a, b),
      q = punt(c, d);
    delen.push(balk(p, q, 0, 0));
    if (!dicht) continue; // zonder hek zie je alleen de stenen rand
    for (const [i, j, [x, z]] of [
      [a, b, p],
      [c, d, q],
    ]) {
      if (gehad.has(i + ',' + j)) continue;
      gehad.add(i + ',' + j);
      delen.push(voet(x, z, 0));
    }
  }
  function zetHek(blokken, drempel) {
    const hek = platHek(oy + 0.12),
      hoog = [], // de stenen rand onder het hek waar het hoger staat dan de vloer
      palen = [],
      lijnen = new Map();
    const paal = (x, z, h) => {
      if (palen.some(p => Math.hypot(p[0] - x, p[1] - z) < 0.5 && Math.abs(p[2] - h) < 0.3)) return;
      palen.push([x, z, h]);
      hek.paal(x, z, h);
      if (h > 0.1) hoog.push(voet(x, z, h));
    };
    const stuk = (p, q, hp, hq) => {
      hek.stuk(p, q, hp, hq);
      paal(...p, hp);
      paal(...q, hq);
      if ((hp > 0.01 || hq > 0.01) && Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.7) hoog.push(balk(p, q, hp, hq));
    };
    // randen die in elkaars verlengde liggen horen bij elkaar: een trap loopt over meer tegels door
    for (const r of [...randen, ...(drempel ? randenVan(...drempel) : [])]) {
      const [a, b, c, d, di, dj] = r;
      if (!di && !dj) {
        // een schuine hoek: de hoogte van wat er midden tegen de rand ligt
        const [i, j] = [Math.min(a, c), Math.min(b, d)],
          [si, sj] = half.get(i + ',' + j),
          x = ox + (i + 0.5) * T - si * NET,
          z = oz + (j + 0.5) * T - sj * NET,
          h = Math.max(0, ...blokken.filter(k => x > k.minX && x < k.maxX && z > k.minZ && z < k.maxZ).map(k => k.top));
        stuk(punt(a, b), punt(c, d), h, h);
        continue;
      }
      const s = di ? 'z' + a + ',' + di : 'x' + b + ',' + dj;
      if (!lijnen.has(s)) lijnen.set(s, []);
      lijnen.get(s).push(r);
    }
    for (const l of lijnen.values()) {
      const [, , , , di] = l[0],
        langs = di ? 1 : 0,
        o = langs ? oz : ox;
      l.sort((r, s) => r[langs] - s[langs]);
      while (l.length) {
        let n = 1;
        while (n < l.length && l[n][langs] === l[n - 1][langs + 2]) n++;
        const rij = l.splice(0, n),
          [a, b, , , ei, ej] = rij[0],
          dwars = langs ? ox + a * T - ei * NET : oz + b * T - ej * NET,
          stukken = hoogtes({ langs, dwars, van: o + rij[0][langs] * T, tot: o + rij[n - 1][langs + 2] * T }, blokken);
        for (const r of rij) {
          const p = punt(r[0], r[1]),
            q = punt(r[2], r[3]),
            t0 = o + r[langs] * T;
          for (const [ta, ha, tb, hb] of stukken) {
            const u = Math.max(0, (ta - t0) / T),
              v = Math.min(1, (tb - t0) / T);
            if (v - u < 0.01) continue;
            const op = w => [p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w],
              h = w => ha + ((hb - ha) * (t0 + w * T - ta)) / (tb - ta);
            stuk(op(u), op(v), h(u), h(v));
          }
        }
      }
    }
    return { hek: hek.mesh(kl), vast: hoog.length ? vorm(hoog) : null };
  }
  const lagen = rots(kaart, ox, oz, oy, T, kl);
  return { vast: [...(delen.length ? [vorm(delen)] : []), ...lagen], zetHek: dicht ? zetHek : null };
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
    // hp en hq: hoeveel hoger dan de vloer het hek bij p en bij q staat. Een kort stuk krijgt een kort stuk van de tekening
    stuk: (p, q, hp, hq) =>
      vlak(
        [
          [p[0], y + hp, p[1]],
          [q[0], y + hq, q[1]],
          [p[0], y + hp + HOOG, p[1]],
          [q[0], y + hq + HOOG, q[1]],
        ],
        [0, 0, 0, 0],
        0.002,
        (STUK_U - 0.002) * (Math.hypot(q[0] - p[0], q[1] - p[1]) > 3 ? 1 : Math.hypot(q[0] - p[0], q[1] - p[1]) / 4),
      ),
    paal: (x, z, h) =>
      vlak(
        [
          [-HOOG / 2, 0, 0],
          [HOOG / 2, 0, 0],
          [-HOOG / 2, HOOG, 0],
          [HOOG / 2, HOOG, 0],
        ],
        [x, y + h, z, 1],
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
