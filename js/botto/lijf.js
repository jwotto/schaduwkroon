// Botto: je robotmaat. Hij loopt mee, schiet lichtflitsen, geneest, geeft een schild, en je kunt met hem praten.

import { THREE, scene, camera, maakPlaatje, schaduwGeo, schaduwMat } from '../render.js';
import { K, TAU, lerp, rnd, kies, hoekVerschil, naarHoek, op } from '../basis.js';
import { grond, botst, botstMuur } from '../wereld/botsing.js';
import { G, S, T, som, boomVan } from '../staat.js';
import { B, bottoRol, bottoGroei, bottoSchade } from './groei.js';
import { projectiel, koepels } from '../spel/projectielen.js';
import { schadeVijand, genees, gereedschap } from '../spel/schade.js';
import { stoot, getal, v3, ring, flits, koepel } from '../spel/effecten.js';
import { uitDeur } from '../expeditie/stand.js';
import { TG } from '../expeditie/tegels.js';
import { tekenBotto } from './teken.js';
import { sfx } from '../geluid.js';
import { LIJN } from './zinnen.js';
import { zeg, zegSoms, praatjes } from './zeggen.js';

const pl = maakPlaatje(448, 448, 2.75, 2.75, 290 * 1.4);
const schaduw = new THREE.Mesh(schaduwGeo, schaduwMat);
schaduw.scale.setScalar(0.6);
export function maakBotto() {
  const sp = G.speler;
  S.bottoStand ||= 'gewoon'; // hoe hij helpt: gewoon, vecht of genees
  S.bottoVolg ??= true;
  const b = (G.makker = {
    naam: 'Botto',
    pos: sp.pos.clone().add(v3(1.8, 0, 1.2)),
    richting: 0,
    hp: 1,
    maxHp: 1,
    neer: false,
    neerT: 0,
    loop: 0,
    loopt: false,
    tover: 0,
    cd: { genees: 3, schild: 0, flits: 6, merk: 4, schot: 1, opwek: 0 },
    schild: 0,
    koepelT: 0,
    dans: 0,
    praatT: 0,
    pijnT: 0,
    wijs: 0,
  });
  b.maxHp = b.hp = Math.round(sp.stats.maxLeven * 0.6);
  scene.add(pl.sp, schaduw);
  return b;
}
export const gevechtsDoel = () => {
  const sp = G.speler;
  let best = null,
    bd = 26;
  if (G.makkerDoel && !G.makkerDoel.dood && !G.makkerDoel.weg) return G.makkerDoel;
  const gd = B().gedrag,
    mijn =
      G.laatsteDoel &&
      !G.laatsteDoel.dood &&
      !G.laatsteDoel.weg &&
      !G.laatsteDoel.def.pop &&
      G.laatsteDoel.pos.distanceTo(sp.pos) < 30
        ? G.laatsteDoel
        : null;
  if (gd.houding === 'rustig') return mijn;
  if (gd.houding !== 'bescherm' && gd.doel === 'mijn' && mijn) return mijn;
  if (gd.houding !== 'bescherm' && gd.doel !== 'mijn') {
    let kz = null,
      sc = -1e9;
    for (const v of G.vijanden) {
      if (
        v.dood ||
        v.weg ||
        v.onder ||
        v.def.pop ||
        v.def.dier ||
        !(v.staat === 'jaag' || v.staat === 'aanval') ||
        v.pos.distanceTo(sp.pos) > 28
      )
        continue;
      const s_ = gd.doel === 'zwak' ? -v.hp : gd.doel === 'sterk' ? v.maxHp : (v.def.afstand ? 1e6 : 0) - v.hp;
      if (s_ > sc) {
        sc = s_;
        kz = v;
      }
    }
    if (kz) return kz;
    if (mijn) return mijn;
  }
  for (const v of G.vijanden)
    if (!v.dood && !v.onder && (v.staat === 'jaag' || v.staat === 'aanval')) {
      const d = v.pos.distanceTo(sp.pos);
      if (d < bd) {
        bd = d;
        best = v;
      }
    }
  return best;
};
export function bottoGenees(nu) {
  const b = G.makker,
    sp = G.speler;
  if (b.neer || sp.dood) return false;
  if (b.cd.genees > 0 && !nu) return false;
  b.cd.genees = S.bottoStand === 'genees' ? 7 : 10;
  b.tover = 0.001;
  b.toverSoort = 'genees';
  return true;
}
export function bottoSchild() {
  const b = G.makker;
  if (b.neer || b.cd.schild > 0) return false;
  b.cd.schild = 28;
  b.tover = 0.001;
  b.toverSoort = 'schild';
  return true;
}
export function bottoMerk(v) {
  if (!v || v.dood) return false;
  v.merk = 8;
  G.makkerDoel = v;
  sfx('markeer');
  stoot(v3(v.pos.x, v.pos.y + v.def.hoog, v.pos.z), 10, K.ZON, 3, 4);
  return true;
}
// ------------------------------------------------------------------ wat het spel aan een makker vraagt
op('makkerBij', (x, y, z) => G.makker?.pos.set(x, y, z));
op('makkerHeel', () => {
  const b = G.makker;
  if (!b?.neer) return;
  b.neer = false;
  b.hp = b.maxHp;
});
op('makkerVrij', () => {
  if (G.makker) G.makker.postPos = null;
});
// de deuren van een kamer vallen dicht (nieuw), of zijn dicht: hij blijft niet buiten staan en niet in een deur
op('deurenDicht', (k, nieuw) => {
  const sp = G.speler,
    b = G.makker;
  if (!b) return;
  if (nieuw && S.bottoVolg && !k.binnen(b.pos.x, b.pos.z, TG + 0.4)) {
    const [mx, mz] = k.midden,
      d = Math.hypot(mx - sp.pos.x, mz - sp.pos.z) || 1,
      tx = sp.pos.x + ((mx - sp.pos.x) / d) * 1.5,
      tz = sp.pos.z + ((mz - sp.pos.z) / d) * 1.5,
      ruimte = !botst(tx, tz, sp.pos.y, 0.4);
    zetNeer(b, ruimte ? tx : sp.pos.x, sp.pos.y, ruimte ? tz : sp.pos.z);
  } else if (uitDeur(k, b.pos, 0.4)) {
    b.plek = [b.pos.x, b.pos.z];
    b.vastT = 0;
  }
});
koepels.push({ r: 5.5, pos: () => G.makker.pos, aan: () => G.makker?.koepelT > 0 });
op('makkerPijn', (n, van) => {
  const b = G.makker;
  if (!b || b.neer) return;
  let d = n * 0.6;
  if (b.schild > 0) {
    const op_ = Math.min(b.schild, d);
    b.schild -= op_;
    d -= op_;
  }
  b.hp -= d;
  b.pijnT = 0.3;
  roepBotto('geraakt', { v: van });
  if (b.hp <= 0) {
    b.hp = 0;
    b.neer = true;
    b.neerT = 14;
    zeg(kies(LIJN.neer));
    sfx('spelerDood', { vol: 0.4, toon: 7 });
  }
});
op('makkerSchild', n => {
  if (G.makker && !G.makker.neer) G.makker.schild = Math.max(G.makker.schild, n);
});
export function bottoOpstaan() {
  const b = G.makker;
  b.neer = false;
  b.hp = b.maxHp;
  stoot(v3(b.pos.x, b.pos.y + 1, b.pos.z), 14, K.ZON, 3, 5);
}

// ------------------------------------------------------------------ waar gaat hij staan?
const vrij = (x, z) => {
  const sp = G.speler;
  const gy = grond(x, z, sp.pos.y + 2, 3).y;
  return gy > -40 && Math.abs(gy - sp.pos.y) < 5 && !botstMuur(x, z, gy, 0.4) && (G.kerker || gy > -0.5);
};
// staat een plek in je schootsveld (recht voor de camera, tot 14 meter)?
const inBeeld = (x, z) => {
  const sp = G.speler;
  const dx = x - sp.pos.x,
    dz = z - sp.pos.z,
    langs = dx * Math.sin(G.cam.yaw) + dz * Math.cos(G.cam.yaw),
    dwars = Math.abs(dx * Math.cos(G.cam.yaw) - dz * Math.sin(G.cam.yaw));
  return langs > -0.5 && langs < 14 && dwars < 1.6 + langs * 0.22;
};
const kiesPlek = (cx, cz, r0, r1, hoek, spreid) => {
  const sp = G.speler;
  let nood = null;
  for (let i = 0; i < 12; i++) {
    const a = hoek + rnd(-spreid, spreid),
      r = rnd(r0, r1),
      x = cx + Math.sin(a) * r,
      z = cz + Math.cos(a) * r;
    if (!vrij(x, z)) continue;
    if (!inBeeld(x, z)) return [x, z];
    nood ||= [x, z];
  }
  return nood || [sp.pos.x - Math.sin(G.cam.yaw) * 2, sp.pos.z - Math.cos(G.cam.yaw) * 2];
};
// Botto kiest zelf een plek in de buurt: hij loopt niet aan je zij, maar blijft wel bij je
function kiesStek(b, doel, dt) {
  const sp = G.speler,
    vooraan = T('b_lok') && boomVan('botto').find(t => t.plek);
  b.plekT = (b.plekT || 0) - dt;
  b.plek ||= [b.pos.x, b.pos.z];
  if (sp.loopt && !doel) b.plekT = Math.min(b.plekT, 0.5);
  // sta je te richten of te vechten en staat hij (of zijn plek) voor je neus, dan gaat hij opzij
  const mikt = sp.schietT > 0 || sp.span > 0 || sp.richt || !!doel;
  if (mikt && S.bottoVolg && (inBeeld(b.plek[0], b.plek[1]) || inBeeld(b.pos.x, b.pos.z)) && !(b.opzijT > G.tijd)) {
    b.opzijT = G.tijd + 0.8;
    b.kant = b.kant || 1;
    const zijkant = G.cam.yaw + (b.kant * Math.PI) / 2;
    b.plek = kiesPlek(sp.pos.x, sp.pos.z, 3.5, 6, zijkant, 0.7);
    b.plekT = 2.5;
  }
  const plekVer = Math.hypot(b.plek[0] - sp.pos.x, b.plek[1] - sp.pos.z);
  if (b.postPos)
    b.plek = [b.postPos.x, b.postPos.z]; // hij staat ergens op wacht (een drukplaat in een kerker)
  else if (!S.bottoVolg && b.blijfPos) b.plek = [b.blijfPos.x, b.blijfPos.z];
  else if (doel && vooraan) {
    if (b.plekT <= 0) b.plek = vooraan.plek(b, { sp, doel, vijanden: G.vijanden }, kiesPlek);
  } else if (doel) {
    // in een gevecht: een eigen plek, schuin naast de vijand, niet er bovenop
    if (b.plekT <= 0 || plekVer > 16 || (Math.hypot(b.pos.x - doel.pos.x, b.pos.z - doel.pos.z) < 4.5 && b.plekT < 1.2)) {
      b.plekT = rnd(1.8, 3.2);
      const h =
        Math.atan2(sp.pos.x - doel.pos.x, sp.pos.z - doel.pos.z) + (b.kant ||= Math.random() < 0.5 ? 1 : -1) * rnd(0.6, 1.2);
      b.plek = kiesPlek(doel.pos.x, doel.pos.z, 7, 10, h, 0.25);
      if (Math.random() < 0.3) b.kant *= -1;
    }
  } else if (sp.loopt) {
    // onderweg: hij loopt mee naar waar je heen gaat, schuin voor of naast je, met wat ruimte
    if (b.plekT <= 0 || plekVer > 9) {
      b.plekT = 0.6;
      b.zij = b.zij && Math.random() < 0.9 ? b.zij : (Math.random() < 0.5 ? -1 : 1) * rnd(0.6, 1.1);
      const vl = Math.hypot(sp.vx || 0, sp.vz || 0) || 1,
        ux = (sp.vx || 0) / vl,
        uz = (sp.vz || 0) / vl,
        vx = sp.pos.x + ux * 7 - uz * b.zij * 4,
        vz = sp.pos.z + uz * 7 + ux * b.zij * 4;
      b.plek = vrij(vx, vz) ? [vx, vz] : [sp.pos.x + ux * 3, sp.pos.z + uz * 3];
    }
  } else if (plekVer > 5.5 || b.plekT <= 0) {
    // je staat stil: hij komt in de buurt staan en scharrelt af en toe wat rond
    b.plekT = rnd(4, 9);
    b.plek = kiesPlek(sp.pos.x, sp.pos.z, 2.5, 4.5, rnd(TAU), Math.PI);
  }
}
function zetNeer(b, x, y, z) {
  stoot(v3(b.pos.x, b.pos.y + 1, b.pos.z), 10, K.ZON, 3, 4);
  b.pos.set(x, y, z);
  b.plek = [x, z];
  b.vastT = 0;
  stoot(v3(x, y + 1, z), 10, K.ZON, 3, 4);
}
// in een flits weer bij je
function verspring(b) {
  const sp = G.speler;
  const [x, z] = kiesPlek(sp.pos.x, sp.pos.z, 2, 4, G.cam.yaw + Math.PI, 1.2);
  zetNeer(b, x, sp.pos.y, z);
}
function loopNaarStek(b, doel, dt) {
  const sp = G.speler,
    ver = Math.hypot(b.pos.x - sp.pos.x, b.pos.z - sp.pos.z),
    [tx, tz] = b.plek,
    d = Math.hypot(tx - b.pos.x, tz - b.pos.z);
  if (S.bottoVolg && !b.postPos && (ver > 30 || Math.abs(b.pos.y - sp.pos.y) > 9)) verspring(b);
  b.loopt = false;
  if (d > 0.9 && b.tover <= 0 && b.dans <= 0) {
    const snel = ver > 12 ? 16 : ver > 6 || doel ? 11.5 : sp.loopt ? 9.5 : 6,
      s = Math.min(d, snel * dt),
      ux = (tx - b.pos.x) / d,
      uz = (tz - b.pos.z) / d,
      x0 = b.pos.x,
      z0 = b.pos.z;
    // recht erop af, lukt dat niet dan schuin erlangs of per as (zo blijft hij niet achter een muur of rand hangen)
    for (const [ax, az] of [
      [ux, uz],
      [ux * 0.5 - uz * 0.87, uz * 0.5 + ux * 0.87],
      [ux * 0.5 + uz * 0.87, uz * 0.5 - ux * 0.87],
      [-uz, ux],
      [uz, -ux],
    ]) {
      const nx = x0 + ax * s,
        nz = z0 + az * s;
      if (vrij(nx, nz)) {
        b.pos.x = nx;
        b.pos.z = nz;
        break;
      }
    }
    const bewoog = Math.hypot(b.pos.x - x0, b.pos.z - z0);
    b.vastT = bewoog < s * 0.3 ? (b.vastT || 0) + dt : Math.max(0, (b.vastT || 0) - dt * 2);
    if (b.vastT > 0.5) {
      b.plekT = 0;
      if (b.vastT > 1.4 && S.bottoVolg) {
        if (ver > 9) verspring(b);
        else {
          b.plek = [b.pos.x, b.pos.z];
          b.vastT = 0;
        }
      }
    } // zit hij vast: nieuwe plek, en anders even flitsen
    if (bewoog > 0.001) {
      b.richting = naarHoek(b.richting, Math.atan2(b.pos.x - x0, b.pos.z - z0), dt * 10);
      b.loopt = true;
      b.loop = (b.loop + (dt * 2.4 * snel) / 8.5) % 1;
    }
  } else if (doel) b.richting = naarHoek(b.richting, Math.atan2(doel.pos.x - b.pos.x, doel.pos.z - b.pos.z), dt * 8);
  else {
    b.kijkT = (b.kijkT || 0) - dt;
    if (b.kijkT <= 0) {
      b.kijkT = rnd(2, 5);
      b.kijkNaar = Math.random() < 0.6 ? null : rnd(TAU);
    }
    b.richting = naarHoek(b.richting, b.kijkNaar ?? Math.atan2(sp.pos.x - b.pos.x, sp.pos.z - b.pos.z), dt * 3);
  }
  const g = grond(b.pos.x, b.pos.z, Math.max(b.pos.y, sp.pos.y) + 1.5, 3).y;
  b.pos.y = g < -40 ? sp.pos.y : lerp(b.pos.y, g, Math.min(1, dt * 12));
}
// ------------------------------------------------------------------ wat doet hij?
// toveren (genezen of schild)
function werkTover(b, dt) {
  const sp = G.speler;
  b.tover += dt / 0.8;
  if (b.tover >= 0.6 && !b.gedaan) {
    b.gedaan = true;
    if (b.toverSoort === 'genees') {
      genees(sp.stats.maxLeven * (T('b_pleister') > 1 ? 0.2 : 0.12));
      sfx('genees', { vol: 0.6 });
      stoot(v3(sp.pos.x, sp.pos.y + 1.2, sp.pos.z), 20, [K.ZON, K.CREAM, K.MINT], 2.5, 7);
      ring(sp.pos, 3.2, K.MINT, 0.5);
      ring(b.pos, 2.2, K.ZON, 0.4);
      flits(v3(b.pos.x, b.pos.y + 3.2, b.pos.z), 1.1, K.ZON, 0.25);
      roepBotto('genas');
    } else if (b.toverSoort === 'schild') {
      sp.schild = Math.round(sp.stats.maxLeven * 0.22 * 1.2);
      sfx('schild', { vol: 0.6 });
      stoot(v3(sp.pos.x, sp.pos.y + 1.2, sp.pos.z), 20, [K.BLAUW, K.CREAM], 3, 3);
      ring(sp.pos, 2.6, K.BLAUW, 0.5);
      flits(v3(sp.pos.x, sp.pos.y + 1.2, sp.pos.z), 2.2, 0x7ab4ff, 0.3);
      getal(sp.pos, 'schild', 'genees');
    }
  }
  if (b.tover >= 1) {
    b.tover = 0;
    b.gedaan = false;
  }
}
function schiet(b, doel) {
  const sp = G.speler;
  b.cd.schot = ((G.tijd < (b.overTot || 0) ? 0.5 : 1) * (B().gedrag.houding === 'aanval' ? 1.25 : 1.75)) / bottoGroei().tempo;
  b.schoten = (b.schoten || 0) + 1;
  const dmg = sp.stats.aanval * 0.3 * bottoSchade(),
    { aantal, knal, brand } = roepBotto('schot', { aantal: 1 + som('bottoSchoten') });
  for (let i = 0; i < aantal; i++) straal(b, doel, dmg, knal && !i, brand, i);
  sfx('tover', { vol: 0.25, toon: 9 });
}
// één lichtstraal, nr telt mee zodat dubbele schoten naast elkaar vliegen
function straal(b, doel, dmg, knal, brand, nr) {
  projectiel({
    pos: v3(b.pos.x, b.pos.y + 1.9 + nr * 0.5, b.pos.z),
    richting: v3(0, 1, 0),
    snel: 34 - nr * 4,
    van: 'makker',
    soort: knal ? 'vuur' : 'licht',
    r: knal ? 0.5 : 0.3,
    doel,
    bereik: 60,
    spoor: knal ? 0xff9a3c : K.ZON,
    raak: (p, v) => {
      schadeVijand(v, dmg, { vast: true, makker: true });
      if (!knal) return;
      stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 24, [0xff9a3c, K.ZON], 8, 6, 1.2);
      ring(v.pos, 4, 0xff9a3c, 0.4);
      sfx('explosie', { vol: 0.35 });
      for (const w of [...G.vijanden])
        if (!w.dood && !w.weg && w.pos.distanceTo(v.pos) < 4) {
          if (w !== v) schadeVijand(w, dmg * 0.8, { vast: true, makker: true });
          if (brand) w.brand = { t: 3, dps: (dmg * 0.8) / 3 };
        }
    },
  });
}
// wat een talent aan Botto kan vragen, met wat hij erbij zegt
const HULP = {
  schild: () => {
    const gelukt = bottoSchild();
    if (gelukt) zegSoms(LIJN.schild, 0.5);
    return gelukt;
  },
  genees: () => {
    const gelukt = bottoGenees();
    if (gelukt) zegSoms(LIJN.genees, 0.25);
    return gelukt;
  },
};
// roep een moment aan bij alle skills die Botto heeft (inhoud/bottotakken.js). Bij help stopt hij bij de eerste die iets doet
function roepBotto(moment, extra) {
  const k = { ...gereedschap(), S, schade: bottoSchade, zeg: zegSoms, roepBotto, ...HULP, ...extra };
  for (const t of boomVan('botto')) if (T(t.id) && t[moment]?.(G.makker, k, T(t.id)) === true && moment === 'help') return true;
  return moment === 'help' ? false : k;
}
function werkKrachten(b, doel, gevecht, dt) {
  const { kracht } = B().gedrag,
    mag =
      kracht === 'altijd' ||
      (kracht === 'baas' &&
        (G.baas || G.vijanden.filter(v => !v.dood && (v.staat === 'jaag' || v.staat === 'aanval')).length >= 3));
  if (!roepBotto('help') && doel && b.cd.schot <= 0 && doel.pos.distanceTo(b.pos) < 30) schiet(b, doel);
  roepBotto('werk', { doel, gevecht, mag, dt });
}
function tekenHem(b, dt) {
  const naarCam = Math.atan2(camera.position.x - b.pos.x, camera.position.z - b.pos.z),
    dh = hoekVerschil(b.richting, naarCam);
  if (b.rug === undefined) b.rug = false;
  if (Math.cos(dh) < -0.2) b.rug = true;
  else if (Math.cos(dh) > 0.2) b.rug = false;
  const g = pl.g;
  g.setTransform(1.4, 0, 0, 1.4, 0, 0);
  g.clearRect(0, 0, 320, 320);
  tekenBotto(g, {
    loop: b.loopt ? b.loop : -1,
    adem: (G.tijd * 0.45) % 1,
    rug: b.rug,
    kijk: -Math.sin(dh) * 0.8,
    tover: b.tover,
    pijn: b.pijnT > 0,
    neer: b.neer,
    dans: b.dans > 0,
    praat: b.praatT > 0,
    wijs: b.wijs > 0,
    wapen: bottoRol()?.id,
    lw: 5.5,
  });
  {
    const dx = b.pos.x - camera.position.x,
      dz = b.pos.z - camera.position.z,
      cy = G.cam.yaw,
      langs = dx * Math.sin(cy) + dz * Math.cos(cy),
      dwars = Math.abs(dx * Math.cos(cy) - dz * Math.sin(cy));
    const ervoor = langs > 0 && langs < 22 && dwars < 1.5 + langs * 0.1;
    b.doorzicht = lerp(b.doorzicht ?? 1, ervoor ? 0.22 : 1, Math.min(1, dt * 10));
    pl.sp.material.transparent = b.doorzicht < 0.98;
    pl.sp.material.opacity = b.doorzicht;
    pl.sp.material.alphaTest = b.doorzicht < 0.98 ? 0.05 : 0.4;
  }
  pl.tex.needsUpdate = true;
  pl.sp.position.copy(b.pos);
  pl.sp.material.color.setHex(b.pijnT > 0.1 ? 0xff9090 : 0xffffff);
  schaduw.position.set(b.pos.x, b.pos.y + 0.06, b.pos.z);
}
export function werkBotto(dt) {
  const b = G.makker,
    sp = G.speler;
  if (!b) return;
  for (const k in b.cd) b.cd[k] -= dt;
  b.pijnT -= dt;
  b.dans -= dt;
  b.praatT -= dt;
  b.wijs -= dt;
  b.maxHp = Math.round(sp.stats.maxLeven * 0.6 * bottoGroei().leven * (1 + som('bottoLeven')));
  if (b.koepelT > 0) {
    b.koepelT -= dt;
    if ((b.koepelR = (b.koepelR || 0) - dt) <= 0) {
      b.koepelR = 0.45;
      ring(b.pos, 5.5, 0x7ab4ff, 0.5);
      koepel(b.pos, 5.5, 0x7ab4ff, 0.6);
    }
  }
  const doel = b.neer ? null : gevechtsDoel(),
    gevecht = (!!doel && !doel.def.pop) || (sp.gevecht > 0 && !!doel);
  if (b.neer) {
    b.neerT -= dt * (1 + som('bottoOpstaan'));
    if ((b.neerT <= 0 && !gevecht) || b.neerT < -20) {
      bottoOpstaan();
      zeg(kies(LIJN.opstaan));
    }
  } else {
    if (!gevecht && b.hp < b.maxHp) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.1 * dt);
    kiesStek(b, doel, dt);
    loopNaarStek(b, doel, dt);
    if (b.tover > 0) werkTover(b, dt);
    else if (!sp.dood) werkKrachten(b, doel, gevecht, dt);
  }
  if (G.makkerDoel && (G.makkerDoel.dood || G.makkerDoel.weg)) G.makkerDoel = null;
  tekenHem(b, dt);
  praatjes(dt, gevecht);
}
