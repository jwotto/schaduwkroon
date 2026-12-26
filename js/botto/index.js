// Botto als onderdeel (onderdelen.js): hij loopt mee, vecht, geneest en praat. Alles van hem staat in deze map.
//   lijf.js      lopen, schieten, genezen, tekenen in de wereld      groei.js   level, skilltree, band, wensen, geheugen en logboek
//   takken.js    zijn skills        gedrag.js, wensen.js, verhaal.js, zinnen.js   wat je instelt, wat hij wenst, vertelt en roept
//   praten.js    als jij iets typt  zeggen.js  uit zichzelf          weten.js   wat hij van het spel weet
//   beeld.js     zijn vak, ballon en stip   scherm.js   zijn tabblad en skilltree   teken.js   hoe hij eruitziet
//   erbij.js     wat hij aan de lijsten van het spel toevoegt         kamers.js  kamers en doelen waar je hem voor nodig hebt
// Het spel praat met hem via G.makker en deze berichten: spelBegint, makkerWerk, makkerBij, makkerHeel, makkerVrij, makkerPijn, makkerSchild,
// makkerZeg (via zijn ballon, niet te vaak), makkerZegt (meteen), deurenDicht, neergegaan, opwekken (een moment in takken.js).
import { op, kies } from '../basis.js';
import { G, T } from '../staat.js';
import { nam } from '../invoer.js';
import { onderDoel } from '../expeditie/index.js';
import { maakBotto, werkBotto, bottoMerk } from './lijf.js';
import { wensTekst } from './groei.js';
import { zeg } from './zeggen.js';
import { praat, wisselStand, wisselVolg } from './praten.js';
import './erbij.js';
import './beeld.js';
import './scherm.js';

onderDoel.push(wensTekst);
op('spelBegint', maakBotto);
op('getypt', praat);
op('makkerWerk', dt => {
  if (nam('bottoStand')) wisselStand();
  if (nam('bottoVolg')) wisselVolg();
  if (nam('markeer')) {
    if (!T('b_merk')) zeg('Markeren? Dat heb ik nog niet uitgevonden. Misschien zit het ergens in mijn skilltree.');
    else if (G.richt.vijand) {
      bottoMerk(G.richt.vijand);
      zeg('Die daar!');
    }
  }
  werkBotto(dt);
});
op('welkom', nieuw =>
  setTimeout(
    () =>
      zeg(
        nieuw
          ? 'Dit komt me bekend voor. Geen idee waarom. Zullen we bij dat bord kijken? Daar hangen missies.'
          : kies(['Daar zijn we weer. Waar waren we gebleven?', 'Ik was even in slaapstand. Verder?']),
      ),
    nieuw ? 2500 : 2000,
  ),
);
op('nieuweBoom', () => zeg('Ik heb nu een eigen skilltree. Tank, healer of schade. Jij mag kiezen. Of ik.'));
