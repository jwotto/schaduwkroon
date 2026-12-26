// Monsters maken en weghalen, en de vaste plekken waar ze staan.

import { THREE, opVloer, scene, schaduwGeo, schaduwMat } from '../render.js';
import { TAU, rnd, kies, zaad } from '../basis.js';
import { hoogte, steilheid } from '../wereld/land.js';
import { grond, vrijePlek } from '../wereld/botsing.js';
import { G, S } from '../staat.js';
import { KAMPEN } from '../inhoud/monsters/kampen.js';
import { vijandLeven } from '../inhoud/niveaus.js';
import { MONSTERS } from '../inhoud/monsters/index.js';
import { v3 } from '../spel/effecten.js';
import { beeld, houdingVan, zichtHoogte } from './beeld.js';

let nummer = 0; // elk monster een eigen nummer, zodat spelers het over hetzelfde monster kunnen hebben
export function maakVijand(soort, x, z, lvl, o = {}) {
  const def = MONSTERS[soort],
    m = MONSTERS[def.plaatje || soort].tekening || { b: def.hoog * 1.1, h: def.hoog * 1.1 },
    schaal = (o.schaal || def.schaal || 1) * (def.dier || def.pop || def.baas ? 1 : 1.5); // monsters zijn flink groter getekend, zodat ze indruk maken
  if (o.kerkerVan) {
    const r_ = def.r * schaal * 0.6;
    let p = vrijePlek(x, z, grond(x, z, o.y ?? 500, 999).y, r_, 1.6); // nooit in een muur of zuil verschijnen: eerst een vrije plek op dezelfde hoogte, anders op de vloer van de kamer
    if (!p && o.vloerY !== undefined) {
      p = vrijePlek(x, z, o.vloerY, r_, 1.6);
      if (p) o = { ...o, y: o.vloerY + 1 };
    }
    if (p) [x, z] = p;
  } // nooit in een muur of zuil verschijnen
  const v = {
    nr: ++nummer,
    soort,
    plaatje: def.plaatje || soort,
    def,
    lvl,
    schaal,
    pos: v3(x, 0, z),
    thuis: [x, z],
    richting: rnd(TAU),
    staat: 'rust',
    t: rnd(3),
    cd: {},
    pijnT: 0,
    bevroren: 0,
    verdoofd: 0,
    traag: 0,
    merk: 0,
    loop: rnd(1),
    duwX: 0,
    duwZ: 0,
    fase: 0,
    popT: 0,
    ...o,
  };
  v.zichtH = (MONSTERS[v.plaatje].tekening ? zichtHoogte(v.plaatje, MONSTERS[v.plaatje].tekening) : def.hoog) * schaal;
  v.maxHp = v.hp = Math.round(vijandLeven(lvl) * def.hp * (o.hpF || 1));
  v.pos.y = grond(x, z, o.y ?? 500, 999).y + (def.vlieg || 0);
  const mat = opVloer(
    new THREE.SpriteMaterial({
      map: beeld(v.plaatje, false, 'adem:0', 0, def.baas || def.elite),
      alphaTest: 0.4,
      side: THREE.DoubleSide,
    }),
  );
  v.sp = new THREE.Sprite(mat);
  v.b = m.b * schaal;
  v.h = m.h * schaal;
  v.sp.center.set(0.5, 1 - 245 / 256);
  v.sp.scale.set(v.b, v.h, 1);
  v.sp.position.copy(v.pos);
  v.beeld = { soort: v.plaatje, rug: false, houding: houdingVan('adem:0', 0, def.baas || def.elite) };
  v.schaduw = new THREE.Mesh(schaduwGeo, schaduwMat);
  v.schaduw.scale.setScalar(def.r * schaal * 1.1);
  scene.add(v.sp, v.schaduw);
  G.vijanden.push(v);
  for (const a of def.aanval) v.cd[a.t + (a.naam || '')] = rnd(0.3, 1) * a.cd * (a.t === 'mep' ? 0.3 : 0.6);
  return v;
}
export function haalWeg(v) {
  v.weg = true;
  scene.remove(v.sp, v.schaduw);
  v.sp.material.dispose();
  const i = G.vijanden.indexOf(v);
  if (i >= 0) G.vijanden.splice(i, 1);
  if (v.plek) v.plek.v = null;
  for (const g of v.gevaren || []) g.weg = true;
}
export function wisVijanden(filter) {
  for (const v of [...G.vijanden]) if (!filter || filter(v)) haalWeg(v);
}

// ------------------------------------------------------------------ plekken waar vijanden opduiken
const KAMPIOEN = [
  ['Razende', { schaal: 1.3, hpF: 2.4, fase: 1 }],
  ['Gepantserde', { schaal: 1.3, hpF: 4 }],
  ['Reusachtige', { schaal: 1.65, hpF: 3.2 }],
  ['Oeroude', { schaal: 1.4, hpF: 3, fase: 1 }],
];
export const plekken = [];
export function initPlekken() {
  const r = zaad(4242);
  KAMPEN.forEach(([soort, p, straal, n, lvl], k) => {
    for (let i = 0; i < n; i++) {
      let x = p[0],
        z = p[1];
      for (let poging = 0; poging < 10; poging++) {
        const a = r() * TAU,
          d = Math.sqrt(r()) * straal;
        x = p[0] + Math.cos(a) * d;
        z = p[1] + Math.sin(a) * d;
        if (hoogte(x, z) > 1 && steilheid(x, z) < 0.8) break;
      }
      plekken.push({ soort, x, z, lvl: Math.min(20, lvl + (r() < 0.3 ? 1 : 0)), v: null, terug: 0, kamp: k });
    }
  });
}
export function plek(soort, x, z, lvl, o = {}) {
  const p = { soort, x, z, lvl, v: null, terug: 0, ...o };
  plekken.push(p);
  return p;
}
let plekT = 0;
export function werkPlekken(dt) {
  plekT -= dt;
  if (plekT > 0) return;
  plekT = 0.4;
  const sp = G.speler;
  for (const p of plekken) {
    if ((p.kerker || null) !== (G.kerker || null)) {
      if (p.v) haalWeg(p.v);
      continue;
    }
    if (p.uit && p.uit()) {
      if (p.v && p.v.staat === 'rust') haalWeg(p.v);
      continue;
    }
    const d = Math.hypot(p.x - sp.pos.x, p.z - sp.pos.z);
    if (!p.v && d < (p.kerker ? 400 : 72) && G.tijd >= p.terug && !p.eenmalig?.gedaan && (p.kerker || !p.geweest || d > 34)) {
      // een verslagen vijand komt pas terug als je er niet bovenop staat
      p.geweest = true;
      const def = MONSTERS[p.soort];
      let kamp = null;
      if (!p.extra && !p.kerker && !def.baas && !def.elite && !def.dier && !def.pop && p.lvl >= 2 && Math.random() < 0.07) {
        const k = kies(KAMPIOEN);
        kamp = { kampioen: k[0], naam: k[0] + ' ' + def.naam.toLowerCase(), elite: true, ...k[1] };
      }
      p.v = maakVijand(p.soort, p.x, p.z, p.lvl, { plek: p, y: p.y, ...(p.extra || {}), ...(kamp || {}) });
      if (p.eenmalig) p.eenmalig.gedaan = true;
    } else if (p.v && !p.kerker && d > 100 && p.v.staat !== 'jaag' && p.v.staat !== 'aanval') haalWeg(p.v);
  }
}
// welke plekken zijn nog leeg, en voor hoe lang? (wordt bewaard, zodat verslagen vijanden na het laden niet meteen terug zijn)
export function plekkenStand() {
  const uit = {};
  plekken.forEach((p, i) => {
    const rest = p.terug - G.tijd;
    if (rest > 1) uit[i] = Math.round(Math.min(rest, 1e7));
  });
  return uit;
}
export function zetPlekkenStand(stand) {
  for (const [i, rest] of Object.entries(stand || {})) {
    const p = plekken[+i];
    if (p) {
      p.terug = G.tijd + rest;
      p.geweest = true;
    }
  }
}
export function herstelKerker(naam) {
  for (const p of plekken)
    if (p.kerker === naam) {
      if (p.v) haalWeg(p.v);
      if (!p.blijftDood || !S.vlaggen[p.blijftDood]) {
        p.terug = 0;
        if (p.eenmalig) p.eenmalig.gedaan = false;
      }
    }
}
