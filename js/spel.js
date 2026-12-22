// Het spel zelf: de speler (lopen, springen, rollen, richten, vaardigheden), de camera, projectielen, gevaar op de grond en schade.
import { WAPENS } from './inhoud/wapens.js';
import { THREE, scene, camera, MAT, vorm, doos, kegel, maakPlaatje, schaduwGeo, schaduwMat, ditherMat } from './render.js';
import { K, HEX, TAU, klem, lerp, rnd, hoekVerschil, naarHoek, stuur, op, kies } from './basis.js';
import { hoogte, grond, botst, plafond, puntVast, kust, steilheid, kerkerGebieden } from './wereld.js';
import { geb } from './staat.js';
import { G, S, T, Z, stats, telSpul, uitTas, boekRang, KOP_TRAP, vLevel } from './staat.js';
import { KLASSEN, VAARDIG, SPUL, SETLOOK } from './data.js';
import { I, nam } from './invoer.js';
import { tekenMens, JAN } from './poppetjes.js';
import { sfx } from './geluid.js';

const ZW = 30,
  SPRONG = 11.5,
  SNEL = 8;
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const richt = h => [Math.sin(h), Math.cos(h)];

// ------------------------------------------------------------------ deeltjes (één InstancedMesh)
const ND = 700,
  deelMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), new THREE.MeshBasicMaterial(), ND);
deelMesh.frustumCulled = false;
scene.add(deelMesh);
const D = Array.from({ length: ND }, () => ({ p: v3(), v: v3(), l: 0, max: 1, s: 1, zw: 1 }));
const dm = new THREE.Matrix4(),
  dq = new THREE.Quaternion(),
  ds = v3(),
  dc = new THREE.Color();
let dNr = 0;
export function stoot(pos, n, kleuren, kracht = 4, omhoog = 3, grootte = 1, zw = 1) {
  if (!Array.isArray(kleuren)) kleuren = [kleuren];
  n = Math.ceil(n * 1.7);
  for (let i = 0; i < n; i++) {
    const d = D[(dNr = (dNr + 1) % ND)],
      a = rnd(TAU),
      k = rnd(0.3, 1) * kracht;
    d.p.copy(pos);
    d.v.set(Math.cos(a) * k, rnd(0.2, 1) * omhoog, Math.sin(a) * k);
    d.l = d.max = rnd(0.45, 1.0);
    d.s = grootte * rnd(1.0, 2.1);
    d.zw = zw;
    deelMesh.setColorAt(dNr, dc.setHex(kies(kleuren)));
  }
  if (deelMesh.instanceColor) deelMesh.instanceColor.needsUpdate = true;
}
function werkDeeltjes(dt) {
  for (let i = 0; i < ND; i++) {
    const d = D[i];
    if (d.l > 0) {
      d.l -= dt;
      d.v.y -= 16 * d.zw * dt;
      d.p.addScaledVector(d.v, dt);
      ds.setScalar(d.l > 0 ? d.s * Math.min(1, (d.l / d.max) * 2) : 0);
    } else ds.setScalar(0);
    deelMesh.setMatrixAt(i, dm.compose(d.p, dq, ds));
  }
  deelMesh.instanceMatrix.needsUpdate = true;
  werkFx(dt);
}
export const getal = (pos, tekst, soort = '') => stuur('getal', pos, tekst, soort);
// een ring die over de grond uitdijt, of een bol die opzwelt en oplost in stippels
const fxRing = new THREE.RingGeometry(0.78, 1, 36).rotateX(-Math.PI / 2),
  fxBol = new THREE.IcosahedronGeometry(1, 1),
  fxLijst = [];
export function ring(pos, r, kleur = K.CREAM, duur = 0.45, y = 0.25) {
  const m = new THREE.Mesh(fxRing, ditherMat(kleur, 1));
  m.position.set(pos.x, pos.y + y, pos.z);
  m.renderOrder = 3;
  scene.add(m);
  fxLijst.push({ m, r, duur, t: 0 });
}
export function flits(pos, r, kleur = K.ZON, duur = 0.28) {
  const m = new THREE.Mesh(fxBol, ditherMat(kleur, 1));
  m.position.copy(pos);
  scene.add(m);
  fxLijst.push({ m, r, duur, t: 0, bol: true });
}
function werkFx(dt) {
  for (let i = fxLijst.length - 1; i >= 0; i--) {
    const f = fxLijst[i];
    f.t += dt;
    const u = Math.min(1, f.t / f.duur),
      e = 1 - (1 - u) * (1 - u);
    f.m.scale.setScalar(Math.max(0.01, f.r * (f.bol ? 0.3 + 0.7 * e : e)));
    f.m.material.userData.dither.value = f.bol ? 1 - u * u : 1 - u * 0.75;
    if (u >= 1) {
      scene.remove(f.m);
      f.m.material.dispose();
      fxLijst.splice(i, 1);
    }
  }
}

// ------------------------------------------------------------------ gevaar op de grond (waarschuwing, daarna de klap)
const cirkelGeo = new THREE.CircleGeometry(1, 30).rotateX(-Math.PI / 2),
  lijnGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5);
const ringGeo = new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2);
const matRand = { vijand: ditherMat(K.KORAAL, 0.4), speler: ditherMat(K.MINT, 0.4), botto: ditherMat(K.ZON, 0.4) },
  matVul = { vijand: ditherMat(K.KORAAL, 0.8), speler: ditherMat(K.MINT, 0.75), botto: ditherMat(K.ZON, 0.75) };
const matPlas = {
  vuur: ditherMat(0xff9a3c, 0.8),
  gif: ditherMat(0x6fd13f, 0.8),
  schaduw: ditherMat(0x7a4fc4, 0.8),
  ijs: ditherMat(0x9fd8ff, 0.8),
};
export const gevaren = [],
  golven = [];
const grondY = (x, z, y) => grond(x, z, (y ?? hoogte(x, z)) + 1.5, 2).y;
// o: { vorm: 'cirkel'|'lijn'|'kegel', x, z, y?, r | lang+breed | lang+hoek(half), richting, wind, van, raak(g), blijf, tik(g), plas: soort, volg: ding }
export function gevaar(o) {
  const g = { van: 'vijand', wind: 0.8, t: 0, blijf: 0, ...o };
  const y = grondY(g.x, g.z, g.y) + 0.14;
  let geo = cirkelGeo;
  if (g.vorm === 'lijn') geo = lijnGeo;
  if (g.vorm === 'kegel') {
    geo = new THREE.CircleGeometry(1, 14, -Math.PI / 2 - g.hoek, g.hoek * 2).rotateX(-Math.PI / 2);
    g.eigenGeo = geo;
  }
  g.rand = new THREE.Mesh(geo, matRand[g.van]);
  g.vul = new THREE.Mesh(geo, matVul[g.van]);
  for (const m of [g.rand, g.vul]) {
    m.position.set(g.x, y, g.z);
    m.rotation.y = g.richting || 0;
    m.renderOrder = 2;
    scene.add(m);
  }
  g.vul.position.y += 0.03;
  const sch = (m, f) =>
    g.vorm === 'lijn' ? m.scale.set(g.breed, 1, g.lang * f) : m.scale.setScalar((g.vorm === 'kegel' ? g.lang : g.r) * f);
  g.schaal = sch;
  sch(g.rand, 1);
  sch(g.vul, 0.01);
  gevaren.push(g);
  if (g.van === 'vijand' && g.wind > 0.3) sfx('waarschuw', { vol: 0.35 });
  return g;
}
// zit een punt in het gevaar?
export function inGevaar(g, x, z, marge = 0) {
  const dx = x - g.x,
    dz = z - g.z;
  if (g.vorm === 'lijn') {
    const [sx, sz] = richt(g.richting),
      langs = dx * sx + dz * sz,
      dwars = Math.abs(dx * sz - dz * sx);
    return langs > -marge && langs < g.lang + marge && dwars < g.breed / 2 + marge;
  }
  if (g.vorm === 'kegel') {
    const d = Math.hypot(dx, dz);
    return d < g.lang + marge && Math.abs(hoekVerschil(g.richting, Math.atan2(dx, dz))) < g.hoek + marge / Math.max(d, 1);
  }
  return dx * dx + dz * dz < (g.r + marge) ** 2;
}
function werkGevaren(dt) {
  for (let i = gevaren.length - 1; i >= 0; i--) {
    const g = gevaren[i];
    g.t += dt;
    if (g.volg) {
      g.x = g.volg.pos.x;
      g.z = g.volg.pos.z;
      if (g.volgRichting) g.richting = g.volg.richting;
      for (const m of [g.rand, g.vul]) {
        m.position.x = g.x;
        m.position.z = g.z;
        m.rotation.y = g.richting || 0;
      }
    }
    if (!g.gedaan) {
      g.schaal(g.vul, Math.min(1, g.t / g.wind));
      if (g.t >= g.wind) {
        g.gedaan = true;
        if (g.raak) g.raak(g);
        if (g.blijf > 0 && g.plas) {
          g.vul.material = matPlas[g.plas] || matPlas.vuur;
          g.rand.visible = false;
        }
        g.tikT = 0;
      }
    } else if (g.blijf > 0) {
      g.tikT += dt;
      if (g.tikT >= 0.5) {
        g.tikT -= 0.5;
        if (g.tik) g.tik(g);
      }
    }
    if ((g.gedaan && g.t >= g.wind + g.blijf) || g.weg) {
      scene.remove(g.rand, g.vul);
      if (g.eigenGeo) g.eigenGeo.dispose();
      gevaren.splice(i, 1);
    }
  }
  for (let i = golven.length - 1; i >= 0; i--) {
    const w = golven[i];
    const oud = w.r;
    w.r += w.snel * dt;
    w.mesh.scale.setScalar(w.r);
    if (w.raak) w.raak(w, oud);
    if (w.r >= w.max) {
      scene.remove(w.mesh);
      golven.splice(i, 1);
    }
  }
}
// schokgolf: een ring die over de grond uitdijt (spring eroverheen)
export function golf(x, z, y, o) {
  const w = { x, z, y, r: 0.5, snel: 10, max: 15, van: 'vijand', ...o };
  w.mesh = new THREE.Mesh(ringGeo, matVul[w.van]);
  w.mesh.position.set(x, grondY(x, z, y) + 0.2, z);
  w.mesh.renderOrder = 2;
  scene.add(w.mesh);
  golven.push(w);
  return w;
}
export function wisGevaren() {
  for (const g of gevaren) g.weg = true;
  for (const w of golven) w.r = w.max;
}

// ------------------------------------------------------------------ projectielen
const pijlGeo = vorm([
  [doos(0.07, 0.07, 1.3, 0, -0.035, 0), 0x8a5a3c, 0],
  [
    kegel(0.13, 0.36, 4)
      .rotateX(Math.PI / 2)
      .translate(0, 0, 0.8),
    K.CREAM,
    1.5,
  ],
  [doos(0.3, 0.02, 0.3, 0, 0, -0.6), K.KORAAL, 0],
]);
const balGeo = new THREE.IcosahedronGeometry(1, 1);
const balMat = {};
const balKleur = {
  vuur: 0xff9a3c,
  gif: 0x6fd13f,
  web: 0xf3f1ea,
  bliksem: 0xfff069,
  veer: 0xc9c4d4,
  zand: 0xe8b84a,
  vloek: 0x9a6bff,
  schaduw: 0x7a4fc4,
  zwachtel: 0xd9cfae,
  licht: 0xfff069,
  ijs: 0x9fd8ff,
  steen: 0x8d93a6,
  pijl: 0xfffefb,
};
const matBal = s => (balMat[s] ||= new THREE.MeshBasicMaterial({ color: balKleur[s] ?? K.KORAAL }));
export const projectielen = [];
// o: { pos, richting (Vector3, lengte 1), snel, van: 'speler'|'vijand'|'botto', soort, r, schade, bereik, door, zwaar, raak(p, doel), eind(p), doel (volgt) }
export function projectiel(o) {
  const p = { r: 0.35, bereik: 70, afgelegd: 0, geraakt: new Set(), ...o };
  p.pos = o.pos.clone();
  p.v = o.richting.clone().multiplyScalar(o.snel);
  if (o.soort === 'pijl') {
    p.mesh = new THREE.Mesh(pijlGeo, MAT);
    p.mesh.scale.setScalar(o.groot || 1);
  } else {
    p.mesh = new THREE.Mesh(balGeo, matBal(o.soort));
    p.mesh.scale.setScalar(o.groot || p.r);
  }
  p.mesh.position.copy(p.pos);
  scene.add(p.mesh);
  projectielen.push(p);
  return p;
}
const pv = v3(),
  pw = v3();
function werkProjectielen(dt) {
  const sp = G.speler;
  for (let i = projectielen.length - 1; i >= 0; i--) {
    const p = projectielen[i];
    let weg = false;
    if (p.doel && !p.doel.dood) {
      pv.copy(p.doel.pos);
      pv.y += (p.doel.def?.hoog || 2) * 0.55;
      pv.sub(p.pos).normalize();
      p.v.copy(pv.multiplyScalar(p.snel));
    }
    if (p.zwaar) p.v.y -= p.zwaar * dt;
    const stap = p.v.length() * dt,
      n = Math.max(1, Math.ceil(stap / 0.7));
    for (let s = 0; s < n && !weg; s++) {
      p.pos.addScaledVector(p.v, dt / n);
      p.afgelegd += stap / n;
      if (p.van === 'vijand') {
        if (
          !sp.dood &&
          Math.hypot(p.pos.x - sp.pos.x, p.pos.z - sp.pos.z) < p.r + 0.5 &&
          p.pos.y > sp.pos.y - 0.2 &&
          p.pos.y < sp.pos.y + (sp.buk ? 1.15 : 2.2) * (sp.stats.effecten.r_krimp ? 0.72 : 1)
        ) {
          if (sp.blokt && T('k_kaats') && voorSpeler(p.pos.x, p.pos.z)) {
            p.van = 'speler';
            p.v.multiplyScalar(-1.3);
            p.schade = (p.schade || 10) * 2;
            p.raak = (pp, v) => schadeVijand(v, pp.schade, { vast: true });
            sfx('blok');
            continue;
          }
          if (p.raak) p.raak(p, sp);
          weg = true;
        }
      } else {
        for (const v of G.vijanden) {
          if (v.dood || v.weg || p.geraakt.has(v) || v.onder) continue;
          const dy = p.pos.y - v.pos.y,
            h = v.zichtH || v.def.hoog * (v.schaal || 1),
            rr = v.def.r * (v.schaal || 1) * 1.15 + p.r; // h is de hoogte zoals het monster getekend is
          if (dy < -0.4 || dy > h + 0.4) continue;
          if (Math.hypot(p.pos.x - v.pos.x, p.pos.z - v.pos.z) < rr) {
            p.geraakt.add(v);
            p.kop = dy > h * 0.68;
            if (p.raak) p.raak(p, v);
            if (!p.door) weg = true;
            break;
          }
        }
      }
      if (!weg && (p.afgelegd > p.bereik || puntVast(p.pos.x, p.pos.y, p.pos.z))) {
        weg = true;
        if (p.soort === 'pijl') stoot(p.pos, 3, K.CREAM, 2, 2, 0.6);
      }
    }
    p.mesh.position.copy(p.pos);
    if (p.soort === 'pijl') {
      pw.copy(p.pos).add(p.v);
      p.mesh.lookAt(pw);
    } else {
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 4;
    }
    if (p.spoor && Math.random() < (p.soort === 'pijl' && p.spoor === K.CREAM ? 0.3 : 0.5))
      stoot(p.pos, 1, p.spoor, 0.5, 0.5, p.soort === 'pijl' && p.spoor === K.CREAM ? 0.4 : 0.6, 0.2);
    if (weg) {
      if (p.eind) p.eind(p);
      scene.remove(p.mesh);
      projectielen.splice(i, 1);
    }
  }
}
export function wisProjectielen() {
  for (const p of projectielen) scene.remove(p.mesh);
  projectielen.length = 0;
}

// ------------------------------------------------------------------ de speler
// het doek is ruim groter dan het poppetje (marge 112 rondom), zodat een salto, duik of zwaai nergens wordt afgeknipt
const PM = 112;
export const plaatje = maakPlaatje(
  256 + 2 * PM,
  320 + 2 * PM,
  (2.32 * (256 + 2 * PM)) / 256,
  (2.9 * (320 + 2 * PM)) / 320,
  300 + PM,
);
const spSchaduw = new THREE.Mesh(schaduwGeo, schaduwMat);
export function maakSpeler() {
  const st = stats();
  const sp = (G.speler = {
    pos: v3(0, 0, 0),
    vy: 0,
    opGrond: true,
    richting: Math.PI,
    sprongen: 0,
    kojoot: 0,
    buffer: 0,
    rolT: 0,
    rolCd: 0,
    rolRicht: [0, 1],
    onkwetsbaar: 0,
    hp: st.maxLeven,
    bron: S.klasse === 'krijger' ? 0 : 100,
    span: 0,
    vuurCd: 0,
    cd: {},
    buffs: {},
    gevecht: 0,
    dood: false,
    schild: 0,
    vast: 0,
    traag: 0,
    gifT: 0,
    gifDps: 0,
    buk: false,
    glijT: 0,
    glijCd: 0,
    wacht: 100,
    wachtBreek: 0,
    wachtT: 0,
    blokT: 0,
    muurT: 0,
    muurN: null,
    muurVorig: null,
    muurLos: 0,
    lang: false,
    saltoT: 0,
    landT: 0,
    hang: null,
    hangCd: 0,
    luchtDash: false,
    stampt: false,
    stampLand: 0,
    ax: 0,
    az: 0,
    vaartT: 0,
    vaartDuur: 1,
    rolDuur: 0.42,
    rolAfst: 7.6,
    rolSoort: 'rol',
    vuur2Cd: 0,
    loop: 0,
    loopt: false,
    pijnT: 0,
    zwaai: 0,
    combo: 0,
    kanaal: null,
    veilig: v3(),
    veiligT: 0,
    schietT: 0,
    treffers: 0,
    kritNu: false,
    doos: null,
    drankCd: 0,
    stats: st,
  });
  scene.add(plaatje.sp, spSchaduw);
  return sp;
}
export function zetSpeler(x, z, y) {
  const sp = G.speler;
  sp.pos.set(x, y ?? grond(x, z, 500, 999).y, z);
  sp.vy = 0;
  sp.veilig.copy(sp.pos);
}
export const herreken = () => {
  const sp = G.speler;
  if (!sp) return;
  const oud = sp.stats.maxLeven;
  sp.stats = stats();
  if (sp.stats.maxLeven > oud) sp.hp += sp.stats.maxLeven - oud;
  sp.hp = Math.min(sp.hp, sp.stats.maxLeven);
};
op('stats', herreken);
op('level', () => {
  herreken();
  const sp = G.speler;
  sp.hp = sp.stats.maxLeven;
  sp.bron = 100;
  for (let i = 0; i < 3; i++)
    setTimeout(
      () => stoot(v3(sp.pos.x, sp.pos.y + 0.4 + i * 0.9, sp.pos.z), 22, [K.ZON, K.CREAM, K.BUBBLEGUM], 6 - i, 7),
      i * 140,
    );
  ring(sp.pos, 7, K.ZON, 0.8);
  setTimeout(() => ring(sp.pos, 5, K.BUBBLEGUM, 0.7), 180);
  flits(tmp2.set(sp.pos.x, sp.pos.y + 1.2, sp.pos.z), 3.2, K.CREAM, 0.4);
  stuur('schud', 0.2);
});
function dichtsteVoor(ver, rondom) {
  const sp = G.speler;
  let best = null,
    bs = 1e9;
  for (const v of G.vijanden) {
    if (v.dood || v.weg || v.onder || v.def.dier || (v.def.pop && rondom)) continue;
    const d = v.pos.distanceTo(sp.pos);
    if (d > ver) continue;
    const hk = Math.abs(hoekVerschil(G.cam.yaw, Math.atan2(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z)));
    if (!rondom && hk > 1.0) continue;
    const sc = d + hk * 12;
    if (sc < bs) {
      bs = sc;
      best = v;
    }
  }
  return best;
}
const vastMesh = new THREE.Mesh(kegel(0.32, 0.6, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: K.ZON }));
vastMesh.visible = false;
scene.add(vastMesh);
export const kan = n => G.kerker === 'oefen' || !S.moves || !!S.moves[n];
// de vechtstijl: een avonturier vecht als een zwaardvechter
const stijl = () => KLASSEN[S.klasse].stijl || S.klasse;
const voorSpeler = (x, z) => {
  const sp = G.speler,
    [fx, fz] = richt(sp.richting);
  return (x - sp.pos.x) * fx + (z - sp.pos.z) * fz > 0;
};
export const buff = (naam, duur, waarde = 1) => {
  G.speler.buffs[naam] = { t: duur, w: waarde };
};
export const heeftBuff = naam => (G.speler.buffs[naam]?.t > 0 ? G.speler.buffs[naam].w : 0);
export const haast = () => (1 + G.speler.stats.haast) * (G.speler.koortsT > 0 ? 1.25 : 1);
export function genees(n, bron) {
  const sp = G.speler;
  if (sp.dood) return;
  const voor = sp.hp;
  sp.hp = Math.min(sp.stats.maxLeven, sp.hp + n);
  if (sp.hp - voor >= 1 && bron !== 'stil') getal(sp.pos, '+' + Math.round(sp.hp - voor), 'genees');
}

// uiterlijk van Jantje Willie uit zijn uitrusting
export function uiterlijk() {
  // de kleedkamer: per plek kun je het uiterlijk kiezen van iets wat je ooit hebt gedragen
  const a = { ...S.aan };
  for (const [slot, nr] of Object.entries(S.mom || {})) {
    const look_ = S.kast?.[slot]?.[nr];
    if (look_ && a[slot])
      a[slot] = { ...a[slot], kl: look_.kl, kl2: look_.kl2, stijl: look_.stijl, z: Math.max(a[slot].z, look_.z || 0) };
  }
  const kl = KLASSEN[S.klasse],
    o = { ...(S.look || JAN), wapen: kl.wapen };
  // pracht: hoe uitbundig een stuk eruitziet. Zeldzaamheid telt, en vanaf level 9 en level 17 komt er een trap bij
  const pr = it => (it ? (it.z || 0) + (it.tier >= 2 ? 1 : 0) + (it.tier >= 4 ? 1 : 0) : 0);
  if (a.borst) {
    o.shirt = a.borst.kl;
    o.shirt2 = a.borst.kl2;
    if (pr(a.borst) >= 2) o.embleem = a.borst.kl2;
    if (pr(a.borst) >= 2) o.cape = pr(a.borst) >= 3 ? a.borst.kl2 : a.borst.kl;
    if (pr(a.borst) >= 4) o.capeRand = a.borst.kl;
    if (pr(a.borst) >= 5) o.capeLang = true;
  }
  if (a.mantel) o.cape = a.mantel.kl;
  if (a.amulet) o.embleem = a.amulet.kl;
  {
    const tel = {};
    for (const it of Object.values(a)) if (it && it.set) tel[it.set] = (tel[it.set] || 0) + 1;
    for (const [s_, n] of Object.entries(tel)) if (n >= 6) o.setGloed = SETLOOK[s_][1];
  }
  if (S.verf) {
    o.shirt = S.verf;
    o.shirt2 = S.verf2 || o.shirt2;
  }
  if (o.setGloed && !o.wapenGloed) o.wapenGloed = o.setGloed;
  if (a.benen) o.broek = a.benen.kl;
  if (a.voeten) o.schoen = a.voeten.kl;
  if (a.handen) o.hand = a.handen.kl;
  if (a.schouders) {
    o.schouder = a.schouders.kl;
    o.schouder2 = a.schouders.kl2;
    o.schouderStijl =
      a.schouders.stijl ||
      (pr(a.schouders) >= 5 ? 'groot' : pr(a.schouders) >= 3 ? 'stekel' : pr(a.schouders) >= 1 ? 'rand' : null);
  }
  if (a.hoofd) {
    o.helm =
      a.hoofd.stijl ||
      {
        jager: pr(a.hoofd) >= 2 ? 'veer' : 'kap',
        krijger: pr(a.hoofd) >= 4 ? 'vleugel' : pr(a.hoofd) >= 3 ? 'hoorn' : a.hoofd.tier ? 'helm' : 'leer',
        magier: 'punthoed',
      }[stijl()];
    o.helmKleur = a.hoofd.kl;
    o.helmKleur2 = a.hoofd.kl2;
    if (pr(a.hoofd) >= 4) o.helmJuweel = a.hoofd.kl2;
    if (pr(a.hoofd) >= 5) o.helmPluim = a.hoofd.kl2;
  }
  if (a.wapen) {
    o.wapenKleur = WAPENS[kl.wapen].staal ? (a.wapen.tier >= 2 ? '#c9d2e3' : '#aab2c4') : a.wapen.kl;
    o.wapenKleur2 = a.wapen.kl2;
    o.wapenGloed = a.wapen.gloed || (pr(a.wapen) >= 4 ? a.wapen.kl2 : null);
    if (WAPENS[kl.wapen].staal && a.wapen.gloed) o.wapenKleur = a.wapen.kl;
  }
  {
    const st = ['hoofd', 'schouders', 'borst', 'handen', 'benen', 'voeten', 'wapen'].map(s_ => pr(a[s_]));
    if (st.reduce((x, y) => x + y, 0) / st.length >= 5) o.fonkel = true;
  }
  if (a.wapen?.vorm) o.wapenVorm = a.wapen.vorm;
  if (kl.koker) o.koker = a.wapen?.kl || '#8a5a3c';
  if (kl.schild) {
    o.schild = a.borst?.kl || K.BLAUW;
    o.schild = typeof o.schild === 'number' ? HEX.BLAUW : o.schild;
    o.schild2 = a.borst?.kl2;
  }
  return o;
}
let look = null;
op('uiterlijk', () => {
  look = null;
});

// ------------------------------------------------------------------ richten: waar kijkt het kruisje naar?
const camR = v3(),
  camD = v3(),
  tmp = v3(),
  tmp2 = v3();
function werkRichten() {
  const R = G.richt;
  camera.getWorldDirection(camD);
  camR.copy(camera.position);
  let besteT = 95,
    vijand = null,
    hulp = null,
    hulpHoek = I.hulp;
  for (const v of G.vijanden) {
    if (v.dood || v.weg || v.onder || (v.def.dier && false)) continue;
    const h = v.zichtH || v.def.hoog * (v.schaal || 1);
    tmp.set(v.pos.x, v.pos.y + h * 0.55, v.pos.z).sub(camR);
    const t = tmp.dot(camD);
    if (t < 1 || t > 95) continue;
    const d = Math.sqrt(Math.max(0, tmp.lengthSq() - t * t)),
      rad = Math.max(v.def.r * (v.schaal || 1), h * 0.45);
    if (d < rad && t < besteT) {
      besteT = t;
      vijand = v;
    } else if (d / t < hulpHoek && t < 60 && !v.def.dier) {
      hulpHoek = d / t;
      hulp = v;
    }
  }
  // de grond of een muur
  let grondT = 95;
  for (let t = 2; t < 95; t += 1.3) {
    tmp.copy(camR).addScaledVector(camD, t);
    if (puntVast(tmp.x, tmp.y, tmp.z)) {
      grondT = t - 0.9;
      break;
    }
  }
  if (vijand && grondT < besteT - 1.5) vijand = null;
  if (!vijand && hulp) {
    const h = hulp.zichtH || hulp.def.hoog * (hulp.schaal || 1);
    tmp.set(hulp.pos.x, hulp.pos.y + h * 0.6, hulp.pos.z);
    if (tmp.distanceTo(camR) < grondT + 2) {
      vijand = hulp;
      R.punt = (R.punt || v3()).copy(tmp);
      R.hulp = true;
    }
  } else R.hulp = false;
  if (!R.hulp || !vijand) R.punt = (R.punt || v3()).copy(camR).addScaledVector(camD, vijand ? besteT : grondT);
  {
    const v = G.vastDoel && !G.vastDoel.dood && !G.vastDoel.weg ? G.vastDoel : null;
    vastMesh.visible = !!v;
    if (v) {
      const h = v.zichtH || v.def.hoog * (v.schaal || 1);
      vastMesh.position.set(v.pos.x, v.pos.y + h + 0.9 + Math.sin(G.tijd * 5) * 0.12, v.pos.z);
      vastMesh.rotation.y = G.tijd * 3;
      vijand = v;
      R.punt.set(v.pos.x, v.pos.y + h * 0.6, v.pos.z);
      R.hulp = true;
    }
  }
  R.vijand = vijand;
  // plek op de grond voor gerichte krachten (niet verder dan 30 m van de speler)
  const sp = G.speler;
  R.grond ||= v3();
  if (vijand) R.grond.set(vijand.pos.x, 0, vijand.pos.z);
  else R.grond.copy(R.punt);
  tmp.set(R.grond.x - sp.pos.x, 0, R.grond.z - sp.pos.z);
  const d = tmp.length();
  if (d > 30) {
    tmp.multiplyScalar(30 / d);
    R.grond.set(sp.pos.x + tmp.x, 0, sp.pos.z + tmp.z);
  }
  R.grond.y = grondY(R.grond.x, R.grond.z, Math.max(sp.pos.y, R.punt.y));
}
// richting van de speler (boog, staf) naar het richtpunt
const mond = v3(),
  schietRicht = v3();
function mik(spreidH = 0, spreidV = 0) {
  const sp = G.speler;
  mond.set(sp.pos.x, sp.pos.y + 1.55, sp.pos.z);
  schietRicht.copy(G.richt.punt).sub(mond);
  if (!G.richt.vijand && schietRicht.length() < 3.5) camera.getWorldDirection(schietRicht);
  schietRicht.normalize();
  if (spreidH || spreidV) {
    schietRicht.applyAxisAngle(THREE.Object3D.DEFAULT_UP, spreidH);
    schietRicht.y += spreidV;
    schietRicht.normalize();
  }
  return schietRicht;
}

// ------------------------------------------------------------------ schade
export function schadeVijand(v, basis, o = {}) {
  if (v.dood || v.weg || v.onder) return 0;
  if (v.schildT > G.tijd) {
    if (G.tijd > (v.immuunT || 0)) {
      v.immuunT = G.tijd + 0.5;
      getal(v.pos, 'immuun', 'mis');
    }
    return 0;
  } // een brullende baas is even niet te raken
  const sp = G.speler,
    st = sp.stats;
  let d = basis,
    krit = false;
  if (!o.vast) {
    d *= st.schade * (1 + heeftBuff('schade')) * (1 + heeftBuff('woede')) * rnd(0.93, 1.07);
    krit = o.krit ?? (Math.random() * 100 < st.krit || sp.kritNu);
    if (sp.kritNu && !o.dot) sp.kritNu = false;
    {
      const rk = T('j_krit') + T('k_krit') + T('m_krit'); // elke zoveelste treffer is zeker raak op de zwakke plek
      if (rk && !o.dot && o.krit === undefined) {
        sp.trefN = (sp.trefN || 0) + 1;
        if (sp.trefN >= 7 - rk) {
          sp.trefN = 0;
          krit = true;
        }
      }
    }
    if (S.klasse === 'krijger' && T('k_schade') && !o.dot) {
      const n = sp.staal && sp.staal.t > G.tijd ? sp.staal.n : 0;
      d *= 1 + 0.02 * T('k_schade') * n;
      if (n === 4) getal(sp.pos, 'scherp!', 'krit');
      sp.staal = { n: Math.min(5, n + 1), t: G.tijd + 2 };
    }
    if (o.geladen && T('j_geladen') && !v.def.baas) v.verdoofd = Math.max(v.verdoofd || 0, 0.3 * T('j_geladen'));
    if (o.kop) {
      krit = true;
      d *= 1 + 0.2 * T('j_kop');
    }
    if (krit) d *= st.effecten.krit ? 1.95 : 1.75;
    if (v.bevroren > 0) d *= 1.25 + 0.15 * T('m_breek');
    if (v.merk > 0) d *= 1.2;
    if (v.ant) d *= 1 + 0.03 * v.ant;
    d *= 1 + 0.02 * ((S.botto?.band?.lvl || 1) - 1);
    d *= 1 + 0.03 * boekRang(v.soort);
    if (
      (o.geladen && T('j_executie') && v.hp < v.maxHp * 0.25) ||
      (S.klasse === 'krijger' && T('k_executie') && v.hp < v.maxHp * 0.25)
    )
      d *= v.def.baas ? 1.4 : 2;
  }
  d = Math.max(1, Math.round(d));
  v.hp -= d;
  v.pijnT = 0.22;
  v.geraaktDoor = o.botto ? 'botto' : 'speler';
  if (!o.botto) {
    sp.gevecht = 6;
    G.laatsteDoel = v;
  }
  getal(
    tmp2.set(v.pos.x, v.pos.y + (v.zichtH || v.def.hoog * (v.schaal || 1)), v.pos.z),
    o.kop ? 'KOPSCHOT ' + d : d,
    o.botto ? 'botto' : krit ? 'krit' : '',
  );
  if (!o.dot && !o.botto) {
    sfx(o.kop ? 'kopschot' : krit ? 'krit' : 'raak', { vol: 0.6 });
    v.popT = 0.16;
    stuur('trefmerk', o.kop ? 2 : krit ? 1 : 0);
    {
      const tp = tmp2.set(v.pos.x, v.pos.y + (v.zichtH || v.def.hoog * (v.schaal || 1)) * (o.kop ? 0.85 : 0.55), v.pos.z);
      if (o.kop) {
        flits(tp, 1.5, K.ZON, 0.22);
        stoot(tp, 12, [K.ZON, K.KORAAL, K.CREAM], 7, 5, 1.1);
      } else if (krit) flits(tp, 1.0, K.CREAM, 0.16);
      else flits(tp, 0.55, K.CREAM, 0.1);
    }
    if (!v.def.baas && !v.def.pop && !(v.bevroren > 0)) duw(v, sp.pos, o.kop ? 1.3 : krit ? 0.9 : 0.45);
    if (o.kop || krit) stuur('schud', o.kop ? 0.14 : 0.08);
    if (o.kop && !v.def.pop) {
      S.kop++;
      if (KOP_TRAP.includes(S.kop)) {
        herreken();
        stuur('mijlpaal', 'SCHERPSCHUTTER', `${S.kop} kopschoten. Voor altijd 1% meer kans op een kritieke treffer.`);
      }
    }
    const e = st.effecten;
    if (e.brand) v.brand = { t: 4, dps: (d * 0.3) / 4 };
    if (e.gif) v.gif = { t: 4, dps: (d * 0.2) / 4 };
    if (e.roof) genees(d * 0.04, 'stil');
    if (heeftBuff('woede') || (T('k_roof') && S.klasse === 'krijger'))
      genees(d * (0.02 * T('k_roof') + (heeftBuff('woede') ? 0.08 : 0)), 'stil');
    if (e.licht && ++sp.treffers % 5 === 0) {
      stoot(v.pos, 14, [K.ZON, K.CREAM], 6, 5);
      for (const w of G.vijanden)
        if (w !== v && !w.dood && w.pos.distanceTo(v.pos) < 6) schadeVijand(w, d * 0.5, { vast: true, dot: true });
    }
    if (S.klasse === 'krijger') sp.bron = Math.min(100, sp.bron + 7);
  }
  stoot(tmp2.set(v.pos.x, v.pos.y + v.def.hoog * 0.6, v.pos.z), krit ? 7 : 3, krit ? [K.ZON, K.CREAM] : K.CREAM, 3, 3, 0.7);
  if (!o.keten && !o.dot && v.bevroren > 0 && S.klasse === 'magier' && T('m_scherf')) {
    let n = 0;
    for (const w of G.vijanden)
      if (w !== v && !w.dood && !w.weg && n < 4 && w.pos.distanceTo(v.pos) < 6) {
        n++;
        schadeVijand(w, d * 0.35, { vast: true, dot: true, keten: true });
        w.traag = Math.max(w.traag || 0, 2);
        stoot(tmp2.set(w.pos.x, w.pos.y + 1, w.pos.z), 5, [0x9fd8ff, K.CREAM], 4, 3);
      }
    if (n) sfx('glas', { vol: 0.3 });
  }
  if (v.hp <= 0) {
    v.hp = 0;
    stuur('vijandDood', v, o);
    if (S.klasse === 'magier' && T('m_mana')) sp.bron = Math.min(100, sp.bron + 5 * T('m_mana'));
    if (T('j_adem')) genees(st.maxLeven * 0.03 * T('j_adem'), 'stil');
    if (S.klasse === 'jager' && T('j_koorts')) {
      sp.koortsT = 4;
    }
    // slotvaardigheden: de gevallen vijand ontploft (één keer, de klap zelf zet geen nieuwe keten in gang)
    const knal =
      !o.keten &&
      (S.klasse === 'krijger' && T('k_bloedbad')
        ? [0.7, K.KORAAL, null]
        : S.klasse === 'magier' && T('m_inferno') && v.brand
          ? [0.6, 0xff9a3c, 1]
          : null);
    if (knal) {
      const px = v.pos.x,
        py = v.pos.y,
        pz = v.pos.z;
      ring(tmp2.set(px, py + 0.2, pz), 5, knal[1], 0.4);
      stoot(tmp2.set(px, py + 1, pz), 22, [knal[1], K.ZON], 7, 7);
      sfx('explosie', { vol: 0.35, toon: 4 });
      for (const w of [...G.vijanden])
        if (w !== v && !w.dood && !w.weg && Math.hypot(w.pos.x - px, w.pos.z - pz) < 5) {
          schadeVijand(w, st.aanval * knal[0], { vast: true, keten: true });
          if (knal[2] && !w.dood) w.brand = { t: 3, dps: st.aanval * 0.2 };
        }
    }
  } else stuur('vijandGeraakt', v);
  return d;
}
export function schadeSpeler(n, o = {}) {
  const sp = G.speler;
  if (sp.dood || G.modus !== 'spel') return false;
  if (sp.onkwetsbaar > 0 && !o.zeker) {
    getal(sp.pos, 'ontweken', 'mis');
    return false;
  }
  const st = sp.stats;
  let d = n * rnd(0.92, 1.08);
  if (S.klasse === 'krijger' && T('k_woede')) sp.bron = Math.min(100, sp.bron + 6 * T('k_woede')); // opgekropte woede: elke klap die je krijgt maakt je kwader
  if (S.run && S.run.broos) d *= 1.25;
  if (st.effecten.vloek?.broos) d *= 1 + 0.15 * st.effecten.vloek.broos;
  if (!o.puur) d *= 1 - st.pantser / (st.pantser + 40 + 14 * (o.lvl || S.level));
  d *= 1 - heeftBuff('taai') - (heeftBuff('laatste') ? 0.5 : 0);
  if (sp.blokt && !o.puur && (!o.van || voorSpeler(o.van.pos.x, o.van.pos.z))) {
    const kr = S.klasse === 'krijger';
    if (sp.blokT < 0.24) {
      // precies op tijd: tegenstoot
      sfx('blok');
      sfx('tegenstoot');
      getal(tmp2.set(sp.pos.x, sp.pos.y + 2.3, sp.pos.z), 'TEGENSTOOT', 'krit');
      flits(tmp2.set(sp.pos.x, sp.pos.y + 1.2, sp.pos.z), 1.6, K.ZON, 0.2);
      ring(sp.pos, 3, K.ZON, 0.35);
      stuur('schud', 0.12);
      sp.wacht = Math.min(100, sp.wacht + 20);
      sp.onkwetsbaar = Math.max(sp.onkwetsbaar, 0.3);
      if (kr && T('k_muur')) {
        alleVijandenBij(sp.pos.x, sp.pos.z, 6.5, w => {
          if (!w.def.baas) duw(w, sp.pos, 3);
        });
        sp.schild = Math.max(sp.schild || 0, Math.round(st.maxLeven * 0.2));
        ring(sp.pos, 6.5, K.BLAUW, 0.45);
        getal(sp.pos, 'schild', 'genees');
      }
      if (o.van && !o.van.dood) {
        if (!o.ver) schadeVijand(o.van, sp.stats.aanval * (kr ? 1.8 : 1.3) * (1 + 0.25 * T('a_tegen')));
        if (Z('tegen') || sp.stats.effecten.r_spiegel)
          alleVijandenBij(sp.pos.x, sp.pos.z, 6, w => {
            if (!w.def.baas) w.verdoofd = Math.max(w.verdoofd || 0, 1.4);
          });
        if (!o.van.def.baas) {
          o.van.verdoofd = Math.max(o.van.verdoofd || 0, 1.6);
          if (!o.ver) duw(o.van, sp.pos, 3);
        } else o.van.traag = 1.5;
      }
      return false;
    }
    d *= kr ? 0.15 - 0.03 * T('k_blok') : 0.42;
    sp.wacht -= (kr ? 20 : 34) * (1 - 0.15 * T('k_blok')) * (1 - 0.15 * T('a_wacht')) * (1 - (st.effecten.wachtF || 0));
    sp.wachtT = 1.2;
    sfx('blok');
    getal(sp.pos, 'geblokt', 'mis');
    if (sp.wacht <= 0) {
      sp.wacht = 0;
      sp.wachtBreek = 1.6;
      sp.vast = Math.max(sp.vast, 0.6);
      sp.blokt = false;
      sfx('wachtBreek');
      getal(tmp2.set(sp.pos.x, sp.pos.y + 2.3, sp.pos.z), 'verdediging gebroken', 'pijn');
      stuur('schud', 0.2);
    }
  }
  d = Math.max(1, Math.round(d));
  if (sp.schild > 0) {
    const op_ = Math.min(sp.schild, d);
    sp.schild -= op_;
    d -= op_;
    if (d <= 0) {
      getal(sp.pos, 'schild', 'mis');
      return false;
    }
  }
  sp.hp -= d;
  sp.pijnT = 0.3;
  sp.gevecht = 6;
  getal(tmp2.set(sp.pos.x, sp.pos.y + 2.3, sp.pos.z), '-' + d, 'pijn');
  sfx('pijn', { vol: 0.7 });
  stuur('spelerPijn', d);
  if (S.klasse === 'krijger') sp.bron = Math.min(100, sp.bron + 5);
  if (o.van && T('k_doorn') && !o.ver) schadeVijand(o.van, d * 0.15 * T('k_doorn'), { vast: true, dot: true });
  if (o.van && st.effecten.web && !o.ver) o.van.traag = 3;
  if (o.van && st.effecten.doorn && !o.ver) schadeVijand(o.van, d * 0.25, { vast: true, dot: true });
  if (sp.hp < st.maxLeven * 0.3 && sp.hp > 0) {
    if (T('k_laatste') && !(sp.cd.laatste > 0)) {
      sp.cd.laatste = 60;
      buff('laatste', 6);
      getal(sp.pos, 'Laatste verzet!', 'krit');
    }
    if (T('m_schild') && !(sp.cd.ijsblok > 0)) {
      sp.cd.ijsblok = 60;
      nova(sp.pos, 7, 0.6, 3);
    }
  }
  if (sp.hp <= 0 && S.run && S.run.tweede) {
    S.run.tweede = false;
    sp.hp = Math.round(st.maxLeven * 0.3);
    sp.onkwetsbaar = 2;
    getal(tmp2.set(sp.pos.x, sp.pos.y + 2.4, sp.pos.z), 'NOG NIET!', 'krit');
    stoot(sp.pos, 30, [K.ZON, K.CREAM], 6, 8);
    sfx('genees');
    return true;
  }
  if (sp.hp <= 0) {
    sp.hp = 0;
    stuur('spelerNeer');
  }
  return true;
}
export function alleVijandenBij(x, z, r, f) {
  for (const v of G.vijanden)
    if (!v.dood && !v.weg && !v.onder && Math.hypot(v.pos.x - x, v.pos.z - z) < r + v.def.r * (v.schaal || 1)) f(v);
}
function nova(pos, r, f, vries) {
  stoot(pos, 36, [0x9fd8ff, K.CREAM], 11, 4, 1.3);
  sfx('ijs');
  ring(pos, r * 1.1, 0x9fd8ff, 0.5);
  ring(pos, r * 0.7, K.CREAM, 0.35);
  flits(tmp2.set(pos.x, pos.y + 1, pos.z), r * 0.5, 0xdff0ff, 0.25);
  stuur('schud', 0.2);
  gevaar({ van: 'speler', vorm: 'cirkel', x: pos.x, z: pos.z, y: pos.y, r, wind: 0.12 });
  alleVijandenBij(pos.x, pos.z, r, v => {
    schadeVijand(v, G.speler.stats.aanval * f);
    if (!v.def.baas) v.bevroren = vries;
    else v.traag = vries;
  });
}

// ------------------------------------------------------------------ vaardigheden
const A = () => G.speler.stats.aanval;
function pijl(f, o = {}) {
  const sp = G.speler,
    r = mik(o.spreidH, o.spreidV).clone();
  return projectiel({
    pos: mond,
    richting: r,
    snel: o.snel || 80,
    van: 'speler',
    soort: 'pijl',
    bereik: 85,
    door: o.door,
    groot: o.groot,
    raak: (p, v) => {
      schadeVijand(v, A() * f, { kop: p.kop, geladen: o.geladen });
      if (o.geladen && !o.kaats && T('j_kaats')) {
        let w = null,
          bd = 13;
        for (const x of G.vijanden) {
          if (x === v || x.dood || x.weg || x.onder) continue;
          const d_ = x.pos.distanceTo(v.pos);
          if (d_ < bd) {
            bd = d_;
            w = x;
          }
        }
        if (w)
          projectiel({
            pos: v3(v.pos.x, v.pos.y + 1.2, v.pos.z),
            richting: v3(0, 1, 0),
            snel: 55,
            van: 'speler',
            soort: 'pijl',
            bereik: 30,
            doel: w,
            spoor: K.ZON,
            raak: (p2, v2) => schadeVijand(v2, A() * f * 0.6),
          })?.geraakt?.add(v);
      }
      if (o.vries) {
        if (v.def.baas) v.traag = o.vries;
        else v.bevroren = o.vries;
        stoot(v.pos, 10, 0x9fd8ff, 4, 4);
        sfx('ijs');
      }
    },
    eind: o.eind,
    spoor: o.spoor ?? K.CREAM,
  });
}
function schietPijl(span) {
  const sp = G.speler,
    vol = span >= 0.98,
    f = 0.45 + 1.15 * span;
  pijl(f, { snel: 60 + 40 * span, door: vol && T('j_door'), geladen: vol, groot: vol ? 1.25 : 1, spoor: vol ? K.ZON : null });
  sfx(vol ? 'pijlGeladen' : 'pijl', { toon: span * 3 });
  if (vol) {
    flits(mond, 0.9, K.ZON, 0.14);
    ring(sp.pos, 2.2, K.ZON, 0.3);
    stuur('schud', 0.07);
  }
  if (Math.random() < 0.08 * T('j_dubbel'))
    setTimeout(() => {
      if (!sp.dood) {
        pijl(f * 0.6, { snel: 70, spreidH: rnd(-0.03, 0.03) });
        sfx('pijl', { vol: 0.6, toon: 5 });
      }
    }, 130);
  sp.schietT = 0.5;
}
function explosie(pos, r, f, kleur = [0xff9a3c, K.ZON, K.KORAAL]) {
  stoot(pos, 40, kleur, 11, 9, 1.5);
  sfx('explosie');
  flits(pos, r * 0.75, kleur[1] ?? K.ZON, 0.3);
  flits(pos, r * 0.45, K.CREAM, 0.18);
  ring(pos, r * 1.15, kleur[0], 0.5);
  ring(pos, r * 0.8, K.CREAM, 0.35);
  alleVijandenBij(pos.x, pos.z, r, v => schadeVijand(v, A() * f));
  stuur('schud', 0.4);
}
// de meteoor zelf: een gloeiende bol die schuin uit de lucht komt
function komeet(x, z, y, duur, r) {
  const m = new THREE.Mesh(fxBol, new THREE.MeshBasicMaterial({ color: 0xff9a3c }));
  m.scale.setScalar(r * 0.28);
  scene.add(m);
  const t0 = G.tijd,
    stap = () => {
      const u = (G.tijd - t0) / duur;
      if (u >= 1 || G.modus !== 'spel') return scene.remove(m);
      m.position.set(x + (1 - u) * 14, y + (1 - u) * 34, z + (1 - u) * 8);
      if (Math.random() < 0.7) stoot(m.position, 1, [0xff9a3c, K.ZON], 1, 1, 1.4, 0.1);
      requestAnimationFrame(stap);
    };
  stap();
}
const KRACHT = {
  splijtpijl() {
    const n = T('j_waaier') ? 5 : 3;
    for (let i = 0; i < n; i++) pijl(0.8, { spreidH: (i - (n - 1) / 2) * 0.09, snel: 75 });
    sfx('pijlGeladen');
    G.speler.schietT = 0.5;
  },
  pijlenregen() {
    const R = G.richt.grond,
      r = 6 * (1 + 0.2 * T('j_wolk')),
      duur = 3 + T('j_wolk');
    gevaar({
      van: 'speler',
      vorm: 'cirkel',
      x: R.x,
      z: R.z,
      y: R.y,
      r,
      wind: 0.35,
      blijf: duur,
      tik: g => {
        alleVijandenBij(g.x, g.z, r, v => schadeVijand(v, A() * 0.42));
        for (let i = 0; i < 16; i++) {
          const a = rnd(TAU),
            d = Math.sqrt(Math.random()) * r;
          stoot(tmp.set(g.x + Math.cos(a) * d, R.y + rnd(0.3, 6), g.z + Math.sin(a) * d), 1, [K.CREAM, K.ZON], 0.3, -6, 1.1, 2.2);
        }
        ring(tmp.set(g.x, R.y, g.z), r, K.MINT, 0.4);
        sfx('pijlRaak', { vol: 0.3 });
      },
    });
    sfx('pijlGeladen', { toon: -4 });
  },
  explosiefpijl() {
    pijl(0.6, {
      snel: 70,
      groot: 1.4,
      spoor: 0xff9a3c,
      eind: p => {
        explosie(p.pos, 4.8, 1.9);
        if (T('j_brand'))
          gevaar({
            van: 'speler',
            vorm: 'cirkel',
            x: p.pos.x,
            z: p.pos.z,
            y: p.pos.y,
            r: 4.2,
            wind: 0.05,
            blijf: 4,
            plas: 'vuur',
            tik: g => alleVijandenBij(g.x, g.z, 4.2, v => schadeVijand(v, A() * 0.3, { dot: true })),
          });
      },
    });
    sfx('pijlGeladen', { toon: -7 });
    G.speler.schietT = 0.5;
  },
  vriespijl() {
    pijl(1.1, { snel: 80, vries: 3, spoor: 0x9fd8ff, groot: 1.2 });
    sfx('ijs', { vol: 0.5 });
    G.speler.schietT = 0.5;
  },
  stormsalvo() {
    const duur = 3 + 2 * T('j_salvo');
    G.speler.kanaal = { soort: 'salvo', t: duur, tik: 0 };
  },
  stormloop() {
    const sp = G.speler;
    sp.kanaal = { soort: 'stormloop', t: 0.34, raak: new Set() };
    sp.onkwetsbaar = 0.4;
    sp.rolRicht = richt(G.cam.yaw);
    sfx('rol', { toon: -4 });
  },
  wervelwind() {
    const sp = G.speler;
    sp.kanaal = { soort: 'wervel', t: 1.5 + 0.5 * T('k_wervel'), tik: 0 };
  },
  grondklap() {
    const sp = G.speler,
      R = G.richt.grond,
      d = Math.min(16, Math.hypot(R.x - sp.pos.x, R.z - sp.pos.z)),
      h = Math.atan2(R.x - sp.pos.x, R.z - sp.pos.z);
    // landen kan alleen op vaste grond in de buurt van je eigen hoogte: niet in een afgrond en niet door een muur heen
    let ver = 0,
      ly = sp.pos.y;
    for (let a = 1; a <= d; a += 1) {
      const x = sp.pos.x + Math.sin(h) * a,
        z = sp.pos.z + Math.cos(h) * a,
        g = grond(x, z, sp.pos.y + 3.5, 1.5).y;
      if (botst(x, z, Math.max(g, sp.pos.y) + 0.1)) break;
      if (Math.abs(g - sp.pos.y) < 4) {
        ver = a;
        ly = g;
      }
    }
    sp.kanaal = {
      soort: 'klap',
      t: 0.5,
      van: sp.pos.clone(),
      naar: v3(sp.pos.x + Math.sin(h) * ver, ly, sp.pos.z + Math.cos(h) * ver),
      duur: 0.5,
    };
    sp.onkwetsbaar = 0.55;
    sfx('sprong');
    gevaar({ van: 'speler', vorm: 'cirkel', x: sp.kanaal.naar.x, z: sp.kanaal.naar.z, y: R.y, r: 5, wind: 0.5 });
  },
  strijdkreet() {
    const sp = G.speler;
    buff('schade', 10, 0.3);
    buff('taai', 6, 0.3);
    stoot(sp.pos, 20, [K.KORAAL, K.ZON], 6, 6);
    sfx('baasBrul', { toon: 7, vol: 0.6 });
  },
  titanenwoede() {
    const sp = G.speler;
    buff('woede', 12 + 5 * T('k_titaan'), 0.5);
    sp.bron = 100;
    stoot(sp.pos, 30, [K.KORAAL, K.ZON], 8, 8);
    sfx('levelOp', { toon: -5 });
  },
  flits() {
    const sp = G.speler,
      van = sp.pos.clone();
    let [dx, dz] = I.x || I.z ? beweegRichting() : richt(G.cam.yaw),
      ver = 0;
    for (let s = 1; s <= 13; s++) {
      const x = sp.pos.x + dx * s,
        z = sp.pos.z + dz * s,
        g = grond(x, z, sp.pos.y + 1.5, 2);
      if (botst(x, z, g.y) || g.y < sp.pos.y - 6 || g.y > sp.pos.y + 2.5 || g.y < -50) break;
      ver = s;
    }
    stoot(tmp.set(van.x, van.y + 1, van.z), 14, [0xb98bff, K.CREAM], 4, 4);
    sp.pos.x += dx * ver;
    sp.pos.z += dz * ver;
    sp.pos.y = Math.max(sp.pos.y, grond(sp.pos.x, sp.pos.z, sp.pos.y + 1.5, 2).y);
    sp.vy = 0;
    sp.onkwetsbaar = 0.25;
    stoot(tmp.set(sp.pos.x, sp.pos.y + 1, sp.pos.z), 14, [0xb98bff, K.CREAM], 4, 4);
    sfx('teleport');
    if (T('m_spoor')) nova(van, 4.5, 0.8, 1.5);
    if (T('m_spoorflits') && ver > 0) {
      for (const v of [...G.vijanden]) {
        if (v.dood || v.weg || v.onder) continue;
        const u = klem(((v.pos.x - van.x) * dx + (v.pos.z - van.z) * dz) / ver, 0, 1),
          px = van.x + dx * ver * u,
          pz = van.z + dz * ver * u;
        if (Math.hypot(v.pos.x - px, v.pos.z - pz) < 2.6 && Math.abs(v.pos.y - van.y) < 4) {
          schadeVijand(v, A() * 1.1);
          stoot(tmp.set(v.pos.x, v.pos.y + 1.2, v.pos.z), 10, [0xfff069, K.CREAM], 6, 4);
        }
      }
      sfx('bliksem', { vol: 0.4 });
    }
    if (T('m_flits') && !sp.flits2) {
      sp.flits2 = true;
      sp.cd.flits = 0.4;
      setTimeout(() => {
        sp.flitsKlaar = true;
      }, 0);
    } else sp.flits2 = false;
  },
  vorstnova() {
    nova(G.speler.pos, T('m_nova') ? 9 : 7, 1.0, T('m_nova') ? 5 : 3);
  },
  kettingbliksem() {
    const sp = G.speler;
    let doel = G.richt.vijand;
    if (!doel) {
      let best = 8;
      alleVijandenBij(G.richt.punt.x, G.richt.punt.z, 7, v => {
        const d = v.pos.distanceTo(G.richt.punt);
        if (d < best) {
          best = d;
          doel = v;
        }
      });
    }
    if (!doel) {
      getal(sp.pos, 'geen doelwit', 'mis');
      return false;
    }
    const gehad = new Set();
    let van = tmp.set(sp.pos.x, sp.pos.y + 1.6, sp.pos.z).clone(),
      f = 1.4;
    for (let i = 0; i < 4 + T('m_ketting') && doel; i++) {
      gehad.add(doel);
      const naar = v3(doel.pos.x, doel.pos.y + doel.def.hoog * 0.6, doel.pos.z);
      stuur('bliksem', van, naar);
      schadeVijand(doel, A() * f);
      f *= 0.85;
      van = naar;
      let best = 10,
        volgende = null;
      for (const v of G.vijanden)
        if (!v.dood && !v.weg && !gehad.has(v)) {
          const d = v.pos.distanceTo(doel.pos);
          if (d < best) {
            best = d;
            volgende = v;
          }
        }
      doel = volgende;
    }
    sfx('bliksem');
    sp.schietT = 0.5;
  },
  meteoor() {
    const R = G.richt.grond.clone(),
      val = (x, z, r, f, wind) => {
        gevaar({
          van: 'speler',
          vorm: 'cirkel',
          x,
          z,
          y: R.y,
          r,
          wind,
          raak: g => {
            explosie(tmp.set(g.x, R.y + 0.5, g.z).clone(), r, f);
            ring(tmp, r * 1.6, K.KORAAL, 0.7);
          },
        });
        komeet(x, z, R.y, wind, r);
      };
    val(R.x, R.z, 6, 3.6, 1.1);
    for (let i = 0; i < T('m_meteoor'); i++) {
      const a = rnd(TAU);
      val(R.x + Math.cos(a) * 6, R.z + Math.sin(a) * 6, 3.5, 1.5, 1.4 + i * 0.25);
    }
    sfx('lading');
  },
  arcanestorm() {
    G.speler.kanaal = { soort: 'arcaan', t: 6 + 3 * T('m_storm'), tik: 0 };
    sfx('tover');
  },
};
const beweegRichting = () => {
  const [fx, fz] = richt(G.cam.yaw),
    l = Math.hypot(I.x, I.z) || 1;
  return [(fx * I.z - fz * I.x) / l, (fz * I.z + fx * I.x) / l];
};
export function vaardigheidKlaar(naam, slot) {
  if (slot >= 0 && slot <= 4 && S.level < vLevel(slot)) return false;
  return true;
}
function gebruik(naam, slot) {
  const sp = G.speler,
    v = VAARDIG[naam];
  if (!vaardigheidKlaar(naam, slot)) {
    stuur('melding', `${v.naam} krijg je op level ${vLevel(slot)}`);
    sfx('fout');
    return;
  }
  if (sp.cd[naam] > 0 || (sp.kanaal && sp.kanaal.soort !== 'salvo' && sp.kanaal.soort !== 'arcaan')) {
    sfx('fout', { vol: 0.4 });
    return;
  }
  if (sp.bron < (v.kost || 0)) {
    stuur('melding', `Te weinig ${KLASSEN[S.klasse].bron}`);
    sfx('fout');
    return;
  }
  sp.richting = G.cam.yaw;
  if (KRACHT[naam]() === false) return;
  sp.bron -= v.kost || 0;
  sp.cd[naam] = v.cd * (naam === 'stormsalvo' && T('j_salvo') ? 1 : 1);
  sp.gevecht = Math.max(sp.gevecht, 3);
  sp.span = 0;
  stuur('vaardigheid', naam);
}

// ------------------------------------------------------------------ elke beeldje: de speler
let stapT = 0,
  gateT = 0;
const kerkerBodem = () => {
  for (const k of kerkerGebieden)
    if (G.speler.pos.x > k.minX && G.speler.pos.x < k.maxX && G.speler.pos.z > k.minZ && G.speler.pos.z < k.maxZ) return k.y - 14;
  return -45;
};
function werkSpeler(dt) {
  const sp = G.speler,
    st = sp.stats,
    kl = KLASSEN[S.klasse],
    cam = G.cam;
  // rondkijken
  const gev = 0.0024 * (I.soort === 'toetsen' ? (cam.zoom > 0.5 ? 0.6 : 1) * (S && (window.__gevoel || 1)) : 1);
  cam.yaw -= I.kijkX * gev;
  cam.pitch = klem(cam.pitch + I.kijkY * gev * (window.__omY ? -1 : 1), -0.95, 1.25);
  if (I.wiel) cam.afstand = klem(cam.afstand + I.wiel * 0.8, 3.5, 14);
  if (nam('zoom')) {
    cam.afstand = cam.afstand < 6 ? 8 : cam.afstand < 10.5 ? 12.5 : 4.8;
    stuur('melding', cam.afstand < 6 ? 'Camera dichtbij' : cam.afstand < 10.5 ? 'Camera gewoon' : 'Camera ver');
  }
  for (const k in sp.cd) if (sp.cd[k] > 0) sp.cd[k] -= dt;
  for (const k in sp.buffs) if (sp.buffs[k].t > 0) sp.buffs[k].t -= dt;
  sp.onkwetsbaar -= dt;
  sp.pijnT -= dt;
  sp.gevecht -= dt;
  sp.vuurCd -= dt;
  sp.rolCd -= dt;
  sp.schietT -= dt;
  sp.vast -= dt;
  sp.traag -= dt;
  sp.drankCd -= dt;
  if (sp.gifT > 0) {
    sp.gifT -= dt;
    sp.hp = Math.max(1, sp.hp - sp.gifDps * dt);
  }
  if (sp.dood) {
    werkPlaatje(dt);
    return;
  }
  // een vijand vastzetten: de camera blijft op hem gericht tot je weer drukt of hij verslagen is
  if (nam('vast')) {
    if (G.vastDoel) G.vastDoel = null;
    else {
      G.vastDoel = G.richt.vijand || dichtsteVoor(28);
      sfx(G.vastDoel ? 'klik' : 'fout', { vol: 0.5 });
    }
  }
  if (G.vastDoel) {
    const v = G.vastDoel;
    if (v.dood || v.weg || v.pos.distanceTo(sp.pos) > 45) G.vastDoel = v.dood ? dichtsteVoor(16, true) : null;
    else {
      const dx = v.pos.x - sp.pos.x,
        dz = v.pos.z - sp.pos.z,
        d = Math.hypot(dx, dz),
        h = v.zichtH || v.def.hoog * (v.schaal || 1);
      if (d > 1.2) {
        cam.yaw = naarHoek(cam.yaw, Math.atan2(dx, dz), dt * 9);
        cam.pitch = lerp(
          cam.pitch,
          klem(Math.atan2(sp.pos.y + 2.05 - (v.pos.y + h * 0.5), d) + 0.16, -0.5, 1.1),
          Math.min(1, dt * 6),
        );
      }
    }
  }
  const [fx, fz] = richt(cam.yaw);
  let wx = fx * I.z - fz * I.x,
    wz = fz * I.z + fx * I.x; // rechts van vooruit (sin, cos) is (-cos, sin)
  const loopt = Math.hypot(wx, wz) > 0.08;
  // ontwijken: vooruit is een rol, opzij of achteruit een korte sprong, in de lucht een sprint
  const lw = Math.hypot(wx, wz) || 1;
  if (nam('rol') && sp.rolCd <= 0 && sp.rolT <= 0 && !sp.kanaal && !sp.hang && !sp.stampt) {
    const dir = loopt ? [wx / lw, wz / lw] : [-fx, -fz],
      voor = dir[0] * fx + dir[1] * fz;
    const zet = (soort, duur, afst, cd) => {
      sp.rolSoort = soort;
      sp.rolT = sp.rolDuur = duur;
      sp.rolAfst = afst;
      sp.rolCd = cd;
      sp.onkwetsbaar = Math.max(sp.onkwetsbaar, duur + (st.effecten.r_schim ? 1 : 0));
      sp.rolRicht = dir;
      sp.vast = 0;
      sp.span = 0;
      sp.glijT = 0;
    };
    if (!sp.opGrond && sp.kojoot <= 0) {
      if (kan('sprint') && (sp.luchtDash || 0) < (st.effecten.r_wind ? 2 : 1)) {
        zet('sprint', 0.2, 6.2, 0.35);
        sp.luchtDash = (sp.luchtDash || 0) + 1;
        sp.vy = Math.max(sp.vy, 2.5);
        sfx('sprint');
        stoot(tmp.set(sp.pos.x, sp.pos.y + 1, sp.pos.z), 8, K.CREAM, 3, 1, 0.8);
      }
    } else if (voor > 0.55) {
      zet('rol', 0.42, 7.6, (1.15 - 0.2 * T('j_rol')) * (1 - 0.1 * T('a_rol')) * (st.effecten.rolSnel ? 0.7 : 1));
      sfx('rol');
    } else {
      zet('zij', 0.24, 4.4, 0.55 * (1 - 0.1 * T('a_rol')));
      sfx('zijsprong');
      stoot(sp.pos, 4, K.CREAM, 2, 0.5, 0.6);
    }
    if (sp.rolT > 0) {
      if (T('j_klem')) stuur('klem', sp.pos.clone());
      if (T('j_schaduw')) sp.kritNu = true;
      if (S.klasse === 'jager' && T('j_groet') && sp.rolSoort === 'rol')
        setTimeout(() => {
          if (sp.dood || G.modus !== 'spel') return;
          for (const s_ of [-0.2, 0, 0.2]) pijl(0.5, { snel: 70, spreidH: s_ });
          sfx('pijl', { vol: 0.6, toon: 4 });
        }, 430);
    }
  }
  let snel = SNEL * st.snelheid * (1 + heeftBuff('snel'));
  sp.blokt = false;
  sp.richt = false;
  sp.saltoT -= dt;
  sp.landT -= dt;
  sp.wachtBreek -= dt;
  sp.wachtT -= dt;
  sp.vuur2Cd -= dt;
  sp.glijCd -= dt;
  sp.hangCd -= dt;
  if (sp.wachtT <= 0) sp.wacht = Math.min(100, sp.wacht + 26 * dt);
  const bezig = sp.kanaal?.soort;
  // ---- aanvallen
  if (!bezig || bezig === 'salvo' || bezig === 'arcaan') {
    kl.v.forEach((n, i) => {
      if (nam('v' + (i + 1))) gebruik(n, i);
    });
    if (nam('ult')) gebruik(kl.ult, 4);
  } else for (const k of ['v1', 'v2', 'v3', 'v4', 'ult']) nam(k);
  if (nam('drank')) drink();
  const vrij = sp.rolT <= 0 && !bezig && !sp.hang && !sp.stampt,
    vuur = I.houd.vuur && vrij && !sp.draagt,
    spec = I.houd.speciaal && vrij,
    vuur2 = I.houd.vuur2 && vrij;
  if (sp.draagt && I.houd.vuur && vrij) stuur('gooi'); // wie een pot of vat draagt, gooit met de aanvalsknop
  // verdedigen (alle klassen): van voren vang je klappen op zolang je verdediging het houdt; precies op tijd is een tegenstoot
  if (spec && sp.wachtBreek <= 0) {
    if (!sp.wasWacht) sp.blokT = 0;
    sp.blokT += dt;
    sp.blokt = true;
    sp.schietT = 0.3;
    snel *= S.klasse === 'krijger' ? 0.55 : 0.6;
    if (S.klasse !== 'krijger') sp.richt = true;
  }
  sp.wasWacht = spec && sp.wachtBreek <= 0;
  if (stijl() === 'jager') {
    if (vuur2 && sp.vuur2Cd <= 0 && sp.span === 0 && sp.bron >= 7) {
      sp.vuur2Cd = 0.36 / haast();
      sp.bron -= 7;
      pijl(0.5, { snel: 78 });
      sfx('pijl', { toon: 4, vol: 0.7 });
      sp.schietT = 0.5;
    } // snel schot
    if (vuur && sp.vuurCd <= 0) {
      if (sp.span === 0) sfx('boogSpan', { vol: 0.5 });
      sp.span = Math.min(
        1,
        sp.span + dt / (0.85 / (haast() * (1 + 0.07 * T('j_snel')) * (sp.richt ? 1.1 + 0.2 * T('j_zoom') : 1))),
      );
      snel *= 0.8;
      sp.schietT = 0.4;
    } else if (sp.span > 0) {
      if (sp.rolT <= 0 && !bezig) schietPijl(sp.span);
      sp.span = 0;
      sp.vuurCd = 0.22;
    }
  } else if (stijl() === 'krijger') {
    if (S.klasse === 'avonturier' && vuur2 && sp.vuur2Cd <= 0 && !sp.blokt) {
      // slinger
      sp.vuur2Cd = 0.7 / haast();
      sp.schietT = 0.5;
      sp.richting = cam.yaw;
      mik();
      projectiel({
        pos: mond,
        richting: schietRicht,
        snel: 55,
        van: 'speler',
        soort: 'steen',
        r: 0.28,
        bereik: 55,
        spoor: 0x8d93a6,
        raak: (p, v) => schadeVijand(v, A() * 0.75, { kop: p.kop }),
      });
      sfx('pijl', { toon: -5, vol: 0.6 });
    } else if (S.klasse !== 'avonturier' && vuur2 && sp.vuur2Cd <= 0 && sp.vuurCd <= 0 && !sp.blokt) {
      // zware klap: traag, breed en hard
      sp.vuur2Cd = 1.05 / haast();
      sp.vuurCd = 0.6 / haast();
      sp.combo = 0;
      sp.zwaai = 0.001;
      sp.schietT = 0.7;
      sp.richting = cam.yaw;
      let raak = 0;
      alleVijandenBij(sp.pos.x, sp.pos.z, 4.3 * (1 + 0.12 * T('k_bereik')), v => {
        if (
          Math.abs(v.pos.y - sp.pos.y) < 3.5 &&
          Math.abs(hoekVerschil(cam.yaw, Math.atan2(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z))) < 1.4
        ) {
          schadeVijand(v, A() * 2.1 * (1 + 0.25 * T('k_combo')));
          raak++;
          if (!v.def.baas) {
            duw(v, sp.pos, 4);
            v.verdoofd = Math.max(v.verdoofd || 0, 0.5);
          }
        }
      });
      sfx(raak ? 'zwaardRaak' : 'zwaard', { toon: -7 });
      ring(sp.pos, 4.3, K.CREAM, 0.3);
      if (raak) stuur('schud', 0.2);
    } else if (vuur && sp.vuurCd <= 0 && !sp.blokt) {
      sp.combo = (sp.combo % 3) + 1;
      const zwaar = sp.combo === 3;
      sp.vuurCd = (zwaar ? 0.62 : 0.46) / haast();
      sp.zwaai = 0.001;
      sp.schietT = 0.6;
      sp.richting = cam.yaw;
      const bereik = 3.7 * (1 + 0.12 * T('k_bereik')),
        f = zwaar ? 1.6 * (1 + 0.25 * T('k_combo')) : 0.85;
      let raak = 0;
      alleVijandenBij(sp.pos.x, sp.pos.z, bereik, v => {
        if (
          Math.abs(v.pos.y - sp.pos.y) < 3.5 &&
          Math.abs(hoekVerschil(cam.yaw, Math.atan2(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z))) < 1.15
        ) {
          schadeVijand(v, A() * f);
          raak++;
          if (zwaar && T('k_bloed')) v.gif = { t: 4, dps: (A() * 0.5) / 4 };
          if (zwaar && !v.def.baas) duw(v, sp.pos, 3);
        }
      });
      sfx(raak ? 'zwaardRaak' : 'zwaard', { toon: zwaar ? -4 : 0 });
      if (zwaar && raak) stuur('schud', 0.15);
      if (zwaar && T('k_nagalm')) {
        projectiel({
          pos: v3(sp.pos.x, sp.pos.y + 1.1, sp.pos.z),
          richting: v3(Math.sin(cam.yaw), 0, Math.cos(cam.yaw)),
          snel: 30,
          van: 'speler',
          soort: 'licht',
          r: 1.1,
          groot: 1,
          bereik: 17,
          door: true,
          spoor: K.ZON,
          raak: (p, v) => schadeVijand(v, A() * 0.9),
        });
        sfx('nagalm', { vol: 0.5 });
      }
    }
    if (sp.gevecht <= 0 && S.klasse === 'krijger') sp.bron = Math.max(0, sp.bron - 4 * dt);
  } else {
    if (vuur2 && sp.bron > 2) {
      sp.richt = true;
      sp.straal = true;
      sp.bron -= 14 * dt;
      sp.schietT = 0.3;
      snel *= 0.7;
      sp.straalT = (sp.straalT || 0) + dt;
      if (sp.straalT >= 0.2) {
        sp.straalT = 0;
        const v = G.richt.vijand;
        if (v && v.pos.distanceTo(sp.pos) < 26) {
          schadeVijand(v, A() * 0.34);
          v.traag = 1.2;
          v.traagF = 0.4 + 0.1 * T('m_traag');
          stoot(tmp.set(v.pos.x, v.pos.y + 1, v.pos.z), 2, 0x9fd8ff, 2, 2, 0.6);
        }
      }
    } else {
      sp.straal = false;
      if (vuur && sp.vuurCd <= 0) {
        sp.vuurCd = 0.55 / haast();
        sp.zwaai = 0.001;
        sp.schietT = 0.6;
        const vuurbal = (f, dh = 0) =>
          projectiel({
            pos: (mik(dh), mond),
            richting: schietRicht,
            snel: 40,
            van: 'speler',
            soort: 'vuur',
            r: 0.45 * (sp.fenix ? 1.5 : 1),
            spoor: 0xff9a3c,
            bereik: 60,
            raak: (p, v) => {
              const d = schadeVijand(v, A() * f);
              if (T('m_brand')) v.brand = { t: 3, dps: ((A() * 0.15 * T('m_brand')) / 3) * f };
              if (S.klasse === 'magier' && T('m_fenix') && d > A() * f * 1.5) sp.fenix = true;
            },
            eind: p => {
              const r = T('m_groot') ? 4.6 : 2.3;
              stoot(p.pos, 10, [0xff9a3c, K.ZON], 5, 4);
              alleVijandenBij(p.pos.x, p.pos.z, r, v => {
                if (!p.geraakt.has(v)) schadeVijand(v, A() * 0.5 * f);
              });
              sfx('vuurbal', { vol: 0.4 });
            },
          });
        let f = sp.fenix ? 2 : 1;
        sp.fenix = false;
        if (T('m_vuur')) {
          sp.vuurN = (sp.vuurN || 0) + 1;
          if (sp.vuurN >= 7 - T('m_vuur')) {
            sp.vuurN = 0;
            f *= 2;
            sp.fenix = true;
            sfx('reuzenvuurbal');
          }
        } // de reuzenvuurbal: dubbel zo sterk en groter
        vuurbal(f);
        sp.fenix = false;
        if (Math.random() < 0.1 * T('m_echo')) vuurbal(f * 0.7, 0.06);
        sfx('tover', { vol: 0.6 });
      }
    }
  }
  // ---- lopende krachten
  if (sp.kanaal) {
    const k = sp.kanaal;
    k.t -= dt;
    if (k.soort === 'salvo') {
      snel *= 0.6;
      k.tik -= dt;
      sp.schietT = 0.3;
      if (k.tik <= 0) {
        k.tik = 0.11;
        const p = pijl(0.55, { snel: 85, spreidH: rnd(-0.025, 0.025), spreidV: rnd(-0.015, 0.015) });
        if (T('j_salvo')) {
          const r0 = p.raak;
          p.raak = (pp, v) => {
            r0(pp, v);
            sp.bron = Math.min(100, sp.bron + 3);
          };
        }
        sfx('pijl', { vol: 0.5, toon: rnd(-2, 4) });
      }
    } else if (k.soort === 'arcaan') {
      k.tik -= dt;
      if (k.tik <= 0) {
        k.tik = 0.5;
        alleVijandenBij(sp.pos.x, sp.pos.z, 14, v => {
          stuur('bliksem', tmp.set(sp.pos.x, sp.pos.y + 3.5, sp.pos.z).clone(), v3(v.pos.x, v.pos.y + 1, v.pos.z));
          schadeVijand(v, A() * 0.55);
          if (T('m_storm')) genees(st.maxLeven * 0.01, 'stil');
        });
        sfx('bliksem', { vol: 0.4 });
      }
    } else if (k.soort === 'wervel') {
      k.tik -= dt;
      sp.zwaai = ((1.5 - k.t) % 0.3) / 0.3;
      sp.draai = (sp.draai || 0) + dt * 18;
      if (k.tik <= 0) {
        k.tik = 0.3;
        const r = 4.6 * (1 + 0.2 * T('k_wervel'));
        alleVijandenBij(sp.pos.x, sp.pos.z, r, v => schadeVijand(v, A() * 0.75));
        stoot(tmp.set(sp.pos.x, sp.pos.y + 1, sp.pos.z), 6, K.CREAM, 7, 1);
        sfx('zwaard', { toon: 3 });
      }
    } else if (k.soort === 'stormloop') {
      const stap = (14 / 0.34) * dt,
        nx = sp.pos.x + sp.rolRicht[0] * stap,
        nz = sp.pos.z + sp.rolRicht[1] * stap;
      if (!botst(nx, nz, sp.pos.y) && grond(nx, nz, sp.pos.y + 1, 1.5).y > sp.pos.y - 3) {
        sp.pos.x = nx;
        sp.pos.z = nz;
      }
      alleVijandenBij(sp.pos.x, sp.pos.z, 2.2, v => {
        if (k.raak.has(v)) return;
        k.raak.add(v);
        const voor = v.hp;
        schadeVijand(v, A() * 1.5);
        if (!v.def.baas) v.verdoofd = 1.3;
        if (v.hp <= 0 && voor > 0 && T('k_storm')) sp.cd.stormloop = 0;
      });
      stoot(sp.pos, 1, K.CREAM, 2, 1);
    } else if (k.soort === 'klap') {
      const u = 1 - Math.max(0, k.t) / k.duur;
      sp.pos.lerpVectors(k.van, k.naar, u);
      sp.pos.y += Math.sin(u * Math.PI) * 4.5;
      sp.vy = 0;
      if (k.t <= 0) {
        sp.pos.copy(k.naar);
        explosie(sp.pos, 5, 2.2, [K.CREAM, 0x8d93a6, K.ZON]);
        alleVijandenBij(sp.pos.x, sp.pos.z, 5, v => {
          if (!v.def.baas) v.verdoofd = 1.6;
        });
      }
    }
    if (k.t <= 0) {
      sp.kanaal = null;
      sp.draai = 0;
    }
  }
  if (sp.zwaai > 0) {
    sp.zwaai += dt * (stijl() === 'krijger' ? 3.4 : 2.6);
    if (sp.zwaai >= 1) sp.zwaai = 0;
  }
  // ---- bukken, glijden en de grondstamp
  const hoog = () => (sp.buk ? 1.0 : 1.8),
    bukDruk = nam('buk');
  const vaart = (x, z, duur) => {
    sp.ax = x;
    sp.az = z;
    sp.vaartT = sp.vaartDuur = duur;
  };
  if (sp.opGrond) {
    if (bukDruk && !sp.buk && loopt && sp.glijCd <= 0 && !sp.blokt && sp.rolT <= 0 && !bezig) {
      sp.glijT = 0.5;
      sp.glijCd = 1.1;
      sp.glijRicht = [wx / lw, wz / lw];
      sfx('glij');
      if (Z('zolen'))
        for (let i = 0; i < 3; i++)
          gevaar({
            van: 'speler',
            vorm: 'cirkel',
            x: sp.pos.x + (wx / lw) * i * 2.4,
            z: sp.pos.z + (wz / lw) * i * 2.4,
            y: sp.pos.y,
            r: 2,
            wind: 0.05 + i * 0.12,
            blijf: 3,
            plas: 'vuur',
            tik: g => alleVijandenBij(g.x, g.z, 2.2, v => schadeVijand(v, sp.stats.aanval * 0.3, { dot: true })),
          });
    }
    const moet = sp.buk && !!botst(sp.pos.x, sp.pos.z, sp.pos.y, 0.4, 1.8); // onder iets laags kun je niet rechtop
    sp.buk = (I.houd.buk && sp.rolT <= 0 && !bezig) || sp.glijT > 0 || moet;
  } else if (!sp.hang) {
    sp.buk = false;
    if (
      bukDruk &&
      kan('stamp') &&
      !sp.stampt &&
      !bezig &&
      sp.pos.y - grond(sp.pos.x, sp.pos.z, sp.pos.y, 0.25, 0.3, true).y > 1.5
    ) {
      sp.stampt = true;
      sp.vy = -34;
      sp.rolT = 0;
      sp.vaartT = 0;
      sfx('stampVal');
    }
  }
  if (sp.buk && sp.glijT <= 0) snel *= 0.45;
  // ---- lopen
  if (sp.traag > 0) snel *= 0.55;
  if (sp.koortsT > 0) {
    snel *= 1.25;
    sp.koortsT -= dt;
    if (Math.random() < dt * 14) stoot(sp.pos, 1, K.ZON, 1, 0.6, 0.5);
  }
  const inWater = hoogte(sp.pos.x, sp.pos.z) < -0.9 && !G.kerker;
  if (inWater) snel *= 0.6;
  let vx = wx * snel,
    vz = wz * snel;
  if (sp.glijT > 0) {
    sp.glijT -= dt;
    const f = 8 + 12 * sp.glijT;
    vx = sp.glijRicht[0] * f;
    vz = sp.glijRicht[1] * f;
    if (Math.random() < 0.5) stoot(sp.pos, 1, K.CREAM, 1, 0.5, 0.6);
  }
  if (G.glad && sp.opGrond && sp.rolT <= 0 && sp.glijT <= 0) {
    const f = Math.min(1, dt * 2.4);
    vx = sp.gladX = (sp.gladX || 0) + (vx - (sp.gladX || 0)) * f;
    vz = sp.gladZ = (sp.gladZ || 0) + (vz - (sp.gladZ || 0)) * f;
  } else {
    sp.gladX = vx;
    sp.gladZ = vz;
  } // op ijs glij je door
  if (sp.vast > 0) vx = vz = 0;
  if (sp.rolT > 0) {
    sp.rolT -= dt;
    vx = (sp.rolRicht[0] * sp.rolAfst) / sp.rolDuur;
    vz = (sp.rolRicht[1] * sp.rolAfst) / sp.rolDuur;
    if (sp.rolSoort === 'sprint') sp.vy = Math.max(sp.vy, 0);
  }
  if (bezig === 'stormloop' || bezig === 'klap' || sp.stampt) vx = vz = 0;
  if (sp.muurLos > 0) {
    sp.muurLos -= dt;
    vx = vz = 0;
    if (sp.opGrond) sp.muurLos = 0;
  } // net van de muur af: je vliegt vanzelf naar de overkant
  if (sp.vaartT > 0) {
    sp.vaartT -= dt;
    const f = Math.min(1, (sp.vaartT / sp.vaartDuur) * 1.6);
    vx += sp.ax * f;
    vz += sp.az * f;
  } // losse vaart van een muursprong of lange sprong
  if (sp.doos && sp.doos.los && sp.doos.dx !== undefined) {
    sp.pos.x += sp.doos.dx;
    sp.pos.z += sp.doos.dz;
    sp.pos.y += Math.max(0, sp.doos.dy);
  }
  let muurRaak = null;
  const mag = (nx, nz, as) => {
    const b = botst(nx, nz, sp.pos.y, 0.45, hoog());
    if (b) {
      if (!(
        b.rond &&
        Math.hypot(sp.pos.x - b.x, sp.pos.z - b.z) < b.r + 0.45 &&
        Math.hypot(nx - b.x, nz - b.z) > Math.hypot(sp.pos.x - b.x, sp.pos.z - b.z)
      )) {
        if (!b.rond) muurRaak = { b, n: as ? [-Math.sign(nx - sp.pos.x), 0] : [0, -Math.sign(nz - sp.pos.z)] };
        return false;
      }
    } // zit je er per ongeluk in, dan mag je er wel uit
    if (G.kerker) return true;
    const h = hoogte(nx, nz);
    if (
      h > sp.pos.y + 0.12 &&
      (h - hoogte(sp.pos.x, sp.pos.z)) / Math.max(0.02, Math.hypot(nx - sp.pos.x, nz - sp.pos.z)) > 1.45 &&
      steilheid(nx, nz) > 1.15
    )
      return false;
    if (kust(nx, nz) > 1.2) return false;
    {
      const hn = hoogte(nx, nz);
      if (hn < 0.25 && !grond(nx, nz, sp.pos.y + 0.6, 1.4).doos && !(hn > hoogte(sp.pos.x, sp.pos.z) + 0.001)) {
        if (G.tijd > gateT) {
          gateT = G.tijd + 6;
          stuur('stadsrand');
        }
        return false;
      }
    } // Bottopia is een eiland: het water in ga je niet
    return true;
  };
  if (nam('spring')) sp.buffer = 0.13;
  sp.buffer -= dt;
  sp.kojoot -= dt;
  sp.muurT -= dt;
  if (sp.hang) {
    // ---- aan een rand hangen: springen of ertegenaan duwen is erop klimmen, bukken is loslaten
    const h = sp.hang,
      b = h.b;
    sp.vy = 0;
    sp.sprongen = 0;
    sp.stampt = false;
    sp.rolT = 0;
    sp.luchtDash = false;
    if (b.los && b.dx !== undefined) {
      sp.pos.x += b.dx;
      sp.pos.z += b.dz;
    }
    sp.pos.y = b.maxY - 1.5;
    sp.richting = Math.atan2(-h.n[0], -h.n[1]);
    const duwt = loopt ? -(wx * h.n[0] + wz * h.n[1]) / lw : 0;
    h.t = duwt > 0.7 ? h.t + dt : 0;
    if (!b.aan || bukDruk || (duwt < -0.7 && sp.buffer <= 0)) {
      sp.hang = null;
      sp.hangCd = 0.35;
    } else if (sp.buffer > 0 && duwt < -0.3) {
      sp.hang = null;
      sp.hangCd = 0.3;
      sp.buffer = 0;
      sp.vy = SPRONG * 0.95;
      sp.sprongen = 1;
      vaart(h.n[0] * 11, h.n[1] * 11, 0.36);
      sp.muurLos = 0.3;
      sfx('sprong', { toon: 3, vol: 0.5 });
    } else if (sp.buffer > 0 || h.t > 0.22) {
      sp.hang = null;
      sp.buffer = 0;
      sp.pos.y = b.maxY + 0.02;
      sp.pos.x -= h.n[0] * 0.8;
      sp.pos.z -= h.n[1] * 0.8;
      sp.opGrond = true;
      sp.doos = b;
      sfx('klim');
      stoot(sp.pos, 4, K.CREAM, 2, 1, 0.6);
    }
  } else {
    const stapX = vx * dt,
      stapZ = vz * dt;
    if (stapX && mag(sp.pos.x + stapX, sp.pos.z, true)) sp.pos.x += stapX;
    if (stapZ && mag(sp.pos.x, sp.pos.z + stapZ, false)) sp.pos.z += stapZ;
    if (muurRaak && !sp.opGrond) {
      const b = muurRaak.b,
        dy = b.maxY - sp.pos.y;
      if (sp.pos.y + 0.9 < b.maxY) {
        sp.muurT = 0.24;
        sp.muurN = muurRaak.n;
      } // alleen tegen het zichtbare stuk muur
      // een rand met een lichte bies kun je vastpakken
      if (
        b.rand &&
        sp.vy < 3 &&
        sp.hangCd <= 0 &&
        !sp.stampt &&
        sp.rolT <= 0 &&
        dy > 0.7 &&
        dy < 2.0 &&
        !bezig &&
        !botst(sp.pos.x - muurRaak.n[0] * 0.8, sp.pos.z - muurRaak.n[1] * 0.8, b.maxY + 0.05, 0.35, 1.0)
      ) {
        sp.hang = { b, n: muurRaak.n, t: 0 };
        sp.vy = 0;
        sp.vaartT = 0;
        sfx('pak');
      }
    }
    // ---- springen en vallen
    if (bezig !== 'klap' && !sp.hang) {
      const maxSprong = (kan('dubbel') ? 2 : 1) + (st.effecten.driesprong ? 1 : 0);
      if (sp.buffer > 0 && sp.vast <= 0) {
        const sprong = (vy, n, geluid, toon = 0) => {
          sp.vy = vy;
          sp.sprongen = n;
          sp.opGrond = false;
          sp.kojoot = 0;
          sp.buffer = 0;
          sfx(geluid, { vol: 0.5, toon });
        };
        if (sp.opGrond || sp.kojoot > 0) {
          if ((sp.buk || sp.glijT > 0) && loopt && !botst(sp.pos.x, sp.pos.z, sp.pos.y, 0.4, 1.8)) {
            const d = sp.glijT > 0 ? sp.glijRicht : [wx / lw, wz / lw];
            sprong(SPRONG * 0.8, 9, 'sprong', -3);
            vaart(d[0] * (9.5 + 1.5 * T('a_glij')), d[1] * (9.5 + 1.5 * T('a_glij')), 0.8);
            sp.lang = true;
            sp.rolRicht = d;
            sp.glijT = 0;
            sp.buk = false;
            stoot(sp.pos, 6, K.CREAM, 3, 1, 0.7);
          } // lange sprong: laag en ver
          else if (G.tijd < sp.stampLand) {
            sprong(SPRONG * 1.27, 1, 'dubbelsprong', 4);
            stoot(sp.pos, 8, K.ZON, 3, 2, 0.8);
          } // meteen na een grondstamp: extra hoog
          else if ((S.botto?.band?.lvl || 1) >= 3 && G.botto && !G.botto.neer && G.botto.pos.distanceTo(sp.pos) < 2.2) {
            sprong(SPRONG * 1.38, 1, 'dubbelsprong', 6);
            G.botto.wijs = 0.6;
            stoot(G.botto.pos, 8, K.ZON, 3, 4, 0.8);
          } // Botto gooit je omhoog
          else if (!botst(sp.pos.x, sp.pos.z, sp.pos.y, 0.4, 1.8) || !sp.buk)
            sprong(SPRONG * (1 + 0.04 * T('a_sprong')), 1, 'sprong');
        } else if (
          sp.muurT > 0 &&
          kan('muur') &&
          sp.muurN &&
          !(sp.muurVorig && sp.muurVorig[0] * sp.muurN[0] + sp.muurVorig[1] * sp.muurN[1] > 0.5)
        ) {
          // muursprong: niet twee keer achter elkaar van dezelfde kant
          sprong(SPRONG * 0.98, 1, 'muursprong');
          vaart(sp.muurN[0] * 11, sp.muurN[1] * 11, 0.36);
          sp.muurLos = 0.3;
          sp.saltoT = 0;
          sp.muurVorig = sp.muurN;
          sp.muurT = 0;
          sp.stampt = false;
          sp.richting = Math.atan2(sp.muurN[0], sp.muurN[1]);
          stoot(tmp.set(sp.pos.x - sp.muurN[0] * 0.4, sp.pos.y + 0.6, sp.pos.z - sp.muurN[1] * 0.4), 7, K.CREAM, 3, 1, 0.8);
        } else if (sp.sprongen < maxSprong && !sp.stampt) {
          sprong(SPRONG * 0.92 * (st.effecten.r_veren ? 1.25 : 1), sp.sprongen + 1, 'dubbelsprong');
          sp.saltoT = 0.38;
          stuur('salto');
          stoot(sp.pos, 6, K.CREAM, 3, 0.5, 0.7);
        }
      }
      sp.vy -= ZW * dt;
      if (st.effecten.r_zweef && I.houd.spring && sp.vy < -3 && !sp.stampt) {
        sp.vy = -3;
        if (Math.random() < 0.25) stoot(tmp.set(sp.pos.x, sp.pos.y + 0.2, sp.pos.z), 1, K.CREAM, 1, 0.4, 0.5);
      } // zweefmantel
      if (sp.muurT > 0 && sp.vy < -4.2 && kan('muur') && !sp.stampt && (loopt || sp.vaartT > 0)) {
        sp.vy = -4.2;
        if (Math.random() < 0.3) stoot(tmp.set(sp.pos.x, sp.pos.y + 0.3, sp.pos.z), 1, K.CREAM, 1, 0.5, 0.5);
      } // langs de muur glijden
      const wasOp = sp.opGrond;
      let ny = sp.pos.y + sp.vy * dt;
      if (sp.vy > 0) {
        const pl = plafond(sp.pos.x, sp.pos.z, sp.pos.y);
        if (ny + 1.9 > pl) {
          ny = pl - 1.9;
          sp.vy = 0;
        }
      }
      const g = grond(sp.pos.x, sp.pos.z, sp.pos.y, wasOp ? 0.65 : 0.25, 0.3, true);
      let vloer = g.y;
      if (inWater) vloer = Math.max(vloer, -1.3);
      if (wasOp && sp.vy <= 0 && ny > vloer && sp.pos.y - vloer < 0.7) ny = vloer; // een helling af of een klein opstapje omlaag: je blijft gewoon lopen
      if (ny <= vloer) {
        if (!wasOp && sp.vy < -9) {
          sfx('land', { vol: 0.5 });
          stoot(sp.pos, 5, K.CREAM, 3, 1, 0.7);
          sp.landT = 0.16;
        }
        sp.lang = false;
        sp.saltoT = 0;
        ny = vloer;
        sp.opGrond = true;
        sp.sprongen = 0;
        sp.doos = g.doos;
        sp.muurVorig = null;
        sp.luchtDash = false;
        if (sp.stampt) {
          sp.stampt = false;
          sp.stampLand = G.tijd + 0.28;
          sp.pos.y = ny;
          stampKlap();
        }
        if (g.doos && g.doos.veer && sp.vy < -1) {
          sp.vy = g.doos.veer;
          sp.opGrond = false;
          sp.sprongen = 1;
          sfx('dubbelsprong', { toon: 5 });
        } else sp.vy = 0;
        if (g.doos && g.doos.schade && G.tijd > (sp.valT || 0)) {
          sp.valT = G.tijd + 0.8;
          schadeSpeler(st.maxLeven * g.doos.schade, { puur: true, zeker: true });
        }
      } else {
        if (wasOp) sp.kojoot = 0.12;
        sp.opGrond = false;
        sp.doos = null;
        if (sp.sprongen === 0) sp.sprongen = 1;
      }
      sp.pos.y = ny;
    }
  }
  // in een afgrond gevallen: terug naar de laatste vaste plek
  if (sp.pos.y < (G.kerker ? kerkerBodem() : -45)) {
    sp.pos.copy(sp.veilig);
    sp.vy = 0;
    sp.hang = null;
    if (sp.kanaal && sp.kanaal.soort === 'klap') sp.kanaal = null;
    sp.stampt = false;
    sp.vaartT = 0;
    if (!st.effecten.r_veren) schadeSpeler(st.maxLeven * (T('a_val') ? 0.075 : 0.15), { puur: true, zeker: true });
    stuur('melding', st.effecten.r_veren ? 'Zacht geland' : 'Oeps');
    sfx('plons');
  }
  sp.veiligT -= dt;
  if (sp.opGrond && sp.veiligT <= 0 && !(sp.doos && (sp.doos.los || sp.doos.schade)) && !inWater) {
    sp.veiligT = 0.4;
    sp.veilig.copy(sp.pos);
  }
  // kijkrichting van het poppetje
  if (sp.schietT > 0 || sp.richt || sp.blokt) sp.richting = naarHoek(sp.richting, cam.yaw, dt * 20);
  else if (sp.hang) {
  } else if (loopt || sp.rolT > 0)
    sp.richting = naarHoek(
      sp.richting,
      Math.atan2(sp.rolT > 0 ? sp.rolRicht[0] : wx, sp.rolT > 0 ? sp.rolRicht[1] : wz),
      dt * 14,
    );
  sp.loopt = loopt && sp.vast <= 0;
  if (sp.loopt) {
    sp.loop = (sp.loop + (dt * 2.1 * snel) / SNEL) % 1;
    stapT -= dt;
    if (stapT <= 0 && sp.opGrond) {
      stapT = 0.3;
      sfx('stap', { vol: 0.25 });
    }
  }
  // herstel
  const bronMax = 100,
    regen = S.klasse === 'avonturier' ? 9 : S.klasse === 'jager' ? 13 : S.klasse === 'magier' ? 11 : 0;
  sp.bron = Math.min(bronMax, sp.bron + regen * dt);
  if (sp.gevecht <= 0 && sp.hp < st.maxLeven && !G.kerker) sp.hp = Math.min(st.maxLeven, sp.hp + st.maxLeven * 0.012 * dt);
  cam.zoom = lerp(cam.zoom, sp.richt ? 1 : sp.span > 0.2 ? 0.35 : 0, Math.min(1, dt * 9));
  werkPlaatje(dt);
}
function stampKlap() {
  const sp = G.speler;
  sfx('stampKlap');
  const gr = (Z('stamp') ? 1.5 : 1) * (sp.stats.effecten.r_komeet ? 1.5 : 1);
  if (sp.stats.effecten.r_komeet)
    gevaar({
      van: 'speler',
      vorm: 'cirkel',
      x: sp.pos.x,
      z: sp.pos.z,
      y: sp.pos.y,
      r: 3.6,
      wind: 0.05,
      blijf: 4,
      plas: 'vuur',
      tik: g => alleVijandenBij(g.x, g.z, 3.6, v => schadeVijand(v, sp.stats.aanval * 0.3, { dot: true })),
    });
  stoot(sp.pos, 22, [K.CREAM, K.ZON], 8, 3, 1.1);
  ring(sp.pos, 4.2 * gr, K.CREAM, 0.35);
  ring(sp.pos, 2.6, K.ZON, 0.25);
  stuur('schud', 0.25);
  sp.onkwetsbaar = Math.max(sp.onkwetsbaar, 0.25);
  alleVijandenBij(sp.pos.x, sp.pos.z, 3.8 * gr, v => {
    if (Math.abs(v.pos.y - sp.pos.y) > 3) return;
    schadeVijand(v, sp.stats.aanval * 1.3 * gr);
    if (!v.def.baas) {
      v.verdoofd = Math.max(v.verdoofd || 0, 1.1);
      duw(v, sp.pos, 2.5);
    }
  });
}
// een monster wegduwen. Een harde duw (kracht 2 of meer) smijt het echt weg: dan kan het tegen een muur knallen, een ander monster omgooien of over een rand vallen. Elites en kampioenen zijn zwaarder
export function duw(v, van, kracht) {
  const d = Math.hypot(v.pos.x - van.x, v.pos.z - van.z) || 1,
    hard = kracht >= 2,
    f = (kracht * (hard ? 9 : 4)) / (v.def.elite || v.kampioen ? 1.6 : 1);
  v.duwX = ((v.pos.x - van.x) / d) * f;
  v.duwZ = ((v.pos.z - van.z) / d) * f;
  if (hard) v.smijt = 0.7;
}
function drink() {
  const sp = G.speler;
  if (sp.drankCd > 0) {
    stuur('melding', 'Nog even wachten');
    return;
  }
  if (S.run && S.run.drank > 0) {
    // op expeditie drink je eerst je veldflessen; zijn die op, dan gaan de drankjes uit je tas eraan
    if (sp.hp >= sp.stats.maxLeven) {
      stuur('melding', 'Je leven is al vol');
      return;
    }
    S.run.drank--;
    genees(sp.stats.maxLeven * (0.45 + 0.06 * geb('kruidentuin')));
    sp.drankCd = 6;
    sfx('drankje');
    stoot(sp.pos, 12, K.KORAAL, 3, 5);
    return;
  }
  const naam = ['drank3', 'drank2', 'drank1'].find(n => telSpul(n));
  if (!naam) {
    stuur('melding', 'Geen geneesdrankjes meer');
    sfx('fout');
    return;
  }
  if (sp.hp >= sp.stats.maxLeven) {
    stuur('melding', 'Je leven is al vol');
    return;
  }
  uitTas(S.tas.find(t => t.spul === naam));
  genees(sp.stats.maxLeven * SPUL[naam].genees);
  sp.drankCd = 12;
  sfx('drankje');
  stoot(sp.pos, 12, K.KORAAL, 3, 5);
}
// het plaatje van Jantje Willie tekenen
function werkPlaatje(dt) {
  const sp = G.speler,
    g = plaatje.g;
  look ||= uiterlijk();
  const naarCam = Math.atan2(camera.position.x - sp.pos.x, camera.position.z - sp.pos.z),
    d = hoekVerschil(sp.richting, naarCam);
  if (sp.rug === undefined) sp.rug = true;
  if (Math.cos(d) < -0.15) sp.rug = true;
  else if (Math.cos(d) > 0.15) sp.rug = false;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, 256 + 2 * PM, 320 + 2 * PM);
  g.translate(PM, PM);
  // een eigen houding bij elke beweging
  const zijVan = r => (Math.sin(hoekVerschil(Math.atan2(r[0], r[1]), naarCam)) >= 0 ? 1 : -1),
    om = (x, y, f) => {
      g.translate(x, y);
      f();
      g.translate(-x, -y);
    };
  const lucht = !sp.opGrond,
    muurGlij = lucht && sp.muurT > 0 && sp.vy < 0 && sp.muurN && !sp.stampt && sp.rolT <= 0;
  let pose = null,
    zak = 0,
    reik = 0,
    spring = lucht ? 1 : 0,
    rug = sp.draai ? Math.sin(sp.draai) > 0 : sp.rug;
  if (sp.dood) {
    g.translate(128, 300);
    g.rotate(-1.45);
    g.translate(-150, -280);
  } else if (sp.hang) {
    pose = 'hang';
    rug = true;
    spring = 0;
    om(128, 120, () => g.rotate(Math.sin(G.tijd * 3) * 0.05));
  } else if (sp.draai) {
  } else if (sp.rolT > 0 && sp.rolSoort === 'rol')
    om(128, 200, () => {
      g.rotate((1 - sp.rolT / sp.rolDuur) * TAU * (sp.rug ? 1 : -1));
      g.scale(0.8, 0.8);
    });
  else if (sp.rolT > 0 && sp.rolSoort === 'sprint') {
    pose = 'duik';
    om(128, 200, () => g.rotate(zijVan(sp.rolRicht) * -1.25));
  } else if (sp.rolT > 0) {
    const u = 1 - sp.rolT / sp.rolDuur;
    zak = 0.3;
    om(128, 300, () => {
      g.rotate(zijVan(sp.rolRicht) * -0.45 * Math.sin(u * Math.PI));
      g.translate(0, -Math.sin(u * Math.PI) * 30);
    });
  } // zijsprong
  else if (sp.stampt) {
    pose = 'stamp';
    zak = 0.55;
    om(128, 300, () => g.scale(0.88, 1.1));
  } else if (sp.glijT > 0) {
    pose = 'buk';
    zak = 0.5;
    om(128, 290, () => g.rotate(zijVan(sp.glijRicht) * 1.0));
  } else if (sp.buk) {
    pose = 'buk';
    zak = 1;
  } else if (lucht && sp.lang) {
    pose = 'duik';
    om(128, 200, () => g.rotate(zijVan(sp.rolRicht) * -1.0));
  } else if (lucht && sp.muurLos > 0 && sp.muurN) {
    pose = 'duik';
    om(128, 200, () => g.rotate(zijVan(sp.muurN) * -0.7));
  } // muursprong: gestrekt naar de overkant
  else if (lucht && sp.saltoT > 0) {
    zak = 0.6;
    om(128, 200, () => g.rotate((1 - sp.saltoT / 0.38) * TAU * (sp.rug ? 1 : -1)));
  } // dubbele sprong: een salto
  else if (muurGlij) {
    pose = 'muur';
    reik = -zijVan(sp.muurN);
    zak = 0.25;
    om(128, 300, () => g.rotate(reik * 0.12));
  } else if (sp.landT > 0) zak = (0.5 * sp.landT) / 0.16;
  tekenMens(g, look, {
    loop: sp.loopt && sp.opGrond ? sp.loop : -1,
    adem: (G.tijd * 0.4) % 1,
    rug,
    kijk: -Math.sin(d) * (sp.rug ? -1 : 1) * 0.8,
    spring,
    pose,
    zak,
    reik,
    span: sp.span,
    boogKlaar: sp.schietT > 0 && S.klasse === 'jager',
    zwaai: sp.zwaai,
    pijn: sp.pijnT > 0 || sp.dood,
    blok: sp.blokt,
    lw: 5,
  });
  plaatje.tex.needsUpdate = true;
  {
    const f = sp.stats.effecten.r_reus ? 1.22 : sp.stats.effecten.r_krimp ? 0.74 : 1;
    if (plaatje.f !== f) {
      plaatje.f = f;
      plaatje.b0 ??= plaatje.sp.scale.x;
      plaatje.h0 ??= plaatje.sp.scale.y;
      plaatje.sp.scale.set(plaatje.b0 * f, plaatje.h0 * f, 1);
    }
  }
  plaatje.sp.position.set(sp.pos.x, sp.pos.y, sp.pos.z);
  plaatje.sp.material.color.setHex(sp.pijnT > 0.15 ? 0xff8a8a : sp.onkwetsbaar > 0 && sp.rolT > 0 ? 0xdfe8ff : 0xffffff);
  const gy = grond(sp.pos.x, sp.pos.z, sp.pos.y + 0.3, 0.5, 0.3, true).y;
  spSchaduw.position.set(sp.pos.x, gy + 0.06, sp.pos.z);
  spSchaduw.scale.setScalar(klem(0.75 - (sp.pos.y - gy) * 0.05, 0.3, 0.75));
}

// ------------------------------------------------------------------ camera (over de schouder)
const camDoel = v3(),
  camRicht = v3();
let schud = 0;
op('schud', s => {
  schud = Math.max(schud, s);
});
function werkCamera(dt) {
  const sp = G.speler,
    cam = G.cam,
    z = cam.zoom,
    [fx, fz] = richt(cam.yaw),
    schouder = lerp(0.95, 1.15, z);
  camDoel.set(sp.pos.x - fz * -schouder * -1, sp.pos.y + 2.05, sp.pos.z + fx * -schouder * -1);
  // rechts van (sin, cos) is (-cos, sin)
  camDoel.set(sp.pos.x + -fz * schouder, sp.pos.y + 2.05, sp.pos.z + fx * schouder);
  camRicht.set(fx * Math.cos(cam.pitch), -Math.sin(cam.pitch), fz * Math.cos(cam.pitch));
  // hoe ver de camera achter je kan staan: zoek precies waar de lijn iets raakt (dunne palen tellen niet mee)
  const wens = lerp(cam.afstand, 4.2, z);
  const vrijLangs = (rx, ry, rz) => {
    const vast_ = s => puntVast(camDoel.x - rx * s, camDoel.y - ry * s - 0.35, camDoel.z - rz * s, 0.9);
    for (let s = 0.5; s <= wens; s += 0.3)
      if (vast_(s)) {
        let a = s - 0.3,
          b = s;
        for (let i = 0; i < 5; i++) {
          const m = (a + b) / 2;
          if (vast_(m)) b = m;
          else a = m;
        }
        return Math.max(0.9, a - 0.45);
      }
    return wens;
  };
  let vrij = vrijLangs(camRicht.x, camRicht.y, camRicht.z);
  // voelsprieten links en rechts: komt er een muur aan terwijl je draait, dan schuift de camera al een stukje naar je toe voordat hij erin zou zitten
  for (const [hoek, ruimte] of [
    [0.22, 0.9],
    [-0.22, 0.9],
    [0.45, 1.9],
    [-0.45, 1.9],
  ]) {
    const c = Math.cos(hoek),
      sn = Math.sin(hoek);
    vrij = Math.min(vrij, vrijLangs(camRicht.x * c - camRicht.z * sn, camRicht.y, camRicht.x * sn + camRicht.z * c) + ruimte);
  }
  // rustig bewegen in plaats van springen: vlot naar je toe als er iets tussen komt, langzaam weer terug. Dat voorkomt het hakkelen langs muren.
  if (dt <= 0 || camAfst == null) camAfst = vrij;
  else if (vrij < camAfst)
    camAfst = Math.min(lerp(camAfst, vrij, Math.min(1, dt * 11)), vrijLangs(camRicht.x, camRicht.y, camRicht.z) + 0.25);
  else camAfst = lerp(camAfst, vrij, Math.min(1, dt * 2.2));
  const afst = camAfst;
  camera.position.copy(camDoel).addScaledVector(camRicht, -afst);
  if (schud > 0) {
    schud -= dt;
    camera.position.x += rnd(-1, 1) * schud * 0.8;
    camera.position.y += rnd(-1, 1) * schud * 0.8;
  }
  tmp.copy(camDoel).addScaledVector(camRicht, 30);
  camera.lookAt(tmp);
  const fov = (camera.aspect < 1 ? 64 : 55) * lerp(1, 0.68, z);
  if (Math.abs(camera.fov - fov) > 0.1) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.updateMatrixWorld();
}

let camAfst = null; // de afstand van de camera zoals die nu is, schuift rustig naar wat vrij is
export const cameraNu = () => {
  werkCamera(0);
}; // na een sprong naar een andere plek: de camera meteen mee, ook als het spel stilstaat
export function werkSpel(dt) {
  werkSpeler(dt);
  werkCamera(dt);
  werkRichten();
  werkProjectielen(dt);
  werkGevaren(dt);
  werkDeeltjes(dt);
}
export function werkEffecten(dt) {
  werkDeeltjes(dt);
}
