// Eén beeldje van alle monsters.

import { REACTIES } from '../inhoud/reacties.js';
import { werkBommen } from './bommen.js';
import { K, TAU, klem, rnd, naarHoek, stuur } from '../basis.js';
import { loopVrij, routeStap } from '../route.js';
import { zichtlijn } from '../wereld/botsing.js';
import { G, S } from '../staat.js';
import { isGastheer, prooi } from '../samen.js';
import { heeftTrekje } from '../inhoud/monsters/index.js';
import { golf } from '../spel/gevaar.js';
import { schadeVijand, moment } from '../spel/schade.js';
import { stoot, v3 } from '../spel/effecten.js';
import { sfx } from '../geluid.js';
import { trekje } from '../trekjes.js';
import { haalWeg, werkPlekken } from './maken.js';
import { stap, zetVrij, bonk, omweg, zetOp, BESPRING, werkHoogte } from './lopen.js';
import { ROND, BAASSPRONG, WANHOOP, ontwijk, doelVan, naarDoel, slimheidVan, meetVaart } from './denken.js';
import { AANVALLEN } from '../inhoud/aanvallen.js';
import { begin, werkAanval } from './aanvallen.js';
import { weiVan, dierSchrik, monsterStem, waak, brul } from './stem.js';
import { tekenVijand } from './beeld.js';
import { werkBuit } from './buit.js';
import { werkKlemmen } from './klemmen.js';
import { werkSchat } from './schatgoblin.js';

// de schatgoblin rent weg met zijn zak goud
function werkSchatgoblin(v, dt) {
  const sp = G.speler;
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
}
// branden en vergiftigd zijn doet elke halve tel schade
function werkBrandEnGif(v, dt) {
  for (const soort of ['brand', 'gif']) {
    const e = v[soort];
    if (e && e.t > 0) {
      e.t -= dt;
      e.som = (e.som || 0) + e.dps * dt;
      if (e.som >= 1 && (e.tik = (e.tik || 0) + dt) >= 0.5) {
        e.tik = 0;
        schadeVijand(v, e.som, { vast: true, dot: true, brand: soort === 'brand' });
        e.som = 0;
        if (soort === 'brand') moment('brandt', { v, e });
        else moment('gifTik', { v, e });
        if (v.dood) return;
      }
    }
  }
}
// weggeslagen worden: tegen een muur of een ander monster aan is iedereen om
function werkDuw(v, dt) {
  const def = v.def;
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
}
// Wat een monster doet in elke stand (v.staat). k = { d (afstand tot de speler), snel }. Geeft terug of het loopt.
const STAND = {
  rust(v, dt, { d, snel }) {
    const sp = prooi(v),
      def = v.def;
    let loopt = false;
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
    return loopt;
  },
  // een dier dat schrikt
  vlucht(v, dt, { snel }) {
    const sp = prooi(v);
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
    const loopt = stap(v, tx, tz, snel, dt);
    if (v.t <= 0) {
      v.staat = 'rust';
      v.t = 0;
      v.zwerf = null;
      if (!w) v.thuis = [v.pos.x, v.pos.z];
    }
    return loopt;
  },
  // te ver van huis: teruglopen en langzaam herstellen
  terug(v, dt, { snel }) {
    const def = v.def;
    const loopt = stap(v, v.thuis[0], v.thuis[1], snel * 1.6, dt);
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
    return loopt;
  },
  aanval(v, dt) {
    werkAanval(v, dt);
    return false;
  },
  jaag(v, dt, { d, snel }) {
    const sp = prooi(v),
      def = v.def;
    const doel = doelVan(v),
      dd = doel === sp ? d : Math.hypot(doel.pos.x - v.pos.x, doel.pos.z - v.pos.z),
      thuisD = Math.hypot(v.thuis[0] - v.pos.x, v.thuis[1] - v.pos.z);
    if (sp.dood || thuisD > (def.baas ? 80 : v.kerkerVan ? 200 : 130) || d > 80) {
      v.staat = 'terug';
      v.terugT = 0;
      v.doelMakker = false;
      return false;
    }
    v.t += dt;
    if (v.ontwijkT > 0 || ontwijk(v, dd)) {
      v.ontwijkT -= dt;
      if (!zetOp(v, v.pos.x + v.ontwX * 11 * dt, v.pos.z + v.ontwZ * 11 * dt)) v.ontwijkT = 0;
      v.richting = naarHoek(v.richting, naarDoel(v), dt * 12);
      v.hpZag = v.hp;
      return true;
    }
    if (def.baas) wordBozer(v);
    // in een kerker: zonder vrij zicht geen aanval (die zou toch tegen de muur of de zuil slaan), en zonder vrije looplijn loopt het monster via de routekaart om het obstakel heen
    const binnen = G.kerker && !G.domAI,
      ziet = !binnen || zichtlijn(v.pos.x, v.pos.y + 1.2, v.pos.z, doel.pos.x, doel.pos.y + 1.2, doel.pos.z);
    const omheen = binnen && doel === sp && dd > 1.5 + def.r && !loopVrij(v.pos.x, v.pos.z, sp),
      rt = omheen ? routeStap(v.pos.x, v.pos.z, sp) : null;
    const gekozen = kiesAanval(v, dt, { doel, dd, ziet, omheen, rt });
    if (gekozen && Math.abs(doel.pos.y - v.pos.y) < 6 + (def.vlieg || 0)) begin(v, gekozen);
    else if (def.snel && v.t >= 0) return achterna(v, dt, { doel, dd, ziet, rt, snel });
    else v.richting = naarHoek(v.richting, naarDoel(v), dt * 5);
    return false;
  },
};
// bazen worden bozer naarmate ze minder leven hebben
function wordBozer(v) {
  const def = v.def;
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
function kiesAanval(v, dt, { doel, dd, ziet, omheen, rt }) {
  const sp = prooi(v),
    def = v.def,
    sl0 = slimheidVan(v);
  let gekozen = null;
  if (v.t > 0.35)
    for (const a of def.aanval) {
      if (
        v.cd[a.t + (a.naam || '')] > 0 ||
        dd < a.bereik[0] ||
        dd > a.bereik[1] + (a.t === 'mep' && def.snel && !def.baas && !G.domAI ? 0.2 + slimheidVan(v) : 0)
      )
        continue;
      if (AANVALLEN[a.t].mag && !AANVALLEN[a.t].mag(v)) continue;
      if (!gekozen || (a.t !== 'mep' && Math.random() < 0.6)) gekozen = a;
    }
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
    heeftTrekje(v, 'springt') &&
    !G.domAI &&
    doel === sp &&
    v.t > 0.35 &&
    !(v.cd.sprongbespring > 0) &&
    dd < 12 &&
    ((omheen && !rt) || (sl0 >= 0.5 && dd > 4.5 && dd < 9 && Math.random() < dt * 0.7))
  )
    gekozen = BESPRING;
  v.hpZag = v.hp;
  if (gekozen && !ziet && !AANVALLEN[gekozen.t].blind) gekozen = null;
  return gekozen;
}
// naar het doel toe lopen, of er juist vandaan als het een schutter is
function achterna(v, dt, { doel, dd, ziet, rt, snel }) {
  const sp = prooi(v),
    def = v.def;
  let loopt = false;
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
  return loopt;
}
// uit elkaar blijven
function duwOpzij(v, dt) {
  const def = v.def;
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
}
function werkVijand(v, dt) {
  const sp = prooi(v),
    def = v.def;
  if (v.schat && !v.dood) return werkSchatgoblin(v, dt);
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
  if (def.reactie) {
    const { immuun } = REACTIES[def.reactie];
    if (immuun) v[immuun] = 0;
  }
  werkBrandEnGif(v, dt);
  if (v.dood) return;
  werkDuw(v, dt);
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
  // blijf je een monster voor, dan zet het af en toe een sprintje in: weglopen en rondjes rennen houd je zo niet eeuwig vol
  if (v.sprintT > 0) {
    v.sprintT -= dt;
    if (Math.random() < dt * 14) stoot(v3(v.pos.x, v.pos.y + 0.2, v.pos.z), 1, K.CREAM, 1.5, 1, 0.6);
  }
  const snel =
    def.snel * (v.traag > 0 ? 1 - (v.traagF || 0.4) : 1) * (v.fase ? 1.12 : 1) * (v.sprintT > 0 ? 1.2 + 0.6 * slimheidVan(v) : 1);
  const stand = v.staat,
    loopt = STAND[stand]?.(v, dt, { d, snel });
  if (loopt) duwOpzij(v, dt);
  if (stand === 'jaag' && v.staat === 'terug') return tekenVijand(v, dt, false);
  if (werkHoogte(v, dt)) return;
  tekenVijand(v, dt, loopt);
}
export function werkVijanden(dt) {
  if (!isGastheer()) {
    // te gast: de gastheer beslist wat ze doen, hier worden ze alleen getekend
    for (const v of G.vijanden) tekenVijand(v, dt, v.loopt);
    werkBuit(dt);
    return;
  }
  meetVaart(dt);
  werkPlekken(dt);
  werkSchat(dt);
  for (const v of [...G.vijanden]) if (!v.weg) werkVijand(v, dt);
  werkBommen();
  werkBuit(dt);
  werkKlemmen();
}
