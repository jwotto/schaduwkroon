// Thema-mechanieken. Elk thema van een kerker heeft één of twee eigen dingen op de vloer van gevechtskamers en gangen,
// en elk ding raakt zowel de speler als de monsters. Nieuwe soort erbij: een regel in SOORT (hoe het eruitziet) en een tak in werk().
//   traag     web, water, modder: je loopt er langzaam doorheen (een web hak je weg; water en modder vertragen ook monsters)
//   stuiter   paddenstoel of zwam: je stuitert omhoog, een monster wordt weggeschoten
//   klap      geiser, stamphamer, wortel: op een vast ritme, met een kring als waarschuwing
//   plaat     drukplaat: wie erop stapt krijgt even later pijlen
//   wolk      sporenzwam: sla of schiet hem open en er hangt gif waar monsters in stikken
//   kristal   sla of schiet hem en hij spat uit elkaar tussen de monsters, daarna groeit hij terug
//   stapel    bottenstapel: er blijven skeletten uit opstaan tot je hem breekt
//   kar       mijnkar, wijnvat of sneeuwbal: rolt heen en weer door de kamer, spring eroverheen
//   glad      de vloer van de hele kamer is glad (staat in spel.js, hier alleen aan en uit)
import { THREE, scene } from './render.js';
import { K, zaad } from './basis.js';
import { G } from './staat.js';
import { grond, zitVast } from './wereld/botsing.js';
import { stoot, ring, getal, v3 } from './spel/effecten.js';
import { schadeSpeler, duw } from './spel/schade.js';
import { projectielen } from './spel/projectielen.js';
import { sfx } from './geluid.js';
import { plaatjeIn } from './buitplaatjes.js';
// de dingen zelf zijn platte plaatjes in inktstijl; de vlek op de vloer blijft een schijf
const hx = n => '#' + n.toString(16).padStart(6, '0');
const plat = (E, soort, x, y, z, maat, kl, kl2) => {
  const sp = plaatjeIn(
    scene,
    soort,
    x,
    y,
    z,
    maat,
    2,
    kl !== undefined ? hx(kl) : undefined,
    kl2 !== undefined ? hx(kl2) : undefined,
  );
  sp.eigenGeo = false;
  sp.maat = maat;
  E.meshes.push(sp);
  return sp;
};

const schijf = new THREE.CylinderGeometry(1, 1, 0.1, 22),
  bolG = new THREE.IcosahedronGeometry(1, 1);
const mats = {};
const mat = (kleur, door = 1) =>
  (mats[kleur + ':' + door] ||= new THREE.MeshBasicMaterial({
    color: kleur,
    transparent: door < 1,
    opacity: door,
    depthWrite: door >= 1,
  }));
// kleur van de vlek op de vloer, kleur van het ding zelf, straal
const SOORT = {
  web: { kind: 'traag', vloer: 0xf3f1ea, door: 0.55, r: 2.6, hp: 2 },
  water: { kind: 'traag', vloer: 0x4fb3d9, door: 0.5, r: 3.4, ook: true },
  modder: { kind: 'traag', vloer: 0x5a4632, door: 0.7, r: 3.2, ook: true },
  paddenstoel: { kind: 'stuiter', vloer: 0xff5757, ding: 0xfffefb, r: 1.3 },
  zwam: { kind: 'stuiter', vloer: 0x9a6bff, ding: 0xf9b3d5, r: 1.3 },
  palm: { kind: 'stuiter', vloer: 0x6fd13f, ding: 0xe8b84a, r: 1.3 },
  geiser: { kind: 'klap', vloer: 0xff7a3c, r: 2.3, om: 5, f: 0.16, op: 14 },
  schaduwvuur: { kind: 'klap', vloer: 0x9a6bff, r: 2.3, om: 5, f: 0.16, op: 12 },
  hamer: { kind: 'klap', vloer: 0xe8b84a, r: 2.5, om: 4.5, f: 0.22 },
  wortel: { kind: 'klap', vloer: 0x8a9a55, r: 2.4, om: 5.5, f: 0.05, vast: 1.4 },
  windvlaag: { kind: 'klap', vloer: 0xdff0ff, r: 2.8, om: 5, f: 0.03, op: 17, zacht: true },
  drukplaat: { kind: 'plaat', vloer: 0xb07a48, r: 1.5, f: 0.18 },
  struikeldraad: { kind: 'plaat', vloer: 0x8a6f4d, r: 1.5, f: 0.14 },
  sporen: { kind: 'wolk', ding: 0x6fd13f, r: 0.9 },
  kristal: { kind: 'kristal', ding: 0xffc4d6, r: 0.9 },
  ijspegel: { kind: 'kristal', ding: 0xbfe0ff, r: 0.9 },
  botten: { kind: 'stapel', ding: 0xdcdce6, r: 1.2, hp: 3 },
  mijnkar: { kind: 'kar', ding: 0x8a7468 },
  wijnvat: { kind: 'kar', ding: 0x8a5a3c, rond: true },
  sneeuwbal: { kind: 'kar', ding: 0xfffefb, rond: true },
};
const zet = (E, geo, m, x, y, z, sx, sy = sx, sz = sx) => {
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.eigenGeo = false;
  scene.add(mesh);
  E.meshes.push(mesh);
  return mesh;
};

// zet één themading op een plek in de wereld. o2.langs kiest de richting van een kar
export function themaDing(E, k, c, naam, x, z, o2 = {}) {
  const s = SOORT[naam];
  if (!s) return null;
  E.zones ||= [];
  const o = { naam, s, k, x, z, y: k.y, r: s.r, fase: c.r() * 6, hp: s.hp || 0, t: 0 };
  if (s.vloer) o.vlek = zet(E, schijf, mat(s.vloer, s.door || 0.8), x, k.y + 0.07, z, s.r, 1, s.r);
  if (s.kind === 'stuiter') {
    o.ding = plat(E, naam === 'palm' ? 'stuiterpalm' : 'stuiterzwam', x, k.y, z, 2.6, s.vloer, s.ding);
    o.vlek.visible = false;
  }
  if (s.kind === 'klap' || s.kind === 'plaat') o.kring = zet(E, schijf, mat(K.KORAAL, 0.75), x, k.y + 0.1, z, 0.01, 1, 0.01);
  if (s.kind === 'wolk') {
    o.ding = plat(E, 'sporenbol', x, k.y, z, 2, s.ding);
    o.gas = zet(E, bolG, mat(s.ding, 0.3), x, k.y + 1, z, 4, 1.6, 4);
    o.gas.visible = false;
  }
  if (s.kind === 'kristal') o.ding = plat(E, 'spits', x, k.y, z, 2.6, s.ding);
  if (s.kind === 'stapel') o.ding = plat(E, 'bottenstapel', x, k.y, z, 2.4, s.ding);
  if (s.kind === 'kar') {
    const langs = o2.langs ?? c.r() < 0.5,
      [ax, az] = langs ? k.voor : [-k.voor[1], k.voor[0]],
      uit = (x - k.midden[0]) * ax + (z - k.midden[1]) * az;
    o.ax = ax;
    o.az = az;
    o.half = Math.max(4, ((langs ? k.w : k.h) / 2 - 2) * 4);
    o.mx = x - ax * uit;
    o.mz = z - az * uit;
    o.r = 1.5;
    o.ding = plat(
      E,
      naam === 'mijnkar' ? 'mijnkar' : naam === 'wijnvat' ? 'rolvat' : 'sneeuwbal',
      x,
      k.y,
      z,
      naam === 'mijnkar' ? 2.6 : 2.1,
      s.ding,
    );
    if (s.rond) {
      o.ding.center.set(0.5, 0.5);
      o.ding.position.y = k.y + 1.05;
    }
    o.snel = 0.7 + c.r() * 0.4;
  }
  E.zones.push(o);
  return o;
}
// zet de dingen van het thema in een kamer. c is de context van de bouwer (kleuren, vaste toevalsgetallen)
// Decor per thema: platte plaatjes langs de muur. Ze doen niets en je loopt er gewoon langs, maar ze maken elke kerker van zijn eigen thema.
// [plaatje, maat, hoogte boven de vloer, kleur]
const DECOR = {
  Mosgroeve: [
    ['groen_struik', 2.4, 0, 0x3f8a55],
    ['groen_bloem', 1.4, 0, 0xfff069],
    ['groen_rots', 2, 0, 0x6d8a78],
  ],
  Rovershol: [
    ['decor_kratten', 2.6, 0],
    ['decor_fakkel', 2.2, 1.6],
    ['ton', 2, 0],
  ],
  'Oude Kelder': [
    ['decor_fakkel', 2.2, 1.6],
    ['decor_web', 2.6, 3.2],
    ['decor_kratten', 2.4, 0],
    ['ton', 2, 0],
  ],
  Boomtoppen: [
    ['groen_struik', 2.4, 0, 0x6fd13f],
    ['groen_bloem', 1.4, 0, 0xf9b3d5],
    ['groen_boom', 5, 0, 0x4fae5a],
  ],
  Spinnengrot: [
    ['decor_web', 3, 3],
    ['decor_web', 2.4, 2.2],
    ['groen_rots', 2, 0, 0x3a6a7a],
  ],
  Zwammenkelder: [
    ['stuiterzwam', 1.8, 0, 0x9a6bff, 0xf9b3d5],
    ['stuiterzwam', 1.2, 0, 0x6fd13f, 0xfffefb],
    ['decor_web', 2.4, 3],
  ],
  Wortelgangen: [
    ['decor_wortel', 3.4, 2.2],
    ['groen_struik', 2, 0, 0x55603a],
    ['groen_rots', 2, 0, 0x6b5a3a],
  ],
  Moeras: [
    ['decor_riet', 2.6, 0],
    ['decor_riet', 2, 0],
    ['groen_struik', 2.2, 0, 0x5f7a4a],
  ],
  Orkenmijn: [
    ['decor_kratten', 2.6, 0],
    ['decor_fakkel', 2.2, 1.6],
    ['decor_ketting', 2.6, 3],
    ['groen_rots', 2.2, 0, 0x8a7468],
  ],
  IJsgrot: [
    ['decor_pegel', 2.6, 3.4, 0xbfe0ff],
    ['decor_pegel', 2, 3.8, 0xd6ecff],
    ['groen_rots', 2.2, 0, 0xbfe0ff],
  ],
  Dwergenhal: [
    ['decor_banier', 3, 3, 0x0061e0],
    ['decor_fakkel', 2.2, 1.6],
    ['decor_zuil', 2.8, 0, 0x8d93a6],
  ],
  Bergpas: [
    ['groen_rots', 2.6, 0, 0xdcdce6],
    ['decor_pegel', 2, 2.4, 0xfffefb],
    ['groen_boom', 4.6, 0, 0x3f7a6a],
  ],
  Tombe: [
    ['decor_urn', 2.2, 0, 0xe8b84a],
    ['decor_fakkel', 2.2, 1.6],
    ['decor_zuil', 2.8, 0, 0xe6c27e],
  ],
  'Verzonken Tempel': [
    ['decor_zuil', 2.8, 0, 0xa8e0d0],
    ['decor_riet', 2.2, 0],
    ['decor_urn', 2, 0, 0x6fb0a0],
  ],
  Glasgrot: [
    ['spits', 2.4, 0, 0xffc4d6],
    ['spits', 1.6, 0, 0xfff069],
    ['groen_rots', 2, 0, 0xd98aa0],
  ],
  Oase: [
    ['decor_cactus', 2.6, 0],
    ['decor_cactus', 1.8, 0],
    ['decor_urn', 2, 0, 0xff5757],
    ['groen_bloem', 1.4, 0, 0xff5757],
  ],
  Schaduwburcht: [
    ['decor_banier', 3, 3, 0x7a4fc4],
    ['decor_ketting', 2.6, 3],
    ['decor_fakkel', 2.2, 1.6],
  ],
  Beenderkelder: [
    ['decor_schedel', 1.8, 0],
    ['decor_schedel', 1.3, 0],
    ['decor_ketting', 2.6, 3],
    ['decor_web', 2.4, 3],
  ],
  Niemandsland: [
    ['decor_schedel', 1.6, 0],
    ['groen_rots', 2.4, 0, 0x6a3a44],
    ['decor_fakkel', 2.2, 1.6],
  ],
  'Zwevende Ruïnes': [
    ['decor_zuil', 3, 0, 0xdcdce6],
    ['spits', 2, 0, 0x9a6bff],
    ['decor_banier', 2.8, 3, 0x9a6bff],
  ],
};
function themaDecor(E, k, c) {
  const lijst = DECOR[c.kl.naam];
  if (!lijst || !k.vloer || k.def.soort === 'platform') return;
  const r = zaad(k.nr * 977 + (E.m.zaad || 1)),
    w = k.w,
    h = k.h,
    rand = []; // eigen toeval: het decor verschuift de kerker zelf niet
  const vrij = (i, j) => {
      const [x, z] = k.p(i, j);
      return !zitVast(x, z, k.y, 0.3) && Math.abs(grond(x, z, k.y + 1, 1.5).y - k.y) < 0.3;
    },
    muur = (i, j) => {
      const [x, z] = k.p(i, j);
      return zitVast(x, z, k.y, 0.3) && zitVast(x, z, k.y + 3, 0.3);
    };
  for (let i = 0; i < w; i++)
    for (let j = 0; j < h; j++)
      if (vrij(i, j))
        for (const [di, dj] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          if (muur(i + di, j + dj)) {
            rand.push([i, j, di, dj]);
            break;
          } // vloertegels met een hoge muur ernaast
  const n = Math.min(7, 2 + Math.floor((w + h) / 5)),
    staat = [];
  for (let a = 0, poging = 0; a < n && poging < 60 && rand.length; poging++) {
    const [i, j, di, dj] = rand[Math.floor(r() * rand.length)],
      d = lijst[Math.floor(r() * lijst.length)];
    const [x0, z0] = k.p(i, j),
      [x1, z1] = k.p(i + di, j + dj),
      zij = (r() - 0.5) * 1.6,
      x = x0 + (x1 - x0) * 0.36 + (dj ? zij : 0),
      z = z0 + (z1 - z0) * 0.36 + (di ? zij : 0);
    if (
      zitVast(x, z, k.y, 0.25) ||
      Math.abs(grond(x, z, k.y + 1, 1.5).y - k.y) > 0.3 ||
      staat.some(p => Math.hypot(p[0] - x, p[1] - z) < 4) ||
      Math.hypot(x - k.begin[0], z - k.begin[1]) < 4
    )
      continue; // tegen de muur, op de vloer, niet voor de deur
    staat.push([x, z]);
    a++;
    plat(E, d[0], x, k.y + d[2], z, d[1], d[3], d[4]);
  }
}
export function themaBouw(E, k, c) {
  themaDecor(E, k, c);
  const mech = c.kl.mech;
  E.zones ||= [];
  if (k.def.eigenDingen) {
    for (const [naam, i, j, o2] of k.def.eigenDingen) {
      const [x, z] = k.p(i, j);
      themaDing(E, k, c, naam, x, z, o2);
    }
    return;
  }
  if (!mech || !['gevecht', 'gang', 'eind'].includes(k.def.soort)) return;
  const n = k.def.soort === 'gang' ? (c.r() < 0.6 ? 1 : 0) : 2 + (c.r() < 0.5 ? 1 : 0) + (k.w * k.h > 110 ? 1 : 0),
    bezet = [];
  for (let a = 0, poging = 0; a < n && poging < 40; poging++) {
    const naam = c.rk(mech.filter(m => m !== 'glad'));
    if (!naam) break;
    const s = SOORT[naam],
      i = c.ri(2, k.w - 3),
      j = c.ri(1, k.h - 2),
      [x, z] = k.p(i, j);
    if (
      !k.vloer(i, j) ||
      Math.abs(grond(x, z, k.y + 1, 1.5).y - k.y) > 0.3 ||
      bezet.some(b => Math.hypot(b[0] - x, b[1] - z) < 7) ||
      Math.hypot(x - k.begin[0], z - k.begin[1]) < 5
    )
      continue;
    bezet.push([x, z]);
    a++;
    themaDing(E, k, c, naam, x, z);
  }
}
// is het ding net geslagen of beschoten door de speler?
function geslagen(o, t) {
  const sp = G.speler;
  if (t < (o.slagT || 0)) return false;
  let raak = sp.zwaai > 0 && Math.hypot(sp.pos.x - o.x, sp.pos.z - o.z) < o.r + 2.8 && Math.abs(sp.pos.y - o.y) < 3;
  if (!raak)
    for (const p of projectielen)
      if (
        p.van === 'speler' &&
        Math.hypot(p.pos.x - o.x, p.pos.z - o.z) < o.r + 0.7 &&
        p.pos.y > o.y - 0.5 &&
        p.pos.y < o.y + 3
      ) {
        raak = true;
        break;
      }
  if (raak) o.slagT = t + 0.45;
  return raak;
}
const weg = o => {
  o.uit = true;
  for (const m of [o.vlek, o.ding, o.steel, o.kring, o.gas]) if (m) m.visible = false;
};

// elke tel. hulp = { raakMonsters, roep } uit de kerkerbouwer
export function themaWerk(E, dt, t, hulp) {
  const sp = G.speler,
    kNu = E.kamers[E.kamerNu];
  G.glad = !!(E.c.kl.mech?.includes('glad') && kNu && ['gevecht', 'gang', 'eind'].includes(kNu.def.soort));
  if (!E.zones) return;
  for (const o of E.zones) {
    if (o.uit || Math.abs(o.k.nr - E.kamerNu) > 1) continue;
    const s = o.s,
      d = Math.hypot(sp.pos.x - o.x, sp.pos.z - o.z),
      opVloer = sp.pos.y < o.y + 1 && sp.pos.y > o.y - 1,
      vij = o.k.vijanden;
    if (s.kind === 'traag') {
      if (d < o.r && opVloer) {
        sp.traag = Math.max(sp.traag, 0.25);
        if (t > (o.plonsT || 0) && o.naam !== 'web') {
          o.plonsT = t + 0.7;
          stoot(v3(sp.pos.x, o.y + 0.2, sp.pos.z), 4, s.vloer, 2, 2, 0.6);
        }
      }
      if (s.ook)
        for (const v of vij)
          if (!v.dood && !v.def.vlieg && Math.hypot(v.pos.x - o.x, v.pos.z - o.z) < o.r) {
            v.traag = Math.max(v.traag || 0, 0.3);
            v.traagF = 0.4;
          }
      if (s.hp && geslagen(o, t)) {
        stoot(v3(o.x, o.y + 0.6, o.z), 10, s.vloer, 4, 3);
        sfx('webWeg');
        if (--o.hp <= 0) weg(o);
        else (o.vlek.scale.multiplyScalar(0.75), (o.r *= 0.75));
      }
    } else if (s.kind === 'stuiter') {
      const veer = (t - (o.veerT || -9)) * 6;
      o.ding.scale.y = o.ding.maat * (veer < 3 ? 1 - 0.45 * Math.cos(veer * 3) * Math.exp(-veer) : 1);
      if (d < o.r + 0.2 && sp.pos.y < o.y + 1.5 && sp.pos.y > o.y + 0.2 && sp.vy <= 0) {
        sp.vy = 19;
        sp.opGrond = false;
        sp.sprongen = 1;
        o.veerT = t;
        sfx('stuiter');
        stoot(v3(o.x, o.y + 1, o.z), 8, [s.vloer, K.CREAM], 4, 4);
      }
      for (const v of vij)
        if (!v.dood && !v.def.vlieg && !v.def.baas && t > (v.stuiterT || 0) && Math.hypot(v.pos.x - o.x, v.pos.z - o.z) < o.r) {
          v.stuiterT = t + 2;
          o.veerT = t;
          duw(v, { x: o.x + (Math.random() - 0.5), z: o.z + (Math.random() - 0.5) }, 2.5);
          sfx('stuiter', { toon: -4 });
        }
    } else if (s.kind === 'klap' || s.kind === 'plaat') {
      let u; // 0 tot 1 is de waarschuwing, daarna de klap
      if (s.kind === 'klap') {
        const f = (t + o.fase) % s.om;
        u = f > s.om - 1.1 ? (f - (s.om - 1.1)) / 1.1 : -1;
        if (f < 0.15 && o.geladen) u = 1;
      } else {
        if (
          !o.afT &&
          t > (o.klaarT || 0) &&
          ((d < o.r && opVloer) || vij.some(v => !v.dood && !v.def.vlieg && Math.hypot(v.pos.x - o.x, v.pos.z - o.z) < o.r))
        ) {
          o.afT = t + 0.6;
          sfx('klik');
        }
        u = o.afT ? Math.min(1, 1 - (o.afT - t) / 0.6) : -1;
        o.geladen = !!o.afT;
      }
      if (u >= 0 && u < 1) {
        o.geladen = true;
        o.kring.scale.set(o.r * u, 1, o.r * u);
        o.kring.visible = true;
      } else if (o.geladen) {
        o.geladen = false;
        o.afT = 0;
        o.klaarT = t + 3;
        o.kring.visible = false;
        const kl = [s.vloer, K.CREAM];
        stoot(v3(o.x, o.y + 0.5, o.z), 22, kl, 7, 9);
        ring(v3(o.x, o.y + 0.2, o.z), o.r, s.vloer, 0.35, 0.06);
        sfx(s.vast ? 'wortel' : s.kind === 'plaat' ? 'pijl' : s.zacht ? 'windvlaag' : 'geiser', { vol: 0.6 });
        hulp.raakMonsters(o, o.x, o.z, o.r, o.y, 3, s.f, 0.5, kl, !s.vast);
        if (s.vast)
          for (const v of vij)
            if (!v.dood && !v.def.baas && Math.hypot(v.pos.x - o.x, v.pos.z - o.z) < o.r)
              v.verdoofd = Math.max(v.verdoofd || 0, 1.6);
        if (d < o.r && sp.pos.y < o.y + 2.5 && sp.pos.y > o.y - 1 && sp.onkwetsbaar <= 0) {
          if (!s.zacht) schadeSpeler(sp.stats.maxLeven * s.f * 0.7, { puur: true });
          if (s.op) {
            sp.vy = s.op;
            sp.opGrond = false;
          }
          if (s.vast) {
            sp.vast = s.vast;
            getal(sp.pos, 'vast!', 'mis');
          }
        }
      } else o.kring.visible = false;
    } else if (s.kind === 'wolk') {
      if (o.gasT > t) {
        o.gas.visible = true;
        o.gas.scale.x = o.gas.scale.z = 4 + Math.sin(t * 3) * 0.3;
        hulp.raakMonsters(o, o.x, o.z, 4, o.y, 3, 0.07, 0.6, [s.ding, K.CREAM]);
        if (d < 4 && opVloer && t > (o.pijnT || 0)) {
          o.pijnT = t + 0.7;
          schadeSpeler(sp.stats.maxLeven * 0.04, { puur: true });
        }
      } else {
        o.gas.visible = false;
        const terug = t > (o.terugT || 0);
        o.ding.visible = terug;
        o.ding.scale.setScalar(o.ding.maat * (1 + Math.sin(t * 2 + o.fase) * 0.06));
        if (
          terug &&
          (geslagen(o, t) || vij.some(v => !v.dood && v.smijt > 0 && Math.hypot(v.pos.x - o.x, v.pos.z - o.z) < 1.6))
        ) {
          o.gasT = t + 5;
          o.terugT = t + 14;
          sfx('plof');
          stoot(v3(o.x, o.y + 1, o.z), 26, [s.ding, K.CREAM], 6, 8);
        }
      }
    } else if (s.kind === 'kristal') {
      const terug = t > (o.terugT || 0);
      o.ding.visible = terug;
      o.ding.scale.y = o.ding.maat * (1 + Math.sin(t * 2.5 + o.fase) * 0.06);
      if (terug && geslagen(o, t)) {
        o.terugT = t + 9;
        sfx('glas');
        stoot(v3(o.x, o.y + 1.2, o.z), 30, [s.ding, K.CREAM], 9, 9);
        ring(v3(o.x, o.y + 0.2, o.z), 5, s.ding, 0.4, 0.06);
        hulp.raakMonsters(o, o.x, o.z, 5, o.y, 3.5, 0.3, 0.2, [s.ding, K.CREAM], true);
      }
    } else if (s.kind === 'stapel') {
      const levend = vij.filter(v => !v.dood && !v.weg),
        eigen = levend.filter(v => v.uitStapel === o).length;
      o.ding.material.rotation = Math.sin(t * 8) * (t < (o.schudT || 0) ? 0.12 : 0);
      if (o.k.actief && !o.k.schoon && levend.length - eigen <= 0 && !(o.k.komt && o.k.komt.length) && t > o.k.t0 + 2) {
        stoot(v3(o.x, o.y + 0.6, o.z), 18, [s.ding, K.CREAM], 5, 5);
        sfx('puin');
        weg(o);
        continue;
      } // alleen de stapel is nog over: hij zakt in elkaar
      if (o.k.actief && !o.k.schoon && eigen < 2 && t > (o.komT ||= t + 4)) {
        o.komT = t + 8;
        o.schudT = t + 0.6;
        const v = hulp.roep(o.k, 'skelet', o.x + 1.2, o.z + 0.6, { hulpje: true, hpF: 0.6 });
        if (v) v.uitStapel = o;
        sfx('botten');
        stoot(v3(o.x, o.y + 0.8, o.z), 10, [s.ding, K.CREAM], 4, 5);
      }
      if (geslagen(o, t)) {
        o.schudT = t + 0.3;
        stoot(v3(o.x, o.y + 0.8, o.z), 8, [s.ding, K.CREAM], 4, 3);
        sfx('botten', { toon: 3 });
        if (--o.hp <= 0) {
          getal(v3(o.x, o.y + 1.5, o.z), 'gebroken', 'krit');
          sfx('puin');
          weg(o);
        }
      }
    } else if (s.kind === 'kar') {
      const uit = Math.sin(t * o.snel + o.fase) * o.half,
        x = o.mx + o.ax * uit,
        z = o.mz + o.az * uit;
      o.ding.position.x = x;
      o.ding.position.z = z;
      if (s.rond) o.ding.material.rotation = -uit * 1.1;
      if (t > (o.ratelT || 0) && d < 30 && o.k.nr === E.kamerNu) {
        o.ratelT = t + 0.5;
        sfx('ratel', { vol: Math.max(0.05, 0.3 - Math.hypot(sp.pos.x - x, sp.pos.z - z) * 0.012) });
      }
      hulp.raakMonsters(o, x, z, 1.5, o.y, 2, 0.14, 0.9, [s.ding, K.CREAM], true);
      if (
        Math.hypot(sp.pos.x - x, sp.pos.z - z) < 1.5 &&
        sp.pos.y < o.y + 1.2 &&
        sp.pos.y > o.y - 1 &&
        sp.onkwetsbaar <= 0 &&
        t > (o.raakT || 0)
      ) {
        o.raakT = t + 0.9;
        schadeSpeler(sp.stats.maxLeven * 0.15, { puur: true });
        sfx('bonk');
        stoot(v3(sp.pos.x, sp.pos.y + 1, sp.pos.z), 10, [s.ding, K.KORAAL], 5, 3);
      }
    }
  }
}
