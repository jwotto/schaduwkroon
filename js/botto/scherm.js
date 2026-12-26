// Botto: zijn skilltree en hoe hij zich gedraagt.

import { S, bewaar, wisBoom } from '../staat.js';
import { stuur, op } from '../basis.js';
import { el, toon, kaartEl, sluit, meldScherm, meldTab } from '../ui/scherm.js';
import { takkenBoom } from '../ui/takkenboom.js';
import { B, bottoRol, bottoXpNodig, bottoKiest } from './groei.js';
import { GEDRAG } from './gedrag.js';
import { GEHEUGEN } from './verhaal.js';
import { tekenBottoKop } from './teken.js';
import { praat } from './praten.js';
import { sfx } from '../geluid.js';

meldTab(
  'kaart',
  ['quests', 'Botto', 'robot'],
  '<kbd>A</kbd> kiezen · <kbd>LB</kbd> <kbd>RB</kbd> ander scherm · <kbd>B</kbd> terug',
);
meldScherm('quests', () => stuur('bottoScherm'));
// ------------------------------------------------------------------ zijn skilltree
op('bottoBoom', () => {
  const b = B(),
    k = kaartEl('breed schermvullend', '<h1>BOTTO</h1>');
  toon('bottoboom', k, { voluit: true });
  takkenBoom(k, {
    boom: 'botto',
    plaatje: (cv, tak) => tekenBottoKop(cv, tak.id),
    kop: () => `<strong>Level ${b.lvl}</strong><div class="maat"><i style="width:${Math.min(100, (100 * b.xp) / bottoXpNodig(b.lvl))}%"></i></div>
      <span>${bottoRol() ? 'Nu vooral ' + bottoRol().naam.toLowerCase() : 'Kies wat hij wordt. Mengen mag'}</span>`,
    knoppen: () =>
      `<div class="tknop"><button class="knop twee mini" id="bZelf">${b.zelfKiezen ? 'Botto kiest' : 'Jij kiest'}</button><button class="knop twee mini" id="bLeeg">Opnieuw</button></div>`,
    aan(vak, teken) {
      vak.querySelector('#bZelf').onclick = () => {
        b.zelfKiezen = !b.zelfKiezen;
        sfx('klik');
        if (b.zelfKiezen) bottoKiest();
        bewaar();
        teken();
      };
      vak.querySelector('#bLeeg').onclick = () => {
        wisBoom('botto');
        sfx('vaardigheid', { toon: 3 });
        bewaar();
        teken();
      };
    },
  });
});
op('bottoScherm', () => {
  const b = B(),
    k = kaartEl('breed'),
    rol = bottoRol();
  k.innerHTML = `<h1>BOTTO</h1><div class="bottoindeling"><div class="pop"><canvas id="bKop" width="512" height="640"></canvas>
      <b>${rol ? 'Botto de ' + rol.naam.toLowerCase() : 'Hulpje'}, level ${b.lvl}</b><div class="maat"><i style="width:${Math.min(100, Math.round((b.xp / bottoXpNodig(b.lvl)) * 100))}%"></i><em>${b.xp} / ${bottoXpNodig(b.lvl)}</em></div><b>Band ${b.band.lvl}</b>
      <button class="knop" id="bBoom" data-eerst>Skilltree${b.punten > 0 ? ' · ' + b.punten + (b.punten === 1 ? ' punt' : ' punten') : ''}</button></div><div>
    <div class="rij" id="bPraat" style="justify-content:flex-start;gap:0.4rem;flex-wrap:wrap"></div>
    <h2>Gedrag</h2><div class="okeuzes" id="bGedrag"></div>
    <details class="vouw"><summary>Geheugen (${b.geheugen} van ${GEHEUGEN.length})</summary><div class="toetsen">${
      GEHEUGEN.slice(0, b.geheugen)
        .map((t, i) => `<b>${i + 1}</b><span>${t}</span>`)
        .join('') || '<b></b><span>Nog niets.</span>'
    }</div></details>
    <details class="vouw"><summary>Logboek</summary><div class="toetsen">${b.log.map(t => `<b>·</b><span>${t}</span>`).join('') || '<b></b><span>Nog leeg.</span>'}</div></details></div></div>`;
  toon('quests', k);
  tekenBottoKop(k.querySelector('#bKop'), rol?.id);
  {
    const VRAGEN = S.run
      ? ['Wat moeten we hier doen?', 'Heb je een tip voor dit gevecht?', 'Hoe gaat het met je?', 'Vertel een grap']
      : ['Wat zullen we nu doen?', 'Wat weet je nog van Bottopia?', 'Wat zal ik bouwen?', 'Vertel een grap'];
    for (const v of VRAGEN) {
      const kn = el('button', 'knop twee mini', v);
      kn.onclick = () => {
        sluit();
        praat(v);
      };
      k.querySelector('#bPraat').appendChild(kn);
    }
  }
  const gd = k.querySelector('#bGedrag');
  for (const [sleutel, naam] of [
    ['houding', 'Houding'],
    ['doel', 'Doelwit'],
    ['kracht', 'Krachten'],
  ]) {
    const opties = GEDRAG[sleutel],
      nu = opties.find(o => o[0] === b.gedrag[sleutel]) || opties[0];
    const rij = el(
      'div',
      'okeus',
      `<button class="knop twee mini" aria-label="${naam} vorige">◀</button><b>${naam}</b><span class="ostaal" title="${nu[2]}">${nu[1]}</span><button class="knop twee mini" aria-label="${naam} volgende">▶</button>`,
    );
    const [l, r] = rij.querySelectorAll('button'),
      stap = d => {
        const i = opties.indexOf(nu);
        b.gedrag[sleutel] = opties[(i + d + opties.length) % opties.length][0];
        sfx('klik', { vol: 0.4 });
        bewaar();
        stuur('bottoScherm');
        setTimeout(
          () => document.querySelector(`#schermen [aria-label="${naam} ${d < 0 ? 'vorige' : 'volgende'}"]`)?.focus(),
          60,
        );
      };
    l.onclick = () => stap(-1);
    r.onclick = () => stap(1);
    gd.appendChild(rij);
  }
  k.querySelector('#bBoom').onclick = () => stuur('bottoBoom');
});
