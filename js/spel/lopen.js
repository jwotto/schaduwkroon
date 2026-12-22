// Wat de speler elk beeldje doet: lopen, springen, glijden, klimmen, slaan en krachten gebruiken.

import { K, klem, lerp, rnd, hoekVerschil, naarHoek, stuur } from '../basis.js';
import { hoogte, grond, botst, plafond, kust, steilheid, kerkerGebieden } from '../wereld.js';
import { geb, G, S, T, Z, telSpul, uitTas, vLevel } from '../staat.js';
import { KLASSEN, VAARDIG, SPUL } from '../data.js';
import { I, nam } from '../invoer.js';
import { sfx } from '../geluid.js';
import { v3, stoot, ring } from './effecten.js';
import { richt, dichtsteVoor, tmp, mond, schietRicht, mik } from './richten.js';
import { gevaar } from './gevaar.js';
import { projectiel } from './projectielen.js';
import { kan, stijl, heeftBuff, haast, werkPlaatje } from './held.js';
import { genees, schadeVijand, schadeSpeler, alleVijandenBij, duw } from './schade.js';
import { A, pijl, schietPijl, explosie, KRACHT } from '../inhoud/krachten.js';

const ZW = 30,
  SPRONG = 11.5,
  SNEL = 8;
export const beweegRichting = () => {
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
export function werkSpeler(dt) {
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
