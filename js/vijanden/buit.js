// Wat er overblijft van een verslagen monster: ervaring, goud en spullen op de grond.

import { WAPENS } from '../inhoud/wapens.js';
import { THREE, scene } from '../render.js';
import { buitPlaatje } from '../buitplaatjes.js';
import { K, TAU, klem, rnd, kies, stuur, op } from '../basis.js';
import { grond, botst } from '../wereld/botsing.js';
import { G, S, krijgXp, inTas, boekRang, instel, isBeter, trekAan, maakPlaats } from '../staat.js';
import { ROMMEL, SPUL } from '../inhoud/spullen.js';
import { xpVijand } from '../inhoud/niveaus.js';
import { rolBuit, maakItem, maakUniek, ZELDZAAM } from '../inhoud/uitrusting.js';
import { KLASSEN } from '../inhoud/klassen/index.js';
import { stoot, getal, v3, ring, flits } from '../spel/effecten.js';
import { sfx } from '../geluid.js';
import { trekjeDood } from '../trekjes.js';
import { maakVijand } from './maken.js';
import { stemVrij, monsterStem } from './stem.js';

// ------------------------------------------------------------------ verslagen: ervaring en buit
export const buit = [];
const reeks = { n: 0, t: 0 };
// elk stuk buit is een eigen plat plaatje: het springt uit de vijand, valt op de grond en glijdt daarna naar je toe
const buitSoort = it =>
  it.relikwie
    ? it.slot === 'mantel'
      ? 'mantel'
      : 'ster'
    : it.rommel
      ? 'rommel'
      : it.slot === 'wapen'
        ? WAPENS[KLASSEN[S.klasse].wapen].icoon
        : it.slot;
function buitStuk(pos, inhoud, tex, kleur, maat) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, alphaTest: 0.4 }));
  sp.scale.setScalar(maat);
  sp.center.set(0.5, 0.1);
  sp.position.copy(pos);
  scene.add(sp);
  // zoek een vrije landingsplek in de buurt: niet in een muur, niet in een platform en niet in een afgrond
  const naar = pos.clone();
  naar.y = Math.max(grond(pos.x, pos.z, pos.y + 1.5, 3).y, pos.y - 6);
  for (let poging = 0; poging < 6; poging++) {
    const a = Math.random() * TAU,
      ver = 1.2 + Math.random() * 1.6,
      x = pos.x + Math.sin(a) * ver,
      z = pos.z + Math.cos(a) * ver,
      y = grond(x, z, pos.y + 1.5, 3).y;
    if (y > pos.y - 3 && !botst(x, z, y + 0.1, 0.35, 1.2)) {
      naar.set(x, y, z);
      break;
    }
  }
  buit.push({ pos: pos.clone(), van: pos.clone(), naar, mesh: sp, t: 0, kleur, ...inhoud });
}
export function laatVallen(pos, o) {
  // o: { goud, items: [], spul: [[naam, n]] }
  if (o.goud) buitStuk(pos, { goud: o.goud }, buitPlaatje('munt'), 0, o.goud >= 40 ? 1.0 : 0.75);
  for (const it of o.items || []) {
    const z = it.z || 0;
    buitStuk(
      pos,
      { items: [it] },
      buitPlaatje(buitSoort(it), it.kl, it.kl2, z >= 1 ? ZELDZAAM[z].kleur : null),
      z,
      1.15 + 0.1 * z,
    );
    if (z >= 2) stoot(v3(pos.x, pos.y + 1, pos.z), 12, parseInt(ZELDZAAM[z].kleur.slice(1), 16), 3, 7);
  }
  for (const [naam, n] of o.spul || [])
    buitStuk(pos, { spul: [[naam, n]] }, buitPlaatje(SPUL[naam]?.icoon, SPUL[naam]?.kl, SPUL[naam]?.kl), 0, 0.9);
}
op('vijandDood', (v, o) => {
  if (v.dood) return;
  v.dood = true;
  v.doodT = 0;
  for (const g of v.gevaren || []) if (!g.gedaan) g.weg = true;
  if (v.onder) {
    v.onder = false;
    v.sp.visible = true;
  }
  const def = v.def,
    sp = G.speler;
  sfx('dood', { vol: 0.6 });
  stemVrij();
  monsterStem(v, 0.45, -3);
  stoot(
    v3(v.pos.x, v.pos.y + 1, v.pos.z),
    def.baas ? 60 : 16,
    [K.CREAM, 0x9a6bff, K.ZON],
    def.baas ? 12 : 6,
    def.baas ? 12 : 6,
    def.baas ? 1.6 : 1.1,
  );
  {
    const gp = v3(v.pos.x, v.pos.y - (def.vlieg || 0), v.pos.z),
      gr = def.r * (v.schaal || 1);
    ring(gp, gr * 3 + 1.5, K.CREAM, 0.4);
    flits(v3(v.pos.x, v.pos.y + def.hoog * 0.5, v.pos.z), gr * 1.6 + 0.6, 0x9a6bff, 0.22);
    if (def.baas || v.kampioen || def.elite) {
      ring(gp, gr * 6 + 4, K.ZON, 0.8);
      setTimeout(() => ring(gp, gr * 5 + 3, K.KORAAL, 0.7), 150);
      stuur('schud', def.baas ? 0.6 : 0.3);
    }
  }
  if (v.plek) v.plek.terug = G.tijd + (def.baas || v.plek.kerker ? 1e9 : def.elite || v.kampioen ? 600 : 240);
  if (def.pop) {
    if (v.plek) v.plek.terug = G.tijd + 4;
    stuur('gedood', v.soort, v);
    return;
  }
  S.gedood++;
  let xp =
    xpVijand(v.lvl) *
    klem(1 - 0.2 * (S.level - v.lvl - 1), 0.1, 1) *
    (def.baas ? 10 : def.elite || v.kampioen ? 3.5 : v.hulpje ? 0.25 : def.dier ? 0.1 : 1);
  // reeks: snel achter elkaar verslaan geeft extra ervaring
  if (!def.dier) {
    reeks.n = G.tijd < reeks.t ? reeks.n + 1 : 1;
    reeks.t = G.tijd + 7;
    if (reeks.n >= 2) {
      xp *= 1 + Math.min(reeks.n - 1, 5) * 0.1;
      getal(v3(sp.pos.x, sp.pos.y + 3.4, sp.pos.z), 'Reeks x' + reeks.n, 'krit');
      sfx('steen', { vol: 0.4, toon: Math.min(reeks.n, 8) * 2 });
      stuur('reeks', reeks.n);
    }
  }
  // jagersboek
  if (!def.dier && !v.hulpje) {
    const voor = boekRang(v.soort);
    S.boek[v.soort] = (S.boek[v.soort] || 0) + 1;
    const na = boekRang(v.soort);
    if (na > voor)
      stuur('mijlpaal', 'JAGERSBOEK', `${def.naam}, rang ${na}. Voor altijd ${na * 3}% meer schade tegen deze soort.`);
  }
  const verschil = S.level - v.lvl;
  if (verschil > 4) xp *= 0.15;
  else if (verschil > 2) xp *= 0.6;
  if (S.aan.hoofd?.effect === 'wijs') xp *= 1.1;
  // ervaring valt als blauwe sterretjes uit de vijand en vliegt daarna naar je toe
  if (xp < 1) krijgXp(xp);
  else {
    const n = def.baas ? 8 : klem(Math.round(Math.sqrt(xp) / 3), 1, 5),
      van = v3(v.pos.x, v.pos.y + 0.6, v.pos.z);
    for (let i = 0; i < n; i++)
      buitStuk(v.buitPos ? v3(v.buitPos.x, v.buitPos.y + 0.6, v.buitPos.z) : van, { xp: xp / n }, buitPlaatje('xp'), 0, 0.6);
  }
  stuur('gedood', v.soort, v);
  trekjeDood(v);
  if (def.splits && !v.hulpje)
    for (let i = 0; i < 2; i++) {
      const w = maakVijand(def.splits, v.pos.x + rnd(-1, 1), v.pos.z + rnd(-1, 1), v.lvl, {
        hulpje: true,
        y: v.pos.y + 1,
        kerkerVan: v.kerkerVan,
      });
      w.staat = 'jaag';
    }
  if (def.baas) stuur('baasEind', v, true);
  if (v.hulpje || (def.dier && def.buit === 'niets') || def.buit === 'niets') return;
  const items = [],
    spul = [],
    kl = S.klasse;
  let goud = Math.round(
    (2 + v.lvl * 1.3) * rnd(0.6, 1.5) * (def.baas ? 14 : def.elite ? 5 : 1) * (S.aan.ring?.effect === 'goud' ? 1.3 : 1),
  );
  if (def.baas) {
    items.push(maakItem(kies(['borst', 'benen', 'hoofd', 'schouders']), v.lvl + 1, 3, kl));
    spul.push(['drank' + klem(Math.ceil(v.lvl / 7), 1, 3), 2]);
  } else if (v.schat) {
    items.push(maakItem(kies(['wapen', 'ring', 'borst', 'hoofd']), v.lvl + 1, Math.random() < 0.4 ? 2 : 1, kl));
    goud = Math.round(40 + v.lvl * 14);
    spul.push(['drank' + klem(Math.ceil(v.lvl / 7), 1, 3), 1]);
  } else if (v.kampioen) {
    items.push(
      maakItem(
        kies(['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'handen', 'voeten', 'ring']),
        v.lvl + 1,
        Math.random() < 0.35 ? 2 : 1,
        kl,
      ),
    );
    goud *= 4;
  } else if (def.elite) {
    items.push(maakItem(kies(['wapen', 'borst', 'ring', 'handen', 'voeten']), v.lvl + 1, Math.random() < 0.3 ? 3 : 2, kl));
  } else if (Math.random() < 0.2) items.push(rolBuit(v.lvl, kl));
  if (Math.random() < 0.07) spul.push(['drank' + klem(Math.ceil(v.lvl / 7), 1, 3), 1]);
  if (Math.random() < 0.3 && ROMMEL[def.buit]) {
    const naam = kies(ROMMEL[def.buit]);
    items.push({ id: 0, rommel: true, naam, z: 0, prijs: Math.round(2 + v.lvl * rnd(1, 2.4)), st: {} });
  }
  if (v.extraBuit) for (const u of v.extraBuit) items.push(maakUniek(u, kl));
  laatVallen(v.buitPos || v.pos, { goud, items, spul });
});
const tmpXp = new THREE.Vector3();
export function werkBuit(dt) {
  const sp = G.speler;
  let xpNu = 0;
  for (let i = buit.length - 1; i >= 0; i--) {
    const b = buit[i];
    b.t += dt;
    const d = b.pos.distanceTo(sp.pos);
    const VAL = 0.55,
      LIG = 1.2; // eerst vallen (een boogje), dan ruim een tel liggen zodat je ziet wat het is, dan naar je toe glijden
    if (b.t < VAL) {
      const u = b.t / VAL;
      b.pos.lerpVectors(b.van, b.naar, u);
      b.mesh.position.set(b.pos.x, b.pos.y + Math.sin(u * Math.PI) * 2.2, b.pos.z);
      if (b.t + dt >= VAL) {
        b.pos.copy(b.naar);
        sfx('stap', { vol: 0.2, toon: 7 });
      }
      continue;
    }
    if (b.xp) {
      // ervaring komt altijd bij je aan, hoe ver je ook weg bent
      if (d > 60 || b.t > 20) {
        krijgXp(b.xp);
        scene.remove(b.mesh);
        b.mesh.material.dispose();
        buit.splice(i, 1);
        continue;
      }
      if (b.t > VAL + 0.25 && !sp.dood)
        b.pos.lerp(tmpXp.set(sp.pos.x, sp.pos.y + 0.9, sp.pos.z), Math.min(1, dt * (4 + (b.t - VAL) * 6)));
      b.mesh.position.copy(b.pos);
      b.mesh.position.y += 0.15;
      if (b.pos.distanceTo(tmpXp.set(sp.pos.x, sp.pos.y + 0.9, sp.pos.z)) < 1.2 && b.t > VAL + 0.25 && !sp.dood) {
        krijgXp(b.xp);
        xpNu += b.xp;
        sfx('munt', { vol: 0.22, toon: 9 });
        scene.remove(b.mesh);
        b.mesh.material.dispose();
        buit.splice(i, 1);
      }
      continue;
    }
    if (b.t > VAL + LIG && d < 9 && !sp.dood) b.pos.lerp(sp.pos, Math.min(1, dt * (d < 3 ? 12 : 4.5)));
    b.mesh.position.set(b.pos.x, b.pos.y + 0.12 + Math.abs(Math.sin(b.t * 4)) * 0.12, b.pos.z);
    if (b.kleur >= 1 && Math.random() < dt * 6)
      stoot(v3(b.pos.x, b.pos.y + 0.8, b.pos.z), 1, parseInt(ZELDZAAM[b.kleur].kleur.slice(1), 16), 0.5, 3, 0.6, 0.2);
    if (d < 1.6 && b.t > VAL + LIG && !sp.dood) {
      if (b.goud) {
        S.goud += b.goud;
        if (S.run) S.run.goud = (S.run.goud || 0) + b.goud;
        stuur('buit', { goud: b.goud });
      }
      for (const it of b.items || []) {
        if (inTas(it)) {
          stuur('buit', { item: it });
          if (instel.autoAan !== false && !it.rommel && !it.vloek && isBeter(it)) {
            trekAan(it);
            stuur('melding', 'Aangetrokken, want beter. ' + it.naam);
            sfx('klik', { vol: 0.5, toon: 5 });
          }
        } else {
          const weg = maakPlaats(it); // tas vol: het slechtste stuk gaat eruit voor goud
          if (weg && inTas(it)) {
            stuur('buit', { item: it });
            stuur('melding', `Tas vol. ${weg.it.naam} verkocht voor ${weg.goud} goud`);
            sfx('munt', { vol: 0.4 });
            if (instel.autoAan !== false && !it.rommel && !it.vloek && isBeter(it)) trekAan(it);
          } else {
            S.goud += Math.max(1, Math.round((it.prijs || 4) * 0.25));
            stuur('buit', { vol: it });
          }
        }
      }
      for (const [naam, n] of b.spul || []) {
        inTas({ spul: naam, n });
        stuur('buit', { spul: naam, n });
      }
      sfx(b.kleur >= 3 ? 'buitEpisch' : b.items?.length ? 'buit' : 'munt', { vol: 0.6 });
      scene.remove(b.mesh);
      b.mesh.material.dispose();
      buit.splice(i, 1);
    } else if (b.t > 180) {
      scene.remove(b.mesh);
      b.mesh.material.dispose();
      buit.splice(i, 1);
    }
  }
  if (xpNu >= 1) getal(v3(sp.pos.x, sp.pos.y + 2.8, sp.pos.z), '+' + Math.round(xpNu) + ' xp', 'xp');
}
