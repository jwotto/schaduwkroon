// Neergaan en weer opstaan.

import { KLASSEN } from './inhoud/klassen/index.js';
import { P } from './plekken.js';
import { zetSpeler } from './spel/held.js';
import { inKerker } from './oefenkamer.js';
import { wisVijanden } from './vijanden/maken.js';
import { wisProjectielen } from './spel/projectielen.js';
import { wisGevaren } from './spel/gevaar.js';
import { eindeExpeditie } from './expeditie/afloop.js';
import { laatLos } from './invoer.js';
import { K, kies, stuur, op } from './basis.js';
import { stoot, zuil } from './spel/effecten.js';
import { zeg } from './botto/zeggen.js';
import { LIJN } from './botto/zinnen.js';
import { sfx } from './geluid.js';
import { G, S, T } from './staat.js';
op('spelerNeer', () => {
  const sp = G.speler,
    b = G.botto;
  if (sp.dood) return;
  sp.dood = true;
  sp.kanaal = null;
  sp.span = 0;
  sfx('spelerDood');
  if (T('b_opwek') && !(b.cd.opwek > 0) && !b.neer) {
    b.cd.opwek = 180;
    b.tover = 0.001;
    b.toverSoort = 'niets';
    zeg('Nee nee nee. Opstaan jij!');
    setTimeout(() => {
      sp.dood = false;
      const meester = T('b_opwek') > 1;
      sp.hp = sp.stats.maxLeven * (meester ? 1 : 0.45);
      if (meester) stuur('explosie', sp.pos.clone(), 6, 1.5);
      sp.onkwetsbaar = 2;
      stoot(sp.pos, 30, [K.ZON, K.CREAM], 6, 8);
      zuil(sp.pos, 2, 12, K.ZON, 0.9);
      zuil(sp.pos, 1, 14, K.CREAM, 0.7);
      sfx('opwekken');
    }, 1300);
    return;
  }
  setTimeout(() => zeg(kies(LIJN.dood)), 600);
  if (S.run) {
    setTimeout(() => {
      laatLos();
      eindeExpeditie('neer');
    }, 1900);
    return;
  }
  setTimeout(() => {
    laatLos();
    stuur(
      'spelerNeerScherm',
      G.kerker ? 'Je wordt wakker bij de ingang van de kerker.' : 'Je wordt wakker bij het laatste kampvuur waar je hebt gerust.',
      opstaan,
    );
  }, 1700);
});
function opstaan() {
  const sp = G.speler;
  sp.dood = false;
  sp.hp = sp.stats.maxLeven;
  sp.bron = KLASSEN[S.klasse].bronBegin ?? 100;
  sp.vast = sp.gifT = 0;
  sp.onkwetsbaar = 2;
  sp.gevecht = 0;
  wisGevaren();
  wisProjectielen();
  G.baas = null;
  if (G.kerker) {
    const naam = G.kerker;
    wisVijanden(v => v.hulpje);
    for (const v of G.vijanden) {
      v.staat = 'rust';
      v.hp = v.maxHp;
      v.fase = 0;
      v.aanval = null;
      v.pos.x = v.thuis[0];
      v.pos.z = v.thuis[1];
    }
    inKerker(naam, true);
  } else {
    wisVijanden();
    zetSpeler(P.dorp[0] + 6, P.dorp[1] - 2);
    G.botto.pos.copy(sp.pos);
  }
  if (G.botto.neer) {
    G.botto.neer = false;
    G.botto.hp = G.botto.maxHp;
  }
}
