// Potten, vaten en zuilen: dragen, gooien, rollen, ontploffen en omvallen.

import { heeftTrekje } from '../inhoud/monsters/index.js';
import { K, rnd, stuur, op } from '../basis.js';
import { botst, grond } from '../wereld/botsing.js';
import { G, som, factor } from '../staat.js';
import { laatVallen } from '../vijanden/buit.js';
import { monsterStem } from '../vijanden/stem.js';
import { schadeVijand, duw, schadeSpeler } from '../spel/schade.js';
import { stoot, ring, flits, getal, v3 } from '../spel/effecten.js';
import { projectielen } from '../spel/projectielen.js';
import { dingWeg } from '../dingen.js';
import { sfx } from '../geluid.js';
import { legRaper } from './rapen.js';
import { E } from './stand.js';

// ------------------------------------------------------------------ de kamer doet mee
// een val (stekels, zaagblad) raakt ook elk monster dat erin staat. f = deel van het leven; bazen voelen er weinig van
export function raakMonsters(bron, x, z, r, y, hoog, f, wacht, kleur, duwWeg) {
  for (const v of G.vijanden) {
    if (v.dood || v.weg || v.onder || v.def.vlieg || v.kerkerVan !== 'expeditie') continue;
    if (Math.abs(v.pos.x - x) > r + v.def.r || Math.abs(v.pos.z - z) > r + v.def.r || v.pos.y > y + hoog || v.pos.y < y - 1)
      continue;
    const m = (bron.geraakt ||= new Map());
    if (G.tijd < (m.get(v) || 0)) continue;
    m.set(v, G.tijd + wacht);
    schadeVijand(v, v.maxHp * (v.def.baas ? f * 0.15 : v.def.elite || v.kampioen ? f * 0.5 : f), { vast: true, dot: true });
    sfx('val', { vol: 0.5, toon: 3 });
    stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 8, kleur, 4, 3);
    if (duwWeg && !v.def.baas) duw(v, { x, z }, 1.2);
  }
}
export function potWeg(p, i = E.potten.indexOf(p)) {
  dingWeg(p.ding);
  if (i >= 0) E.potten.splice(i, 1);
  if (G.speler.draagt === p) G.speler.draagt = null;
}
export function breekPot(p, i) {
  potWeg(p, i);
  stoot(v3(p.x, p.y + 0.5, p.z), 12, [0xc98a5a, 0xa86f45, K.CREAM], 5, 5, 0.9);
  sfx('pot');
  const x = Math.random();
  if (x < 0.65)
    laatVallen(v3(p.x, p.y + 0.4, p.z), { goud: Math.max(1, Math.round(E.m.lvl * rnd(1.5, 4) * (1 + som('vondstgoud')))) });
  else if (x < 0.75) legRaper('hart', p.x, p.y + 0.1, p.z);
  else if (x < 0.85) legRaper(Math.random() < 0.5 ? 'hout' : 'steen', p.x, p.y + 0.1, p.z);
}
const zetPot = (p, x, y, z) => {
  p.x = x;
  p.y = y;
  p.z = z;
  p.mesh.position.set(x, y, z);
  p.ding.x = x;
  p.ding.z = z;
  p.ding.y = y;
  p.ding.pos.set(x, y, z);
};
// een pot of vat dat gedragen wordt, door de lucht vliegt of over de grond rolt. Geeft true als de gewone pottenregels dit beeldje niet gelden
export function werkPot(p, i, dt, t) {
  const sp = G.speler;
  if (sp.draagt === p) {
    if (sp.dood) {
      sp.draagt = null;
      zetPot(p, sp.pos.x, sp.pos.y, sp.pos.z);
      return true;
    }
    zetPot(p, sp.pos.x, sp.pos.y + 2.25, sp.pos.z);
    return true;
  }
  if (p.vlucht) {
    const f = p.vlucht;
    f.vy -= 30 * dt;
    const nx = p.x + f.vx * dt,
      ny = p.y + f.vy * dt,
      nz = p.z + f.vz * dt;
    p.mesh.material.rotation += dt * 9;
    let raak = null;
    for (const v of G.vijanden)
      if (
        !v.dood &&
        !v.weg &&
        !v.onder &&
        Math.hypot(v.pos.x - nx, v.pos.z - nz) < v.def.r * (v.schaal || 1) + 0.6 &&
        ny < v.pos.y + (v.zichtH || 2) &&
        ny > v.pos.y - 1.2
      ) {
        raak = v;
        break;
      }
    const g = grond(nx, nz, p.y + 0.6, 0.6).y,
      muur = botst(nx, nz, ny, 0.4, 0.8);
    if (raak || muur || ny <= g) {
      p.vlucht = null;
      p.mesh.material.rotation = 0;
      zetPot(p, muur ? p.x : nx, Math.max(g, muur ? p.y : ny), muur ? p.z : nz);
      if (p.sleutel) {
        if (raak) {
          schadeVijand(raak, sp.stats.aanval * 2.2);
          if (!raak.def.baas) {
            raak.verdoofd = Math.max(raak.verdoofd || 0, 1.4);
            duw(raak, { x: p.x - f.vx, z: p.z - f.vz }, 3);
          }
        }
        sfx('sleutelval');
        if (g < p.y - 6) zetPot(p, ...p.thuis);
        return false;
      }
      if (p.knal)
        p.lont = 0.02; // een vat knalt waar het neerkomt
      else {
        if (raak) {
          schadeVijand(raak, sp.stats.aanval * 1.6);
          if (!raak.def.baas) {
            raak.verdoofd = Math.max(raak.verdoofd || 0, 0.8);
            duw(raak, { x: p.x - f.vx, z: p.z - f.vz }, 2.2);
          }
        }
        if (g < p.y - 6 && !raak) potWeg(p, i);
        else breekPot(p, i);
        return true;
      }
      return false;
    }
    zetPot(p, nx, ny, nz);
    return true;
  }
  if (p.rol) {
    const f = p.rol,
      nx = p.x + f.vx * dt,
      nz = p.z + f.vz * dt;
    p.mesh.material.rotation -= dt * 8;
    if (botst(nx, nz, p.y, 0.5, 1) || grond(nx, nz, p.y + 0.6, 0.6).y < p.y - 0.8) p.rol = null;
    else zetPot(p, nx, p.y, nz);
  }
  return false;
}
// iets beukt op deze plek (een ontploffing, een grondstamp, een trol, een zwijn dat tegen de muur rent): zuilen in de buurt krijgen een tik en vallen om als ze op zijn
export function beuk(x, z, r, kracht = 1) {
  if (!E) return;
  for (const q of E.zuilen) {
    if (q.weg || Math.hypot(q.x - x, q.z - z) > r + 1.6 || G.tijd < (q.raakT || 0)) continue;
    q.raakT = G.tijd + 0.35;
    q.hp -= kracht;
    if (q.hp > 0) {
      sfx('barst');
      stoot(v3(q.x, q.y + 2.5, q.z), 8, [E.c.kl.muur, K.CREAM], 4, 4);
      if (!q.barst) q.b.mesh.rotation.z = (q.hp === 1 ? 0.05 : 0.02) * (Math.random() < 0.5 ? 1 : -1);
      continue;
    } // een gebarsten muur zit vast tussen andere muren en kan niet scheef staan
    q.weg = true;
    q.b.zet(false);
    sfx('puin');
    stuur('schud', 0.3);
    stoot(v3(q.x, q.y + 2, q.z), 30, [E.c.kl.muur, E.c.kl.rand, K.CREAM], 8, 8, 1.3);
    ring(v3(q.x, q.y, q.z), 3.4, K.CREAM, 0.4);
    let n = 0;
    for (const v of G.vijanden)
      if (!v.dood && !v.weg && Math.hypot(v.pos.x - q.x, v.pos.z - q.z) < 3.4 + v.def.r && Math.abs(v.pos.y - q.y) < 4) {
        schadeVijand(v, Math.max(G.speler.stats.aanval * 3, v.maxHp * (v.def.baas ? 0.05 : 0.3)), { vast: true });
        if (!v.def.baas) v.verdoofd = Math.max(v.verdoofd || 0, 1.2);
        n++;
      }
    if (n >= 2) getal(v3(q.x, q.y + 3, q.z), 'PUIN! ' + n + ' eronder', 'krit');
    const sp = G.speler;
    if (Math.hypot(sp.pos.x - q.x, sp.pos.z - q.z) < 2.6 && Math.abs(sp.pos.y - q.y) < 4 && sp.onkwetsbaar <= 0)
      schadeSpeler(sp.stats.maxLeven * 0.14, { puur: true });
  }
}
op('beuk', beuk);
op('gooi', () => {
  const sp = G.speler,
    p = sp.draagt;
  if (!E || !p) return;
  sp.draagt = null;
  sp.vuurCd = Math.max(sp.vuurCd || 0, 0.35);
  // mik op het monster waar je naar kijkt, anders recht vooruit
  let h = G.cam.yaw,
    ver = 9,
    best = 0.5,
    dy = 0;
  for (const v of G.vijanden) {
    if (v.dood || v.weg || v.def.pop) continue;
    const d = Math.hypot(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z),
      a = Math.atan2(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z),
      da = Math.abs(Math.atan2(Math.sin(a - G.cam.yaw), Math.cos(a - G.cam.yaw)));
    if (d < 20 && d > 1.5 && da < best) {
      best = da;
      h = a;
      ver = d;
      dy = v.pos.y - sp.pos.y;
    }
  }
  const snel = 17,
    tt = ver / snel;
  p.vlucht = { vx: Math.sin(h) * snel, vz: Math.cos(h) * snel, vy: 15 * tt + (dy - 2.25) / tt };
  sfx('gooi');
});
// monsters gebruiken de rode vaten: een goblin, bandiet, ork of imp die naast een vat staat schopt het jouw kant op, met de lont al aan
let schopT = 0;
export function werkSchoppers(t) {
  if (t < schopT) return;
  schopT = t + 0.5;
  const sp = G.speler;
  for (const p of E.potten) {
    if (!p.knal || p.lont > 0 || p.rol || p.vlucht || sp.draagt === p) continue;
    const ds = Math.hypot(sp.pos.x - p.x, sp.pos.z - p.z);
    if (ds < 5 || ds > 17 || Math.abs(sp.pos.y - p.y) > 2) continue;
    const v = G.vijanden.find(
      v =>
        !v.dood &&
        !v.weg &&
        heeftTrekje(v, 'schopt') &&
        v.staat === 'jaag' &&
        !(v.verdoofd > 0) &&
        !(v.bevroren > 0) &&
        Math.hypot(v.pos.x - p.x, v.pos.z - p.z) < 2.4 &&
        Math.abs(v.pos.y - p.y) < 1.5,
    );
    if (!v || Math.random() > 0.45) continue;
    p.rol = { vx: ((sp.pos.x - p.x) / ds) * 9.5, vz: ((sp.pos.z - p.z) / ds) * 9.5 };
    p.lont = 0.5 + (ds / 9.5) * 0.85;
    sfx('schop');
    sfx('lont');
    monsterStem(v, 0.4, 3);
    v.popT = 0.16;
    getal(v3(v.pos.x, v.pos.y + (v.zichtH || 2) + 0.4, v.pos.z), 'schop!', 'mis');
    return;
  }
}
// een rood vat knalt: schade aan iedereen in de buurt, zuilen vallen om en vaten steken elkaar aan
function ontplof(p) {
  const sp = G.speler,
    d = Math.hypot(sp.pos.x - p.x, sp.pos.z - p.z);
  const pp = v3(p.x, p.y + 0.6, p.z);
  stoot(pp, 40, [0xff9a3c, K.ZON, K.KORAAL], 11, 9, 1.5);
  flits(pp, 3.4, K.ZON, 0.3);
  ring(v3(p.x, p.y, p.z), 5, 0xff9a3c, 0.5);
  sfx('explosie');
  stuur('schud', 0.35);
  let n = 0;
  for (const v of G.vijanden)
    if (!v.dood && !v.weg && Math.hypot(v.pos.x - p.x, v.pos.z - p.z) < 4.6) {
      schadeVijand(v, factor('kruit') * Math.max(sp.stats.aanval * 4, v.maxHp * (v.def.baas ? 0.06 : 0.4)), {
        vast: true,
      });
      if (!v.def.baas) {
        v.verdoofd = Math.max(v.verdoofd || 0, 1.2);
        duw(v, p, 3.2);
      }
      n++;
    }
  beuk(p.x, p.z, 4.6, 3);
  if (n >= 3) getal(pp, 'KNAL! ' + n + ' in één keer', 'krit');
  if (d < 3.6 && sp.onkwetsbaar <= 0) schadeSpeler(sp.stats.maxLeven * 0.18, { puur: true });
  for (const q of E.potten) if (q.knal && q.lont <= 0 && Math.hypot(q.x - p.x, q.z - p.z) < 5) q.lont = 0.35;
}
// elk beeldje: alles wat kapot kan of rondvliegt
export function werkPuin(dt, t) {
  const sp = G.speler;
  werkSchoppers(t);
  // een klap of grondstamp van jou beukt ook op zuilen
  if (sp.zwaai > 0) beuk(sp.pos.x + Math.sin(sp.richting) * 1.6, sp.pos.z + Math.cos(sp.richting) * 1.6, 1.2, 1);
  if (t < sp.stampLand) beuk(sp.pos.x, sp.pos.z, 2.6, 2);
  // potten gaan kapot als je er slaand, rollend of stampend tegenaan komt of erop schiet, en geven goud. Een rood vat sist even en ontploft dan: wegwezen, of lok er vijanden naartoe
  const druk = sp.zwaai > 0 || sp.rolT > 0 || sp.glijT > 0 || t < sp.stampLand + 0.1 || sp.kanaal;
  for (let i = E.potten.length - 1; i >= 0; i--) {
    const p = E.potten[i];
    if (werkPot(p, i, dt, t) || p.sleutel) continue;
    const d = Math.hypot(sp.pos.x - p.x, sp.pos.z - p.z),
      dichtbij = d < (sp.zwaai > 0 ? 2.6 : 1.5) && Math.abs(sp.pos.y - p.y) < 2.2;
    // ook een pijl, vuurbal of schot van je makker slaat een pot kapot
    const schot =
      p.lont > 0
        ? null
        : projectielen.find(
            q => q.van !== 'vijand' && Math.hypot(q.pos.x - p.x, q.pos.z - p.z) < 0.95 && Math.abs(q.pos.y - (p.y + 0.6)) < 1.3,
          );
    if (schot && !schot.door) schot.afgelegd = 1e9;
    if (p.lont > 0) {
      p.lont -= dt;
      p.mesh.scale.setScalar(p.maat * (1 + Math.sin(t * 40) * 0.08));
      if (Math.random() < 0.5) stoot(v3(p.x, p.y + 1.2, p.z), 1, [K.ZON, K.KORAAL], 1.5, 3, 0.6);
      if (p.lont <= 0) {
        potWeg(p, i);
        ontplof(p);
      }
    } else if (schot || (dichtbij && druk)) {
      if (p.knal) {
        p.lont = 0.9;
        sfx('lont');
      } else breekPot(p, i);
    }
  }
}
