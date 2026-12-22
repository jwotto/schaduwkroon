// Schade en genezing: wat een klap doet met een vijand en met jou.

import { gevaar } from './gevaar.js';
import { K, rnd, stuur } from '../basis.js';
import { G, S, T, Z, boekRang, KOP_TRAP } from '../staat.js';
import { sfx } from '../geluid.js';
import { stoot, getal, ring, flits, v3 } from './effecten.js';
import { herreken, voorSpeler, buff, heeftBuff } from './held.js';

export function genees(n, bron) {
  const sp = G.speler;
  if (sp.dood) return;
  const voor = sp.hp;
  sp.hp = Math.min(sp.stats.maxLeven, sp.hp + n);
  if (sp.hp - voor >= 1 && bron !== 'stil') getal(sp.pos, '+' + Math.round(sp.hp - voor), 'genees');
}

// ------------------------------------------------------------------ schade
const tmp2 = v3();
export function schadeVijand(v, basis, o = {}) {
  if (v.dood || v.weg || v.onder) return 0;
  if (v.schildT > G.tijd) {
    if (G.tijd > (v.immuunT || 0)) {
      v.immuunT = G.tijd + 0.5;
      getal(v.pos, 'immuun', 'mis');
    }
    return 0;
  } // een brullende baas is even niet te raken
  const sp = G.speler,
    st = sp.stats;
  let d = basis,
    krit = false;
  if (!o.vast) {
    d *= st.schade * (1 + heeftBuff('schade')) * (1 + heeftBuff('woede')) * rnd(0.93, 1.07);
    krit = o.krit ?? (Math.random() * 100 < st.krit || sp.kritNu);
    if (sp.kritNu && !o.dot) sp.kritNu = false;
    {
      const rk = T('j_krit') + T('k_krit') + T('m_krit'); // elke zoveelste treffer is zeker raak op de zwakke plek
      if (rk && !o.dot && o.krit === undefined) {
        sp.trefN = (sp.trefN || 0) + 1;
        if (sp.trefN >= 7 - rk) {
          sp.trefN = 0;
          krit = true;
        }
      }
    }
    if (S.klasse === 'krijger' && T('k_schade') && !o.dot) {
      const n = sp.staal && sp.staal.t > G.tijd ? sp.staal.n : 0;
      d *= 1 + 0.02 * T('k_schade') * n;
      if (n === 4) getal(sp.pos, 'scherp!', 'krit');
      sp.staal = { n: Math.min(5, n + 1), t: G.tijd + 2 };
    }
    if (o.geladen && T('j_geladen') && !v.def.baas) v.verdoofd = Math.max(v.verdoofd || 0, 0.3 * T('j_geladen'));
    if (o.kop) {
      krit = true;
      d *= 1 + 0.2 * T('j_kop');
    }
    if (krit) d *= st.effecten.krit ? 1.95 : 1.75;
    if (v.bevroren > 0) d *= 1.25 + 0.15 * T('m_breek');
    if (v.merk > 0) d *= 1.2;
    if (v.ant) d *= 1 + 0.03 * v.ant;
    d *= 1 + 0.02 * ((S.botto?.band?.lvl || 1) - 1);
    d *= 1 + 0.03 * boekRang(v.soort);
    if (
      (o.geladen && T('j_executie') && v.hp < v.maxHp * 0.25) ||
      (S.klasse === 'krijger' && T('k_executie') && v.hp < v.maxHp * 0.25)
    )
      d *= v.def.baas ? 1.4 : 2;
  }
  d = Math.max(1, Math.round(d));
  v.hp -= d;
  v.pijnT = 0.22;
  v.geraaktDoor = o.botto ? 'botto' : 'speler';
  if (!o.botto) {
    sp.gevecht = 6;
    G.laatsteDoel = v;
  }
  getal(
    tmp2.set(v.pos.x, v.pos.y + (v.zichtH || v.def.hoog * (v.schaal || 1)), v.pos.z),
    o.kop ? 'KOPSCHOT ' + d : d,
    o.botto ? 'botto' : krit ? 'krit' : '',
  );
  if (!o.dot && !o.botto) {
    sfx(o.kop ? 'kopschot' : krit ? 'krit' : 'raak', { vol: 0.6 });
    v.popT = 0.16;
    stuur('trefmerk', o.kop ? 2 : krit ? 1 : 0);
    {
      const tp = tmp2.set(v.pos.x, v.pos.y + (v.zichtH || v.def.hoog * (v.schaal || 1)) * (o.kop ? 0.85 : 0.55), v.pos.z);
      if (o.kop) {
        flits(tp, 1.5, K.ZON, 0.22);
        stoot(tp, 12, [K.ZON, K.KORAAL, K.CREAM], 7, 5, 1.1);
      } else if (krit) flits(tp, 1.0, K.CREAM, 0.16);
      else flits(tp, 0.55, K.CREAM, 0.1);
    }
    if (!v.def.baas && !v.def.pop && !(v.bevroren > 0)) duw(v, sp.pos, o.kop ? 1.3 : krit ? 0.9 : 0.45);
    if (o.kop || krit) stuur('schud', o.kop ? 0.14 : 0.08);
    if (o.kop && !v.def.pop) {
      S.kop++;
      if (KOP_TRAP.includes(S.kop)) {
        herreken();
        stuur('mijlpaal', 'SCHERPSCHUTTER', `${S.kop} kopschoten. Voor altijd 1% meer kans op een kritieke treffer.`);
      }
    }
    const e = st.effecten;
    if (e.brand) v.brand = { t: 4, dps: (d * 0.3) / 4 };
    if (e.gif) v.gif = { t: 4, dps: (d * 0.2) / 4 };
    if (e.roof) genees(d * 0.04, 'stil');
    if (heeftBuff('woede') || (T('k_roof') && S.klasse === 'krijger'))
      genees(d * (0.02 * T('k_roof') + (heeftBuff('woede') ? 0.08 : 0)), 'stil');
    if (e.licht && ++sp.treffers % 5 === 0) {
      stoot(v.pos, 14, [K.ZON, K.CREAM], 6, 5);
      for (const w of G.vijanden)
        if (w !== v && !w.dood && w.pos.distanceTo(v.pos) < 6) schadeVijand(w, d * 0.5, { vast: true, dot: true });
    }
    if (S.klasse === 'krijger') sp.bron = Math.min(100, sp.bron + 7);
  }
  stoot(tmp2.set(v.pos.x, v.pos.y + v.def.hoog * 0.6, v.pos.z), krit ? 7 : 3, krit ? [K.ZON, K.CREAM] : K.CREAM, 3, 3, 0.7);
  if (!o.keten && !o.dot && v.bevroren > 0 && S.klasse === 'magier' && T('m_scherf')) {
    let n = 0;
    for (const w of G.vijanden)
      if (w !== v && !w.dood && !w.weg && n < 4 && w.pos.distanceTo(v.pos) < 6) {
        n++;
        schadeVijand(w, d * 0.35, { vast: true, dot: true, keten: true });
        w.traag = Math.max(w.traag || 0, 2);
        stoot(tmp2.set(w.pos.x, w.pos.y + 1, w.pos.z), 5, [0x9fd8ff, K.CREAM], 4, 3);
      }
    if (n) sfx('glas', { vol: 0.3 });
  }
  if (v.hp <= 0) {
    v.hp = 0;
    stuur('vijandDood', v, o);
    if (S.klasse === 'magier' && T('m_mana')) sp.bron = Math.min(100, sp.bron + 5 * T('m_mana'));
    if (T('j_adem')) genees(st.maxLeven * 0.03 * T('j_adem'), 'stil');
    if (S.klasse === 'jager' && T('j_koorts')) {
      sp.koortsT = 4;
    }
    // slotvaardigheden: de gevallen vijand ontploft (één keer, de klap zelf zet geen nieuwe keten in gang)
    const knal =
      !o.keten &&
      (S.klasse === 'krijger' && T('k_bloedbad')
        ? [0.7, K.KORAAL, null]
        : S.klasse === 'magier' && T('m_inferno') && v.brand
          ? [0.6, 0xff9a3c, 1]
          : null);
    if (knal) {
      const px = v.pos.x,
        py = v.pos.y,
        pz = v.pos.z;
      ring(tmp2.set(px, py + 0.2, pz), 5, knal[1], 0.4);
      stoot(tmp2.set(px, py + 1, pz), 22, [knal[1], K.ZON], 7, 7);
      sfx('explosie', { vol: 0.35, toon: 4 });
      for (const w of [...G.vijanden])
        if (w !== v && !w.dood && !w.weg && Math.hypot(w.pos.x - px, w.pos.z - pz) < 5) {
          schadeVijand(w, st.aanval * knal[0], { vast: true, keten: true });
          if (knal[2] && !w.dood) w.brand = { t: 3, dps: st.aanval * 0.2 };
        }
    }
  } else stuur('vijandGeraakt', v);
  return d;
}
export function schadeSpeler(n, o = {}) {
  const sp = G.speler;
  if (sp.dood || G.modus !== 'spel') return false;
  if (sp.onkwetsbaar > 0 && !o.zeker) {
    getal(sp.pos, 'ontweken', 'mis');
    return false;
  }
  const st = sp.stats;
  let d = n * rnd(0.92, 1.08);
  if (S.klasse === 'krijger' && T('k_woede')) sp.bron = Math.min(100, sp.bron + 6 * T('k_woede')); // opgekropte woede: elke klap die je krijgt maakt je kwader
  if (S.run && S.run.broos) d *= 1.25;
  if (st.effecten.vloek?.broos) d *= 1 + 0.15 * st.effecten.vloek.broos;
  if (!o.puur) d *= 1 - st.pantser / (st.pantser + 40 + 14 * (o.lvl || S.level));
  d *= 1 - heeftBuff('taai') - (heeftBuff('laatste') ? 0.5 : 0);
  if (sp.blokt && !o.puur && (!o.van || voorSpeler(o.van.pos.x, o.van.pos.z))) {
    const kr = S.klasse === 'krijger';
    if (sp.blokT < 0.24) {
      // precies op tijd: tegenstoot
      sfx('blok');
      sfx('tegenstoot');
      getal(tmp2.set(sp.pos.x, sp.pos.y + 2.3, sp.pos.z), 'TEGENSTOOT', 'krit');
      flits(tmp2.set(sp.pos.x, sp.pos.y + 1.2, sp.pos.z), 1.6, K.ZON, 0.2);
      ring(sp.pos, 3, K.ZON, 0.35);
      stuur('schud', 0.12);
      sp.wacht = Math.min(100, sp.wacht + 20);
      sp.onkwetsbaar = Math.max(sp.onkwetsbaar, 0.3);
      if (kr && T('k_muur')) {
        alleVijandenBij(sp.pos.x, sp.pos.z, 6.5, w => {
          if (!w.def.baas) duw(w, sp.pos, 3);
        });
        sp.schild = Math.max(sp.schild || 0, Math.round(st.maxLeven * 0.2));
        ring(sp.pos, 6.5, K.BLAUW, 0.45);
        getal(sp.pos, 'schild', 'genees');
      }
      if (o.van && !o.van.dood) {
        if (!o.ver) schadeVijand(o.van, sp.stats.aanval * (kr ? 1.8 : 1.3) * (1 + 0.25 * T('a_tegen')));
        if (Z('tegen') || sp.stats.effecten.r_spiegel)
          alleVijandenBij(sp.pos.x, sp.pos.z, 6, w => {
            if (!w.def.baas) w.verdoofd = Math.max(w.verdoofd || 0, 1.4);
          });
        if (!o.van.def.baas) {
          o.van.verdoofd = Math.max(o.van.verdoofd || 0, 1.6);
          if (!o.ver) duw(o.van, sp.pos, 3);
        } else o.van.traag = 1.5;
      }
      return false;
    }
    d *= kr ? 0.15 - 0.03 * T('k_blok') : 0.42;
    sp.wacht -= (kr ? 20 : 34) * (1 - 0.15 * T('k_blok')) * (1 - 0.15 * T('a_wacht')) * (1 - (st.effecten.wachtF || 0));
    sp.wachtT = 1.2;
    sfx('blok');
    getal(sp.pos, 'geblokt', 'mis');
    if (sp.wacht <= 0) {
      sp.wacht = 0;
      sp.wachtBreek = 1.6;
      sp.vast = Math.max(sp.vast, 0.6);
      sp.blokt = false;
      sfx('wachtBreek');
      getal(tmp2.set(sp.pos.x, sp.pos.y + 2.3, sp.pos.z), 'verdediging gebroken', 'pijn');
      stuur('schud', 0.2);
    }
  }
  d = Math.max(1, Math.round(d));
  if (sp.schild > 0) {
    const op_ = Math.min(sp.schild, d);
    sp.schild -= op_;
    d -= op_;
    if (d <= 0) {
      getal(sp.pos, 'schild', 'mis');
      return false;
    }
  }
  sp.hp -= d;
  sp.pijnT = 0.3;
  sp.gevecht = 6;
  getal(tmp2.set(sp.pos.x, sp.pos.y + 2.3, sp.pos.z), '-' + d, 'pijn');
  sfx('pijn', { vol: 0.7 });
  stuur('spelerPijn', d);
  if (S.klasse === 'krijger') sp.bron = Math.min(100, sp.bron + 5);
  if (o.van && T('k_doorn') && !o.ver) schadeVijand(o.van, d * 0.15 * T('k_doorn'), { vast: true, dot: true });
  if (o.van && st.effecten.web && !o.ver) o.van.traag = 3;
  if (o.van && st.effecten.doorn && !o.ver) schadeVijand(o.van, d * 0.25, { vast: true, dot: true });
  if (sp.hp < st.maxLeven * 0.3 && sp.hp > 0) {
    if (T('k_laatste') && !(sp.cd.laatste > 0)) {
      sp.cd.laatste = 60;
      buff('laatste', 6);
      getal(sp.pos, 'Laatste verzet!', 'krit');
    }
    if (T('m_schild') && !(sp.cd.ijsblok > 0)) {
      sp.cd.ijsblok = 60;
      nova(sp.pos, 7, 0.6, 3);
    }
  }
  if (sp.hp <= 0 && S.run && S.run.tweede) {
    S.run.tweede = false;
    sp.hp = Math.round(st.maxLeven * 0.3);
    sp.onkwetsbaar = 2;
    getal(tmp2.set(sp.pos.x, sp.pos.y + 2.4, sp.pos.z), 'NOG NIET!', 'krit');
    stoot(sp.pos, 30, [K.ZON, K.CREAM], 6, 8);
    sfx('genees');
    return true;
  }
  if (sp.hp <= 0) {
    sp.hp = 0;
    stuur('spelerNeer');
  }
  return true;
}
export function alleVijandenBij(x, z, r, f) {
  for (const v of G.vijanden)
    if (!v.dood && !v.weg && !v.onder && Math.hypot(v.pos.x - x, v.pos.z - z) < r + v.def.r * (v.schaal || 1)) f(v);
}
// een monster wegduwen. Een harde duw (kracht 2 of meer) smijt het echt weg: dan kan het tegen een muur knallen, een ander monster omgooien of over een rand vallen. Elites en kampioenen zijn zwaarder
export function duw(v, van, kracht) {
  const d = Math.hypot(v.pos.x - van.x, v.pos.z - van.z) || 1,
    hard = kracht >= 2,
    f = (kracht * (hard ? 9 : 4)) / (v.def.elite || v.kampioen ? 1.6 : 1);
  v.duwX = ((v.pos.x - van.x) / d) * f;
  v.duwZ = ((v.pos.z - van.z) / d) * f;
  if (hard) v.smijt = 0.7;
}

export function nova(pos, r, f, vries) {
  stoot(pos, 36, [0x9fd8ff, K.CREAM], 11, 4, 1.3);
  sfx('ijs');
  ring(pos, r * 1.1, 0x9fd8ff, 0.5);
  ring(pos, r * 0.7, K.CREAM, 0.35);
  flits(tmp2.set(pos.x, pos.y + 1, pos.z), r * 0.5, 0xdff0ff, 0.25);
  stuur('schud', 0.2);
  gevaar({ van: 'speler', vorm: 'cirkel', x: pos.x, z: pos.z, y: pos.y, r, wind: 0.12 });
  alleVijandenBij(pos.x, pos.z, r, v => {
    schadeVijand(v, G.speler.stats.aanval * f);
    if (!v.def.baas) v.bevroren = vries;
    else v.traag = vries;
  });
}
