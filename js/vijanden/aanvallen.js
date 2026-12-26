// Een aanval van een monster van begin tot eind. Wat elke soort doet staat in js/inhoud/aanvallen.js.

import { rnd } from '../basis.js';
import { G } from '../staat.js';
import { gevaar, inGevaar } from '../spel/gevaar.js';
import { raakHeld } from '../spel/schade.js';
import { helden, isHeld } from '../samen.js';
import { doelVan, schadeVan, voorspel, slimheidVan } from './denken.js';
import { monsterStem } from './stem.js';

import { AANVALLEN } from '../inhoud/aanvallen.js';

export function begin(v, a) {
  if (Math.random() < 0.35) monsterStem(v, 0.3, 2); // af en toe een kreet bij een aanval
  const doel = doelVan(v),
    sp = doel.pos,
    eigenY = v.pos.y - (v.def.vlieg || 0);
  // slim mikken: een deel van de aanvallen (een op de acht op gevaar 1, de helft vanaf gevaar 5, bazen en kampioenen vaker) komt neer waar je naartoe loopt, niet waar je nu staat.
  // Rondjes om een monster rennen is dus niet meer veilig; stilstaan of omkeren op het goede moment wel.
  const slim = !G.domAI && isHeld(doel) && Math.random() < (v.def.baas ? 0.6 : slimheidVan(v) * 0.6); // hoe gevaarlijker de missie, hoe vaker
  const mik = t => {
    if (!slim) return sp;
    const [lx, lz] = voorspel(doel, t, 0.85);
    return { x: sp.x + lx, y: sp.y, z: sp.z + lz };
  };
  const naar = t => {
      const m = mik(t);
      return Math.atan2(m.x - v.pos.x, m.z - v.pos.z);
    },
    h = naar(a.wind * 0.7);
  v.staat = 'aanval';
  v.aanval = { a, t: 0, klaar: a.wind + 0.45 };
  v.richting = h;
  v.cd[a.t + (a.naam || '')] = a.cd * 0.78 * rnd(0.85, 1.15) * (v.fase ? 0.8 : 1);
  v.gevaren = [];
  const waarschuw = o => {
    const g = gevaar({ van: 'vijand', y0: eigenY, ...o });
    v.gevaren.push(g);
    return g;
  };
  const plasSoort =
    { gifplas: 'gif', vuurbal: 'vuur', hellevuur: 'vuur', schaduwkolk: 'schaduw' }[a.naam] ||
    (v.soort === 'slijm' ? 'gif' : 'vuur');
  const plas = () => {
    if (!a.plas) return {};
    return {
      blijf: a.plas,
      plas: plasSoort,
      tik: gg => {
        for (const h of helden())
          if (inGevaar(gg, h.pos.x, h.pos.z) && Math.abs(h.pos.y - gg.rand.position.y) < 2.5)
            raakHeld(h, schadeVan(v, a) * 0.22, { lvl: v.lvl, ver: true });
      },
    };
  };
  AANVALLEN[a.t].begin(v, a, { sp, eigenY, mik, h, waarschuw, plas, plasSoort });
}
export function werkAanval(v, dt) {
  const A = v.aanval,
    a = A.a,
    soort = AANVALLEN[a.t];
  A.t += dt;
  if (A.t < a.wind) soort.mik?.(v, a, A, dt);
  if (!A.gevuurd && A.t >= a.wind) {
    A.gevuurd = true;
    const doel = doelVan(v);
    soort.vuur?.(v, a, { doel, sp: doel.pos, hoogY: v.pos.y + v.def.hoog * v.schaal * 0.6 });
  }
  soort.werk?.(v, a, A, dt);
  if (A.t >= A.klaar) {
    v.staat = 'jaag';
    v.aanval = null;
    v.t = 0;
    // een baas rijgt klappen aan elkaar: na een mep volgt soms meteen de volgende, vaker naarmate hij bozer is
    if (
      v.def.baas &&
      !G.domAI &&
      a.t === 'mep' &&
      !a.rond &&
      Math.random() < 0.3 + 0.2 * v.fase &&
      (v.combo = (v.combo || 0) + 1) <= 1 + v.fase
    ) {
      v.t = 0.36;
      v.cd['mep' + (a.naam || '')] = 0;
    } else v.combo = 0;
  }
}
