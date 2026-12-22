// Wat de speler elk beeldje doet: lopen, springen, glijden, klimmen, slaan en krachten gebruiken.

import { hangAanRand, springEnVal } from './springen.js';
import { STIJLEN } from '../inhoud/wapenstijlen.js';
import { K, klem, lerp, naarHoek, stuur, richt } from '../basis.js';
import { hoogte, kust, steilheid, kerkerGebieden } from '../wereld/land.js';
import { grond, botst } from '../wereld/botsing.js';
import { geb, G, S, T, Z, telSpul, uitTas, vLevel } from '../staat.js';
import { KLASSEN } from '../inhoud/klassen.js';
import { VAARDIG } from '../inhoud/vaardigheden.js';
import { SPUL } from '../inhoud/spullen.js';
import { I, nam } from '../invoer.js';
import { sfx } from '../geluid.js';
import { stoot } from './effecten.js';
import { dichtsteVoor, tmp } from './richten.js';
import { gevaar } from './gevaar.js';
import { kan, stijl, heeftBuff, werkPlaatje } from './held.js';
import { genees, schadeVijand, schadeSpeler, alleVijandenBij } from './schade.js';
import { pijl, KRACHT, KANALEN } from '../inhoud/krachten.js';

const SNEL = 8;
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
  sp.cd[naam] = v.cd;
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
export const lengte = () => (G.speler.buk ? 1.0 : 1.8);
function kijkRond() {
  const cam = G.cam;
  const gev = 0.0024 * (I.soort === 'toetsen' ? (cam.zoom > 0.5 ? 0.6 : 1) * (S && (window.__gevoel || 1)) : 1);
  cam.yaw -= I.kijkX * gev;
  cam.pitch = klem(cam.pitch + I.kijkY * gev * (window.__omY ? -1 : 1), -0.95, 1.25);
  if (I.wiel) cam.afstand = klem(cam.afstand + I.wiel * 0.8, 3.5, 14);
  if (nam('zoom')) {
    cam.afstand = cam.afstand < 6 ? 8 : cam.afstand < 10.5 ? 12.5 : 4.8;
    stuur('melding', cam.afstand < 6 ? 'Camera dichtbij' : cam.afstand < 10.5 ? 'Camera gewoon' : 'Camera ver');
  }
}
// alle klokjes van de speler
function telAf(dt) {
  const sp = G.speler;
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
}
// een vijand vastzetten: de camera blijft op hem gericht tot je weer drukt of hij verslagen is
function volgVast(dt) {
  const sp = G.speler,
    cam = G.cam;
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
}
// ontwijken: vooruit is een rol, opzij of achteruit een korte sprong, in de lucht een sprint
function ontwijk(b, fx, fz) {
  const sp = G.speler,
    st = sp.stats,
    { wx, wz, lw, loopt } = b;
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
}
// krachten, verdedigen en slaan
function vecht(b) {
  const sp = G.speler,
    { dt, bezig } = b,
    kl = KLASSEN[S.klasse],
    stijl_ = STIJLEN[stijl()];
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
    b.snel *= S.klasse === 'krijger' ? 0.55 : 0.6;
    if (S.klasse !== 'krijger') sp.richt = true;
  }
  sp.wasWacht = spec && sp.wachtBreek <= 0;
  Object.assign(b, { vuur, vuur2 });
  stijl_.val(b);
  if (sp.kanaal) {
    const k = sp.kanaal;
    k.t -= dt;
    KANALEN[k.soort]?.(k, b);
    if (k.t <= 0) {
      sp.kanaal = null;
      sp.draai = 0;
    }
  }
  if (sp.zwaai > 0) {
    sp.zwaai += dt * stijl_.zwaai;
    if (sp.zwaai >= 1) sp.zwaai = 0;
  }
}
// bukken, glijden en de grondstamp
function buk(b) {
  const sp = G.speler,
    st = sp.stats,
    { dt, bezig, loopt, wx, wz, lw } = b;
  const bukDruk = (b.bukDruk = nam('buk'));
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
  if (sp.buk && sp.glijT <= 0) b.snel *= 0.45;
}
// hoe hard ga je welke kant op: b.vx en b.vz
function loop(b) {
  const sp = G.speler,
    st = sp.stats,
    { dt, bezig, loopt, wx, wz, lw } = b;
  if (sp.traag > 0) b.snel *= 0.55;
  if (sp.koortsT > 0) {
    b.snel *= 1.25;
    sp.koortsT -= dt;
    if (Math.random() < dt * 14) stoot(sp.pos, 1, K.ZON, 1, 0.6, 0.5);
  }
  const inWater = (b.inWater = hoogte(sp.pos.x, sp.pos.z) < -0.9 && !G.kerker);
  if (inWater) b.snel *= 0.6;
  let vx = wx * b.snel,
    vz = wz * b.snel;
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
  Object.assign(b, { vx, vz });
}
// mag je hier staan? Zo niet, dan onthoudt b.muurRaak de muur
function magStaan(b, nx, nz, as) {
  const sp = G.speler;
  const muur = botst(nx, nz, sp.pos.y, 0.45, lengte());
  if (muur) {
    if (!(
      muur.rond &&
      Math.hypot(sp.pos.x - muur.x, sp.pos.z - muur.z) < muur.r + 0.45 &&
      Math.hypot(nx - muur.x, nz - muur.z) > Math.hypot(sp.pos.x - muur.x, sp.pos.z - muur.z)
    )) {
      if (!muur.rond) b.muurRaak = { b: muur, n: as ? [-Math.sign(nx - sp.pos.x), 0] : [0, -Math.sign(nz - sp.pos.z)] };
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
}
function zetStap(b) {
  const sp = G.speler,
    { dt, bezig, vx, vz } = b;
  const stapX = vx * dt,
    stapZ = vz * dt;
  if (stapX && magStaan(b, sp.pos.x + stapX, sp.pos.z, true)) sp.pos.x += stapX;
  if (stapZ && magStaan(b, sp.pos.x, sp.pos.z + stapZ, false)) sp.pos.z += stapZ;
  const { muurRaak } = b;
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
}
// in een afgrond gevallen: terug naar de laatste vaste plek
function vangOp({ dt, inWater }) {
  const sp = G.speler,
    st = sp.stats;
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
}
// kijkrichting van het poppetje, en zijn voetstappen
function draaiPoppetje({ dt, wx, wz, loopt, snel }) {
  const sp = G.speler,
    cam = G.cam;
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
}
// Alles wat de speler elk beeldje doet, in vaste volgorde. b is dit ene beeldje:
//   dt, wx en wz (waar je heen duwt), lw (hoe hard), loopt, bezig (de kracht die loopt), snel (loopsnelheid), vuur en vuur2 (knoppen)
export function werkSpeler(dt) {
  const sp = G.speler,
    st = sp.stats,
    cam = G.cam;
  kijkRond();
  telAf(dt);
  if (sp.dood) return werkPlaatje(dt);
  volgVast(dt);
  const [fx, fz] = richt(cam.yaw),
    wx = fx * I.z - fz * I.x,
    wz = fz * I.z + fx * I.x; // rechts van vooruit (sin, cos) is (-cos, sin)
  const b = { dt, wx, wz, lw: Math.hypot(wx, wz) || 1, loopt: Math.hypot(wx, wz) > 0.08 };
  ontwijk(b, fx, fz);
  b.snel = SNEL * st.snelheid * (1 + heeftBuff('snel'));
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
  b.bezig = sp.kanaal?.soort;
  vecht(b);
  buk(b);
  loop(b);
  b.muurRaak = null;
  if (nam('spring')) sp.buffer = 0.13;
  sp.buffer -= dt;
  sp.kojoot -= dt;
  sp.muurT -= dt;
  if (sp.hang) hangAanRand(b);
  else {
    zetStap(b);
    if (b.bezig !== 'klap' && !sp.hang) springEnVal(b);
  }
  vangOp(b);
  draaiPoppetje(b);
  // herstel
  sp.bron = Math.min(100, sp.bron + KLASSEN[S.klasse].bronHerstel * dt);
  if (sp.gevecht <= 0 && sp.hp < st.maxLeven && !G.kerker) sp.hp = Math.min(st.maxLeven, sp.hp + st.maxLeven * 0.012 * dt);
  cam.zoom = lerp(cam.zoom, sp.richt ? 1 : sp.span > 0.2 ? 0.35 : 0, Math.min(1, dt * 9));
  werkPlaatje(dt);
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
