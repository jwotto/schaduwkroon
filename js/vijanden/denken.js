// Hoe slim een monster is: op wie het let, wanneer het ontwijkt, en waar jij straks staat.

import { K, klem, lerp, hoekVerschil, stuur, op } from '../basis.js';
import { zichtlijn } from '../wereld/botsing.js';
import { G, S } from '../staat.js';
import { vijandSchade } from '../inhoud/niveaus.js';
import { projectielen } from '../spel/projectielen.js';
import { inGevaar } from '../spel/gevaar.js';
import { schadeSpeler } from '../spel/schade.js';
import { stoot, getal, v3 } from '../spel/effecten.js';
import { sfx } from '../geluid.js';

// extra zetten van een baas: een slag rondom als je op hem blijft inhakken, een sprong naar je toe als je wegrent, een regen van inslagen in de laatste fase
export const ROND = { t: 'mep', naam: 'rondomslag', rond: true, cd: 5, bereik: [0, 99], wind: 0.7, r: 6, f: 1.25 };
export const BAASSPRONG = { t: 'sprong', naam: 'baassprong', cd: 7, bereik: [0, 99], wind: 0.8, r: 4.6, f: 1.4 };
export const WANHOOP = { t: 'cirkel', naam: 'wanhoop', cd: 15, bereik: [0, 99], wind: 1.3, r: 3.4, n: 12, f: 1.3 };
// vlugge monsters springen weg: na een klap (zodat je volgende mist), als je vlak voor ze klaarstaat om te slaan, of als er een pijl of toverbal aankomt
const isVlug = v => !G.domAI && !v.def.baas && !v.def.pop && v.def.snel >= 4 && v.def.r <= 1.05 && !v.kampioen;
export function ontwijk(v, dd) {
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
// de schaduw die je kunt achterlaten: zolang hij er staat gaan gewone vijanden daarop af
op('lokschaduw', pos => {
  G.lok = { pos, tot: G.tijd + 3 };
  stuur('schaduwbeeld', pos, 3);
});
const gelokt = v => G.lok && G.lok.tot > G.tijd && !v.def.baas && !v.kampioen && v.pos.distanceTo(G.lok.pos) < 14;
export const doelVan = v =>
  gelokt(v) ? G.lok : (v.doelMakker || v.lokT > G.tijd) && G.makker && !G.makker.neer ? G.makker : G.speler;
export const naarDoel = v => {
  const d = doelVan(v);
  return Math.atan2(d.pos.x - v.pos.x, d.pos.z - v.pos.z);
};
export const schadeVan = (v, a) => vijandSchade(v.lvl) * v.def.dmg * (a.f || 1) * (v.fase ? 1 + 0.12 * v.fase : 1);
// raak de speler (en zijn makker) als die in het gevaar staat
// zit er een muur of een zuil tussen de aanval en het doel? Dan raakt hij niet. Een bom of een gravend monster telt vanaf de plek van de klap, de rest vanaf het monster
function dekking(g, v, a, p) {
  if (!G.kerker) return false;
  const los = a.t === 'bom' || a.t === 'graaf',
    y = g.y0 ?? v.pos.y - (v.def.vlieg || 0);
  return !zichtlijn(los ? g.x : v.pos.x, (los ? y : v.pos.y) + 1.2, los ? g.z : v.pos.z, p.x, p.y + 1.2, p.z);
}
export function raakIn(g, v, a, f = 1) {
  const sp = G.speler,
    b = G.makker;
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
  if (b && !b.neer && inGevaar(g, b.pos.x, b.pos.z) && !dekking(g, v, a, b.pos))
    stuur('makkerPijn', schadeVan(v, a) * f * 0.5, v);
  return raak;
}
// waar is de speler over t tellen? Loopt hij een bocht (rondjes om een monster), dan rekent dit de bocht mee. f = hoe goed het monster dat doorheeft (0 tot 1)
export function voorspel(t, f = 1, bochtF = 1) {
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
export const leeft = v => !v.dood && !v.weg && v.verdoofd <= 0 && v.bevroren <= 0;

// ------------------------------------------------------------------ aanvallen
// hoe slim een monster vecht, van 0 tot 1: op gevaar 1 al een derde (rondjes rennen werkt nergens), daarna elke stap gevaar een stuk erbij; kampioenen en elites zijn een stap slimmer
export const slimheidVan = v => {
  const g = (S.run?.m?.gevaar || 1) - 1;
  return Math.min(1, 0.35 + g * 0.17 + (v.def.elite || v.kampioen ? 0.2 : 0));
};
// hoe snel en in welke bocht jij loopt, zodat een slim monster kan voorspellen waar je straks bent
let vorigePos = null,
  vorigeKoers = null;
export function meetVaart(dt) {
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
}
