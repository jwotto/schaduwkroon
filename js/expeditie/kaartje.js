// Het kaartje van een expeditie: elke kamer als vlak, met een kleur per soort. Waar je al was is licht, wat nog komt donker.
import { TG } from './tegels.js';
import { E } from './stand.js';

const KLEUR = {
  start: '#fffefb',
  gevecht: '#ff5757',
  platform: '#38c789',
  rust: '#fff069',
  schat: '#f9b3d5',
  keuze: '#f9b3d5',
  eind: '#0061e0',
  gang: '#c9d2e3',
  kruispunt: '#ff9a3c',
};
export function tekenKaart(g, sp_, sch) {
  for (const k of E.kamers) {
    g.globalAlpha = k.actief ? 1 : 0.35;
    g.fillStyle = KLEUR[k.soort] || '#fffefb';
    const gang = k.soort === 'gang',
      r_ = gang ? TG * 0.5 : TG,
      x = (k.minX + r_ - sp_.pos.x) * sch,
      z = (k.minZ + r_ - sp_.pos.z) * sch,
      w = (k.maxX - k.minX - 2 * r_) * sch,
      h = (k.maxZ - k.minZ - 2 * r_) * sch;
    if (k.def.bocht) {
      const [ax, az] = k.p(0, k.def.rIn),
        [bx, bz] = k.p(k.def.cOut, k.def.rIn),
        [cx_, cz_] = k.p(k.def.cOut, k.def.uit === 'rechts' ? k.h - 1 : 0);
      g.lineWidth = 3.2 * sch;
      g.strokeStyle = KLEUR.gang;
      g.beginPath();
      g.moveTo((ax - sp_.pos.x) * sch, (az - sp_.pos.z) * sch);
      g.lineTo((bx - sp_.pos.x) * sch, (bz - sp_.pos.z) * sch);
      g.lineTo((cx_ - sp_.pos.x) * sch, (cz_ - sp_.pos.z) * sch);
      g.stroke();
      continue;
    }
    g.fillRect(x, z, w, h);
    if (k.nr === E.kamerNu) {
      g.globalAlpha = 1;
      g.lineWidth = 3;
      g.strokeStyle = '#fffefb';
      g.strokeRect(x, z, w, h);
    }
  }
  g.globalAlpha = 1;
}
