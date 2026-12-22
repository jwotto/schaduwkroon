// Een bevrijd monster dat met je meevecht. Het zit eerst in een kooi in een gevechtskamer;
// maak je die open, dan loopt het de rest van de expeditie met je mee en slaat het op wat jou aanvalt.
import { MONSTERS } from './inhoud/monsters/index.js';
import { scene } from './render.js';
import { naarHoek } from './basis.js';
import { G } from './staat.js';
import { vijandLeven } from './inhoud/niveaus.js';
import { maakVijand } from './vijanden/maken.js';
import { tekenVijand } from './vijanden/beeld.js';
import { botstMuur, grond, vrijePlek } from './wereld/botsing.js';
import { schadeVijand } from './spel/schade.js';
import { getal, v3 } from './spel/effecten.js';
import { werkers } from './dingen.js';
import { sfx } from './geluid.js';

export const maatjes = [];
const MINT = 0x9ff0c4;

// kies een soort die kan lopen (een vliegend monster past niet in een kooi)
export const maatjeSoort = (lijst, n) => {
  const kan = lijst.filter(s => MONSTERS[s] && !MONSTERS[s].vlieg);
  return kan.length ? kan[n % kan.length] : null;
};

export function maakMaatje(soort, x, z, lvl, o = {}) {
  const v = maakVijand(soort, x, z, lvl, o),
    i = G.vijanden.indexOf(v);
  if (i >= 0) G.vijanden.splice(i, 1); // geen vijand: jouw aanvallen en de kamertelling slaan hem over
  Object.assign(v, { maatje: true, vast: true, staat: 'rust', slagT: 0, kracht: vijandLeven(lvl) * 0.16 });
  maatjes.push(v);
  return v;
}
export function laatVrij(v) {
  v.vast = false;
  v.staat = 'jaag';
  v.popT = 0.16;
  sfx('maatje');
  getal(v3(v.pos.x, v.pos.y + v.h + 0.4, v.pos.z), 'VRIEND!', 'krit');
}
export function wisMaatjes() {
  for (const v of maatjes) {
    v.weg = true;
    scene.remove(v.sp, v.schaduw);
    v.sp.material.dispose();
  }
  maatjes.length = 0;
}

const telt = w => !(w.dood || w.weg || w.onder || w.hangt || w.def.dier || w.def.pop);
function stap(v, h, afstand) {
  for (const dh of [0, 0.8, -0.8, 1.5, -1.5]) {
    // recht erop af, anders schuin langs het obstakel
    const nx = v.pos.x + Math.sin(h + dh) * afstand,
      nz = v.pos.z + Math.cos(h + dh) * afstand;
    if (botstMuur(nx, nz, v.pos.y, 0.5)) continue;
    const gy = grond(nx, nz, v.pos.y, 0.9).y;
    if (gy < v.pos.y - 2.5) continue; // niet de afgrond in
    v.pos.x = nx;
    v.pos.z = nz;
    v.pos.y = gy;
    return true;
  }
  return false;
}
function werk(dt) {
  if (!maatjes.length) return;
  const sp = G.speler;
  for (const v of maatjes) {
    let loopt = false;
    if (!v.vast) {
      if (Math.hypot(sp.pos.x - v.pos.x, sp.pos.z - v.pos.z) > 26 || Math.abs(sp.pos.y - v.pos.y) > 7) {
        // te ver achter: hij duikt naast je op
        const p = vrijePlek(sp.pos.x + 1.6, sp.pos.z + 1.6, sp.pos.y, 0.6, 1.6, 5);
        if (p) {
          v.pos.set(p[0], grond(p[0], p[1], sp.pos.y + 1, 1.5).y, p[1]);
          v.popT = 0.16;
          v.aanval = null;
        }
      }
      let doel = null,
        best = 22;
      for (const w of G.vijanden) {
        if (!telt(w) || Math.abs(w.pos.y - (w.def.vlieg || 0) - v.pos.y) > 3) continue;
        const d = Math.hypot(w.pos.x - v.pos.x, w.pos.z - v.pos.z);
        if (d < best) {
          best = d;
          doel = w;
        }
      }
      const naar = doel ? doel.pos : sp.pos,
        d = Math.hypot(naar.x - v.pos.x, naar.z - v.pos.z),
        h = Math.atan2(naar.x - v.pos.x, naar.z - v.pos.z);
      const bereik = doel ? v.def.r * v.schaal + doel.def.r * doel.schaal + 0.9 : 3.5;
      v.slagT -= dt;
      if (v.aanval) {
        const a = v.aanval;
        a.t += dt;
        if (!a.raak && a.t >= 0.3) {
          a.raak = true;
          if (telt(a.doel)) {
            schadeVijand(a.doel, v.kracht, { vast: true });
            sfx('maatjeSlag');
          }
        }
        if (a.t > 0.6) {
          v.aanval = null;
          v.staat = 'jaag';
          v.slagT = 0.7;
        }
      } else if (d > bereik) {
        v.richting = naarHoek(v.richting, h, dt * 9);
        loopt = stap(v, h, v.def.snel * 1.15 * dt);
      } else if (doel) {
        v.richting = h;
        if (v.slagT <= 0) {
          v.aanval = { t: 0, a: { wind: 0.3 }, doel };
          v.staat = 'aanval';
        }
      }
    }
    tekenVijand(v, dt, loopt);
    v.sp.material.color.setHex(MINT); // mintgroen: zo zie je meteen dat hij bij jou hoort
  }
}
werkers.push(werk);
