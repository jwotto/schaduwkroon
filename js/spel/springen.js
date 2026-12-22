// Springen, vallen en aan een rand hangen.

import { gevaar } from './gevaar.js';
import { schadeSpeler, alleVijandenBij, schadeVijand, duw } from './schade.js';
import { I } from '../invoer.js';
import { tmp } from './richten.js';
import { botst, plafond, grond } from '../wereld/botsing.js';
import { kan } from './held.js';
import { K, stuur } from '../basis.js';
import { stoot, ring } from './effecten.js';
import { sfx } from '../geluid.js';
import { G, T, S, Z } from '../staat.js';
const ZW = 30,
  SPRONG = 11.5;
// losse vaart, bijvoorbeeld van een muursprong: (x, z) meter per tel, over duur tellen uitgedoofd
export function vaart(x, z, duur) {
  const sp = G.speler;
  sp.ax = x;
  sp.az = z;
  sp.vaartT = sp.vaartDuur = duur;
}
// aan een rand hangen: springen of ertegenaan duwen is erop klimmen, bukken is loslaten
export function hangAanRand({ dt, loopt, wx, wz, lw, bukDruk }) {
  const sp = G.speler;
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
}
export function springEnVal({ dt, loopt, wx, wz, lw, inWater }) {
  const sp = G.speler,
    st = sp.stats;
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
// de grondstamp raakt de grond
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
