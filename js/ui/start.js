// Beginscherm, klasse kiezen, het verhaal en neergaan.

import { stuur, op } from '../basis.js';
import { heeftVorige, haalVorigeTerug, G, S, bewaar, wisAndereKlasse } from '../staat.js';
import { KLASSEN } from '../inhoud/klassen.js';
import { maakItem } from '../inhoud/uitrusting.js';
import { I, vraagVast, heeftTouch } from '../invoer.js';
import { tekenBotto } from '../poppetjes/botto.js';
import { JAN } from '../inhoud/uiterlijk/kleuren.js';
import { sfx } from '../geluid.js';
import { el, toon, sluit, kaartEl } from './scherm.js';
import { svg } from './iconen.js';
import { tekenPop } from './tas.js';
import { instelScherm } from './instellingen.js';

// ------------------------------------------------------------------ start, klasse kiezen, verhaal, neer, einde, instellingen
const LOOKS = {
  jager: {
    ...JAN,
    wapen: 'boog',
    koker: '#8a5a3c',
    helm: 'kap',
    helmKleur: '#2f6b4f',
    cape: '#2f6b4f',
    shirt: '#3d8a5f',
    shirt2: '#e8c66a',
  },
  krijger: {
    ...JAN,
    wapen: 'zwaard',
    schild: '#0061e0',
    helm: 'hoorn',
    helmKleur: '#8d93a6',
    shirt: '#8d93a6',
    shirt2: '#c9d2e3',
    schouder: '#c9d2e3',
    schouderStijl: 'rand',
    broek: '#4a4f7a',
  },
  magier: {
    ...JAN,
    wapen: 'staf',
    helm: 'punthoed',
    helmKleur: '#5b3797',
    shirt: '#5b3797',
    shirt2: '#f9b3d5',
    broek: '#5b3797',
    cape: '#7a4fc4',
    wapenGloed: '#f9b3d5',
  },
};
export function startScherm(heeft, f) {
  const k = el(
    'div',
    'startinhoud',
    `<h1 class="titel">BOTTOPIA</h1><p class="ondertitel">Bouw de stad van Botto weer op</p><div class="helden"><canvas id="sJan" width="256" height="320"></canvas><canvas id="sBotto" width="320" height="320" style="aspect-ratio:1;height:auto"></canvas></div><div class="rij"></div>`,
  );
  toon('start', k, { vol: true, vast: true });
  G.pauze = true;
  tekenPop(k.querySelector('#sJan'), LOOKS.jager, { juich: 1, adem: 0.1 });
  {
    const g = k.querySelector('#sBotto').getContext('2d');
    tekenBotto(g, { loop: -1, adem: 0.3, blij: true, tover: 0.5, lw: 6 });
  }
  const rij = k.querySelector('.rij');
  if (heeft) {
    const b = el('button', 'knop groot', 'Verder spelen');
    b.dataset.eerst = 1;
    b.onclick = () => f('verder');
    rij.appendChild(b);
  }
  const nw = el('button', 'knop ' + (heeft ? 'twee' : 'groot'), 'Nieuw avontuur');
  if (!heeft) nw.dataset.eerst = 1;
  let nwZeker = !heeft;
  nw.onclick = () => {
    if (!nwZeker) {
      nwZeker = true;
      nw.textContent = 'Echt opnieuw beginnen?';
      nw.style.background = 'var(--koraal)';
      nw.style.color = 'var(--cream)';
      setTimeout(() => {
        nwZeker = false;
        nw.textContent = 'Nieuw avontuur';
        nw.style.background = '';
        nw.style.color = '';
      }, 4000);
      return;
    }
    f('nieuw');
  };
  rij.appendChild(nw); // twee keer drukken, zodat je niet per ongeluk je avontuur wist (er blijft ook een reservekopie)
  {
    const v = heeftVorige();
    if (v) {
      const b = el('button', 'knop twee', `Vorige terug (level ${v.level})`);
      b.title = 'Het avontuur dat je het laatst hebt gewist terughalen';
      b.onclick = () => {
        if (heeft && !confirm('Je huidige avontuur wordt vervangen door het vorige. Zeker weten?')) return;
        if (haalVorigeTerug()) f('verder');
      };
      rij.appendChild(b);
    }
  }
  {
    const st = el('button', 'knop twee', 'Spelstanden');
    st.title = 'Een andere spelstand kiezen of een nieuwe beginnen';
    st.onclick = () => stuur('standenScherm', f);
    rij.appendChild(st);
  }
  const inst = el('button', 'knop twee icoonknop', svg('tandwiel'));
  inst.title = 'Besturing en instellingen';
  inst.setAttribute('aria-label', 'Besturing en instellingen');
  inst.onclick = () => instelScherm(() => startScherm(heeft, f));
  rij.appendChild(inst);
}
export function klasseScherm(wissel, f) {
  const k = kaartEl(
    '',
    `<h1>${wissel ? (S.klasse === 'avonturier' ? 'WAT WORD JE?' : 'EEN ANDERE KLASSE') : 'WIE BEN JIJ?'}</h1><p>${wissel ? 'Je houdt je level, je spullen en alles wat je al geleerd hebt.' : 'Kies hoe je vecht. Je kunt later altijd wisselen bij Meester Do.'}</p><div class="klassen"></div>`,
  );
  toon('klasse', k, { vast: !wissel });
  const kg = k.querySelector('.klassen');
  for (const [id, kl] of Object.entries(KLASSEN)) {
    if (id === 'avonturier') continue;
    const b = el(
      'button',
      'klas',
      `<canvas width="256" height="320"></canvas><div><b>${kl.naam}</b><small>${kl.kort}</small></div>`,
    );
    if (id === 'jager') b.dataset.eerst = 1;
    b.onclick = () => {
      if (wissel) {
        if (id === S.klasse) return sluit();
        S.klasse = id;
        for (const it of [...S.tas, ...Object.values(S.aan)])
          if (it && it.slot === 'wapen') {
            const nieuw = maakItem('wapen', it.ilvl, it.z, id, { tier: it.tier });
            if (!it.effect) it.naam = nieuw.naam;
          }
        S.klassen ||= [];
        if (!S.klassen.includes(id)) S.klassen.push(id);
        if (S.level < 25) wisAndereKlasse();
        G.speler.bron = id === 'krijger' ? 0 : 100;
        stuur('uiterlijk');
        stuur('klasse');
        bewaar();
        sluit();
        stuur('melding', 'Je bent nu ' + kl.naam);
      } else f(id);
    };
    kg.appendChild(b);
    tekenPop(b.querySelector('canvas'), LOOKS[id]);
  }
}
export function verhaalScherm(f) {
  const blz = [
    [
      'Midden op zee zwemt Dobber, een schildpad zo groot als een dorp. Op zijn rug bouwde een robot die Botto heette de vrolijkste stad van de zee. Bottopia.',
      'robot',
    ],
    [
      'Tot Morvath, de buurman die van stilte hield, vijf platen uit Dobbers schild brak en ermee verdween. Met elke plaat viel een stuk stad in zee. De bewoners spoelden aan op verre kusten en van Bottopia bleef een put en een paar scheve huizen over.',
      'schild',
    ],
    [
      `Botto zelf raakte zijn geheugen kwijt. En dan val jij, ${S.naam}, op een dag zomaar uit de lucht. Midden in zijn stad. Met ${{ jager: 'een boog die', magier: 'een toverstaf die' }[S.klasse] || 'een zwaard dat'} je nog nooit hebt vastgehad.`,
      'zwaard',
    ],
    [
      'Het plan is simpel. Dobber zwemt van kust naar kust. Jullie gaan de kerkers in, halen de bewoners terug, bouwen de stad weer op en zoeken de vijf schildplaten. Botto gaat mee. Hij weet alleen niet meer hoe iets werkt.',
      'ster',
    ],
  ];
  let nr = 0;
  const k = kaartEl('smal verhaal');
  toon('verhaal', k, { vast: true });
  const teken = () => {
    k.innerHTML = `<div style="display:flex;justify-content:center;margin-bottom:0.5rem"><div style="width:5rem;height:5rem;background:var(--zon);border:4px solid var(--ink);border-radius:1.2rem;box-shadow:4px 4px 0 var(--ink);padding:0.6rem;box-sizing:border-box">${svg(blz[nr][1])}</div></div><p>${blz[nr][0]}</p><div class="rij" style="margin-top:0.8rem"><button class="knop" data-eerst>${nr < blz.length - 1 ? 'Verder' : 'Op avontuur!'}</button></div>`;
    k.querySelector('.knop').onclick = () => {
      sfx('klik');
      if (++nr >= blz.length) {
        sluit(true);
        f();
      } else teken();
    };
    if (I.soort === 'pad') k.querySelector('.knop').focus();
  };
  teken();
}
op('spelerNeerScherm', (tekst, f) => {
  const k = kaartEl(
    'smal',
    `<h1>JE BENT GEVALLEN</h1><p>${tekst}</p><div class="rij"><button class="knop" data-eerst>Sta weer op</button></div>`,
  );
  toon('dood', k, { vast: true });
  k.querySelector('.knop').onclick = () => {
    sluit(true);
    f();
    if (!heeftTouch) vraagVast();
  };
});
