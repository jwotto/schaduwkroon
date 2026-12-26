// Alles wat Botto aan de lijsten van het spel toevoegt. Staat hij uit, dan bestaat dit allemaal niet.
import { K, op, stuur, zetErbij } from '../basis.js';
import { P } from '../plekken.js';
import { G } from '../staat.js';
import { ding } from '../dingen.js';
import { getal } from '../spel/effecten.js';
import { tekenErbij } from '../buitplaatjes.js';
import { sfx } from '../geluid.js';
import { meldActie } from '../invoer.js';
import { E } from '../expeditie/stand.js';
import { TALENTEN } from '../inhoud/klassen/index.js';
import { ZEGENS } from '../inhoud/zegens.js';
import { STERREN } from '../inhoud/sterren.js';
import { RELIKWIE } from '../inhoud/relikwieen.js';
import { SPUL } from '../inhoud/spullen.js';
import { GEBOUWEN, GEBOUWD } from '../inhoud/gebouwen.js';
import { DOELEN } from '../inhoud/doelen.js';
import { RAPERS } from '../inhoud/rapers.js';
import { VONDSTEN } from '../inhoud/vondsten.js';
import { KAMERS } from '../inhoud/kamers/index.js';
import { VOORWERPEN } from '../inhoud/voorwerpen/index.js';
import { RECEPTEN, KNAP } from '../inhoud/ambachten.js';
import { BEWONERS } from '../inhoud/bewoners.js';
import { GRAPTEKST } from '../inhoud/uitrusting.js';
import { NEER } from '../ui/schermen/expeditie.js';
import { DRANKWINKEL, CURIOSA } from '../ui/winkel.js';
import { KAMERS_MET_BOTTO, DOELEN_MET_BOTTO, VOORWERPEN_MET_BOTTO } from './kamers.js';
import { B, bottoLekkers, vindGeheugen } from './groei.js';
import { GEHEUGEN } from './verhaal.js';
import { geefBanaan } from './praten.js';

const bij = (dx, dz) => [P.dorp[0] + dx, P.dorp[1] + dz];

// ------------------------------------------------------------------ knoppen
meldActie({ id: 'quests', naam: 'Botto-scherm', toets: 'KeyL', blijft: true });
meldActie({ id: 'praat', naam: 'Typen tegen Botto', toets: 'Enter', blijft: true });
meldActie({ id: 'bottoStand', naam: 'Botto: houding wisselen', toets: 'KeyB', pad: { oud: 'b14' } });
meldActie({ id: 'bottoVolg', naam: 'Botto: volgen of wachten' });
meldActie({ id: 'markeer', naam: 'Botto: markeer vijand', toets: 'KeyG' });

// ------------------------------------------------------------------ skills die via hem werken
TALENTEN.m_geleid.meester = 'Via Botto springt hij weer helemaal opnieuw.';
TALENTEN.k_muur.meester = 'Botto krijgt hetzelfde schild.';

// ------------------------------------------------------------------ in de kerker
zetErbij(KAMERS, KAMERS_MET_BOTTO, 'valbrug');
zetErbij(DOELEN, DOELEN_MET_BOTTO, 'ontsnap');
zetErbij(VOORWERPEN, VOORWERPEN_MET_BOTTO);
for (const { plaatjes } of Object.values(VOORWERPEN_MET_BOTTO)) if (plaatjes) tekenErbij(plaatjes);
zetErbij(RAPERS, {
  // een schroefje: Botto wordt er wijzer van
  schroef: {
    pak() {
      sfx('munt', { toon: 5 });
      getal(G.speler.pos, 'schroef voor Botto', 'makker');
      bottoLekkers(3);
    },
  },
  // een geheugenkaart van Botto
  geheugen: { pak: vindGeheugen },
});
VONDSTEN.unshift(
  {
    wat: 'geheugen',
    kans: 0.14,
    mag: () => B().geheugen < GEHEUGEN.length && !E.rapers.some(r => r.wat === 'geheugen'), // hooguit één per kerker
  },
  { wat: 'schroef', kans: 0.25 },
);
zetErbij(ZEGENS, {
  botto: { naam: 'Botto op dreef', tekst: 'Botto schiet veel harder.', icoon: 'robot', per: { bottoSchade: 0.6 } },
});
zetErbij(STERREN, {
  botto: { naam: 'Botto dubbelop', icoon: 'robot', tekst: 'Botto schiet er elke keer een straal bij.', per: { bottoSchoten: 1 } },
});

// ------------------------------------------------------------------ spullen en de stad
zetErbij(
  RELIKWIE,
  {
    hanger: {
      plek: 'amulet',
      naam: 'Hanger van Botto',
      kl: '#0061e0',
      tekst: 'Botto schiet 40% harder en staat twee keer zo snel weer op.',
      per: { bottoSchade: 0.4, bottoOpstaan: 1 },
    },
  },
  'klaver',
);
zetErbij(
  SPUL,
  {
    banaan: {
      naam: 'Verse banaan',
      tekst: 'Voor Botto. Hij staat meteen weer op en geneest helemaal.',
      prijs: 20,
      gebruik: geefBanaan,
      icoon: 'banaan',
      kl: '#fff069',
    },
  },
  'rol',
);
DRANKWINKEL.push('banaan');
CURIOSA.unshift('banaan');
RECEPTEN.bananenbrood = [
  'Bananenbrood',
  { banaan: 2, tarwe: 2 },
  { botto: 1, krit: 1 },
  3,
  'Botto eet niet. Hij kijkt er wel graag naar.',
];
zetErbij(
  GEBOUWEN,
  {
    werkplaats: [
      'Werkplaats van Botto',
      null,
      bij(-17, -22),
      K.ZON,
      'Botto schiet 10% harder per niveau.',
      ['hout', 'steen', 'ijzer', 'glas', 'kristal'],
    ],
  },
  'oefenveld',
);

op('stadStaat', () =>
  ding({
    id: 'werkbank',
    x: GEBOUWEN.werkplaats[2][0] + 2.4,
    z: GEBOUWEN.werkplaats[2][1] + 0.5,
    r: 2.6,
    tekst: 'Werkplaats: sleutel aan Botto',
    als: () => !G.kerker,
    doe: () => stuur('bottoScherm'),
  }),
);

// ------------------------------------------------------------------ wat anderen over hem zeggen
BEWONERS.jaimy.praat.splice(1, 0, 'Botto, niet aan de blaasbalg zitten.');
BEWONERS.wachter.praat.push('Als je neergaat, sleept Botto je terug. Ik help met kijken.');
BEWONERS.mees.praat.push('Botto woonde hier vroeger! Hij weet het alleen niet meer. Ik heb het hem al zes keer verteld.');
BEWONERS.mo1.praat[0] = 'Ringen, rollen, bananen voor je robot. Mo heeft alles.';
GRAPTEKST.splice(2, 0, 'Botto vindt dit een prima keuze.');
GEBOUWD.splice(2, 0, 'Botto heeft geholpen. Daarom staat het een beetje scheef.');
KNAP.splice(1, 0, 'Botto klapt. Met één hand.');
NEER.push('Botto heeft je naar huis gesleept. Hij klaagt over zijn rug.', 'Volgens Botto ging het "tot op zekere hoogte" goed.');
