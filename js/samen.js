// Samen spelen: de plek waar een verbinding straks in past. Nu speel je alleen, dan ben jij de gastheer en gaat er niets de lijn op.
//
// Eén speler is de gastheer, de rest is te gast. Zo is het werk verdeeld:
//   ieder zelf      zijn eigen lijf (lopen, vallen, stekels, lava, zijn leven), zijn eigen spullen, buit, skills en spelstand
//   de gastheer     de monsters, wie er wanneer verschijnt, en of het doel gehaald is
// Wat van de een naar de ander moet gaat als bericht: gewone getallen en teksten, nooit een voorwerp uit het spel zelf.
//   'klap'  gast naar gastheer   { nr, d }           ik raakte monster nr voor d
//   'raak'  gastheer naar gast   { n, o, gevolg }    een monster raakt jou, zie raakHeld in spel/schade.js
//   'trek'  gastheer naar gast   { dx, dz }          je wordt een stukje verschoven
// Een nieuw bericht: opBericht('naam', (data, van) => ...) bij de code waar het over gaat, en bericht('naam', data, naar) aan de andere kant.
//
// Een verbinding (een onderdeel in onderdelen.js) hoeft alleen dit te doen:
//   verbind({ gastheer, stuur(wat, data, naar) })   en ontvang(wat, data, van) aanroepen voor alles wat binnenkomt
//   komErbij({ id, naam, look }) en gaWeg(id)       voor de anderen, en hun pos, richting, dood en hp bijwerken
//   een kerker delen: het recept uit E.recept doorsturen, een gast bouwt er met startExpeditie(recept.m, recept) precies dezelfde mee
import { G } from './staat.js';
import { v3 } from './spel/effecten.js';

let lijn = { gastheer: true, stuur() {} };
export const verbind = nieuw => (lijn = nieuw);
export const isGastheer = () => lijn.gastheer;
export const bericht = (wat, data, naar) => lijn.stuur(wat, data, naar);
const doen = {};
export const opBericht = (wat, f) => (doen[wat] = f);
export const ontvang = (wat, data, van) => doen[wat]?.(data, van);

// ------------------------------------------------------------------ wie er in de wereld zijn: jij (G.speler) en je gasten (G.anderen)
export function komErbij({ id, naam, look }) {
  const h = { id, naam, look, pos: v3(), richting: 0, dood: false, hp: 1, rolT: 0 };
  G.anderen.push(h);
  return h;
}
export const gaWeg = id => (G.anderen = G.anderen.filter(h => h.id !== id));
export const helden = () => [G.speler, ...G.anderen];
export const isHeld = p => p === G.speler || G.anderen.includes(p);
// op wie dit monster let: de dichtstbijzijnde die nog staat, en liever wie hij al had zodat hij niet heen en weer blijft kijken
export function prooi(v) {
  if (!G.anderen.length) return G.speler;
  let best = null,
    kortst = Infinity;
  for (const h of helden()) {
    if (h.dood) continue;
    const d = Math.hypot(h.pos.x - v.pos.x, h.pos.z - v.pos.z) * (h === v.prooi ? 0.7 : 1);
    if (d < kortst) {
      kortst = d;
      best = h;
    }
  }
  return (v.prooi = best || G.speler);
}
