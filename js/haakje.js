// Haakjes om te testen (en om vals te spelen): window.__spel. tik is één stap van het spel.
import { gevaren, golven, inGevaar } from './spel/gevaar.js';
import { maakVijand } from './vijanden/maken.js';
import { expeditie } from './expeditie/stand.js';
import { stuur } from './basis.js';
import { maakItem, maakUniek } from './inhoud/uitrusting.js';
import { MAX_LEVEL } from './inhoud/niveaus.js';
import { zetSpeler, herreken } from './spel/held.js';
import { I, leesInvoer, wisKijk } from './invoer.js';
import { camera, renderer, scene, fps } from './render.js';
import { P } from './plekken.js';
import { kerkers, inKerker, uitKerker } from './oefenkamer.js';
import { G, S, inTas } from './staat.js';
export function maakHaakje(tik) {
  window.__spel = {
    G,
    get S() {
      return S;
    },
    kerkers,
    P,
    camera,
    I,
    renderer,
    scene,
    naar(x, z, y) {
      zetSpeler(x, z, y);
      stuur('makkerBij', ...G.speler.pos);
    },
    plek(naam) {
      this.naar(P[naam][0] + 3, P[naam][1] + 3);
    },
    level(n) {
      S.level = Math.min(n, MAX_LEVEL);
      S.xp = 0;
      herreken();
      G.speler.hp = G.speler.stats.maxLeven;
    },
    uitrusten(z = 1) {
      for (const s of ['wapen', 'hoofd', 'schouders', 'borst', 'handen', 'benen', 'voeten', 'ring'])
        S.aan[s] = maakItem(s, S.level, z, S.klasse);
      stuur('stats');
      stuur('uiterlijk');
    },
    goud(n) {
      S.goud += n;
    },
    expeditie,
    missie(o = {}) {
      stuur('missiebord');
    },
    onsterfelijk(aan = true) {
      G.speler.onkwetsbaar = aan ? 1e9 : 0;
    },
    vijand(soort, lvl) {
      const sp = G.speler;
      return maakVijand(soort, sp.pos.x + Math.sin(G.cam.yaw) * 10, sp.pos.z + Math.cos(G.cam.yaw) * 10, lvl || S.level, {
        y: sp.pos.y + 2,
      });
    },
    sim(sec, dt = 1 / 30) {
      for (let t = 0; t < sec; t += dt) {
        leesInvoer(dt);
        tik(dt);
        wisKijk();
      }
    },
    kerker(naam) {
      inKerker(naam);
    },
    uit() {
      uitKerker();
    },
    fps,
    geef(u) {
      inTas(maakUniek(u, S.klasse));
    },
  };
}
window.__gevaren = () => gevaren;
window.__golven = () => golven;
window.__inGevaar = inGevaar;
