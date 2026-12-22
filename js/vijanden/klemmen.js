// De klemmen die de jager legt.

import { op } from '../basis.js';
import { G } from '../staat.js';
import { gevaar, inGevaar } from '../spel/gevaar.js';
import { schadeVijand } from '../spel/schade.js';
import { sfx } from '../geluid.js';

// valstrik van de boogschutter
const klemmen = [];
op('klem', pos => {
  const g = gevaar({ van: 'speler', vorm: 'cirkel', x: pos.x, z: pos.z, y: pos.y, r: 1.6, wind: 0.3, blijf: 12 });
  klemmen.push(g);
});
export function werkKlemmen() {
  for (let i = klemmen.length - 1; i >= 0; i--) {
    const g = klemmen[i];
    if (g.weg || g.t > g.wind + g.blijf) {
      klemmen.splice(i, 1);
      continue;
    }
    if (!g.gedaan) continue;
    for (const v of G.vijanden)
      if (!v.dood && !v.def.dier && !v.def.pop && inGevaar(g, v.pos.x, v.pos.z, v.def.r)) {
        if (v.def.baas) v.traag = 3;
        else v.verdoofd = 3;
        schadeVijand(v, G.speler.stats.aanval * 0.8);
        sfx('val');
        g.weg = true;
        klemmen.splice(i, 1);
        break;
      }
  }
}
