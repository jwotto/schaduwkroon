// Wat er om de eilanden heen zweeft (inhoud/luchten.js): neerzetten als een expeditie begint, laten drijven, en opruimen.
// Alles blijft in een ring om de speler: wat te ver weg raakt komt er aan de andere kant weer in.

import { THREE, scene } from '../render.js';
import { TAU, op, rnd } from '../basis.js';
import { G } from '../staat.js';
import { werkers } from '../dingen.js';
import { buitPlaatje, tekenErbij } from '../buitplaatjes.js';
import { WERELDEN } from '../inhoud/werelden.js';
import { ALTIJD, LUCHTEN, LUCHTPLAATJES } from '../inhoud/luchten.js';
import { E } from './stand.js';

tekenErbij(LUCHTPLAATJES);
let spul = [];
const materiaal = (naam, kl, kl2) =>
  new THREE.SpriteMaterial({ map: buitPlaatje(naam, kl, kl2, null, 2), alphaTest: 0.4, depthWrite: false });
// een nieuwe plek in de ring. rand: aan de kant waar hij vandaan komt drijven
function plek(o, rand, vast) {
  const { pos } = G.speler,
    r = rnd(...o.b.ver),
    a = vast ?? (rand ? o.koers + Math.PI + rnd(-0.9, 0.9) : rnd(TAU));
  o.x = pos.x + Math.sin(a) * (rand ? o.b.ver[1] : r);
  o.z = pos.z + Math.cos(a) * (rand ? o.b.ver[1] : r);
}
export function zetLuchtspul(c, y) {
  ruimLuchtspul();
  const kleur = v => (typeof v === 'function' ? v(c.kl) : v);
  for (const b of c.kl.spul ? LUCHTEN[c.kl.spul] : [...ALTIJD, ...(LUCHTEN[WERELDEN[c.m.wereld].id] || [])])
    for (let i = 0; i < b.n; i++) {
      const beelden = [b.plaatje, b.flap].filter(Boolean).map(naam => materiaal(naam, kleur(b.kl), kleur(b.kl2))),
        sp = new THREE.Sprite(beelden[0]),
        maat = rnd(...b.maat),
        o = { b, sp, beelden, maat, y: y + rnd(...b.hoog), koers: rnd(TAU), f: rnd(TAU) };
      sp.scale.setScalar(maat);
      sp.renderOrder = -2; // altijd achter de eilanden
      plek(o, false, b.snel ? undefined : ((i + rnd(0.2, 0.8)) / b.n) * TAU);
      scene.add(sp);
      spul.push(o);
    }
}
export function ruimLuchtspul() {
  for (const o of spul) {
    scene.remove(o.sp);
    for (const m of o.beelden) m.dispose();
  }
  spul = [];
}
werkers.push(dt => {
  if (!E || !spul.length) return;
  const { pos } = G.speler;
  for (const o of spul) {
    const { b, sp } = o;
    o.x += Math.sin(o.koers) * b.snel * dt;
    o.z += Math.cos(o.koers) * b.snel * dt;
    const d = Math.hypot(o.x - pos.x, o.z - pos.z);
    if (d > b.ver[1] * 1.15) plek(o, true);
    else if (d < b.ver[0]) {
      // te dichtbij: schuift om je heen in plaats van over je eiland
      o.x = pos.x + ((o.x - pos.x) / (d || 1)) * b.ver[0];
      o.z = pos.z + ((o.z - pos.z) / (d || 1)) * b.ver[0];
    }
    sp.position.set(o.x, o.y + (b.vlieg ? Math.sin(G.tijd * 0.7 + o.f) * o.maat * 0.12 : 0), o.z);
    if (b.flap) sp.material = o.beelden[Math.floor(G.tijd * 5 + o.f) % 2];
  }
});
op('expeditieStart', () => zetLuchtspul(E.c, E.kamers[0].y));
