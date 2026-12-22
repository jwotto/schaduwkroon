// Zegens kiezen en gebruiken, en uitrusten bij het vuur.

import { K, stuur, op } from '../basis.js';
import { G, S, geb } from '../staat.js';
import { laatVallen } from '../vijanden/buit.js';
import { stoot, ring, v3 } from '../spel/effecten.js';
import { genees, moment } from '../spel/schade.js';
import { herreken } from '../spel/held.js';
import { sfx } from '../geluid.js';
import { ZEGENS } from '../inhoud/zegens.js';
import { E } from './stand.js';

// zegens kiezen: drie willekeurige, eenmalige alleen als je ze nog niet hebt
export function kiesZegens() {
  const kan_ = Object.keys(ZEGENS).filter(z => !(ZEGENS[z].eenmalig && S.run.zegens[z])),
    uit = [];
  while (uit.length < (geb('bibliotheek') ? 4 : 3) && kan_.length)
    uit.push(kan_.splice(Math.floor(Math.random() * kan_.length), 1)[0]);
  return uit;
}
export function neemZegen(z) {
  S.run.zegens[z] = (S.run.zegens[z] || 0) + 1;
  ZEGENS[z].neem?.(S.run);
  herreken();
  sfx('zegen');
  const sp = G.speler;
  stoot(v3(sp.pos.x, sp.pos.y + 1, sp.pos.z), 24, [K.ZON, K.BUBBLEGUM, K.CREAM], 5, 7);
  ring(sp.pos, 4, K.ZON, 0.5);
}
export function rustUit(d, keuze) {
  d.op = true;
  const sp = G.speler;
  if (keuze === 'genees') {
    genees(sp.stats.maxLeven * 0.6);
    S.run.drank = Math.max(S.run.drank, 2);
    sfx('genees');
  } else stuur('zegenKeuze');
}
// een monster viel in de afgrond
op('monsterGevallen', () => {
  if (!E) return;
  const { x, y, z } = G.speler.pos;
  moment('gevallen', { goud: n => laatVallen(v3(x, y, z), { goud: Math.round(E.m.lvl * n) }) });
});
