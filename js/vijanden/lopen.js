// Lopen, omlopen, op en af stappen en vallen.

import { K, lerp, naarHoek, stuur } from '../basis.js';
import { grond, botstMuur } from '../wereld/botsing.js';
import { G } from '../staat.js';
import { schadeVijand, moment } from '../spel/schade.js';
import { stoot, getal, v3 } from '../spel/effecten.js';
import { sfx } from '../geluid.js';
import { haalWeg } from './maken.js';
import { tekenVijand } from './beeld.js';

// ------------------------------------------------------------------ lopen
export function stap(v, tx, tz, snel, dt) {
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
export function zetVrij(v, nx, nz) {
  const basisY = v.pos.y - (v.def.vlieg || 0),
    r = v.def.r * v.schaal * 0.6;
  if (botstMuur(nx, nz, basisY, r)) return false;
  v.pos.x = nx;
  v.pos.z = nz;
  v.grondY = undefined;
  return true;
}
// tegen een muur of een zuil geknald
export function bonk(v) {
  v.duwX = v.duwZ = 0;
  v.smijt = 0;
  if (G.tijd < (v.bonkT || 0)) return;
  v.bonkT = G.tijd + 0.8;
  sfx('bonk');
  stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 10, [K.CREAM, K.ZON], 5, 3);
  getal(v3(v.pos.x, v.pos.y + v.zichtH + 0.5, v.pos.z), 'BONK', 'krit');
  stuur('beuk', v.pos.x, v.pos.z, 1.2, 1);
  if (!v.def.baas) v.verdoofd = Math.max(v.verdoofd || 0, 0.9);
  moment('bonk', { v });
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
export function omweg(v, tx, tz, snel, dt) {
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
export function zetOp(v, nx, nz) {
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
export const BESPRING = { t: 'sprong', naam: 'bespring', cd: 8, bereik: [0, 12], wind: 0.6, r: 2.2, f: 1 };
// hoogte: op de grond blijven, vallen als er geen grond meer is, branden in de lava. Geeft true als het monster hierdoor weg is of valt (dan is er niets meer te doen dit beeldje)
export function werkHoogte(v, dt) {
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
      } else if (!(v.smijt > 0) && !gd?.los) v.veilig = [v.pos.x, v.pos.y, v.pos.z];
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
