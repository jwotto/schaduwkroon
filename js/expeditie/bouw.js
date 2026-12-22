// Een expeditie beginnen: de hele kerker neerzetten volgens de plattegrond.

import { stuur } from '../basis.js';
import { bouwLos } from '../wereld/stukken.js';
import { zetVanger } from '../wereld/botsing.js';
import { G, S, T, bewaar, geb } from '../staat.js';
import { wisVijanden } from '../vijanden/maken.js';
import { zetSpeler, herreken } from '../spel/held.js';
import { wisGevaren } from '../spel/gevaar.js';
import { wisProjectielen } from '../spel/projectielen.js';
import { cameraNu } from '../spel/camera.js';
import { kerkers } from '../oefenkamer.js';
import { sfx } from '../geluid.js';
import { OY, maakContext, kiesRij, planKerker } from './plan.js';
import { DOELEN } from '../inhoud/doelen.js';
import { bouwKamer } from './kamer.js';
import { ontklem } from './vrijleggen.js';
import { tekenKaart } from './kaartje.js';
import { E, zetE } from './stand.js';
import { sluitExpeditie } from './afloop.js';

export function startExpeditie(m) {
  if (E) sluitExpeditie();
  const c = maakContext(m),
    sp = G.speler,
    meshes = [];
  zetE({
    m,
    c,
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
    drank: Math.max(
      1,
      3 +
        T('a_fles') +
        Math.floor(geb('kruidentuin') / 2) +
        (S.meubels?.kroonluchter ? 1 : 0) -
        (sp.stats.effecten.vloek?.dorst || 0),
    ),
    begon: S.speeltijd,
    tweede: !!T('a_tweede'),
  };
  if (c.eigen('droog')) S.run.drank = 1;
  if (c.eigen('broos')) S.run.broos = true;
  if (S.maaltijd) {
    stuur('maaltijdOp', S.maaltijd);
    S.maaltijd = null;
  } // wat je gegeten hebt werkt deze hele expeditie
  zetVanger(meshes);
  const plan = planKerker(c, kiesRij(c, m));
  const kristallen = DOELEN[m.doel].verstop?.(m, plan, c); // de kamers waar een kristal ligt
  plan.forEach((deel, nr) => bouwKamer(c, deel, nr, !!kristallen?.has(nr)));
  bouwLos();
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
  zetSpeler(...eerste.p(3, 3), OY);
  G.botto.pos.set(eerste.p(3, 3)[0] - 1.5, OY, eerste.p(3, 3)[1] + 1.5);
  G.cam.yaw = Math.PI / 2;
  G.cam.pitch = 0.3;
  sp.hp = sp.stats.maxLeven;
  if (G.botto.neer) {
    G.botto.neer = false;
    G.botto.hp = G.botto.maxHp;
  }
  herreken();
  sp.hp = sp.stats.maxLeven;
  sfx('portaal');
  stuur('kerkerIn', 'expeditie', kerkers.expeditie);
  stuur('expeditieStart', m);
  bewaar();
  cameraNu();
  if (T('a_zegen')) setTimeout(() => stuur('zegenKeuze'), 1200);
}
