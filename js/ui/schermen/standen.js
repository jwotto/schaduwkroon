// De ranglijst en de opslag in de wolk.

import { stuur, op } from '../../basis.js';
import { el, toon, kaartEl, sluit } from '../scherm.js';
import { svg } from '../iconen.js';
import { startScherm } from '../start.js';
import { alleStanden, haalNieuwste, wisOpServer } from '../../wolk.js';
import { kiesSlot, heeftSpel, slot as huidigSlot, lokaleSlots } from '../../staat.js';
import { heeftServer } from '../../botto/praten.js';
import { KLASSEN } from '../../inhoud/klassen/index.js';

// ------------------------------------------------------------------ spelstanden: meerdere, en via de server op elk apparaat dezelfde
op('standenScherm', async f => {
  const k = kaartEl(
    '',
    `<h1>SPELSTANDEN</h1><p>${heeftServer() ? 'Je standen staan ook op de server, voor pc en iPad.' : 'De server is niet bereikbaar. Je ziet alleen dit apparaat.'}</p><div class="zegens"><p>Even kijken…</p></div><div class="rij"><button class="knop twee" id="sNieuw">Nieuwe spelstand</button><button class="knop" id="sTerug">Terug</button></div>`,
  );
  toon('standen', k, { vast: true, vol: false });
  const lijst = k.querySelector('.zegens');
  const terug = () => {
    sluit(true);
    startScherm(heeftSpel(), f);
  };
  k.querySelector('#sTerug').onclick = terug;
  const standen = await alleStanden();
  if (!document.body.contains(k)) return;
  lijst.innerHTML = standen.length ? '' : '<p>Nog geen spelstanden. Begin er een.</p>';
  standen.forEach((st, i) => {
    const uur = Math.floor((st.speeltijd || 0) / 3600),
      min = Math.floor(((st.speeltijd || 0) % 3600) / 60),
      waar =
        st.server && st.lokaal
          ? st.server > st.lokaal + 2000
            ? 'nieuwer op de server'
            : st.lokaal > st.server + 2000
              ? 'nieuwer op dit apparaat'
              : 'overal gelijk'
          : st.server
            ? 'op de server'
            : 'alleen op dit apparaat';
    const rij = el('div', 'standrij'),
      b = el(
        'button',
        'zegen' + (st.slot === huidigSlot ? ' nu' : ''),
        `${svg('ster')}<div><b>${st.naam || 'Naamloos'} · level ${st.level || 1}</b><span>${KLASSEN[st.klasse]?.naam || ''} · ${uur ? uur + ' uur ' : ''}${min} min gespeeld · scherven ${st.scherven || 0} van 5 · ${waar}</span></div>`,
      );
    if (!i) b.dataset.eerst = 1;
    b.onclick = async () => {
      b.disabled = true;
      kiesSlot(st.slot);
      await haalNieuwste(st.slot);
      sluit(true);
      f('verder');
    };
    const wis = el('button', 'knop twee mini', 'Wissen');
    let zeker = false;
    wis.onclick = async () => {
      if (!zeker) {
        zeker = true;
        wis.textContent = 'Echt wissen?';
        wis.style.background = 'var(--koraal)';
        wis.style.color = 'var(--cream)';
        return setTimeout(() => {
          zeker = false;
          wis.textContent = 'Wissen';
          wis.style.background = '';
          wis.style.color = '';
        }, 4000);
      }
      try {
        localStorage.removeItem('bottopia-spel-2' + (st.slot === 'spel1' ? '' : '-' + st.slot));
      } catch {}
      await wisOpServer(st.slot);
      stuur('standenScherm', f);
    };
    rij.append(b, wis);
    lijst.appendChild(rij);
  });
  k.querySelector('#sNieuw').onclick = () => {
    const bezet = new Set([...standen.map(s_ => s_.slot), ...lokaleSlots()]);
    let n = 1;
    while (bezet.has('spel' + n)) n++;
    kiesSlot('spel' + n);
    sluit(true);
    f('nieuw');
  };
});
op('wolkNieuwer', () =>
  stuur('melding', 'Let op: op de server staat een nieuwere stand van een ander apparaat. Deze wordt daar niet overschreven.'),
);
