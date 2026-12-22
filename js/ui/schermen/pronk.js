// Pronkstukken kopen bij Jaimy: beelden en versiering voor de stad.

import { S } from '../../staat.js';
import { stuur, op } from '../../basis.js';
import { el, toon, kaartEl } from '../scherm.js';
import { kanBetalen } from '../../stad.js';
import { heeftPronk, magPronk, koopPronk } from '../../pronk.js';
import { buitPlaatje } from '../../buitplaatjes.js';
import { PRONKSTUKKEN } from '../../inhoud/pronkstukken.js';
import { sfx } from '../../geluid.js';
import { voorraadRij, prijs } from './onderdelen.js';

op('pronkScherm', net => {
  const alle = Object.keys(PRONKSTUKKEN),
    k = kaartEl(
      'breed',
      `<h1>PRONKSTUKKEN</h1><p class="voorraad vast"><b>${alle.filter(heeftPronk).length} van ${alle.length} staan er.</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p><div class="missies pronk"></div>`,
    );
  toon('pronk', k);
  const lijst = k.querySelector('.missies'),
    // wat je nu kunt kopen eerst, dan waar je voor spaart, dan wat er al staat, en achteraan wat nog op slot zit
    rang = id => (heeftPronk(id) ? 2 : !magPronk(id) ? 3 : kanBetalen(PRONKSTUKKEN[id].prijs) ? 0 : 1);
  let eerst = net || null;
  for (const id of alle.sort((a, b) => rang(a) - rang(b))) {
    const p = PRONKSTUKKEN[id],
      r = rang(id);
    eerst ??= id;
    const b = el(
      'button',
      'missie' + (r === 0 ? ' kan' : ' nietkan'),
      `<div class="pronkfoto${r === 3 ? ' dicht' : ''}"></div><div class="mdoel"><b>${p.naam}</b><span>${p.tekst}</span></div>
      <div class="mloon">${r === 2 ? 'Staat in de stad ✓' : r === 3 ? p.eerst : prijs(p.prijs)}</div>`,
    );
    const cv = buitPlaatje('pronk_' + id, undefined, undefined, null, 4).image,
      foto = document.createElement('canvas');
    foto.width = foto.height = 256;
    foto.getContext('2d').drawImage(cv, 0, 0, 256, 256);
    b.firstElementChild.appendChild(foto);
    if (id === eerst) b.dataset.eerst = 1;
    b.onclick = () => {
      if (r >= 2) return sfx('fout', { vol: 0.5 });
      if (!koopPronk(id)) {
        sfx('fout');
        return stuur('melding', 'Je komt nog iets tekort');
      }
      stuur('pronkScherm', id);
    };
    lijst.appendChild(b);
  }
});
