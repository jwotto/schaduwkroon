// Het luchtschip bouwen bij Jaimy: vijf stappen, elke stap duurder.

import { S } from '../../staat.js';
import { stuur, op } from '../../basis.js';
import { el, toon, kaartEl } from '../scherm.js';
import { kanBetalen } from '../../stad.js';
import { schipStap, bouwSchip } from '../../schip.js';
import { SCHIP } from '../../inhoud/luchtschip.js';
import { buitPlaatje } from '../../buitplaatjes.js';
import { sfx } from '../../geluid.js';
import { voorraadRij, prijs } from './onderdelen.js';

op('schipScherm', () => {
  const nu = schipStap(),
    k = kaartEl(
      'breed',
      `<h1>HET LUCHTSCHIP</h1><p class="voorraad vast"><b>${nu} van ${SCHIP.length} klaar.</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p><div class="missies pronk"></div>`,
    );
  toon('schip', k);
  const lijst = k.querySelector('.missies');
  SCHIP.forEach((stap, i) => {
    const kan = i === nu && kanBetalen(stap.prijs),
      b = el(
        'button',
        'missie' + (kan ? ' kan' : ' nietkan'),
        `<div class="pronkfoto${i > nu ? ' dicht' : ''}"></div><div class="mdoel"><b>${i + 1}. ${stap.naam}</b><span>${stap.tekst}</span><span class="eigen">${stap.geeft}</span></div>
        <div class="mloon">${i < nu ? 'Klaar ✓' : prijs(stap.prijs)}</div>`,
      ),
      foto = document.createElement('canvas');
    foto.width = foto.height = 256;
    foto.getContext('2d').drawImage(buitPlaatje('schip_' + (i + 1), undefined, undefined, null, 4).image, 0, 0, 256, 256);
    b.firstElementChild.appendChild(foto);
    if (i === Math.min(nu, SCHIP.length - 1)) b.dataset.eerst = 1;
    b.onclick = () => {
      if (i < nu) return sfx('fout', { vol: 0.5 });
      if (i > nu) return stuur('melding', 'Eerst de stap ervoor');
      if (!bouwSchip()) {
        sfx('fout');
        return stuur('melding', 'Je komt nog iets tekort');
      }
      stuur('schipScherm');
    };
    lijst.appendChild(b);
  });
});
