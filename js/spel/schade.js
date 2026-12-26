// Schade en genezing: wat een klap doet met een vijand en met jou.

import { gevaar } from './gevaar.js';
import { K, rnd, stuur } from '../basis.js';
import { G, S, roep, boekRang, KOP_TRAP } from '../staat.js';
import { KLASSEN } from '../inhoud/klassen/index.js';
import { sfx } from '../geluid.js';
import { stoot, getal, ring, flits, v3, zuil, koepel, streep } from './effecten.js';
import { REACTIES } from '../inhoud/reacties.js';
import { vijandSchade } from '../inhoud/niveaus.js';
import { herreken, voorSpeler, buff, heeftBuff } from './held.js';
import { botst } from '../wereld/botsing.js';
import { isGastheer, bericht, opBericht } from '../samen.js';

export function genees(n, bron) {
  const sp = G.speler;
  if (sp.dood) return;
  const voor = sp.hp;
  sp.hp = Math.min(sp.stats.maxLeven, sp.hp + n);
  if (sp.hp - voor >= 1 && bron !== 'stil') getal(sp.pos, '+' + Math.round(sp.hp - voor), 'genees');
}

// ------------------------------------------------------------------ momenten
// een moment uit de inhoud (talenten, zegens, uitrusting: zie inhoud/klassen/index.js), met alles wat zo'n blok nodig kan hebben
const GEREEDSCHAP = {
  genees,
  schadeVijand: (...a) => schadeVijand(...a),
  alleVijandenBij: (...a) => alleVijandenBij(...a),
  duw: (...a) => duw(...a),
  nova: (...a) => nova(...a),
  ontplof,
  vuurplas,
  buff,
  heeftBuff,
  eenKeer,
  getal,
  stoot,
  ring,
  zuil,
  streep,
  koepel,
};
export const gereedschap = () => ({
  ...GEREEDSCHAP,
  sp: G.speler,
  st: G.speler.stats,
  vijanden: G.vijanden,
  tijd: G.tijd,
  makker: G.makker,
});
export const moment = (naam, k) => roep(naam, { ...gereedschap(), ...k });
// één keer per expeditie waar, daarna niet meer
function eenKeer(naam) {
  if (!S.run) return false;
  S.run.gebruikt ||= {};
  return !S.run.gebruikt[naam] && (S.run.gebruikt[naam] = true);
}
// een verslagen monster ontploft (één keer: de klap zelf zet geen nieuwe keten in gang)
function ontplof(v, { f, kleur, brand, keten = 1, geluid = 'explosie', toon = 4 }) {
  const { x, y, z } = v.pos,
    { aanval } = G.speler.stats;
  ring(v3(x, y + 0.2, z), 5, kleur, 0.4);
  stoot(v3(x, y + 1, z), 22, [kleur, K.ZON], 7, 7);
  zuil(v.pos, 2.2, 6, kleur, 0.45);
  sfx(geluid, { vol: 0.5, toon });
  for (const w of [...G.vijanden])
    if (w !== v && !w.dood && !w.weg && Math.hypot(w.pos.x - x, w.pos.z - z) < 5) {
      schadeVijand(w, aanval * f, { vast: true, keten });
      if (brand && !w.dood) w.brand = { t: 3, dps: aanval * 0.2 };
    }
}
// een brandende plek op de grond
export function vuurplas(x, z, { r, wind, blijf, raakt = r, y = G.speler.pos.y }) {
  const sp = G.speler;
  gevaar({
    van: 'speler',
    vorm: 'cirkel',
    x,
    z,
    y,
    r,
    wind,
    blijf,
    plas: 'vuur',
    tik: g => alleVijandenBij(g.x, g.z, raakt, v => schadeVijand(v, sp.stats.aanval * 0.3, { dot: true, brand: true })),
  });
}
// ------------------------------------------------------------------ schade
const tmp2 = v3();
// een monster dat reageert op hoe je vecht (inhoud/reacties.js). Geeft [de schade die overblijft, hoe hard je je eraan prikt]
function reageer(v, o, d) {
  const van = (o.makker ? G.makker : G.speler).pos,
    k = { ...gereedschap(), v, o, d, van, ver: Math.hypot(van.x - v.pos.x, van.z - v.pos.z), prik: 0 };
  k.zeg = tekst => {
    stuur('reactie', v.def.reactie);
    if (G.tijd < (v.zegT || 0)) return;
    v.zegT = G.tijd + 0.7;
    getal(v.pos, tekst, 'mis');
  };
  REACTIES[v.def.reactie].raak(k);
  return [k.d, k.prik];
}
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
    if (o.kop) krit = true;
    if (sp.wraakT > G.tijd && !o.makker) d *= 1.4;
    ({ d, krit } = moment('klap', { v, o, d, krit }));
    if (krit) d *= st.kritSchade;
    if (v.bevroren > 0) d *= 1.25;
    if (v.merk > 0) d *= 1.2;
    d *= 1 + 0.03 * boekRang(v.soort);
  }
  let prik = 0;
  if (v.def.reactie) [d, prik] = reageer(v, o, d);
  d = Math.max(1, Math.round(d));
  neemLeven(v, d);
  v.pijnT = 0.22;
  v.geraaktDoor = o.makker ? 'makker' : 'speler';
  if (!o.makker) {
    sp.gevecht = 6;
    G.laatsteDoel = v;
  }
  getal(
    tmp2.set(v.pos.x, v.pos.y + (v.zichtH || v.def.hoog * (v.schaal || 1)), v.pos.z),
    o.kop ? 'KOPSCHOT ' + d : d,
    o.makker ? 'makker' : krit ? 'krit' : '',
  );
  if (!o.dot && !o.makker) {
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
    if (heeftBuff('woede')) genees(d * 0.08, 'stil');
    sp.bron = Math.min(100, sp.bron + (KLASSEN[S.klasse].bronRaak || 0));
  }
  stoot(tmp2.set(v.pos.x, v.pos.y + v.def.hoog * 0.6, v.pos.z), krit ? 7 : 3, krit ? [K.ZON, K.CREAM] : K.CREAM, 3, 3, 0.7);
  moment('raak', { v, o, d, krit });
  if (prik) schadeSpeler(vijandSchade(v.lvl) * v.def.dmg * prik, { van: v, lvl: v.lvl, ver: true });
  if (!isGastheer()) bericht('klap', { nr: v.nr, d });
  else if (v.hp <= 0) {
    v.hp = 0;
    stuur('vijandDood', v, o);
    moment('dood', { v, o });
  } else stuur('vijandGeraakt', v);
  return d;
}
// alleen de gastheer haalt leven van een monster af. Een gast rekent zijn klap zelf uit (zijn wapen, zijn skills) en meldt hem
function neemLeven(v, d) {
  if (isGastheer()) v.hp -= d;
}
opBericht('klap', ({ nr, d }, held) => {
  const v = G.vijanden.find(w => w.nr === nr);
  if (!v || v.dood || v.weg) return;
  v.hp -= d;
  v.pijnT = 0.22;
  v.geraaktDoor = 'speler';
  v.prooi = held;
  if (v.hp > 0) return stuur('vijandGeraakt', v);
  v.hp = 0;
  stuur('vijandDood', v, { held });
});
// Een monster raakt een speler: jou, of iemand die meespeelt (dan rekent zijn eigen spel uit wat het doet). Alles wat een monster doet gaat hierlangs.
// gevolg, als de klap doorkomt: { gif (schade per tel), vast (zoveel tellen), roep (tekst erbij) }
export function raakHeld(h, n, o = {}, gevolg = null) {
  if (h !== G.speler) {
    bericht('raak', { n, o: { ...o, van: o.van?.nr }, gevolg }, h.id);
    return true;
  }
  const raak = schadeSpeler(n, o);
  if (raak && gevolg) {
    if (gevolg.gif) {
      h.gifT = 4;
      h.gifDps = gevolg.gif;
    }
    if (gevolg.vast) h.vast = gevolg.vast;
    if (gevolg.roep) getal(h.pos, gevolg.roep, 'mis');
  }
  return raak;
}
opBericht('raak', ({ n, o, gevolg }) => raakHeld(G.speler, n, { ...o, van: G.vijanden.find(v => v.nr === o.van) }, gevolg));
// een speler een stukje verschuiven, als daar plek is
export function verschuif(h, dx, dz) {
  if (h !== G.speler) return bericht('trek', { dx, dz }, h.id);
  const { pos } = h;
  if (botst(pos.x + dx, pos.z + dz, pos.y)) return;
  pos.x += dx;
  pos.z += dz;
}
opBericht('trek', ({ dx, dz }) => verschuif(G.speler, dx, dz));
export function schadeSpeler(n, o = {}) {
  const sp = G.speler;
  if (sp.dood || G.modus !== 'spel') return false;
  if (sp.onkwetsbaar > 0 && !o.zeker) {
    getal(sp.pos, 'ontweken', 'mis');
    return false;
  }
  const st = sp.stats;
  let d = n * rnd(0.92, 1.08);
  d = moment('geslagen', { o, d }).d;
  if (!o.puur) d *= 1 - st.pantser / (st.pantser + 40 + 14 * (o.lvl || S.level));
  d *= 1 - heeftBuff('taai') - (heeftBuff('laatste') ? 0.5 : 0);
  if (sp.blokt && !o.puur && (!o.van || voorSpeler(o.van.pos.x, o.van.pos.z))) {
    const { blok } = KLASSEN[S.klasse];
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
      // wie op tijd blokt wordt beloond: bron erbij, en vier tellen lang hardere klappen
      const { bronTegen } = KLASSEN[S.klasse];
      if (bronTegen) {
        sp.bron = Math.min(100, sp.bron + bronTegen);
        sp.wraakT = G.tijd + 4;
      }
      const { f } = moment('tegenstoot', { o, f: blok.terug });
      if (o.van && !o.van.dood) {
        if (!o.ver) schadeVijand(o.van, st.aanval * f);
        if (!o.van.def.baas) {
          o.van.verdoofd = Math.max(o.van.verdoofd || 0, 1.6);
          if (!o.ver) duw(o.van, sp.pos, 3);
        } else o.van.traag = 1.5;
      }
      return false;
    }
    const { laat, kost } = moment('blok', { o, laat: blok.laat, kost: blok.kost });
    d *= laat;
    sp.wacht -= kost;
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
  sp.bron = Math.min(100, sp.bron + (KLASSEN[S.klasse].bronPijn || 0));
  moment('pijn', { o, d, bijnaDood: sp.hp < st.maxLeven * 0.3 && sp.hp > 0 });
  if (sp.hp <= 0 && moment('neer', { o }).ja) {
    sp.hp = Math.max(1, sp.hp);
    return true;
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
    schadeVijand(v, G.speler.stats.aanval * f, { ijs: true });
    if (!v.def.baas) v.bevroren = vries;
    else v.traag = vries;
  });
}
