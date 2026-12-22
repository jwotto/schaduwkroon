// De speler zelf: maken, verzetten, waarden uitrekenen en tekenen.

import { WAPENS } from '../inhoud/wapens.js';
import { THREE, scene, camera, schaduwGeo, schaduwMat } from '../render.js';
import { K, HEX, TAU, klem, hoekVerschil, stuur, op, richt } from '../basis.js';
import { grond } from '../wereld/botsing.js';
import { G, S, speelstijl, stats, som } from '../staat.js';
import { KLASSEN } from '../inhoud/klassen/index.js';
import { SETS } from '../inhoud/sets.js';
import { tekenMens } from '../poppetjes/mens.js';
import { JAN } from '../inhoud/uiterlijk/kleuren.js';
import { v3, stoot, ring, flits, PM, plaatje } from './effecten.js';
import { tmp2 } from './richten.js';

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
    bron: KLASSEN[S.klasse].bronBegin ?? 100,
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
export const kan = n => G.kerker === 'oefen' || !S.moves || !!S.moves[n];
export const voorSpeler = (x, z) => {
  const sp = G.speler,
    [fx, fz] = richt(sp.richting);
  return (x - sp.pos.x) * fx + (z - sp.pos.z) * fz > 0;
};
export const buff = (naam, duur, waarde = 1) => {
  G.speler.buffs[naam] = { t: duur, w: waarde };
};
export const heeftBuff = naam => (G.speler.buffs[naam]?.t > 0 ? G.speler.buffs[naam].w : 0);
export const haast = () => (1 + G.speler.stats.haast + heeftBuff('haast')) * (G.speler.koortsT > 0 ? 1.25 : 1);

// uiterlijk van Jantje Willie uit zijn uitrusting
const pakLook = ({ kl, kl2, stijl, vorm, schild, tint }) => ({ kl, kl2, stijl, vorm, schild, tint });
export function uiterlijk() {
  // de kleedkamer: per plek kun je het uiterlijk kiezen van iets wat je ooit hebt gedragen
  const a = { ...S.aan };
  for (const [slot, nr] of Object.entries(S.mom || {})) {
    const look_ = S.kast?.[slot]?.[nr];
    if (look_ && a[slot]) a[slot] = { ...a[slot], ...pakLook(look_), z: Math.max(a[slot].z, look_.z || 0) };
  }
  const kl = KLASSEN[S.klasse],
    o = { ...(S.look || JAN), wapen: kl.wapen };
  // pracht: hoe uitbundig een stuk eruitziet. Zeldzaamheid telt, en vanaf level 9 en level 17 komt er een trap bij
  const pr = it => (it ? (it.z || 0) + (it.tier >= 2 ? 1 : 0) + (it.tier >= 4 ? 1 : 0) : 0);
  if (a.borst) {
    o.shirt = a.borst.kl;
    o.shirt2 = a.borst.kl2;
    o.shirtVorm = a.borst.vorm;
    o.schildVorm = a.borst.schild;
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
    for (const [s_, n] of Object.entries(tel)) if (n >= 6) o.setGloed = SETS[s_].kl2;
  }
  // de kleuren van je speelstijl. Wat je zelf kiest in de kleedkamer of bij de verf gaat voor
  const stijl = speelstijl()?.look;
  if (stijl) {
    if (!S.mom?.borst && !a.borst?.tint) Object.assign(o, { shirt: stijl.shirt, shirt2: stijl.shirt2 });
    if (!S.mom?.mantel) Object.assign(o, { cape: stijl.cape, capeRand: stijl.capeRand });
  }
  if (S.verf) {
    o.shirt = S.verf;
    o.shirt2 = S.verf2 || o.shirt2;
  }
  if (o.setGloed && !o.wapenGloed) o.wapenGloed = o.setGloed;
  if (a.benen) Object.assign(o, { broek: a.benen.kl, broek2: a.benen.kl2, broekVorm: a.benen.vorm });
  if (a.voeten) Object.assign(o, { schoen: a.voeten.kl, schoen2: a.voeten.kl2, schoenVorm: a.voeten.vorm });
  if (a.handen) Object.assign(o, { hand: a.handen.kl, hand2: a.handen.kl2, handVorm: a.handen.vorm });
  if (a.schouders) {
    o.schouder = a.schouders.kl;
    o.schouder2 = a.schouders.kl2;
    o.schouderStijl =
      a.schouders.stijl ||
      (pr(a.schouders) >= 5 ? 'groot' : pr(a.schouders) >= 3 ? 'stekel' : pr(a.schouders) >= 1 ? 'rand' : null);
  }
  if (a.hoofd) {
    o.helm = a.hoofd.stijl || kl.helm({ pracht: pr(a.hoofd), tier: a.hoofd.tier || 0 });
    o.helmKleur = a.hoofd.kl;
    o.helmKleur2 = a.hoofd.kl2;
    if (stijl && !S.mom?.hoofd && !a.hoofd.tint) Object.assign(o, { helmKleur: stijl.helmKleur, helmKleur2: stijl.helmKleur2 });
    if (pr(a.hoofd) >= 4) o.helmJuweel = a.hoofd.kl2;
    if (pr(a.hoofd) >= 5) o.helmPluim = a.hoofd.kl2;
  }
  if (a.wapen) {
    o.wapenKleur = WAPENS[kl.wapen].staal && !a.wapen.tint ? (a.wapen.tier >= 2 ? '#c9d2e3' : '#aab2c4') : a.wapen.kl;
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
// het plaatje van Jantje Willie tekenen
export function werkPlaatje(dt) {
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
  tekenMens(g, sp.gloeit > G.tijd ? { ...look, wapenGloed: '#ff5757' } : look, {
    loop: sp.loopt && sp.opGrond ? sp.loop : -1,
    adem: (G.tijd * 0.4) % 1,
    rug,
    kijk: -Math.sin(d) * (sp.rug ? -1 : 1) * 0.8,
    spring,
    pose,
    zak,
    reik,
    span: sp.span,
    boogKlaar: sp.schietT > 0,
    zwaai: sp.zwaai,
    pijn: sp.pijnT > 0 || sp.dood,
    blok: sp.blokt,
    lw: 5,
  });
  plaatje.tex.needsUpdate = true;
  {
    const f = 1 + som('maat');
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
