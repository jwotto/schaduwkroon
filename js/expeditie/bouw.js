// Een expeditie beginnen: de hele kerker neerzetten volgens de plattegrond.

import { wachtKamer } from './keuze.js';
import { toonTot } from './opkomst.js';
import { stuur } from '../basis.js';
import { zetVanger } from '../wereld/botsing.js';
import { G, S, bewaar, geb, som } from '../staat.js';
import { wisVijanden } from '../vijanden/maken.js';
import { zetSpeler, herreken } from '../spel/held.js';
import { wisGevaren } from '../spel/gevaar.js';
import { wisProjectielen } from '../spel/projectielen.js';
import { cameraNu } from '../spel/camera.js';
import { kerkers } from '../oefenkamer.js';
import { sfx } from '../geluid.js';
import { OY, maakRecept, maakContext, kiesRij, planKerker } from './plan.js';
import { DOELEN } from '../inhoud/doelen.js';
import { bouwKamer } from './kamer.js';
import { ontklem } from './vrijleggen.js';
import { tekenKaart } from './kaartje.js';
import { E, zetE } from './stand.js';
import { sluitExpeditie } from './afloop.js';

// een gast bouwt met het recept van de gastheer, anders maak je het zelf
export function startExpeditie(m, recept = maakRecept(m)) {
  if (E) sluitExpeditie();
  const c = maakContext(recept),
    sp = G.speler,
    meshes = [];
  zetE({
    m,
    c,
    recept,
    kamers: [],
    dingen: [],
    meshes,
    werkers: [], // voorwerpen die elk beeldje iets doen (zie werk() in inhoud/voorwerpen.js)
    lava: [],
    potten: [],
    zuilen: [],
    rapers: [],
    kamerNu: -1,
    klaar: false,
    kristal: 0,
    jacht: 0,
    zegels: 0,
    terug: sp.pos.clone(),
    start: G.tijd,
  });
  S.run = {
    m,
    zegens: {},
    buit: {},
    goud: 0,
    drank:
      c.regel('flessen') ??
      Math.max(1, 3 + Math.min(2, Math.floor(S.level / 15)) + som('flessen') + Math.floor(geb('kruidentuin') / 2)),
    begon: S.speeltijd,
    tweede: som('opstaan') > 0,
  };
  if (S.maaltijd) {
    stuur('maaltijdOp', S.maaltijd);
    S.maaltijd = null;
  } // wat je gegeten hebt werkt deze hele expeditie
  zetVanger(meshes);
  const plan = planKerker(c, kiesRij(c, m));
  const kristallen = DOELEN[m.doel].verstop?.(m, plan, c); // de kamers waar een kristal ligt
  plan.forEach((deel, nr) => (deel.soort === 'keuze' ? wachtKamer(deel, nr) : bouwKamer(c, deel, nr, !!kristallen?.has(nr))));
  zetVanger(null);
  ontklem();
  const eerste = E.kamers[0],
    rand = (kant, kies) => kies(...E.kamers.map(k => k[kant]));
  kerkers.expeditie = {
    naam: m.naam,
    lucht: c.kl.lucht,
    kaart: [],
    gebied: {
      minX: rand('minX', Math.min) - 20,
      maxX: rand('maxX', Math.max) + 20,
      minZ: rand('minZ', Math.min) - 20,
      maxZ: rand('maxZ', Math.max) + 20,
    },
    y: OY,
    start: eerste.p(1, 3),
    deuren: [],
    poorten: [],
    zone: m.wereld,
    lvl: m.lvl,
    baas: 'geen',
    tekenKaart,
  };
  G.kerker = 'expeditie';
  G.vastDoel = null;
  G.baas = null;
  wisGevaren();
  wisProjectielen();
  wisVijanden();
  zetSpeler(...eerste.p(4, 3), OY);
  stuur('makkerBij', eerste.p(4, 3)[0] - 1.5, OY, eerste.p(4, 3)[1] + 1.5);
  G.cam.yaw = Math.PI / 2;
  G.cam.pitch = 0.3;
  sp.hp = sp.stats.maxLeven;
  stuur('makkerHeel');
  herreken();
  sp.hp = sp.stats.maxLeven;
  sfx('portaal');
  stuur('kerkerIn', 'expeditie', kerkers.expeditie);
  toonTot(0, true);
  stuur('expeditieStart', m);
  bewaar();
  cameraNu();
  if (som('zegen')) setTimeout(() => stuur('zegenKeuze'), 1200);
}
