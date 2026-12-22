// Wat je opraapt door eroverheen te lopen. Eén blok per soort: plaatje en maat (mogen weg: dan is het een kratje), en pak() als je het hebt.
import { rnd, stuur } from '../basis.js';
import { G, S, som } from '../staat.js';
import { genees } from '../spel/schade.js';
import { getal } from '../spel/effecten.js';
import { sfx } from '../geluid.js';
import { E, geefStof, klaarDoel } from '../expeditie/stand.js';

const stofRaper = naam => ({
  pak() {
    sfx('munt', { toon: -3 });
    geefStof(naam, 1);
  },
});
export const RAPERS = {
  hart: {
    plaatje: 'hart',
    pak() {
      genees(G.speler.stats.maxLeven * 0.06);
      sfx('hart');
    },
  },
  kristal: {
    plaatje: 'kristal',
    maat: 1.3,
    pak() {
      E.kristal++;
      sfx('ontgrendel');
      getal(G.speler.pos, `kristal ${E.kristal}/${E.m.n}`, 'krit');
      stuur('missieTel');
      const eind = E.kamers[E.kamers.length - 1];
      if (E.kristal >= E.m.n && eind.schoon && eind.actief) klaarDoel();
    },
  },
  goud: {
    pak() {
      const g = Math.round(E.m.lvl * rnd(6, 12) * (1 + som('goud')));
      S.goud += g;
      S.run.goud += g;
      sfx('munt');
      getal(G.speler.pos, '+' + g + ' goud', 'genees');
    },
  },
  // de grondstof van deze wereld
  stof: {
    pak() {
      sfx('munt', { toon: -3 });
      geefStof(E.c.W.stof, 1 + Math.floor(Math.random() * 2));
    },
  },
  hout: stofRaper('hout'),
  steen: stofRaper('steen'),
  // een schroefje: Botto wordt er wijzer van
  schroef: {
    pak() {
      sfx('munt', { toon: 5 });
      getal(G.speler.pos, 'schroef voor Botto', 'botto');
      stuur('bottoLekkers', 3);
    },
  },
  // een geheugenkaart van Botto
  geheugen: { pak: () => stuur('geheugenkaart') },
};
