// Vijanden: plaatjes (uit monsters.js, vooraf getekend per stand), waar ze opduiken, hoe ze denken en aanvallen, en wat ze laten vallen.
import { THREE, scene, schaduwGeo, schaduwMat } from './render.js';
import { buitPlaatje } from './buitplaatjes.js';
import { K, TAU, klem, lerp, rnd, kies, hoekVerschil, naarHoek, stuur, op, zaad, HEX } from './basis.js';
import { loopVrij, routeStap } from './route.js';
import { hoogte, grond, botst, botstMuur, steilheid, zichtlijn, vrijePlek } from './wereld.js';
import { G, S, krijgXp, inTas, boekRang, instel, isBeter, trekAan, maakPlaats } from './staat.js';
import {
  VIJAND,
  KAMPEN,
  ROMMEL,
  vijandLeven,
  vijandSchade,
  xpVijand,
  rolBuit,
  maakItem,
  maakUniek,
  ZELDZAAM,
  SPUL,
} from './data.js';
import { MONSTERS } from './monsters.js';
import {
  projectielen,
  gevaar,
  golf,
  inGevaar,
  projectiel,
  schadeSpeler,
  schadeVijand,
  stoot,
  getal,
  v3,
  ring,
  flits,
} from './spel.js';
import { sfx } from './geluid.js';
import { trekje, trekjeDood } from './trekjes.js';

// ------------------------------------------------------------------ plaatjes: per soort en stand één keer getekend
const cache = new Map();
function beeld(soort, rug, stand, fase, groot) {
  const sleutel = `${soort}|${rug ? 1 : 0}|${stand}|${fase}`;
  let tex = cache.get(sleutel);
  if (tex) return tex;
  const maat = groot ? 448 : 256,
    cv = document.createElement('canvas');
  cv.width = cv.height = maat;
  const g = cv.getContext('2d');
  g.scale(maat / 256, maat / 256);
  const p = { loop: 0, adem: 0.2, aanval: 0, pijn: 0, rug, lw: groot ? 5 : 6, fase };
  const [soortStand, nr] = stand.split(':');
  if (soortStand === 'adem') p.adem = [0.2, 0.7][+nr];
  if (soortStand === 'loop') p.loop = [0.01, 0.25, 0.5, 0.75][+nr];
  if (soortStand === 'aanval') p.aanval = [0.2, 0.5, 0.8][+nr];
  if (soortStand === 'pijn') p.pijn = 1;
  const m = MONSTERS[soort];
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
// hoe hoog een monster getekend is, in meters (de bovenkant van het plaatje, niet de opgegeven hoogte): daar meten schoten en kopschoten mee,
// zodat een schot op de kop die je ziet ook echt een kopschot is. Wordt per tekening één keer gemeten.
const zichtCache = {};
function zichtHoogte(plaatje, m) {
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
export function maakVijand(soort, x, z, lvl, o = {}) {
  const def = VIJAND[soort],
    m = MONSTERS[def.plaatje || soort] || { b: def.hoog * 1.1, h: def.hoog * 1.1 },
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
  v.zichtH = (MONSTERS[v.plaatje] ? zichtHoogte(v.plaatje, MONSTERS[v.plaatje]) : def.hoog) * schaal;
  v.maxHp = v.hp = Math.round(vijandLeven(lvl) * def.hp * (o.hpF || 1));
  v.pos.y = grond(x, z, o.y ?? 500, 999).y + (def.vlieg || 0);
  const mat = new THREE.SpriteMaterial({
    map: beeld(v.plaatje, false, 'adem:0', 0, def.baas || def.elite),
    alphaTest: 0.4,
    side: THREE.DoubleSide,
  });
  v.sp = new THREE.Sprite(mat);
  v.b = m.b * schaal;
  v.h = m.h * schaal;
  v.sp.center.set(0.5, 1 - 240 / 256);
  v.sp.scale.set(v.b, v.h, 1);
  v.sp.position.copy(v.pos);
  v.schaduw = new THREE.Mesh(schaduwGeo, schaduwMat);
  v.schaduw.scale.setScalar(def.r * schaal * 1.1);
  scene.add(v.sp, v.schaduw);
  G.vijanden.push(v);
  for (const a of def.aanval) v.cd[a.t + (a.naam || '')] = rnd(0.3, 1) * a.cd * (a.t === 'mep' ? 0.3 : 0.6);
  return v;
}
function haalWeg(v) {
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
function werkPlekken(dt) {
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
      const def = VIJAND[p.soort];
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

// ------------------------------------------------------------------ lopen
function stap(v, tx, tz, snel, dt) {
  const dx = tx - v.pos.x,
    dz = tz - v.pos.z,
    d = Math.hypot(dx, dz);
  if (d < 0.05) return false;
  const s = Math.min(d, snel * dt),
    nx = v.pos.x + (dx / d) * s,
    nz = v.pos.z + (dz / d) * s;
  v.richting = naarHoek(v.richting, Math.atan2(dx, dz), dt * 9);
  return zetOp(v, nx, nz);
}
// weggesmeten: alleen muren houden je tegen, een rand of een lavapoel niet
function zetVrij(v, nx, nz) {
  const basisY = v.pos.y - (v.def.vlieg || 0),
    r = v.def.r * v.schaal * 0.6;
  if (botstMuur(nx, nz, basisY, r)) return false;
  v.pos.x = nx;
  v.pos.z = nz;
  v.grondY = undefined;
  return true;
}
// tegen een muur of een zuil geknald
function bonk(v) {
  v.duwX = v.duwZ = 0;
  v.smijt = 0;
  if (G.tijd < (v.bonkT || 0)) return;
  v.bonkT = G.tijd + 0.8;
  sfx('bonk');
  stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 10, [K.CREAM, K.ZON], 5, 3);
  getal(v3(v.pos.x, v.pos.y + v.zichtH + 0.5, v.pos.z), 'BONK', 'krit');
  stuur('beuk', v.pos.x, v.pos.z, 1.2, 1);
  if (!v.def.baas) v.verdoofd = Math.max(v.verdoofd || 0, 0.9);
  schadeVijand(v, Math.max(G.speler.stats.aanval * 0.8, v.maxHp * 0.08), { vast: true, dot: true });
}
// van een rand of een verdwenen platform gevallen. Gewone monsters zijn weg (hun buit ligt waar ze het laatst veilig stonden), elites, kampioenen, bazen en doelwitten klimmen terug met schade
function val(v) {
  const p = v.veilig || [v.thuis[0], v.pos.y, v.thuis[1]];
  sfx('monsterVal');
  getal(v3(v.pos.x, v.pos.y + 2, v.pos.z), 'GEVALLEN', 'krit');
  stoot(v3(v.pos.x, v.pos.y, v.pos.z), 14, [K.CREAM, 0x9a6bff], 5, 6);
  v.duwX = v.duwZ = 0;
  v.smijt = 0;
  v.valT = 0;
  stuur('monsterGevallen', v);
  if (v.def.baas || v.def.elite || v.kampioen || v.eind) {
    v.pos.set(p[0], p[1] + (v.def.vlieg || 0), p[2]);
    v.verdoofd = Math.max(v.verdoofd || 0, 1.5);
    stoot(v3(p[0], p[1] + 1, p[2]), 12, 0x9a6bff, 4, 5);
    schadeVijand(v, v.maxHp * (v.def.baas ? 0.06 : 0.2), { vast: true, dot: true });
  } else {
    v.buitPos = v3(p[0], p[1], p[2]);
    schadeVijand(v, v.maxHp * 9, { vast: true, dot: true });
  }
}
// zit de rechte weg dicht (een zuil, een gat, een hoek), dan loopt het monster er schuin omheen en houdt die kant even vast
function omweg(v, tx, tz, snel, dt) {
  const h = Math.atan2(tx - v.pos.x, tz - v.pos.z);
  if (!(v.omT > G.tijd)) {
    v.omKant = Math.random() < 0.5 ? 1 : -1;
  }
  v.omT = G.tijd + 0.9;
  for (const [k, a] of [
    [1, 1.0],
    [1, 1.7],
    [-1, 1.0],
    [-1, 1.7],
  ]) {
    const h2 = h + v.omKant * k * a;
    if (stap(v, v.pos.x + Math.sin(h2) * 3, v.pos.z + Math.cos(h2) * 3, snel, dt)) {
      if (k < 0) v.omKant *= -1;
      return true;
    }
  }
  return false;
}
function zetOp(v, nx, nz) {
  const basisY = v.pos.y - (v.def.vlieg || 0),
    r = v.def.r * v.schaal * 0.6;
  let ok = false;
  for (const [x, z] of [
    [nx, nz],
    [nx, v.pos.z],
    [v.pos.x, nz],
  ]) {
    if (botstMuur(x, z, basisY, r)) continue;
    const gd = grond(x, z, basisY + 1.3, 1.3),
      g = gd.y;
    if (g < basisY - 3.5 || g > basisY + 1.7 || (g < -0.6 && !G.kerker)) continue;
    if (gd.doos?.schade && !v.opLava && !v.def.vlieg) continue; // uit zichzelf loopt een monster de lava niet in
    v.pos.x = x;
    v.pos.z = z;
    v.grondY = g;
    ok = true;
    break;
  }
  return ok;
}
// lichte monsters die over een gat of op een platform springen en je van een afstand bespringen
const SPRINGERS = { wolf: 1, schemerwolf: 1, spin: 1, gifspin: 1, goblin: 1, bandiet: 1, imp: 1, rat: 1, slijm: 1, slijmpje: 1 };
const BESPRING = { t: 'sprong', naam: 'bespring', cd: 8, bereik: [0, 12], wind: 0.6, r: 2.2, f: 1 };
// extra zetten van een baas: een slag rondom als je op hem blijft inhakken, een sprong naar je toe als je wegrent, een regen van inslagen in de laatste fase
const ROND = { t: 'mep', naam: 'rondomslag', rond: true, cd: 5, bereik: [0, 99], wind: 0.7, r: 6, f: 1.25 };
const BAASSPRONG = { t: 'sprong', naam: 'baassprong', cd: 7, bereik: [0, 99], wind: 0.8, r: 4.6, f: 1.4 };
const WANHOOP = { t: 'cirkel', naam: 'wanhoop', cd: 15, bereik: [0, 99], wind: 1.3, r: 3.4, n: 12, f: 1.3 };
// vlugge monsters springen weg: na een klap (zodat je volgende mist), als je vlak voor ze klaarstaat om te slaan, of als er een pijl of toverbal aankomt
const isVlug = v => !G.domAI && !v.def.baas && !v.def.pop && v.def.snel >= 4 && v.def.r <= 1.05 && !v.kampioen;
function ontwijk(v, dd) {
  if (!isVlug(v) || G.tijd < (v.ontwijkNa || 0) || v.traag > 0) return false;
  const sp = G.speler,
    sl = slimheidVan(v),
    dt = G.dt || 1 / 60;
  let vx = 0,
    vz = 0,
    kans = 0;
  if (v.hp < (v.hpZag ?? v.hp) - 0.5 && dd < 5) {
    kans = sl * 0.8;
    vx = v.pos.x - sp.pos.x;
    vz = v.pos.z - sp.pos.z;
  } else if (
    dd < 3.4 &&
    sp.vuurCd <= 0.12 &&
    Math.abs(hoekVerschil(sp.richting, Math.atan2(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z))) < 0.8
  ) {
    kans = sl * 1.1 * dt;
    vx = v.pos.x - sp.pos.x;
    vz = v.pos.z - sp.pos.z;
  } else
    for (const p of projectielen) {
      if (p.van !== 'speler' || p.ontw?.has(v)) continue;
      const dx = v.pos.x - p.pos.x,
        dz = v.pos.z - p.pos.z,
        d = Math.hypot(dx, dz),
        sn = Math.hypot(p.v.x, p.v.z);
      if (d > 9 || d < 0.5 || sn < 1 || (dx * p.v.x + dz * p.v.z) / (d * sn) < 0.97) continue;
      (p.ontw ||= new Set()).add(v);
      kans = sl * 0.55;
      vx = p.v.x;
      vz = p.v.z;
      break;
    }
  if (!kans || Math.random() > kans) return false;
  const l = Math.hypot(vx, vz) || 1,
    kant = Math.random() < 0.5 ? 1 : -1,
    terug = dd < 5 ? 0.6 : 0;
  vx /= l;
  vz /= l;
  v.ontwX = vx * terug + vz * kant * 0.8;
  v.ontwZ = vz * terug - vx * kant * 0.8;
  v.ontwijkT = 0.22;
  v.ontwijkNa = G.tijd + 2 + (1 - sl) * 3;
  sfx('ontwijk', { vol: 0.45 });
  stoot(v3(v.pos.x, v.pos.y + 0.3, v.pos.z), 6, K.CREAM, 3, 2);
  return true;
}
const BLIND = { roep: 1, genees: 1, teleport: 1, graaf: 1, bom: 1 }; // aanvallen die geen vrij zicht nodig hebben
const doelVan = v => ((v.doelBotto || v.lokT > G.tijd) && G.botto && !G.botto.neer ? G.botto : G.speler);
const naarDoel = v => {
  const d = doelVan(v);
  return Math.atan2(d.pos.x - v.pos.x, d.pos.z - v.pos.z);
};
const schadeVan = (v, a) => vijandSchade(v.lvl) * v.def.dmg * (a.f || 1) * (v.fase ? 1 + 0.12 * v.fase : 1);
// raak de speler (en Botto) als die in het gevaar staat
// zit er een muur of een zuil tussen de aanval en het doel? Dan raakt hij niet. Een bom of een gravend monster telt vanaf de plek van de klap, de rest vanaf het monster
function dekking(g, v, a, p) {
  if (!G.kerker) return false;
  const los = a.t === 'bom' || a.t === 'graaf',
    y = g.y0 ?? v.pos.y - (v.def.vlieg || 0);
  return !zichtlijn(los ? g.x : v.pos.x, (los ? y : v.pos.y) + 1.2, los ? g.z : v.pos.z, p.x, p.y + 1.2, p.z);
}
function raakIn(g, v, a, f = 1) {
  const sp = G.speler,
    b = G.botto;
  let raak = false;
  if (inGevaar(g, sp.pos.x, sp.pos.z, 0.25) && dekking(g, v, a, sp.pos)) {
    if (G.tijd > (sp.dekT || 0)) {
      sp.dekT = G.tijd + 0.8;
      getal(sp.pos, 'dekking', 'mis');
      sfx('dekking', { vol: 0.5 });
    }
  } else if (inGevaar(g, sp.pos.x, sp.pos.z, 0.25) && Math.abs(sp.pos.y - (g.y0 ?? v.pos.y - (v.def.vlieg || 0))) < 3.2) {
    raak = schadeSpeler(schadeVan(v, a) * f, { van: v, lvl: v.lvl });
    if (raak) {
      if (a.gif) {
        sp.gifT = 4;
        sp.gifDps = schadeVan(v, a) * 0.12;
      }
      if (a.vast) sp.vast = a.vast;
    }
  }
  if (b && !b.neer && inGevaar(g, b.pos.x, b.pos.z) && !dekking(g, v, a, b.pos)) stuur('bottoPijn', schadeVan(v, a) * f * 0.5);
  return raak;
}
// waar is de speler over t tellen? Loopt hij een bocht (rondjes om een monster), dan rekent dit de bocht mee. f = hoe goed het monster dat doorheeft (0 tot 1)
function voorspel(t, f = 1, bochtF = 1) {
  const sp = G.speler,
    vx = sp.vx || 0,
    vz = sp.vz || 0,
    sn = Math.hypot(vx, vz),
    w = (sp.bocht || 0) * bochtF;
  if (sn < 0.5 || t <= 0) return [0, 0];
  let dx, dz;
  if (Math.abs(w) < 0.25) {
    dx = vx * t;
    dz = vz * t;
  } else {
    const h = Math.atan2(vx, vz);
    dx = (sn / w) * (Math.cos(h) - Math.cos(h + w * t));
    dz = (sn / w) * (Math.sin(h + w * t) - Math.sin(h));
  }
  const l = Math.hypot(dx, dz),
    max = 7;
  if (l > max) {
    dx *= max / l;
    dz *= max / l;
  }
  return [dx * f, dz * f];
}
const leeft = v => !v.dood && !v.weg && v.verdoofd <= 0 && v.bevroren <= 0;

// ------------------------------------------------------------------ aanvallen
// hoe slim een monster vecht, van 0 tot 1: op gevaar 1 al een derde (rondjes rennen werkt nergens), daarna elke stap gevaar een stuk erbij; kampioenen en elites zijn een stap slimmer
const slimheidVan = v => {
  const g = (S.run?.m?.gevaar || 1) - 1;
  return Math.min(1, 0.35 + g * 0.17 + (v.def.elite || v.kampioen ? 0.2 : 0));
};
function begin(v, a) {
  if (Math.random() < 0.35) monsterStem(v, 0.3, 2); // af en toe een kreet bij een aanval
  const doel = doelVan(v),
    sp = doel.pos,
    eigenY = v.pos.y - (v.def.vlieg || 0);
  // slim mikken: een deel van de aanvallen (een op de acht op gevaar 1, de helft vanaf gevaar 5, bazen en kampioenen vaker) komt neer waar je naartoe loopt, niet waar je nu staat.
  // Rondjes om een monster rennen is dus niet meer veilig; stilstaan of omkeren op het goede moment wel.
  const slim = !G.domAI && doel === G.speler && Math.random() < (v.def.baas ? 0.6 : slimheidVan(v) * 0.6); // hoe gevaarlijker de missie, hoe vaker
  const mik = t => {
    if (!slim) return sp;
    const [lx, lz] = voorspel(t, 0.85);
    return { x: sp.x + lx, y: sp.y, z: sp.z + lz };
  };
  const naar = t => {
      const m = mik(t);
      return Math.atan2(m.x - v.pos.x, m.z - v.pos.z);
    },
    h = naar(a.wind * 0.7);
  v.staat = 'aanval';
  v.aanval = { a, t: 0, klaar: a.wind + 0.45 };
  v.richting = h;
  v.cd[a.t + (a.naam || '')] = a.cd * 0.78 * rnd(0.85, 1.15) * (v.fase ? 0.8 : 1);
  v.gevaren = [];
  const G_ = o => {
    const g = gevaar({ van: 'vijand', y0: eigenY, ...o });
    v.gevaren.push(g);
    return g;
  };
  const plas = (g, soort) => {
    if (!a.plas) return {};
    return {
      blijf: a.plas,
      plas: soort,
      tik: gg => {
        if (inGevaar(gg, G.speler.pos.x, G.speler.pos.z) && Math.abs(G.speler.pos.y - gg.rand.position.y) < 2.5)
          schadeSpeler(schadeVan(v, a) * 0.22, { lvl: v.lvl, ver: true });
      },
    };
  };
  const plasSoort =
    { gifplas: 'gif', vuurbal: 'vuur', hellevuur: 'vuur', schaduwkolk: 'schaduw' }[a.naam] ||
    (v.soort === 'slijm' ? 'gif' : 'vuur');
  switch (a.t) {
    case 'mep': {
      const af = a.rond ? 0 : a.r * 0.55;
      G_({
        vorm: 'cirkel',
        x: v.pos.x + Math.sin(h) * af,
        z: v.pos.z + Math.cos(h) * af,
        y: eigenY,
        r: a.r,
        wind: a.wind,
        raak: g => {
          if (!leeft(v)) return;
          raakIn(g, v, a);
          sfx('zwaard', { vol: 0.4, toon: -6 });
          ring(v3(g.x, g.rand.position.y, g.z), a.r, K.KORAAL, 0.3, 0.05);
          if (a.r > 3) {
            stuur('schud', 0.15);
            stuur('beuk', g.x, g.z, a.r, 2);
          }
        },
      });
      break;
    }
    case 'sprong': {
      const A = v.aanval;
      A.van = v.pos.clone();
      const m = mik(a.wind + 0.3);
      A.naar = v3(m.x, grond(m.x, m.z, sp.y + 1, 2).y + (v.def.vlieg || 0), m.z);
      A.klaar = a.wind + 0.3 + 0.45;
      G_({
        vorm: 'cirkel',
        x: m.x,
        z: m.z,
        y: sp.y,
        r: a.r,
        wind: a.wind + 0.3,
        ...plas(null, plasSoort),
        raak: g => {
          if (v.dood || v.weg) return;
          raakIn(g, v, a);
          stoot(v.pos, 8, K.CREAM, 5, 2);
          sfx('land');
        },
      });
      break;
    }
    case 'storm': {
      v.aanval.klaar = a.wind + 0.45 + 0.6;
      v.aanval.geraakt = false;
      G_({ vorm: 'lijn', x: v.pos.x, z: v.pos.z, y: eigenY, richting: h, lang: a.lang, breed: a.breed, wind: a.wind });
      sfx('lading', { vol: 0.4 });
      break;
    }
    case 'schot':
      v.aanval.klaar = a.wind + 0.4;
      break;
    case 'bom': {
      const m = mik(a.wind + a.vlucht),
        x = m.x + rnd(-1, 1),
        z = m.z + rnd(-1, 1);
      v.aanval.klaar = a.wind + 0.4;
      G_({
        vorm: 'cirkel',
        x,
        z,
        y: sp.y,
        r: a.r,
        wind: a.wind + a.vlucht,
        ...plas(null, plasSoort),
        raak: g => {
          raakIn(g, v, a);
          stoot(v3(g.x, g.rand.position.y + 0.5, g.z), 16, a.naam === 'rotsblok' ? [0x8d93a6, K.CREAM] : [0xff9a3c, K.ZON], 6, 5);
          sfx('explosie', { vol: 0.5 });
        },
      });
      v.aanval.bom = { x, z, y: sp.y };
      break;
    }
    case 'cirkel': {
      const m = mik(a.wind);
      for (let i = 0; i < a.n; i++) {
        const ang = rnd(TAU),
          d = i ? rnd(2.5, v.def.baas ? 10 : 6.5) : 0,
          x = m.x + Math.cos(ang) * d,
          z = m.z + Math.sin(ang) * d;
        G_({
          vorm: 'cirkel',
          x,
          z,
          y: sp.y,
          r: a.r,
          wind: a.wind + i * 0.2,
          ...plas(null, plasSoort),
          raak: g => {
            raakIn(g, v, a);
            stoot(
              v3(g.x, g.rand.position.y + 0.4, g.z),
              10,
              { gif: 0x6fd13f, schaduw: 0x9a6bff, vuur: 0xff9a3c }[plasSoort] || K.ZON,
              4,
              6,
            );
            sfx(a.naam === 'bliksem' ? 'bliksem' : 'vuurbal', { vol: 0.35 });
          },
        });
      }
      v.aanval.klaar = a.wind + 0.5;
      break;
    }
    case 'golf':
      G_({ vorm: 'cirkel', x: v.pos.x, z: v.pos.z, y: eigenY, r: 3, wind: a.wind });
      sfx('lading', { vol: 0.5 });
      v.aanval.klaar = a.wind + 0.5 + ((a.n || 1) - 1) * 0.7;
      break;
    case 'kegel': {
      const g = G_({
        vorm: 'kegel',
        x: v.pos.x,
        z: v.pos.z,
        y: eigenY,
        richting: h,
        hoek: a.hoek,
        lang: a.lang,
        wind: a.wind,
        blijf: a.duur,
        plas: plasSoort === 'vuur' ? 'vuur' : plasSoort,
        volg: v,
        tik: gg => {
          if (!leeft(v)) {
            gg.weg = true;
            return;
          }
          raakIn(gg, v, a);
        },
      });
      v.aanval.kegel = g;
      v.aanval.klaar = a.wind + a.duur + 0.4;
      sfx('lading', { vol: 0.5 });
      break;
    }
    case 'graaf': {
      v.onder = true;
      v.sp.visible = false;
      v.schaduw.visible = false;
      v.aanval.klaar = a.wind + 0.6;
      stoot(v.pos, 10, 0xe8b84a, 4, 4);
      const x = sp.x,
        z = sp.z;
      v.aanval.naar = [x, z, grond(x, z, sp.y + 1, 2).y];
      G_({
        vorm: 'cirkel',
        x,
        z,
        y: sp.y,
        r: a.r,
        wind: a.wind,
        raak: g => {
          if (v.dood || v.weg) return;
          v.pos.set(x, v.aanval.naar[2], z);
          v.onder = false;
          v.sp.visible = v.schaduw.visible = true;
          raakIn(g, v, a);
          stoot(v.pos, 18, [0xe8b84a, K.CREAM], 6, 7);
          sfx('explosie', { vol: 0.4, toon: 5 });
        },
      });
      break;
    }
    case 'roep':
    case 'teleport':
    case 'genees':
      v.aanval.klaar = a.wind + 0.4;
      if (a.t === 'roep') sfx('roep', { vol: 0.6 });
      break;
  }
}
function vuur(v, a) {
  // het moment van de klap (na de aanloop)
  const doel = doelVan(v),
    sp = doel.pos,
    hoogY = v.pos.y + v.def.hoog * v.schaal * 0.6;
  switch (a.t) {
    case 'schot': {
      const n = a.n || 1,
        snel = a.snel,
        van = v3(v.pos.x, hoogY, v.pos.z),
        d = van.distanceTo(sp),
        sl_ = slimheidVan(v),
        vooruit = (d / snel) * (G.domAI ? 0.55 : 0.55 + 0.45 * sl_ + rnd(-0.25, 0.25) * (1.2 - sl_));
      const [lx, lz] = doel === G.speler ? voorspel(vooruit, 1, G.domAI ? 0 : sl_) : [0, 0],
        naar = v3(sp.x + lx, sp.y + 1.2, sp.z + lz)
          .sub(van)
          .normalize();
      for (let i = 0; i < n; i++) {
        const r = naar.clone().applyAxisAngle(THREE.Object3D.DEFAULT_UP, (i - (n - 1) / 2) * (a.spreid || 0));
        projectiel({
          pos: van,
          richting: r,
          snel,
          van: 'vijand',
          soort: a.soort || 'steen',
          r: 0.42,
          bereik: 45,
          spoor: a.soort === 'vuur' ? 0xff9a3c : null,
          raak: () => {
            const raak = schadeSpeler(schadeVan(v, a), { van: v, lvl: v.lvl, ver: true });
            if (raak) {
              const s = G.speler;
              if (a.soort === 'web' || a.vast) {
                s.vast = a.vast || 1.6;
                getal(s.pos, 'vast!', 'mis');
              }
              if (a.soort === 'gif') {
                s.gifT = 4;
                s.gifDps = schadeVan(v, a) * 0.15;
              }
            }
          },
        });
      }
      sfx(a.soort === 'veer' || a.soort === 'steen' ? 'pijl' : 'tover', { vol: 0.4, toon: -5 });
      break;
    }
    case 'golf':
      for (let k = 0; k < (a.n || 1); k++)
        setTimeout(() => {
          if (v.dood || v.weg) return;
          sfx('schokgolf', { vol: 0.6 });
          stuur('schud', 0.2);
          golf(v.pos.x, v.pos.z, v.pos.y - (v.def.vlieg || 0), {
            max: a.max,
            raak: (w, oud) => {
              const s = G.speler,
                d = Math.hypot(s.pos.x - w.x, s.pos.z - w.z);
              if (
                d > oud &&
                d <= w.r &&
                (!G.kerker || zichtlijn(w.x, w.y + 1.2, w.z, s.pos.x, s.pos.y + 1.2, s.pos.z)) &&
                s.pos.y - grond(s.pos.x, s.pos.z, s.pos.y + 0.3, 0.5).y < 0.75 &&
                Math.abs(s.pos.y - w.y) < 4
              )
                schadeSpeler(schadeVan(v, a), { van: v, lvl: v.lvl, ver: true });
            },
          });
        }, k * 700);
      break;
    case 'roep': {
      let n = 0;
      for (const w of G.vijanden) if (w.baasVan === v && !w.dood) n++;
      for (let i = 0; i < a.n && n + i < 6; i++) {
        const ang = rnd(TAU),
          x = v.pos.x + Math.cos(ang) * 4,
          z = v.pos.z + Math.sin(ang) * 4;
        const w = maakVijand(a.wat, x, z, Math.max(1, v.lvl - 1), {
          baasVan: v,
          hulpje: true,
          hpF: 0.5,
          y: v.pos.y + 2,
          kerkerVan: v.kerkerVan,
        });
        w.staat = 'jaag';
        stoot(w.pos, 10, 0x9a6bff, 4, 5);
      }
      break;
    }
    case 'teleport': {
      stoot(v.pos, 12, 0x9a6bff, 4, 5);
      const ang = v.def.afstand ? rnd(TAU) : Math.atan2(sp.x - v.pos.x, sp.z - v.pos.z) + rnd(-0.6, 0.6),
        d = v.def.afstand ? v.def.afstand * 0.8 : 2.6; // dichtbij-vechters duiken achter je op
      const x = sp.x + Math.sin(ang) * d,
        z = sp.z + Math.cos(ang) * d,
        g = grond(x, z, sp.y + 1.5, 2).y;
      if (g > -40 && Math.abs(g - sp.y) < 4 && !botstMuur(x, z, g, v.def.r)) {
        v.pos.set(x, g + (v.def.vlieg || 0), z);
        stoot(v.pos, 12, 0x9a6bff, 4, 5);
        sfx('teleport', { vol: 0.5 });
      }
      break;
    }
    case 'genees': {
      let best = null;
      for (const w of G.vijanden)
        if (
          !w.dood &&
          w !== v &&
          w.hp < w.maxHp &&
          w.pos.distanceTo(v.pos) < 18 &&
          (!best || w.hp / w.maxHp < best.hp / best.maxHp)
        )
          best = w;
      best ||= v;
      best.hp = Math.min(best.maxHp, best.hp + best.maxHp * a.f);
      stoot(v3(best.pos.x, best.pos.y + 1.5, best.pos.z), 12, K.MINT, 3, 5);
      getal(best.pos, 'geneest', 'genees');
      sfx('genees', { vol: 0.4 });
      break;
    }
  }
}
function werkAanval(v, dt) {
  const A = v.aanval,
    a = A.a;
  A.t += dt;
  // een klap volgt je nog even terwijl het monster uithaalt en staat daarna vast: om hem heen rennen helpt dus niet, op het goede moment wegrollen of verdedigen wel.
  // Hoe gevaarlijker de missie, hoe langer hij volgt.
  if (!G.domAI && a.t === 'mep' && v.gevaren?.[0] && !v.gevaren[0].weg && A.t < a.wind) {
    // de klap draait met je mee (naar waar je heen loopt) tot het laatste stuk van de uithaal; daarna ligt de richting vast en stapt het monster naar voren (de uitval).
    // Rondjes rennen of achteruit lopen helpt dus niet; op het laatste moment wegrollen, opzij springen of verdedigen wel
    const g = v.gevaren[0],
      af = a.rond ? 0 : a.r * 0.55,
      sl = (A.sl ??= v.def.baas ? 0.8 : klem(slimheidVan(v) * rnd(0.3, 1.4), 0, 1)),
      volg = 0.15 + 0.7 * sl,
      d_ = doelVan(v),
      rest = a.wind - A.t;
    if (A.t < a.wind * volg) {
      const [lx, lz] = d_ === G.speler ? voorspel(rest, sl, sl) : [0, 0],
        tx = d_.pos.x + lx,
        tz = d_.pos.z + lz;
      v.richting = naarHoek(v.richting, Math.atan2(tx - v.pos.x, tz - v.pos.z), dt * (0.4 + 5.5 * sl ** 1.5));
    } else if (v.def.snel && !v.def.baas && Math.hypot(d_.pos.x - v.pos.x, d_.pos.z - v.pos.z) > a.r * 0.6) {
      const s_ = (Math.max(0, 1.9 * sl - 0.5) / (a.wind * (1 - volg))) * dt;
      zetOp(v, v.pos.x + Math.sin(v.richting) * s_, v.pos.z + Math.cos(v.richting) * s_);
    }
    g.x = v.pos.x + Math.sin(v.richting) * af;
    g.z = v.pos.z + Math.cos(v.richting) * af;
    for (const m of [g.rand, g.vul])
      if (m) {
        m.position.x = g.x;
        m.position.z = g.z;
      }
  }
  if (!A.gevuurd && A.t >= a.wind) {
    A.gevuurd = true;
    vuur(v, a);
  }
  if (a.t === 'sprong' && A.t > a.wind) {
    const u = Math.min(1, (A.t - a.wind) / 0.3);
    v.pos.lerpVectors(A.van, A.naar, u);
    v.pos.y += Math.sin(u * Math.PI) * 3;
  }
  if (a.t === 'storm' && A.t > a.wind && A.t < a.wind + 0.45) {
    const s = (a.lang / 0.45) * dt;
    if (!zetOp(v, v.pos.x + Math.sin(v.richting) * s, v.pos.z + Math.cos(v.richting) * s)) {
      if (
        A.t < a.wind + 0.38 &&
        G.kerker &&
        botstMuur(
          v.pos.x + Math.sin(v.richting) * (s + 0.6),
          v.pos.z + Math.cos(v.richting) * (s + 0.6),
          v.pos.y,
          v.def.r * v.schaal * 0.6,
        )
      ) {
        stuur('beuk', v.pos.x + Math.sin(v.richting) * 1.5, v.pos.z + Math.cos(v.richting) * 1.5, 2.2, 2);
        if (!v.def.baas) {
          sfx('bonk', { toon: -3 });
          getal(v3(v.pos.x, v.pos.y + v.zichtH + 0.5, v.pos.z), 'BONK', 'krit');
          v.verdoofd = 1.4;
          stuur('schud', 0.12);
        }
      }
      A.t = a.wind + 0.45;
    }
    const sp = G.speler;
    if (
      !A.geraakt &&
      Math.hypot(sp.pos.x - v.pos.x, sp.pos.z - v.pos.z) < a.breed / 2 + 0.6 &&
      Math.abs(sp.pos.y - v.pos.y) < 3
    ) {
      A.geraakt = schadeSpeler(schadeVan(v, a), { van: v, lvl: v.lvl });
    }
    stoot(v.pos, 1, K.CREAM, 2, 1, 0.7);
  }
  if (a.t === 'bom' && A.bom && A.t > a.wind) {
    // het ding dat door de lucht vliegt
    const u = (A.t - a.wind) / a.vlucht;
    if (u < 1) {
      if (!A.mesh) {
        A.mesh = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.5, 0),
          new THREE.MeshBasicMaterial({ color: a.naam === 'rotsblok' ? 0x8d93a6 : 0xff9a3c }),
        );
        scene.add(A.mesh);
        A.van = v3(v.pos.x, v.pos.y + v.def.hoog * 0.8, v.pos.z);
        bommen.push(A);
        A.a2 = a;
        A.t0 = G.tijd;
      }
    }
  }
  if (a.t === 'kegel' && A.kegel && a.draai && A.t > a.wind) {
    A.kegel.richting = naarHoek(A.kegel.richting, naarDoel(v), a.draai * dt);
    v.richting = A.kegel.richting;
  }
  if (a.t === 'kegel' && A.t > a.wind && A.t < a.wind + a.duur) {
    const kl = { gif: 0x6fd13f, schaduw: 0x9a6bff }[A.kegel.plas] || 0xff9a3c,
      d = rnd(2, a.lang),
      h = A.kegel.richting + rnd(-a.hoek, a.hoek);
    stoot(v3(v.pos.x + Math.sin(h) * d, v.pos.y + 1.2 - (v.def.vlieg || 0), v.pos.z + Math.cos(h) * d), 2, [kl, K.ZON], 2, 3);
  }
  if (A.t >= A.klaar) {
    v.staat = 'jaag';
    v.aanval = null;
    v.t = 0;
    // een baas rijgt klappen aan elkaar: na een mep volgt soms meteen de volgende, vaker naarmate hij bozer is
    if (
      v.def.baas &&
      !G.domAI &&
      a.t === 'mep' &&
      !a.rond &&
      Math.random() < 0.3 + 0.2 * v.fase &&
      (v.combo = (v.combo || 0) + 1) <= 1 + v.fase
    ) {
      v.t = 0.36;
      v.cd['mep' + (a.naam || '')] = 0;
    } else v.combo = 0;
  }
}
const bommen = [];
function werkBommen() {
  for (let i = bommen.length - 1; i >= 0; i--) {
    const A = bommen[i],
      u = (G.tijd - A.t0) / A.a2.vlucht;
    if (u >= 1) {
      scene.remove(A.mesh);
      A.mesh.geometry.dispose();
      bommen.splice(i, 1);
      continue;
    }
    A.mesh.position.set(
      lerp(A.van.x, A.bom.x, u),
      lerp(A.van.y, A.bom.y, u) + Math.sin(u * Math.PI) * 7,
      lerp(A.van.z, A.bom.z, u),
    );
    A.mesh.rotation.x += 0.2;
  }
}

// ------------------------------------------------------------------ denken
// elk monster zijn eigen geluid: de familie hoort bij het soort beest, de toonhoogte bij het monster zelf
const MSTEM = {
  wolf: 'mGrom',
  schemerwolf: 'mGrom',
  everzwijn: 'mGrom',
  kip: 'mKakel',
  varken: 'mKnor',
  schaap: 'mBlaat',
  koe: 'mLoei',
  rat: 'mPiep',
  vleermuis: 'mPiep',
  goblin: 'mKrijs',
  goblinboog: 'mKrijs',
  goblinbaas: 'mBrul',
  bandiet: 'mKreun',
  imp: 'mKrijs',
  harpij: 'mKrijs',
  spin: 'mSis',
  gifspin: 'mSis',
  spinnenkoningin: 'mSis',
  schorpioen: 'mSis',
  zandworm: 'mSis',
  skelet: 'mRammel',
  botmagier: 'mRammel',
  doodsridder: 'mRammel',
  mimic: 'mRammel',
  ork: 'mBrul',
  orksjamaan: 'mBrul',
  orkbaas: 'mBrul',
  trol: 'mBrul',
  steengolem: 'mBrul',
  draak: 'mBrul',
  demon: 'mBrul',
  heks: 'mGil',
  schim: 'mGil',
  djinn: 'mGil',
  lich: 'mGil',
  farao: 'mKreun',
  mummie: 'mKreun',
  boomgeest: 'mKreun',
  slijm: 'mBlub',
  slijmpje: 'mBlub',
};
const TOONVAN = {};
let stemT = 0;
// boerderijdieren blijven in hun wei: het midden en de straal van hun kamp uit KAMPEN (losse dieren zonder kamp hebben er geen)
const weiVan = v => {
  const k = v.def.dier && v.plek && KAMPEN[v.plek.kamp];
  return k ? [k[1][0], k[1][1], k[2]] : null;
};
function dierSchrik(v, t) {
  v.staat = 'vlucht';
  v.t = t;
  if (G.tijd > (v.stemNa || 0)) {
    v.stemNa = G.tijd + 6;
    monsterStem(v, 0.3);
  }
}
export function monsterStem(v, vol = 0.5, extra = 0) {
  const naam = MSTEM[v.soort];
  if (!naam || v.def.pop || G.tijd < stemT) return;
  stemT = G.tijd + 0.12;
  const toon_ = (TOONVAN[v.soort] ??= ([...v.soort].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 9) - 4);
  sfx(naam, { vol, toon: toon_ - (v.schaal > 1.2 ? 4 : 0) + extra });
}
function waak(v) {
  if (v.staat === 'rust' || v.staat === 'terug') {
    monsterStem(v, 0.55);
    v.staat = 'jaag';
    v.t = 0;
    if (v.kampioen && !v.gezien) {
      v.gezien = true;
      stuur('kampioen', v);
    }
    if (v.def.baas) {
      sfx('baasBrul');
      stuur('baasBegin', v);
      brul(v, 1.2);
    }
  }
}
// een baas brult: even onkwetsbaar, de grond trilt, daarna gaat hij los
function brul(v, duur) {
  v.t = -duur;
  v.schildT = G.tijd + duur;
  stuur('schud', 0.3);
  ring(v3(v.pos.x, v.pos.y + 0.3, v.pos.z), 9, K.KORAAL, 0.6, 0.08);
  stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 26, [K.KORAAL, K.ZON], 9, 9);
}
op('vijandGeraakt', v => {
  if (v.def.dier) {
    dierSchrik(v, weiVan(v) ? 2.5 : 4);
    return;
  }
  if (v.def.pop) return;
  waak(v);
  v.doelBotto = v.lokT > G.tijd || (v.geraaktDoor === 'botto' && !v.spelerRaakte); // wie door de wachter is gelokt blijft op Botto gericht
  if (v.geraaktDoor === 'speler') v.spelerRaakte = true;
  for (const w of G.vijanden)
    if (w !== v && !w.dood && w.staat === 'rust' && !w.def.dier && !w.def.pop && w.pos.distanceTo(v.pos) < (v.lvl < 4 ? 6 : 9))
      waak(w);
});
function werkVijand(v, dt) {
  const sp = G.speler,
    def = v.def;
  if (v.schat && !v.dood) {
    // de schatgoblin rent weg met zijn zak goud
    v.schatT -= dt;
    v.pijnT -= dt;
    const h = Math.atan2(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z) + Math.sin(G.tijd * 1.3) * 0.7;
    const loopt =
      v.verdoofd > 0 || v.bevroren > 0
        ? false
        : stap(v, v.pos.x + Math.sin(h) * 6, v.pos.z + Math.cos(h) * 6, 6.6 * (v.traag > 0 ? 0.6 : 1), dt);
    v.verdoofd -= dt;
    v.bevroren -= dt;
    v.traag -= dt;
    v.pos.y = v.grondY ?? v.pos.y;
    v.grondY = undefined;
    if (Math.random() < dt * 5) stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 1, K.ZON, 1, 3, 0.7);
    if (v.schatT <= 0 || v.pos.distanceTo(sp.pos) > 70) {
      stoot(v.pos, 14, K.ZON, 4, 5);
      stuur('melding', 'De schatgoblin is ontsnapt');
      haalWeg(v);
      return;
    }
    tekenVijand(v, dt, loopt);
    return;
  }
  if (v.dood) {
    v.doodT += dt;
    v.sp.scale.set(v.b * (1 + v.doodT), v.h * Math.max(0.05, 1 - v.doodT * 2.2), 1);
    if (v.doodT > 0.45) haalWeg(v);
    return;
  }
  for (const k in v.cd) v.cd[k] -= dt;
  v.pijnT -= dt;
  v.merk -= dt;
  v.traag -= dt;
  for (const soort of ['brand', 'gif']) {
    const e = v[soort];
    if (e && e.t > 0) {
      e.t -= dt;
      e.som = (e.som || 0) + e.dps * dt;
      if (e.som >= 1 && (e.tik = (e.tik || 0) + dt) >= 0.5) {
        e.tik = 0;
        schadeVijand(v, e.som, { vast: true, dot: true });
        e.som = 0;
        if (v.dood) return;
      }
    }
  }
  if (v.smijt > 0) v.smijt -= dt;
  if (v.duwX || v.duwZ) {
    const hard = v.smijt > 0 && Math.hypot(v.duwX, v.duwZ) > 6 && !def.vlieg && !def.pop,
      nx = v.pos.x + v.duwX * dt,
      nz = v.pos.z + v.duwZ * dt;
    if (hard) {
      if (!zetVrij(v, nx, nz)) bonk(v);
      else
        for (const w of G.vijanden)
          if (
            w !== v &&
            !w.dood &&
            !w.def.baas &&
            !w.def.vlieg &&
            Math.hypot(w.pos.x - v.pos.x, w.pos.z - v.pos.z) < (def.r + w.def.r) * 0.9 &&
            Math.abs(w.pos.y - v.pos.y) < 2 &&
            G.tijd > (w.bonkT || 0)
          ) {
            // tegen een ander monster aan: allebei om
            w.bonkT = G.tijd + 0.8;
            w.verdoofd = Math.max(w.verdoofd || 0, 0.8);
            w.duwX = v.duwX * 0.5;
            w.duwZ = v.duwZ * 0.5;
            v.duwX *= 0.4;
            v.duwZ *= 0.4;
            sfx('bonk', { toon: 4 });
            stoot(v3(w.pos.x, w.pos.y + 1, w.pos.z), 8, K.CREAM, 4, 3);
            schadeVijand(w, G.speler.stats.aanval * 0.5, { vast: true, dot: true });
          }
    } else zetOp(v, nx, nz);
    const k = Math.pow(0.85, dt * 60);
    v.duwX *= k;
    v.duwZ *= k;
    if (Math.abs(v.duwX) + Math.abs(v.duwZ) < 0.3) v.duwX = v.duwZ = 0;
  }
  if (v.dood) return;
  const d = Math.hypot(sp.pos.x - v.pos.x, sp.pos.z - v.pos.z),
    vast = v.bevroren > 0 || v.verdoofd > 0;
  if (v.bevroren > 0) v.bevroren -= dt;
  if (v.verdoofd > 0) v.verdoofd -= dt;
  if (!vast && !def.pop && !def.dier) trekje(v, dt);
  if (v.hangt) {
    tekenVijand(v, dt, false);
    return;
  } // slaapt aan het plafond (trekjes.js): doet niets tot hij wakker wordt
  if (vast) {
    if (v.aanval && v.staat === 'aanval' && !v.aanval.gevuurd) {
      for (const g of v.gevaren || []) g.weg = true;
      v.staat = 'jaag';
      v.aanval = null;
      if (v.onder) {
        v.onder = false;
        v.sp.visible = v.schaduw.visible = true;
      }
    }
    if (werkHoogte(v, dt)) return;
    tekenVijand(v, dt, false);
    return;
  }
  let loopt = false;
  // blijf je een monster voor, dan zet het af en toe een sprintje in: weglopen en rondjes rennen houd je zo niet eeuwig vol
  if (v.sprintT > 0) {
    v.sprintT -= dt;
    if (Math.random() < dt * 14) stoot(v3(v.pos.x, v.pos.y + 0.2, v.pos.z), 1, K.CREAM, 1.5, 1, 0.6);
  }
  const snel =
    def.snel * (v.traag > 0 ? 1 - (v.traagF || 0.4) : 1) * (v.fase ? 1.12 : 1) * (v.sprintT > 0 ? 1.2 + 0.6 * slimheidVan(v) : 1);
  if (v.staat === 'rust') {
    v.t -= dt;
    if (!def.pop && def.snel) {
      if (v.t <= 0) {
        v.t = rnd(3, 8);
        const w = weiVan(v),
          th = w || v.thuis,
          a = rnd(TAU),
          r = w ? Math.sqrt(rnd(1)) * w[2] : rnd(1, 6);
        v.zwerf = [th[0] + Math.cos(a) * r, th[1] + Math.sin(a) * r];
        if (w && d < 12 && rnd(1) < 0.1) monsterStem(v, 0.2);
      }
      if (v.zwerf) {
        loopt = stap(v, v.zwerf[0], v.zwerf[1], snel * 0.3, dt);
        if (Math.hypot(v.zwerf[0] - v.pos.x, v.zwerf[1] - v.pos.z) < 0.4 || !loopt) v.zwerf = null;
      }
    }
    if (def.dier) {
      const w = weiVan(v);
      if (d < (w ? 3 : 5)) dierSchrik(v, w ? 1.5 : 3);
    } else if (
      !def.pop &&
      !sp.dood &&
      d < (def.baas ? 20 : 11 + def.r) - klem((S.level - v.lvl - 2) * 1.2, 0, 6) &&
      Math.abs(sp.pos.y - v.pos.y) < 7 &&
      (!G.kerker || zichtlijn(v.pos.x, v.pos.y + 1.2, v.pos.z, sp.pos.x, sp.pos.y + 1.2, sp.pos.z))
    ) {
      waak(v);
      for (const w of G.vijanden)
        if (w !== v && w.staat === 'rust' && !w.def.dier && !w.def.pop && w.pos.distanceTo(v.pos) < (v.lvl < 4 ? 4.5 : 7))
          waak(w);
    }
  } else if (v.staat === 'vlucht') {
    v.t -= dt;
    const h = Math.atan2(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z),
      w = weiVan(v);
    let tx = v.pos.x + Math.sin(h) * 5,
      tz = v.pos.z + Math.cos(h) * 5;
    if (w) {
      const wd = Math.hypot(tx - w[0], tz - w[1]);
      if (wd > w[2]) {
        tx = w[0] + ((tx - w[0]) / wd) * w[2];
        tz = w[1] + ((tz - w[1]) / wd) * w[2];
      }
    } /* een dier met een wei vlucht nooit verder dan de rand en blijft daar wonen */
    loopt = stap(v, tx, tz, snel, dt);
    if (v.t <= 0) {
      v.staat = 'rust';
      v.t = 0;
      v.zwerf = null;
      if (!w) v.thuis = [v.pos.x, v.pos.z];
    }
  } else if (v.staat === 'terug') {
    loopt = stap(v, v.thuis[0], v.thuis[1], snel * 1.6, dt);
    v.terugT = (v.terugT || 0) + dt;
    if (v.terugT > 5) v.hp = Math.min(v.maxHp, v.hp + v.maxHp * 0.08 * dt);
    /* eerst vijf tellen teruglopen, dan pas langzaam herstellen */ if (
      Math.hypot(v.thuis[0] - v.pos.x, v.thuis[1] - v.pos.z) < 1.5 ||
      !loopt
    ) {
      v.staat = 'rust';
      v.fase = 0;
      v.spelerRaakte = false;
      if (def.baas) stuur('baasEind', v, false);
    }
  } else if (v.staat === 'aanval') werkAanval(v, dt);
  else if (v.staat === 'jaag') {
    const doel = doelVan(v),
      dd = doel === sp ? d : Math.hypot(doel.pos.x - v.pos.x, doel.pos.z - v.pos.z),
      thuisD = Math.hypot(v.thuis[0] - v.pos.x, v.thuis[1] - v.pos.z);
    if (sp.dood || thuisD > (def.baas ? 80 : v.kerkerVan ? 200 : 130) || d > 80) {
      v.staat = 'terug';
      v.terugT = 0;
      v.doelBotto = false;
      tekenVijand(v, dt, false);
      return;
    }
    v.t += dt;
    if (v.ontwijkT > 0 || ontwijk(v, dd)) {
      v.ontwijkT -= dt;
      if (!zetOp(v, v.pos.x + v.ontwX * 11 * dt, v.pos.z + v.ontwZ * 11 * dt)) v.ontwijkT = 0;
      v.richting = naarHoek(v.richting, naarDoel(v), dt * 12);
      loopt = true;
      v.hpZag = v.hp;
    } else {
      // bazen worden bozer naarmate ze minder leven hebben
      if (def.baas) {
        const f = v.hp < v.maxHp * 0.3 ? 2 : v.hp < v.maxHp * 0.62 ? 1 : 0;
        if (f > v.fase) {
          v.fase = f;
          stuur('baasFase', v, f);
          sfx('baasBrul', { toon: f * 3 });
          for (const k in v.cd) v.cd[k] = Math.min(v.cd[k], 1.5);
          brul(v, 1.4);
          golf(v.pos.x, v.pos.z, v.pos.y - (def.vlieg || 0), { max: 18, raak() {} });
          if (f === 2) {
            v.cd.cirkelwanhoop = 2.5;
            stuur('melding', 'Zoek dekking');
          }
        }
      }
      let gekozen = null;
      if (v.t > 0.35)
        for (const a of def.aanval) {
          if (
            v.cd[a.t + (a.naam || '')] > 0 ||
            dd < a.bereik[0] ||
            dd > a.bereik[1] + (a.t === 'mep' && def.snel && !def.baas && !G.domAI ? 0.2 + slimheidVan(v) : 0)
          )
            continue;
          if (a.t === 'roep' && v.hp > v.maxHp * 0.85) continue;
          if (a.t === 'genees' && !G.vijanden.some(w => !w.dood && w.hp < w.maxHp * 0.7 && w.pos.distanceTo(v.pos) < 18))
            continue;
          if (!gekozen || (a.t !== 'mep' && Math.random() < 0.6)) gekozen = a;
        }
      // in een kerker: zonder vrij zicht geen aanval (die zou toch tegen de muur of de zuil slaan), en zonder vrije looplijn loopt het monster via de routekaart om het obstakel heen
      const binnen = G.kerker && !G.domAI,
        ziet = !binnen || zichtlijn(v.pos.x, v.pos.y + 1.2, v.pos.z, doel.pos.x, doel.pos.y + 1.2, doel.pos.z);
      const omheen = binnen && doel === sp && dd > 1.5 + def.r && !loopVrij(v.pos.x, v.pos.z),
        rt = omheen ? routeStap(v.pos.x, v.pos.z) : null,
        sl0 = slimheidVan(v);
      if (def.baas && !G.domAI && doel === sp && v.t > 0.35) {
        if (v.hp < (v.hpZag ?? v.hp) - 0.5 && dd < def.r + 4.5) {
          v.klapN = (G.tijd < (v.klapT || 0) ? v.klapN : 0) + 1;
          v.klapT = G.tijd + 2.5;
        }
        v.verT = dd > 13 ? (v.verT || 0) + dt : 0;
        if (v.klapN >= 3 && !(v.cd.meprondomslag > 0)) {
          gekozen = { ...ROND, r: def.r + 4.4 };
          v.klapN = 0;
        } else if (v.verT > 1.6 && !(v.cd.sprongbaassprong > 0)) gekozen = BAASSPRONG;
        else if (v.fase >= 2 && !(v.cd.cirkelwanhoop > 0)) gekozen = WANHOOP;
      }
      // springers: kan lopen niet (een gat, een platform), dan springen ze naar je toe; op een slimmere missie bespringen ze je ook zomaar van een afstand
      if (
        !gekozen &&
        SPRINGERS[v.soort] &&
        !G.domAI &&
        doel === sp &&
        v.t > 0.35 &&
        !(v.cd.sprongbespring > 0) &&
        dd < 12 &&
        ((omheen && !rt) || (sl0 >= 0.5 && dd > 4.5 && dd < 9 && Math.random() < dt * 0.7))
      )
        gekozen = BESPRING;
      v.hpZag = v.hp;
      if (gekozen && !ziet && !BLIND[gekozen.t]) gekozen = null;
      if (gekozen && Math.abs(doel.pos.y - v.pos.y) < 6 + (def.vlieg || 0)) begin(v, gekozen);
      else if (def.snel && v.t >= 0) {
        const h = Math.atan2(doel.pos.x - v.pos.x, doel.pos.z - v.pos.z);
        if (def.afstand) {
          if (rt && (!ziet || dd > def.afstand)) loopt = stap(v, rt[0], rt[1], snel, dt) || omweg(v, rt[0], rt[1], snel, dt);
          else if (dd > def.afstand || !ziet)
            loopt = stap(v, doel.pos.x, doel.pos.z, snel, dt) || omweg(v, doel.pos.x, doel.pos.z, snel, dt);
          else if (dd < def.afstand * 0.5) loopt = stap(v, v.pos.x - Math.sin(h) * 4, v.pos.z - Math.cos(h) * 4, snel * 0.8, dt);
          else {
            v.zij = v.zij || (Math.random() < 0.5 ? 1 : -1);
            if (Math.random() < dt * 0.4) v.zij *= -1;
            loopt = stap(v, v.pos.x + Math.cos(h) * v.zij * 3, v.pos.z - Math.sin(h) * v.zij * 3, snel * 0.45, dt);
            v.richting = naarHoek(v.richting, h, dt * 9);
          }
        } else if (rt) {
          loopt = stap(v, rt[0], rt[1], snel, dt) || omweg(v, rt[0], rt[1], snel, dt);
          v.achterT = 0;
        } else if (dd > 1.5 + def.r) {
          // loop niet naar waar je staat maar naar waar je heen gaat, en elk monster kiest zijn eigen kant: zo snijden ze je af en omsingelen ze je
          if (!G.domAI && dd > 2.6 + def.r) {
            v.achterT = (v.achterT || 0) + dt;
            if (v.achterT > 1.6 - slimheidVan(v) * 0.7 && G.tijd > (v.sprintNa || 0)) {
              v.sprintT = 0.5 + 0.5 * slimheidVan(v);
              v.sprintNa = G.tijd + 4.2 - slimheidVan(v) * 1.6;
              v.achterT = 0;
              monsterStem(v, 0.25, 4);
            }
          } else v.achterT = 0;
          v.flank ??= Math.random() * TAU;
          const slimheid = G.domAI ? 0 : slimheidVan(v),
            voor = Math.min(0.6, dd / 12) * slimheid,
            fr = dd > 3.5 ? 1.6 * slimheid : 0;
          const tx = doel.pos.x + (doel === sp ? (sp.vx || 0) * voor : 0) + Math.sin(v.flank) * fr,
            tz = doel.pos.z + (doel === sp ? (sp.vz || 0) * voor : 0) + Math.cos(v.flank) * fr;
          loopt = v.omT > G.tijd ? omweg(v, doel.pos.x, doel.pos.z, snel, dt) : stap(v, tx, tz, snel, dt);
          if (!loopt) loopt = stap(v, doel.pos.x, doel.pos.z, snel, dt) || omweg(v, doel.pos.x, doel.pos.z, snel, dt);
        } else v.richting = naarHoek(v.richting, h, dt * 8);
      } else v.richting = naarHoek(v.richting, naarDoel(v), dt * 5);
    }
  }
  // uit elkaar blijven
  if (loopt)
    for (const w of G.vijanden) {
      if (w === v || w.dood) continue;
      const dx = v.pos.x - w.pos.x,
        dz = v.pos.z - w.pos.z,
        m = (def.r + w.def.r) * 0.8,
        q = dx * dx + dz * dz;
      if (q < m * m && q > 0.001) {
        const l = Math.sqrt(q);
        zetOp(v, v.pos.x + (dx / l) * dt * 2.5, v.pos.z + (dz / l) * dt * 2.5);
      }
    }
  if (werkHoogte(v, dt)) return;
  tekenVijand(v, dt, loopt);
}
// hoogte: op de grond blijven, vallen als er geen grond meer is, branden in de lava. Geeft true als het monster hierdoor weg is of valt (dan is er niets meer te doen dit beeldje)
function werkHoogte(v, dt) {
  const def = v.def;
  if (!(v.staat === 'aanval' && v.aanval?.a.t === 'sprong' && v.aanval.t > v.aanval.a.wind)) {
    const g = v.grondY ?? grond(v.pos.x, v.pos.z, v.pos.y - (def.vlieg || 0) + 1.3, 1.3).y;
    v.grondY = undefined;
    if (!def.vlieg && !def.pop && G.kerker && v.pos.y - g > 4) {
      // geen grond meer onder de voeten: vallen
      v.valT = (v.valT || 0) + dt;
      v.pos.y -= (4 + v.valT * 30) * dt;
      v.sp.material.rotation = v.valT * 6;
      if (v.valT > 0.55) {
        v.sp.material.rotation = 0;
        val(v);
        if (v.dood || v.weg) return true;
      }
      tekenVijand(v, dt, false);
      return true;
    }
    if (v.valT) {
      v.valT = 0;
      v.sp.material.rotation = 0;
    }
    if ((v.lavaT = (v.lavaT || 0) - dt) <= 0 && G.kerker && !def.vlieg) {
      v.lavaT = 0.4;
      const gd = grond(v.pos.x, v.pos.z, v.pos.y + 1.3, 1.3).doos;
      v.opLava = !!gd?.schade;
      if (v.opLava) {
        stoot(v3(v.pos.x, v.pos.y + 0.4, v.pos.z), 8, [0xff9a3c, K.ZON], 4, 5);
        sfx('lavaSis', { vol: 0.4 });
        schadeVijand(v, v.maxHp * (def.baas ? 0.02 : 0.14), { vast: true, dot: true });
        if (v.dood) return true;
      } else if (!(v.smijt > 0)) v.veilig = [v.pos.x, v.pos.y, v.pos.z];
    }
    const doelY = g + (def.vlieg ? def.vlieg + Math.sin(G.tijd * 2.2 + v.loop * 9) * 0.25 : 0);
    v.pos.y = lerp(v.pos.y, doelY, Math.min(1, dt * 10));
    if (v.pos.y < -30) {
      if (v.plek) v.plek.terug = G.tijd + 5;
      haalWeg(v);
      return true;
    }
  }
  return false;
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
  const tex = beeld(v.plaatje, rug, stand, def.baas ? v.fase : 0, def.baas || def.elite);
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

// ------------------------------------------------------------------ verslagen: ervaring en buit
export const buit = [];
const reeks = { n: 0, t: 0 };
// elk stuk buit is een eigen plat plaatje: het springt uit de vijand, valt op de grond en glijdt daarna naar je toe
const buitSoort = it =>
  it.relikwie
    ? it.slot === 'mantel'
      ? 'mantel'
      : 'ster'
    : it.rommel
      ? 'rommel'
      : it.slot === 'wapen'
        ? { jager: 'boog', magier: 'staf' }[S.klasse] || 'zwaard'
        : it.slot;
function buitStuk(pos, inhoud, tex, kleur, maat) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, alphaTest: 0.4 }));
  sp.scale.setScalar(maat);
  sp.center.set(0.5, 0.1);
  sp.position.copy(pos);
  scene.add(sp);
  // zoek een vrije landingsplek in de buurt: niet in een muur, niet in een platform en niet in een afgrond
  const naar = pos.clone();
  naar.y = Math.max(grond(pos.x, pos.z, pos.y + 1.5, 3).y, pos.y - 6);
  for (let poging = 0; poging < 6; poging++) {
    const a = Math.random() * TAU,
      ver = 1.2 + Math.random() * 1.6,
      x = pos.x + Math.sin(a) * ver,
      z = pos.z + Math.cos(a) * ver,
      y = grond(x, z, pos.y + 1.5, 3).y;
    if (y > pos.y - 3 && !botst(x, z, y + 0.1, 0.35, 1.2)) {
      naar.set(x, y, z);
      break;
    }
  }
  buit.push({ pos: pos.clone(), van: pos.clone(), naar, mesh: sp, t: 0, kleur, ...inhoud });
}
export function laatVallen(pos, o) {
  // o: { goud, items: [], spul: [[naam, n]] }
  if (o.goud) buitStuk(pos, { goud: o.goud }, buitPlaatje('munt'), 0, o.goud >= 40 ? 1.0 : 0.75);
  for (const it of o.items || []) {
    const z = it.z || 0;
    buitStuk(
      pos,
      { items: [it] },
      buitPlaatje(buitSoort(it), it.kl, it.kl2, z >= 1 ? ZELDZAAM[z].kleur : null),
      z,
      1.15 + 0.1 * z,
    );
    if (z >= 2) stoot(v3(pos.x, pos.y + 1, pos.z), 12, parseInt(ZELDZAAM[z].kleur.slice(1), 16), 3, 7);
  }
  for (const [naam, n] of o.spul || [])
    buitStuk(pos, { spul: [[naam, n]] }, buitPlaatje(SPUL[naam]?.icoon, SPUL[naam]?.kl, SPUL[naam]?.kl), 0, 0.9);
}
op('vijandDood', (v, o) => {
  if (v.dood) return;
  v.dood = true;
  v.doodT = 0;
  for (const g of v.gevaren || []) if (!g.gedaan) g.weg = true;
  if (v.onder) {
    v.onder = false;
    v.sp.visible = true;
  }
  const def = v.def,
    sp = G.speler;
  sfx('dood', { vol: 0.6 });
  stemT = 0;
  monsterStem(v, 0.45, -3);
  stoot(
    v3(v.pos.x, v.pos.y + 1, v.pos.z),
    def.baas ? 60 : 16,
    [K.CREAM, 0x9a6bff, K.ZON],
    def.baas ? 12 : 6,
    def.baas ? 12 : 6,
    def.baas ? 1.6 : 1.1,
  );
  {
    const gp = v3(v.pos.x, v.pos.y - (def.vlieg || 0), v.pos.z),
      gr = def.r * (v.schaal || 1);
    ring(gp, gr * 3 + 1.5, K.CREAM, 0.4);
    flits(v3(v.pos.x, v.pos.y + def.hoog * 0.5, v.pos.z), gr * 1.6 + 0.6, 0x9a6bff, 0.22);
    if (def.baas || v.kampioen || def.elite) {
      ring(gp, gr * 6 + 4, K.ZON, 0.8);
      setTimeout(() => ring(gp, gr * 5 + 3, K.KORAAL, 0.7), 150);
      stuur('schud', def.baas ? 0.6 : 0.3);
    }
  }
  if (v.plek) v.plek.terug = G.tijd + (def.baas || v.plek.kerker ? 1e9 : def.elite || v.kampioen ? 600 : 240);
  if (def.pop) {
    if (v.plek) v.plek.terug = G.tijd + 4;
    stuur('gedood', v.soort, v);
    return;
  }
  S.gedood++;
  let xp =
    xpVijand(v.lvl) *
    klem(1 - 0.2 * (S.level - v.lvl - 1), 0.1, 1) *
    (def.baas ? 10 : def.elite || v.kampioen ? 3.5 : v.hulpje ? 0.25 : def.dier ? 0.1 : 1);
  // reeks: snel achter elkaar verslaan geeft extra ervaring
  if (!def.dier) {
    reeks.n = G.tijd < reeks.t ? reeks.n + 1 : 1;
    reeks.t = G.tijd + 7;
    if (reeks.n >= 2) {
      xp *= 1 + Math.min(reeks.n - 1, 5) * 0.1;
      getal(v3(sp.pos.x, sp.pos.y + 3.4, sp.pos.z), 'Reeks x' + reeks.n, 'krit');
      sfx('steen', { vol: 0.4, toon: Math.min(reeks.n, 8) * 2 });
      stuur('reeks', reeks.n);
    }
  }
  // jagersboek
  if (!def.dier && !v.hulpje) {
    const voor = boekRang(v.soort);
    S.boek[v.soort] = (S.boek[v.soort] || 0) + 1;
    const na = boekRang(v.soort);
    if (na > voor)
      stuur('mijlpaal', 'JAGERSBOEK', `${def.naam}, rang ${na}. Voor altijd ${na * 3}% meer schade tegen deze soort.`);
  }
  const verschil = S.level - v.lvl;
  if (verschil > 4) xp *= 0.15;
  else if (verschil > 2) xp *= 0.6;
  if (S.aan.hoofd?.effect === 'wijs') xp *= 1.1;
  // ervaring valt als blauwe sterretjes uit de vijand en vliegt daarna naar je toe
  if (xp < 1) krijgXp(xp);
  else {
    const n = def.baas ? 8 : klem(Math.round(Math.sqrt(xp) / 3), 1, 5),
      van = v3(v.pos.x, v.pos.y + 0.6, v.pos.z);
    for (let i = 0; i < n; i++)
      buitStuk(v.buitPos ? v3(v.buitPos.x, v.buitPos.y + 0.6, v.buitPos.z) : van, { xp: xp / n }, buitPlaatje('xp'), 0, 0.6);
  }
  stuur('gedood', v.soort, v);
  trekjeDood(v);
  if (def.splits && !v.hulpje)
    for (let i = 0; i < 2; i++) {
      const w = maakVijand(def.splits, v.pos.x + rnd(-1, 1), v.pos.z + rnd(-1, 1), v.lvl, {
        hulpje: true,
        y: v.pos.y + 1,
        kerkerVan: v.kerkerVan,
      });
      w.staat = 'jaag';
    }
  if (def.baas) stuur('baasEind', v, true);
  if (v.hulpje || (def.dier && def.buit === 'niets') || def.buit === 'niets') return;
  const items = [],
    spul = [],
    kl = S.klasse;
  let goud = Math.round(
    (2 + v.lvl * 1.3) * rnd(0.6, 1.5) * (def.baas ? 14 : def.elite ? 5 : 1) * (S.aan.ring?.effect === 'goud' ? 1.3 : 1),
  );
  if (def.baas) {
    items.push(maakItem(kies(['borst', 'benen', 'hoofd', 'schouders']), v.lvl + 1, 3, kl));
    spul.push(['drank' + klem(Math.ceil(v.lvl / 7), 1, 3), 2]);
  } else if (v.schat) {
    items.push(maakItem(kies(['wapen', 'ring', 'borst', 'hoofd']), v.lvl + 1, Math.random() < 0.4 ? 2 : 1, kl));
    goud = Math.round(40 + v.lvl * 14);
    spul.push(['drank' + klem(Math.ceil(v.lvl / 7), 1, 3), 1]);
  } else if (v.kampioen) {
    items.push(
      maakItem(
        kies(['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'handen', 'voeten', 'ring']),
        v.lvl + 1,
        Math.random() < 0.35 ? 2 : 1,
        kl,
      ),
    );
    goud *= 4;
  } else if (def.elite) {
    items.push(maakItem(kies(['wapen', 'borst', 'ring', 'handen', 'voeten']), v.lvl + 1, Math.random() < 0.3 ? 3 : 2, kl));
  } else if (Math.random() < 0.2) items.push(rolBuit(v.lvl, kl));
  if (Math.random() < 0.07) spul.push(['drank' + klem(Math.ceil(v.lvl / 7), 1, 3), 1]);
  if (Math.random() < 0.3 && ROMMEL[def.buit]) {
    const naam = kies(ROMMEL[def.buit]);
    items.push({ id: 0, rommel: true, naam, z: 0, prijs: Math.round(2 + v.lvl * rnd(1, 2.4)), st: {} });
  }
  if (v.extraBuit) for (const u of v.extraBuit) items.push(maakUniek(u, kl));
  laatVallen(v.buitPos || v.pos, { goud, items, spul });
});
const tmpXp = new THREE.Vector3();
function werkBuit(dt) {
  const sp = G.speler;
  let xpNu = 0;
  for (let i = buit.length - 1; i >= 0; i--) {
    const b = buit[i];
    b.t += dt;
    const d = b.pos.distanceTo(sp.pos);
    const VAL = 0.55,
      LIG = 1.2; // eerst vallen (een boogje), dan ruim een tel liggen zodat je ziet wat het is, dan naar je toe glijden
    if (b.t < VAL) {
      const u = b.t / VAL;
      b.pos.lerpVectors(b.van, b.naar, u);
      b.mesh.position.set(b.pos.x, b.pos.y + Math.sin(u * Math.PI) * 2.2, b.pos.z);
      if (b.t + dt >= VAL) {
        b.pos.copy(b.naar);
        sfx('stap', { vol: 0.2, toon: 7 });
      }
      continue;
    }
    if (b.xp) {
      // ervaring komt altijd bij je aan, hoe ver je ook weg bent
      if (d > 60 || b.t > 20) {
        krijgXp(b.xp);
        scene.remove(b.mesh);
        b.mesh.material.dispose();
        buit.splice(i, 1);
        continue;
      }
      if (b.t > VAL + 0.25 && !sp.dood)
        b.pos.lerp(tmpXp.set(sp.pos.x, sp.pos.y + 0.9, sp.pos.z), Math.min(1, dt * (4 + (b.t - VAL) * 6)));
      b.mesh.position.copy(b.pos);
      b.mesh.position.y += 0.15;
      if (b.pos.distanceTo(tmpXp.set(sp.pos.x, sp.pos.y + 0.9, sp.pos.z)) < 1.2 && b.t > VAL + 0.25 && !sp.dood) {
        krijgXp(b.xp);
        xpNu += b.xp;
        sfx('munt', { vol: 0.22, toon: 9 });
        scene.remove(b.mesh);
        b.mesh.material.dispose();
        buit.splice(i, 1);
      }
      continue;
    }
    if (b.t > VAL + LIG && d < 9 && !sp.dood) b.pos.lerp(sp.pos, Math.min(1, dt * (d < 3 ? 12 : 4.5)));
    b.mesh.position.set(b.pos.x, b.pos.y + 0.12 + Math.abs(Math.sin(b.t * 4)) * 0.12, b.pos.z);
    if (b.kleur >= 1 && Math.random() < dt * 6)
      stoot(v3(b.pos.x, b.pos.y + 0.8, b.pos.z), 1, parseInt(ZELDZAAM[b.kleur].kleur.slice(1), 16), 0.5, 3, 0.6, 0.2);
    if (d < 1.6 && b.t > VAL + LIG && !sp.dood) {
      if (b.goud) {
        S.goud += b.goud;
        if (S.run) S.run.goud = (S.run.goud || 0) + b.goud;
        stuur('buit', { goud: b.goud });
      }
      for (const it of b.items || []) {
        if (inTas(it)) {
          stuur('buit', { item: it });
          if (instel.autoAan !== false && !it.rommel && !it.vloek && isBeter(it)) {
            trekAan(it);
            stuur('melding', 'Aangetrokken, want beter. ' + it.naam);
            sfx('klik', { vol: 0.5, toon: 5 });
          }
        } else {
          const weg = maakPlaats(it); // tas vol: het slechtste stuk gaat eruit voor goud
          if (weg && inTas(it)) {
            stuur('buit', { item: it });
            stuur('melding', `Tas vol. ${weg.it.naam} verkocht voor ${weg.goud} goud`);
            sfx('munt', { vol: 0.4 });
            if (instel.autoAan !== false && !it.rommel && !it.vloek && isBeter(it)) trekAan(it);
          } else {
            S.goud += Math.max(1, Math.round((it.prijs || 4) * 0.25));
            stuur('buit', { vol: it });
          }
        }
      }
      for (const [naam, n] of b.spul || []) {
        inTas({ spul: naam, n });
        stuur('buit', { spul: naam, n });
      }
      sfx(b.kleur >= 3 ? 'buitEpisch' : b.items?.length ? 'buit' : 'munt', { vol: 0.6 });
      scene.remove(b.mesh);
      b.mesh.material.dispose();
      buit.splice(i, 1);
    } else if (b.t > 180) {
      scene.remove(b.mesh);
      b.mesh.material.dispose();
      buit.splice(i, 1);
    }
  }
  if (xpNu >= 1) getal(v3(sp.pos.x, sp.pos.y + 2.8, sp.pos.z), '+' + Math.round(xpNu) + ' xp', 'xp');
}
// valstrik van de boogschutter
const klemmen = [];
op('klem', pos => {
  const g = gevaar({ van: 'speler', vorm: 'cirkel', x: pos.x, z: pos.z, y: pos.y, r: 1.6, wind: 0.3, blijf: 12 });
  klemmen.push(g);
});
function werkKlemmen() {
  for (let i = klemmen.length - 1; i >= 0; i--) {
    const g = klemmen[i];
    if (g.weg || g.t > g.wind + g.blijf) {
      klemmen.splice(i, 1);
      continue;
    }
    if (!g.gedaan) continue;
    for (const v of G.vijanden)
      if (!v.dood && !v.def.dier && !v.def.pop && inGevaar(g, v.pos.x, v.pos.z, v.def.r)) {
        if (v.def.baas) v.traag = 3;
        else v.verdoofd = 3;
        schadeVijand(v, G.speler.stats.aanval * 0.8);
        sfx('val');
        g.weg = true;
        klemmen.splice(i, 1);
        break;
      }
  }
}

let vorigePos = null,
  vorigeKoers = null,
  schatT = 150;
function werkSchat(dt) {
  // af en toe duikt er een schatgoblin op
  const sp = G.speler;
  if (G.kerker || sp.dood || sp.gevecht > 0 || S.level < 2) return;
  schatT -= dt;
  if (schatT > 0) return;
  schatT = rnd(200, 330);
  const a = G.cam.yaw + rnd(-0.6, 0.6),
    x = sp.pos.x + Math.sin(a) * 16,
    z = sp.pos.z + Math.cos(a) * 16;
  if (hoogte(x, z) < 1 || steilheid(x, z) > 0.8) {
    schatT = 20;
    return;
  }
  const v = maakVijand('goblin', x, z, S.level, {
    schat: true,
    schatT: 26,
    naam: 'Schatgoblin',
    elite: true,
    hpF: 1.6,
    schaal: 1.15,
  });
  v.staat = 'jaag';
  stoot(v3(x, v.pos.y + 1, z), 20, K.ZON, 5, 6);
  sfx('munt', { toon: 7 });
  stuur('schatgoblin', v);
}
export function werkVijanden(dt) {
  const sp = G.speler;
  if (vorigePos && dt > 0) {
    sp.vx = lerp(sp.vx || 0, (sp.pos.x - vorigePos.x) / dt, 0.3);
    sp.vz = lerp(sp.vz || 0, (sp.pos.z - vorigePos.z) / dt, 0.3);
  }
  vorigePos = (vorigePos || v3()).copy(sp.pos);
  {
    const sn = Math.hypot(sp.vx || 0, sp.vz || 0),
      h = Math.atan2(sp.vx || 0, sp.vz || 0);
    sp.bocht =
      sn > 2 && dt > 0 && vorigeKoers !== null
        ? lerp(sp.bocht || 0, klem(hoekVerschil(vorigeKoers, h) / dt, -4, 4), 0.15)
        : (sp.bocht || 0) * 0.8;
    vorigeKoers = sn > 2 ? h : null;
  }
  werkPlekken(dt);
  werkSchat(dt);
  for (const v of [...G.vijanden]) if (!v.weg) werkVijand(v, dt);
  werkBommen();
  werkBuit(dt);
  werkKlemmen();
}
