// Wat elke kracht doet als je hem gebruikt. De naam, het icoon en de afkoeltijd staan in VAARDIG.

import { THREE, scene } from '../render.js';
import { K, TAU, klem, rnd, stuur, op, richt } from '../basis.js';
import { grond, botst } from '../wereld/botsing.js';
import { G, T } from '../staat.js';
import { I } from '../invoer.js';
import { sfx } from '../geluid.js';
import { v3, stoot, getal, fxBol, ring, flits, streep } from '../spel/effecten.js';
import { tmp, mond, mik, beweegRichting } from '../spel/richten.js';
import { gevaar, inGevaar } from '../spel/gevaar.js';
import { projectiel } from '../spel/projectielen.js';
import { buff } from '../spel/held.js';
import { schadeVijand, alleVijandenBij, nova, genees, duw } from '../spel/schade.js';

// ------------------------------------------------------------------ vaardigheden
export const A = () => G.speler.stats.aanval;
// een gespannen pijl springt door naar de dichtste vijand die hij nog niet had
function kaats(van, f, nog, gehad) {
  let doel = null,
    best = 13;
  for (const x of G.vijanden) {
    const d = x.pos.distanceTo(van.pos);
    if (!gehad.has(x) && !x.dood && !x.weg && !x.onder && d < best) {
      best = d;
      doel = x;
    }
  }
  if (!doel) return;
  gehad.add(doel);
  projectiel({
    pos: v3(van.pos.x, van.pos.y + 1.2, van.pos.z),
    richting: v3(0, 1, 0),
    snel: 55,
    van: 'speler',
    soort: 'pijl',
    bereik: 30,
    doel,
    spoor: K.ZON,
    raak: (p, v) => {
      const hoog = x => v3(x.pos.x, x.pos.y + 1.2, x.pos.z);
      streep(hoog(van), hoog(v), 0.34, K.ZON, 0.35);
      flits(hoog(v), 1.1, K.ZON, 0.2);
      sfx('kaats', { vol: 0.6, toon: gehad.size * 3 });
      schadeVijand(v, A() * f * 0.6);
      if (nog > 1) kaats(v, f * 0.85, nog - 1, gehad);
    },
  }).geraakt.add(van);
}
export function pijl(f, o = {}) {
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
      schadeVijand(v, A() * f * (T('j_door') > 1 && o.door ? 1 + 0.35 * (p.geraakt.size - 1) : 1), {
        kop: p.kop,
        geladen: o.geladen,
        ijs: !!o.vries,
      });
      if (o.geladen && T('j_kaats')) kaats(v, f, T('j_kaats') > 1 ? 3 : 1, new Set([v]));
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
export function schietPijl(span) {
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
  // Dubbel geluk: elk derde schot stuurt er een mee, of drie
  if (T('j_dubbel') && (sp.schotN = ((sp.schotN || 0) + 1) % 3) === 0)
    setTimeout(() => {
      if (sp.dood) return;
      for (const h of T('j_dubbel') > 1 ? [-0.06, 0, 0.06] : [0]) pijl(f * 0.6, { snel: 70, spreidH: h });
      sfx('pijl', { vol: 0.6, toon: 5 });
    }, 130);
  sp.schietT = 0.5;
}
export function explosie(pos, r, f, kleur = [0xff9a3c, K.ZON, K.KORAAL]) {
  stoot(pos, 40, kleur, 11, 9, 1.5);
  sfx('explosie');
  flits(pos, r * 0.75, kleur[1] ?? K.ZON, 0.3);
  flits(pos, r * 0.45, K.CREAM, 0.18);
  ring(pos, r * 1.15, kleur[0], 0.5);
  ring(pos, r * 0.8, K.CREAM, 0.35);
  alleVijandenBij(pos.x, pos.z, r, v => schadeVijand(v, A() * f, { brand: true }));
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
// een gladde vloer: wie erover loopt gaat om de paar tellen onderuit
function ijsplas(x, z, y, r) {
  gevaar({
    van: 'speler',
    vorm: 'cirkel',
    x,
    z,
    y,
    r,
    wind: 0.2,
    blijf: 7,
    plas: 'ijs',
    tik: g =>
      alleVijandenBij(g.x, g.z, r, v => {
        if (v.def.baas || v.def.vlieg || v.bevroren > 0 || v.gladT > G.tijd) return;
        v.gladT = G.tijd + 2.5;
        v.verdoofd = Math.max(v.verdoofd || 0, 0.9);
        sfx('glij', { vol: 0.3 });
      }),
  });
}
// een meteoor die over wind tellen inslaat
function laatVallen(R, r, f, wind) {
  gevaar({
    van: 'speler',
    vorm: 'cirkel',
    x: R.x,
    z: R.z,
    y: R.y,
    r,
    wind,
    raak: g => {
      explosie(tmp.set(g.x, R.y + 0.5, g.z).clone(), r, f);
      ring(tmp, r * 1.6, K.KORAAL, 0.7);
    },
  });
  komeet(R.x, R.z, R.y, wind, r);
}
// talenten mogen er ook een vragen
op('meteoor', pos => laatVallen(pos.clone(), 4.5, 2, 0.8));
op('explosie', (pos, r, f) => explosie(pos, r, f));
export const KRACHT = {
  splijtpijl() {
    const n = T('j_waaier') ? 5 : 3;
    for (let i = 0; i < n; i++) pijl(0.8, { spreidH: (i - (n - 1) / 2) * 0.09, snel: 75 });
    if (T('j_waaier') > 1) for (let i = 0; i < n; i++) pijl(0.8, { spreidH: Math.PI + (i - (n - 1) / 2) * 0.12, snel: 75 });
    sfx('pijlGeladen');
    G.speler.schietT = 0.5;
  },
  pijlenregen() {
    const R = G.richt.grond,
      r = T('j_waaier') ? 8.2 : 6.6,
      duur = 3.5;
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
            tik: g =>
              alleVijandenBij(g.x, g.z, 4.2, v => {
                schadeVijand(v, A() * 0.3, { dot: true, brand: true });
                v.brand = { t: 1.5, dps: A() * 0.2 };
              }),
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
    const duur = 3 + (T('j_salvo') ? 2 : 0);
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
    sp.kanaal = { soort: 'wervel', t: 1.8, tik: 0 };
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
    buff('woede', 12 + (T('k_titaan') ? 5 : 0), 0.5);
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
    if (T('m_spoor') > 1) nova(sp.pos.clone(), 4.5, 0.8, 1.5);
    let trof = false;
    if (T('m_spoorflits') && ver > 0) {
      for (const v of [...G.vijanden]) {
        if (v.dood || v.weg || v.onder) continue;
        const u = klem(((v.pos.x - van.x) * dx + (v.pos.z - van.z) * dz) / ver, 0, 1),
          px = van.x + dx * ver * u,
          pz = van.z + dz * ver * u;
        if (Math.hypot(v.pos.x - px, v.pos.z - pz) < 2.6 && Math.abs(v.pos.y - van.y) < 4) {
          trof = true;
          schadeVijand(v, A() * 1.1);
          stoot(tmp.set(v.pos.x, v.pos.y + 1.2, v.pos.z), 10, [0xfff069, K.CREAM], 6, 4);
        }
      }
      const midden = p => v3(p.x, p.y + 1.1, p.z);
      streep(midden(van), midden(sp.pos), 1.5, 0xb98bff, 0.45);
      streep(midden(van), midden(sp.pos), 0.6, K.ZON, 0.3);
      sfx('bliksemspoor', { vol: 0.6 });
      if (T('m_spoorflits') > 1)
        gevaar({
          van: 'speler',
          vorm: 'lijn',
          x: van.x,
          z: van.z,
          y: van.y,
          richting: Math.atan2(dx, dz),
          lang: ver,
          breed: 2.6,
          wind: 0.05,
          blijf: 3.5,
          plas: 'schaduw',
          tik: g => {
            for (const v of [...G.vijanden])
              if (!v.dood && !v.weg && inGevaar(g, v.pos.x, v.pos.z, v.def.r)) schadeVijand(v, A() * 0.35, { dot: true });
          },
        });
    }
    // Dubbele flits: nog een keer, en als meester een derde keer als je iemand raakte
    trof ||= G.vijanden.some(v => !v.dood && (v.pos.distanceTo(sp.pos) < 3 || v.pos.distanceTo(van) < 3));
    sp.flitsN = (sp.flitsN || 0) + 1;
    if (T('m_flits') && (sp.flitsN < 2 || (sp.flitsN === 2 && T('m_flits') > 1 && trof))) sp.flitsWeer = true;
    else {
      sp.flitsN = 0;
      sp.flitsWeer = false;
    }
  },
  vorstnova() {
    const p = G.speler.pos,
      r = T('m_vries') ? 9 : 7;
    nova(p, r, 1.0, T('m_vries') ? 5 : 3);
    if (T('m_vries') > 1) ijsplas(p.x, p.z, p.y, r);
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
    let via = T('m_geleid') > 1 ? G.makker || sp : null; // een meester laat hem via zijn makker nog een keer beginnen, of via zichzelf
    if (via?.neer) via = null;
    let van = tmp.set(sp.pos.x, sp.pos.y + 1.6, sp.pos.z).clone(),
      f = T('m_geleid') ? 1.7 : 1.4;
    for (let i = 0; i < 4 + (T('m_geleid') ? 2 : 0) && doel; i++) {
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
      // het einde van de ketting: daar begint hij opnieuw
      const laatste = !doel || i === 3 + (T('m_geleid') ? 2 : 0);
      if (laatste && via && via.pos.distanceTo(sp.pos) < 20) {
        const { pos } = via,
          bij = v3(pos.x, pos.y + 1.8, pos.z);
        via = null;
        stuur('bliksem', van, bij);
        van = bij;
        gehad.clear();
        i = -1;
        f = 1.0;
        doel = G.vijanden
          .filter(v => !v.dood && !v.weg && !v.def.pop && !v.def.dier && v.pos.distanceTo(pos) < 14)
          .sort((p, q) => p.pos.distanceTo(pos) - q.pos.distanceTo(pos))[0];
      }
    }
    sfx('bliksem');
    sp.schietT = 0.5;
  },
  meteoor() {
    const R = G.richt.grond.clone();
    laatVallen(R, 6, 3.6, 1.1);
    if (T('m_groot')) laatVallen(v3(R.x + rnd(-5, 5), R.y, R.z + rnd(-5, 5)), 3.5, 1.5, 1.5);
    sfx('lading');
  },
  arcanestorm() {
    G.speler.kanaal = { soort: 'arcaan', t: 6 + (T('m_storm') ? 3 : 0), tik: 0 };
    sfx('tover');
  },
};

// Krachten die even duren (sp.kanaal = { soort, t, ... }): wat er elk beeldje gebeurt zolang k.t loopt. b is hetzelfde als bij inhoud/wapenstijlen.js
export const KANALEN = {
  salvo(k, b) {
    const sp = G.speler,
      { dt } = b;
    if (T('j_salvo') < 2) b.snel *= 0.6;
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
  },
  arcaan(k, b) {
    const sp = G.speler,
      { dt } = b;
    k.tik -= dt;
    if (k.tik <= 0) {
      k.tik = 0.5;
      alleVijandenBij(sp.pos.x, sp.pos.z, 14, v => {
        stuur('bliksem', tmp.set(sp.pos.x, sp.pos.y + 3.5, sp.pos.z).clone(), v3(v.pos.x, v.pos.y + 1, v.pos.z));
        schadeVijand(v, A() * 0.55);
        if (T('m_storm')) genees(sp.stats.maxLeven * 0.01, 'stil');
        if (T('m_storm') > 1 && !v.def.baas && !v.def.pop && v.pos.distanceTo(sp.pos) > 4)
          duw(v, v3(2 * v.pos.x - sp.pos.x, 0, 2 * v.pos.z - sp.pos.z), 1.8);
      });
      sfx('bliksem', { vol: 0.4 });
    }
  },
  wervel(k, b) {
    const sp = G.speler,
      { dt } = b;
    k.tik -= dt;
    sp.zwaai = ((1.8 - k.t) % 0.3) / 0.3;
    sp.draai = (sp.draai || 0) + dt * 18;
    if (k.tik <= 0) {
      k.tik = 0.3;
      const r = T('k_titaan') ? 6.2 : 5;
      alleVijandenBij(sp.pos.x, sp.pos.z, r, v => schadeVijand(v, A() * 0.75));
      stoot(tmp.set(sp.pos.x, sp.pos.y + 1, sp.pos.z), 6, K.CREAM, 7, 1);
      sfx('zwaard', { toon: 3 });
    }
  },
  stormloop(k, b) {
    const sp = G.speler,
      { dt } = b;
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
      if (T('k_storm') > 1) k.t += 0.1;
      if (!v.def.baas) v.verdoofd = 1.3;
      if (v.hp <= 0 && voor > 0 && T('k_storm')) sp.cd.stormloop = 0;
    });
    stoot(sp.pos, 1, K.CREAM, 2, 1);
  },
  klap(k, b) {
    const sp = G.speler,
      { dt } = b;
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
  },
};
