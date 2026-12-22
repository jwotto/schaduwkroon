// Jouw huis: meubels en trofeeën.

import { MONSTERS } from '../../inhoud/monsters/index.js';
import { S, bewaar, geb } from '../../staat.js';
import { stuur, op } from '../../basis.js';
import { el, toon, kaartEl } from '../scherm.js';
import { svg } from '../iconen.js';
import { banier } from '../meldingen.js';
import { kanBetalen, betaal } from '../../stad.js';
import { MEUBELS } from '../../inhoud/meubels.js';
import { WERELDEN } from '../../inhoud/werelden.js';
import { sfx } from '../../geluid.js';
import { voorraadRij, prijs } from './onderdelen.js';

// ------------------------------------------------------------------ je huis: meubels, trofeeën, de kleedkamer
op('huisScherm', () => {
  const bazen = [0, 1, 2, 3, 4].filter(i => S.vlaggen['baasweg_' + i]);
  S.meubels ||= {};
  const k = kaartEl(
    'breed',
    `<h1>JOUW HUIS</h1><p>Huis niveau ${geb('huis')}. </p><p class="voorraad vast"><b>Je hebt</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p>
    <div class="rij" style="justify-content:flex-start;gap:0.4rem;flex-wrap:wrap"><button class="knop twee" id="hStad">De stad en je ambachten</button>${S.meubels.kast ? '<button class="knop twee" id="hKast">Kleedkamer</button>' : ''}</div>
    <h2>Meubels</h2><div class="zegens"></div><h2>Trofeeën</h2><p>${bazen.length ? bazen.map(i => 'De kop van ' + MONSTERS[WERELDEN[i].baas].naam).join(', ') + '.' : 'Nog niets aan de muur. Versla de baas van een wereld.'}${S.record ? ` Langste reeks zonder geraakt te worden: ${S.record}.` : ''}</p>`,
  );
  toon('huis', k);
  k.querySelector('#hStad').onclick = () => stuur('stadScherm');
  const kb = k.querySelector('#hKast');
  if (kb) kb.onclick = () => stuur('kleedScherm');
  const lijst = k.querySelector('.zegens');
  let eerst = true;
  for (const [id, m] of Object.entries(MEUBELS)) {
    const heb = !!S.meubels[id],
      mag = geb('huis') >= m.huis,
      kan = !heb && mag && kanBetalen(m.prijs);
    const b = el(
      'button',
      'zegen' + (heb ? ' heb' : kan ? ' kan' : ' nietkan'),
      `${svg('ster')}<div><b>${m.naam}${heb ? ' ✓' : ''}</b><span>${m.tekst}</span>${heb ? '' : `<span class="mloon" style="border:0;padding:0.2rem 0 0">${mag ? prijs(m.prijs) : 'Vanaf huis niveau ' + m.huis}</span>`}</div>`,
    );
    if (kan && eerst) {
      b.dataset.eerst = 1;
      eerst = false;
    }
    b.onclick = () => {
      if (heb || !mag) return sfx('fout', { vol: 0.5 });
      if (!betaal(m.prijs)) {
        sfx('fout');
        return stuur('melding', 'Je komt nog iets tekort');
      }
      S.meubels[id] = true;
      sfx('kopen');
      stuur('stats');
      bewaar();
      banier(m.naam.toUpperCase(), 'Staat mooi. ' + m.tekst, 4);
      stuur('huisScherm');
    };
    lijst.appendChild(b);
  }
});
