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
import { stuur, op } from './basis.js';
import { moment } from './spel/schade.js';
import { sfx } from './geluid.js';
import { G, S } from './staat.js';

op('spelerNeer', () => {
  const sp = G.speler;
  if (sp.dood) return;
  sp.dood = true;
  sp.kanaal = null;
  sp.span = 0;
  sfx('spelerDood');
  if (moment('opwekken', {}).ja) return; // iemand zet je weer overeind
  stuur('neergegaan');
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
    stuur('makkerBij', ...sp.pos);
  }
  stuur('makkerHeel');
}
