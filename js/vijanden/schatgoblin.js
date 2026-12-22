// De schatgoblin die af en toe langsrent.

import { K, rnd, stuur } from '../basis.js';
import { hoogte, steilheid } from '../wereld/land.js';
import { G, S } from '../staat.js';
import { stoot, v3 } from '../spel/effecten.js';
import { sfx } from '../geluid.js';
import { maakVijand } from './maken.js';

let schatT = 150;
export function werkSchat(dt) {
  // af en toe duikt er een schatgoblin op
  const sp = G.speler;
  if (G.kerker || sp.dood || sp.gevecht > 0 || S.level < 2) return;
  schatT -= dt;
  if (schatT > 0) return;
  schatT = rnd(200, 330);
  const a = G.cam.yaw + rnd(-0.6, 0.6),
    x = sp.pos.x + Math.sin(a) * 16,
    z = sp.pos.z + Math.cos(a) * 16;
  if (hoogte(x, z) < 1 || steilheid(x, z) > 0.8) {
    schatT = 20;
    return;
  }
  const v = maakVijand('goblin', x, z, S.level, {
    schat: true,
    schatT: 26,
    naam: 'Schatgoblin',
    elite: true,
    hpF: 1.6,
    schaal: 1.15,
  });
  v.staat = 'jaag';
  stoot(v3(x, v.pos.y + 1, z), 20, K.ZON, 5, 6);
  sfx('munt', { toon: 7 });
  stuur('schatgoblin', v);
}
