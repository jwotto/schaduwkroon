// De pronkstukken in de stad (inhoud/pronkstukken.js): neerzetten en kopen.

import { K, HEX, stuur } from './basis.js';
import { P } from './plekken.js';
import { S, bewaar } from './staat.js';
import { hoogte } from './wereld/land.js';
import { rondToe } from './wereld/botsing.js';
import { tekenErbij } from './buitplaatjes.js';
import { stadPlaatje } from './stadplaatjes.js';
import { betaal } from './stad.js';
import { PRONKSTUKKEN } from './inhoud/pronkstukken.js';
import { MONSTERS } from './inhoud/monsters/index.js';
import { stoot, v3 } from './spel/effecten.js';
import { sfx } from './geluid.js';

// een monster in steen, op een sokkel met een naambordje
function beeldhouw({ g, vorm, deel }, soort) {
  const doek = () => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 512;
    return [cv, cv.getContext('2d')];
  };
  const [echt, e] = doek(),
    [steen, c] = doek();
  e.scale(2, 2);
  MONSTERS[soort].tekening.teken(e, { loop: 0, adem: 0.2, aanval: 0, pijn: 0, rug: false, lw: 7, fase: 0 });
  // alle kleur eruit, een blauwgrijze waas erover, en dan weer uitsnijden
  c.drawImage(echt, 0, 0);
  c.globalCompositeOperation = 'saturation';
  c.fillStyle = '#808080';
  c.fillRect(0, 0, 512, 512);
  c.globalCompositeOperation = 'soft-light';
  c.fillStyle = '#aab4e0';
  c.fillRect(0, 0, 512, 512);
  c.globalCompositeOperation = 'destination-in';
  c.drawImage(echt, 0, 0);
  vorm(() => g.roundRect(26, 100, 76, 15, 4), '#7b7f99');
  vorm(() => g.roundRect(36, 86, 56, 16, 3), '#a3a8bd');
  deel(() => g.roundRect(48, 90, 32, 8, 2), HEX.ZON, 3);
  g.drawImage(steen, 14, -7, 100, 100);
}
tekenErbij(
  Object.fromEntries(
    Object.entries(PRONKSTUKKEN).map(([id, p]) => ['pronk_' + id, p.beeld ? t => beeldhouw(t, p.beeld) : p.teken]),
  ),
);

function zetNeer(id) {
  const { plek, maat } = PRONKSTUKKEN[id],
    x = P.dorp[0] + plek[0],
    z = P.dorp[1] + plek[1],
    y = hoogte(x, z);
  stadPlaatje('pronk_' + id, x, y, z, maat);
  rondToe(x, z, maat * 0.2, y + maat * 0.6);
  return v3(x, y + 1.5, z);
}
export const heeftPronk = id => !!S.stad.pronk?.[id];
export const magPronk = id => PRONKSTUKKEN[id].als?.(S) ?? true;
export function koopPronk(id) {
  if (heeftPronk(id) || !magPronk(id) || !betaal(PRONKSTUKKEN[id].prijs)) return false;
  (S.stad.pronk ||= {})[id] = true;
  stoot(zetNeer(id), 40, [K.ZON, K.CREAM, K.BUBBLEGUM], 7, 9, 1.3);
  sfx('bouw');
  stuur('schud', 0.2);
  bewaar();
  stuur('banier', PRONKSTUKKEN[id].naam.toUpperCase(), PRONKSTUKKEN[id].tekst, 4.5);
  return true;
}
export function richtPronkIn() {
  for (const id in S.stad.pronk) if (PRONKSTUKKEN[id]) zetNeer(id);
}
