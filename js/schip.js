// Het luchtschip boven de stad (inhoud/luchtschip.js): bouwen en laten zweven.

import { K, stuur, op } from './basis.js';
import { P } from './plekken.js';
import { scene } from './render.js';
import { G, S, bewaar } from './staat.js';
import { hoogte } from './wereld/land.js';
import { plaatjeIn, tekenErbij } from './buitplaatjes.js';
import { werkers } from './dingen.js';
import { betaal } from './stad.js';
import { SCHIP } from './inhoud/luchtschip.js';
import { stoot, v3 } from './spel/effecten.js';
import { sfx } from './geluid.js';

// één plaatje per bouwstap, met alles wat er dan al aan zit
tekenErbij(
  Object.fromEntries(
    SCHIP.map((_, n) => [
      'schip_' + (n + 1),
      t => {
        t.g.translate(0, 6);
        t.g.scale(0.95, 0.95);
        for (const i of [2, 3, 0, 1, 4]) if (i <= n) SCHIP[i].teken(t);
      },
    ]),
  ),
);
const PLEK = [P.dorp[0] + 25, P.dorp[1] - 27],
  HOOG = 15,
  MAAT = 19;
let sp = null;
export const schipStap = () => S.stad.schip || 0;
export const heeftSchip = () => schipStap() >= SCHIP.length;
function zetNeer() {
  if (sp) scene.remove(sp);
  sp = schipStap() ? plaatjeIn(scene, 'schip_' + schipStap(), PLEK[0], hoogte(...PLEK) + HOOG, PLEK[1], MAAT, 4) : null;
}
export function bouwSchip() {
  const stap = SCHIP[schipStap()];
  if (!stap || !betaal(stap.prijs)) return false;
  S.stad.schip = schipStap() + 1;
  zetNeer();
  for (let i = 0; i < 3; i++)
    stoot(v3(PLEK[0] + (i - 1) * 5, hoogte(...PLEK) + HOOG + 5, PLEK[1]), 30, [K.ZON, K.CREAM, K.KORAAL], 9, 6, 1.6);
  sfx('bouw');
  stuur('schud', 0.3);
  stuur('stats');
  bewaar();
  stuur('banier', stap.naam.toUpperCase(), stap.geeft, 5.5);
  if (heeftSchip()) stuur('stadsfeest');
  return true;
}
export const richtSchipIn = zetNeer;
werkers.push(() => {
  if (sp && !G.kerker) sp.position.y = hoogte(...PLEK) + HOOG + Math.sin(G.tijd * 0.6) * 0.9;
});
op('eilandGroeit', () => S && zetNeer());
