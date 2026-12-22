// Het einde van het verhaal: de fanfare speelt weer.

import { S, bewaar } from '../../staat.js';
import { stuur, op } from '../../basis.js';
import { toon, kaartEl, sluit } from '../scherm.js';
import { svg } from '../iconen.js';
import { aantalBewoners } from '../../stad.js';
import { sfx } from '../../geluid.js';

const BLADEN = [
  () => [
    'roep',
    'HET IS VRIJDAG',
    'De laatste klap galmt nog na. Koning Brombeer gaat zitten, zet zijn kroon af en haalt de doppen uit zijn oren. Voor het eerst in jaren hoort hij de fanfare. Helemaal.',
  ],
  () => [
    'hart',
    'EIGENLIJK BEST MOOI',
    'Hij luistert drie nummers lang. Dan zegt hij dat de tuba een halve toon te laag zit. Hij mag meedoen, als hij op de trom slaat. Zacht.',
  ],
  () => [
    'schild',
    'DOBBER IS HEEL',
    `De vijf platen zitten weer op hun plek. ${S.naam} en Botto staan bij de put, met ${aantalBewoners()} bewoners om zich heen. Niemand is stil.`,
  ],
  () => [
    'ster',
    'EN NU?',
    `Dobber zwemt door. Er zijn nog kerkers genoeg, en steeds zwaardere. Je deed er ${Math.max(1, Math.round((S.speeltijd || 0) / 3600))} uur en ${S.expedities || 1} expedities over. Vanaf nu speelt de fanfare elke keer als je thuiskomt.`,
  ],
];
op('eindeVerhaal', () => {
  let nr = 0;
  const k = kaartEl('smal verhaal');
  toon('einde', k, { vast: true });
  sfx('fanfareGroot');
  const teken = () => {
    const [icoon, kop, tekst] = BLADEN[nr]();
    k.innerHTML = `<div class="eindplaat">${svg(icoon)}</div><h1>${kop}</h1><p>${tekst}</p><div class="rij"><button class="knop" data-eerst>${nr < BLADEN.length - 1 ? 'Verder' : 'Naar huis'}</button></div>`;
    k.querySelector('.knop').onclick = () => {
      sfx('klik');
      if (++nr < BLADEN.length) return teken();
      sluit(true);
      bewaar();
      stuur('stadsfeest');
    };
  };
  teken();
});
