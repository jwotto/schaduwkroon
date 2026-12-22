// Het feest in de stad: na het einde van het verhaal speelt de fanfare elke keer als je thuiskomt.

import { K, op, rnd, kies } from './basis.js';
import { G, S } from './staat.js';
import { P } from './plekken.js';
import { hoogte } from './wereld/land.js';
import { stoot, ring, v3 } from './spel/effecten.js';
import { werkers } from './dingen.js';
import { sfx } from './geluid.js';

const KLEUREN = [K.KORAAL, K.ZON, K.BLAUW, K.MINT, K.BUBBLEGUM, K.CREAM];
let tot = 0,
  na = 0;
export function vierFeest(duur = 14) {
  tot = G.tijd + duur;
  na = 0;
  G.feest = true; // de dorpelingen juichen
  sfx('fanfareGroot', { vol: 0.8 });
}
op('stadsfeest', () => vierFeest(40));
op('expeditieEinde', () => {
  if (S.vlaggen.einde) setTimeout(() => !G.kerker && vierFeest(), 900);
});
werkers.push(() => {
  if (!G.feest) return;
  if (G.tijd > tot || G.kerker) return void (G.feest = false);
  if (G.tijd < na) return;
  na = G.tijd + rnd(0.25, 0.7);
  const x = P.dorp[0] + rnd(-16, 16),
    z = P.dorp[1] + rnd(-16, 16),
    p = v3(x, hoogte(x, z) + rnd(8, 14), z);
  stoot(p, 26, [kies(KLEUREN), kies(KLEUREN), K.CREAM], 9, 5, 1.4, 0.5);
  if (Math.random() < 0.3) ring(v3(x, hoogte(x, z), z), 4, kies(KLEUREN), 0.6);
  if (Math.random() < 0.4) sfx('vuurwerk', { vol: 0.35, toon: rnd(-4, 6) });
});
