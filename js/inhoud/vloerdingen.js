// Dingen op de vloer van gevechtskamers en gangen: webben, geisers, mijnkarren. Elk ding raakt zowel de speler als de monsters.
// Een ding is één regel in VLOERDINGEN en komt in een kerker via mech van een thema (werelden.js) of dingen van een baasarena:
//   kind          hoe het zich gedraagt, een blok uit VLOERGEDRAG
//   vloer, ding   kleur van de vlek op de vloer en van het ding zelf;  door: hoe doorzichtig de vlek is
//   r, hp         straal, en hoe vaak je moet slaan
//   f             schade als deel van het leven;  op: hoe hard je omhoog vliegt;  vast: zo lang zit je vast;  zacht: doet jou geen pijn
//   plaatje, maat tekening uit buitplaatjes.js (stuiter en kar)
// Een nieuw gedrag is een blok in VLOERGEDRAG: zet(E, k, o, c, o2) maakt wat je ziet, werk(o, k) is wat het elk beeldje doet.
import { THREE, scene } from '../render.js';
import { K } from '../basis.js';
import { G } from '../staat.js';
import { stoot, ring, getal, v3 } from '../spel/effecten.js';
import { schadeSpeler, duw } from '../spel/schade.js';
import { projectielen } from '../spel/projectielen.js';
import { sfx } from '../geluid.js';
import { plaatjeIn } from '../buitplaatjes.js';
// de dingen zelf zijn platte plaatjes in inktstijl; de vlek op de vloer blijft een schijf
const hx = n => '#' + n.toString(16).padStart(6, '0');
export const plat = (E, soort, x, y, z, maat, kl, kl2) => {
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
const zet = (E, geo, m, x, y, z, sx, sy = sx, sz = sx) => {
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.eigenGeo = false;
  scene.add(mesh);
  E.meshes.push(mesh);
  return mesh;
};

export const VLOERDINGEN = {
  web: { kind: 'traag', vloer: 0xf3f1ea, door: 0.55, r: 2.6, hp: 2 },
  water: { kind: 'traag', vloer: 0x4fb3d9, door: 0.5, r: 3.4, ook: true },
  modder: { kind: 'traag', vloer: 0x5a4632, door: 0.7, r: 3.2, ook: true },
  paddenstoel: { kind: 'stuiter', plaatje: 'stuiterzwam', vloer: 0xff5757, ding: 0xfffefb, r: 1.3 },
  zwam: { kind: 'stuiter', plaatje: 'stuiterzwam', vloer: 0x9a6bff, ding: 0xf9b3d5, r: 1.3 },
  palm: { kind: 'stuiter', plaatje: 'stuiterpalm', vloer: 0x6fd13f, ding: 0xe8b84a, r: 1.3 },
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
  mijnkar: { kind: 'kar', plaatje: 'mijnkar', maat: 2.6, ding: 0x8a7468 },
  wijnvat: { kind: 'kar', plaatje: 'rolvat', ding: 0x8a5a3c, rond: true },
  sneeuwbal: { kind: 'kar', plaatje: 'sneeuwbal', ding: 0xfffefb, rond: true },
};
const maakKring = (E, k, o) => zet(E, schijf, mat(K.KORAAL, 0.75), o.x, k.y + 0.1, o.z, 0.01, 1, 0.01);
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

// de klap van klap en plaat: u van 0 tot 1 is de waarschuwing (de kring groeit), daarna slaat hij toe
function slaToe(o, k, u) {
  const sp = G.speler,
    s = o.s,
    { d, vij, t, hulp } = k;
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
        if (!v.dood && !v.def.baas && Math.hypot(v.pos.x - o.x, v.pos.z - o.z) < o.r) v.verdoofd = Math.max(v.verdoofd || 0, 1.6);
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
}
// k bij werk = { E, d (afstand tot de speler), opVloer (staat de speler op de grond?), vij (monsters in de kamer), t, hulp: { raakMonsters, roep } }
export const VLOERGEDRAG = {
  // web, water, modder: je loopt er langzaam doorheen (een web hak je weg; water en modder vertragen ook monsters)
  traag: {
    werk(o, { d, opVloer, vij, t }) {
      const sp = G.speler,
        s = o.s;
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
    },
  },
  // je stuitert omhoog, een monster wordt weggeschoten
  stuiter: {
    zet(E, k, o) {
      const s = o.s;
      o.ding = plat(E, s.plaatje, o.x, k.y, o.z, 2.6, s.vloer, s.ding);
      o.vlek.visible = false;
    },
    werk(o, { d, vij, t }) {
      const sp = G.speler,
        s = o.s;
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
    },
  },
  // geiser, stamphamer, wortel: op een vast ritme (om = om de zoveel tellen), met een kring als waarschuwing
  klap: {
    zet(E, k, o) {
      o.kring = maakKring(E, k, o);
    },
    werk(o, k) {
      const s = o.s,
        { t } = k;
      const f = (t + o.fase) % s.om,
        u = f < 0.15 && o.geladen ? 1 : f > s.om - 1.1 ? (f - (s.om - 1.1)) / 1.1 : -1;
      slaToe(o, k, u);
    },
  },
  // wie erop stapt krijgt even later pijlen
  plaat: {
    zet(E, k, o) {
      o.kring = maakKring(E, k, o);
    },
    werk(o, k) {
      const { d, opVloer, vij, t } = k;
      if (
        !o.afT &&
        t > (o.klaarT || 0) &&
        ((d < o.r && opVloer) || vij.some(v => !v.dood && !v.def.vlieg && Math.hypot(v.pos.x - o.x, v.pos.z - o.z) < o.r))
      ) {
        o.afT = t + 0.6;
        sfx('klik');
      }
      const u = o.afT ? Math.min(1, 1 - (o.afT - t) / 0.6) : -1;
      o.geladen = !!o.afT;
      slaToe(o, k, u);
    },
  },
  // sla of schiet hem open en er hangt gif waar monsters in stikken
  wolk: {
    zet(E, k, o) {
      const s = o.s;
      o.ding = plat(E, 'sporenbol', o.x, k.y, o.z, 2, s.ding);
      o.gas = zet(E, bolG, mat(s.ding, 0.3), o.x, k.y + 1, o.z, 4, 1.6, 4);
      o.gas.visible = false;
    },
    werk(o, { d, opVloer, vij, t, hulp }) {
      const sp = G.speler,
        s = o.s;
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
    },
  },
  // sla of schiet hem en hij spat uit elkaar tussen de monsters, daarna groeit hij terug
  kristal: {
    zet(E, k, o) {
      const s = o.s;
      o.ding = plat(E, 'spits', o.x, k.y, o.z, 2.6, s.ding);
    },
    werk(o, { t, hulp }) {
      const s = o.s;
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
    },
  },
  // er blijven skeletten uit opstaan tot je hem breekt
  stapel: {
    zet(E, k, o) {
      const s = o.s;
      o.ding = plat(E, 'bottenstapel', o.x, k.y, o.z, 2.4, s.ding);
    },
    werk(o, { vij, t, hulp }) {
      const s = o.s;
      const levend = vij.filter(v => !v.dood && !v.weg),
        eigen = levend.filter(v => v.uitStapel === o).length;
      o.ding.material.rotation = Math.sin(t * 8) * (t < (o.schudT || 0) ? 0.12 : 0);
      if (o.k.actief && !o.k.schoon && levend.length - eigen <= 0 && !(o.k.komt && o.k.komt.length) && t > o.k.t0 + 2) {
        stoot(v3(o.x, o.y + 0.6, o.z), 18, [s.ding, K.CREAM], 5, 5);
        sfx('puin');
        weg(o);
        return;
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
    },
  },
  // rolt heen en weer door de kamer, spring eroverheen. o2.langs kiest de richting
  kar: {
    zet(E, k, o, c, o2) {
      const s = o.s;
      const { x, z } = o;
      const langs = o2.langs ?? c.r() < 0.5,
        [ax, az] = langs ? k.voor : [-k.voor[1], k.voor[0]],
        uit = (x - k.midden[0]) * ax + (z - k.midden[1]) * az;
      o.ax = ax;
      o.az = az;
      o.half = Math.max(4, ((langs ? k.w : k.h) / 2 - 2) * 4);
      o.mx = x - ax * uit;
      o.mz = z - az * uit;
      o.r = 1.5;
      o.ding = plat(E, s.plaatje, x, k.y, z, s.maat || 2.1, s.ding);
      if (s.rond) {
        o.ding.center.set(0.5, 0.5);
        o.ding.position.y = k.y + 1.05;
      }
      o.snel = 0.7 + c.r() * 0.4;
    },
    werk(o, { d, t, E, hulp }) {
      const sp = G.speler,
        s = o.s;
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
    },
  },
};

// zet één ding op een plek in de wereld
export function zetVloerding(E, k, c, naam, x, z, o2 = {}) {
  const s = VLOERDINGEN[naam];
  if (!s) return null;
  E.zones ||= [];
  const o = { naam, s, k, x, z, y: k.y, r: s.r, fase: c.r() * 6, hp: s.hp || 0, t: 0 };
  if (s.vloer) o.vlek = zet(E, schijf, mat(s.vloer, s.door || 0.8), x, k.y + 0.07, z, s.r, 1, s.r);
  VLOERGEDRAG[s.kind].zet?.(E, k, o, c, o2);
  E.zones.push(o);
  return o;
}
