// De geluiden van monsters en dieren, en wanneer ze schrikken of wakker worden.

import { K, stuur, op } from '../basis.js';
import { G } from '../staat.js';
import { KAMPEN } from '../inhoud/monsters/kampen.js';
import { stoot, v3, ring } from '../spel/effecten.js';
import { sfx } from '../geluid.js';

// ------------------------------------------------------------------ denken
// elk monster zijn eigen geluid: de familie hoort bij het soort beest, de toonhoogte bij het monster zelf
const TOONVAN = {};
let stemT = 0;
export const stemVrij = () => (stemT = 0); // de volgende stem mag meteen
// boerderijdieren blijven in hun wei: het midden en de straal van hun kamp uit KAMPEN (losse dieren zonder kamp hebben er geen)
export const weiVan = v => {
  const k = v.def.dier && v.plek && KAMPEN[v.plek.kamp];
  return k ? [k[1][0], k[1][1], k[2]] : null;
};
export function dierSchrik(v, t) {
  v.staat = 'vlucht';
  v.t = t;
  if (G.tijd > (v.stemNa || 0)) {
    v.stemNa = G.tijd + 6;
    monsterStem(v, 0.3);
  }
}
export function monsterStem(v, vol = 0.5, extra = 0) {
  const naam = v.def.stem;
  if (!naam || v.def.pop || G.tijd < stemT) return;
  stemT = G.tijd + 0.12;
  const toon_ = (TOONVAN[v.soort] ??= ([...v.soort].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 9) - 4);
  sfx(naam, { vol, toon: toon_ - (v.schaal > 1.2 ? 4 : 0) + extra });
}
export function waak(v) {
  if (v.staat === 'rust' || v.staat === 'terug') {
    monsterStem(v, 0.55);
    v.staat = 'jaag';
    v.t = 0;
    if (v.kampioen && !v.gezien) {
      v.gezien = true;
      stuur('kampioen', v);
    }
    if (v.def.baas) {
      sfx('baasBrul');
      stuur('baasBegin', v);
      brul(v, 1.2);
    }
  }
}
// een baas brult: even onkwetsbaar, de grond trilt, daarna gaat hij los
export function brul(v, duur) {
  v.t = -duur;
  v.schildT = G.tijd + duur;
  stuur('schud', 0.3);
  ring(v3(v.pos.x, v.pos.y + 0.3, v.pos.z), 9, K.KORAAL, 0.6, 0.08);
  stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 26, [K.KORAAL, K.ZON], 9, 9);
}
op('vijandGeraakt', v => {
  if (v.def.dier) {
    dierSchrik(v, weiVan(v) ? 2.5 : 4);
    return;
  }
  if (v.def.pop) return;
  waak(v);
  v.doelMakker = v.lokT > G.tijd || (v.geraaktDoor === 'makker' && !v.spelerRaakte); // wie door de wachter is gelokt blijft op je makker gericht
  if (v.geraaktDoor === 'speler') v.spelerRaakte = true;
  for (const w of G.vijanden)
    if (w !== v && !w.dood && w.staat === 'rust' && !w.def.dier && !w.def.pop && w.pos.distanceTo(v.pos) < (v.lvl < 4 ? 6 : 9))
      waak(w);
});
