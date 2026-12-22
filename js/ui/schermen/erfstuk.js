// Het erfstuk bij Barend de smid.

import { S } from '../../staat.js';
import { stuur, op } from '../../basis.js';
import { el, toon, kaartEl } from '../scherm.js';
import { svg } from '../iconen.js';
import { kanBetalen } from '../../stad.js';
import { erfRang, magErfstuk, smeedErfstuk, haalErfstuk, heeftErfstuk, ERF_SMEDERIJ } from '../../erfstuk.js';
import { erfKost, erfStats, RANGEN } from '../../inhoud/erfstuk.js';
import { sfx } from '../../geluid.js';
import { voorraadRij, prijs } from './onderdelen.js';

op('erfstukScherm', () => {
  const n = erfRang(),
    kost = erfKost(n),
    volgende = RANGEN.find(r => r.vanaf > n),
    k = kaartEl(
      'smal',
      `<h1>HET ERFSTUK</h1><p>${n ? `Rang ${n}. Met jouw level doet het ${erfStats(S.level, n).aanval} aanval.` : 'Een wapen dat altijd met je meegroeit. Je hoeft nooit meer een nieuw te zoeken, alleen dit beter te maken.'}${n && volgende ? ` Vanaf rang ${volgende.vanaf} heet het ${volgende.naam.toLowerCase()}.` : ''}</p><p class="voorraad vast"><b>Je hebt</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p><div class="zegens"></div>`,
    ),
    lijst = k.querySelector('.zegens');
  toon('erfstuk', k);
  const kan = magErfstuk() && kanBetalen(kost),
    b = el(
      'button',
      'zegen' + (kan ? ' kan' : ' nietkan'),
      `${svg('zwaard')}<div><b>${n ? 'Smeed naar rang ' + (n + 1) : 'Laat het erfstuk smeden'}</b><span class="mloon" style="border:0;padding:0.2rem 0 0">${magErfstuk() ? prijs(kost) : 'Vanaf smederij niveau ' + ERF_SMEDERIJ}</span></div>`,
    );
  b.dataset.eerst = 1;
  b.onclick = () => {
    if (!magErfstuk()) return sfx('fout', { vol: 0.5 });
    if (!smeedErfstuk()) {
      sfx('fout');
      return stuur('melding', 'Je komt nog iets tekort');
    }
    stuur('erfstukScherm');
  };
  lijst.appendChild(b);
  if (n && !heeftErfstuk()) {
    const h = el(
      'button',
      'zegen kan',
      `${svg('zwaard')}<div><b>Ik ben hem kwijt</b><span>Barend zucht en pakt een nieuwe. Kost niets.</span></div>`,
    );
    h.onclick = () => {
      haalErfstuk();
      stuur('erfstukScherm');
    };
    lijst.appendChild(h);
  }
});
