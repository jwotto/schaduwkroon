// Het erfstuk smeden en bijhouden (inhoud/erfstuk.js). Het wapen zelf ligt gewoon in je tas of hand, met erfstuk: true.

import { stuur, op } from './basis.js';
import { S, bewaar, krijgItem, geb } from './staat.js';
import { betaal } from './stad.js';
import { maakItem } from './inhoud/uitrusting.js';
import { KLASSEN } from './inhoud/klassen/index.js';
import { WAPENS } from './inhoud/wapens.js';
import { rangVan, erfKost, erfStats } from './inhoud/erfstuk.js';
import { sfx } from './geluid.js';

export const ERF_SMEDERIJ = 2; // vanaf dit niveau van de smederij
export const erfRang = () => S.erfstuk || 0;
export const magErfstuk = () => geb('smederij') >= ERF_SMEDERIJ;
const zoek = () => [...S.tas, ...Object.values(S.aan)].find(it => it?.erfstuk);
// naam, kleur en kracht volgen uit je level, je klasse en de rang
function werkBij(it = S && zoek()) {
  if (!it) return;
  const n = erfRang(),
    r = rangVan(n),
    soort = KLASSEN[S.klasse].wapen;
  Object.assign(it, {
    ilvl: S.level,
    z: 4,
    st: erfStats(S.level, n),
    naam: `${r.naam} ${WAPENS[soort].namen[0].toLowerCase()} (rang ${n})`,
    kl: r.kl,
    kl2: r.kl2,
    gloed: r.gloed,
    prijs: 1,
    tekst: 'Het erfstuk van Barend. Groeit altijd met je mee.',
  });
}
export function smeedErfstuk() {
  if (!magErfstuk() || !betaal(erfKost(erfRang()))) return false;
  S.erfstuk = erfRang() + 1;
  sfx('zwaardRaak');
  sfx('levelOp', { toon: 3 });
  haalErfstuk();
  stuur(
    'banier',
    S.erfstuk === 1 ? 'HET ERFSTUK' : 'ERFSTUK RANG ' + S.erfstuk,
    S.erfstuk === 1 ? 'Dit wapen groeit de rest van je leven met je mee.' : 'Weer 3% sterker.',
    4.5,
  );
  return true;
}
// kwijt of verkocht? Barend heeft er altijd nog een liggen
export function haalErfstuk() {
  let it = zoek();
  if (!it) {
    it = maakItem('wapen', S.level, 4, S.klasse, { naam: 'Erfstuk' });
    it.erfstuk = true;
    delete it.effect;
    werkBij(it);
    krijgItem(it);
  }
  werkBij(it);
  stuur('stats');
  stuur('uiterlijk');
  bewaar();
}
export const heeftErfstuk = () => !!zoek();
op('level', () => {
  if (!S.erfstuk) return;
  werkBij();
  stuur('stats');
});
op('klasse', () => S.erfstuk && werkBij());
