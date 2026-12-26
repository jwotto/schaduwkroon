// Kopen en verkopen.

import { stuur, op } from '../basis.js';
import { S, uitTas, inTas } from '../staat.js';
import { SPUL } from '../inhoud/spullen.js';
import { maakItem } from '../inhoud/uitrusting.js';
import { sfx } from '../geluid.js';
import { el, toon, kaartEl } from './scherm.js';
import { dingKnop, itemInfo } from './tas.js';

// ------------------------------------------------------------------ winkel
// wat er altijd bij ligt, namen uit SPUL (een onderdeel zet er iets bij)
export const DRANKWINKEL = [],
  CURIOSA = ['snelsap'];
function voorraad(n) {
  const soort = n.def.handel,
    sleutel = n.id;
  if (S.winkel[sleutel]?.lvl === S.level) return S.winkel[sleutel].items.filter(it => !it.spul || it.spul in SPUL);
  const items = [],
    lvl = S.level + 1,
    dr = S.level >= 13 ? 'drank3' : S.level >= 5 ? 'drank2' : 'drank1';
  if (soort === 'uitrusting' || soort === 'alles') {
    const slots = ['wapen', 'wapen', 'hoofd', 'schouders', 'borst', 'handen', 'benen', 'voeten'];
    for (const s of slots)
      items.push(
        maakItem(s, lvl - (Math.random() < 0.5 ? 1 : 0), Math.random() < 0.2 ? 2 : Math.random() < 0.6 ? 1 : 0, S.klasse),
      );
  }
  if (soort === 'drank' || soort === 'alles') {
    items.push({ spul: 'drank1' }, { spul: dr }, ...DRANKWINKEL.map(spul => ({ spul })));
    if (S.level >= 5) items.push({ spul: 'vuurolie' }, { spul: 'steenhuid' }, { spul: 'snelsap' });
  }
  if (soort === 'curiosa') {
    for (let i = 0; i < 3; i++) items.push(maakItem('ring', lvl, i ? 1 : 2, S.klasse));
    items.push(...CURIOSA.map(spul => ({ spul })));
    if (!S.vlaggen['rol_' + sleutel]) items.push({ spul: 'rol', prijs: 250, eenmalig: 'rol_' + sleutel });
  }
  S.winkel[sleutel] = { lvl: S.level, items };
  return items;
}
const koopPrijs = it => (it.prijs && it.spul ? it.prijs : it.spul ? SPUL[it.spul].prijs : Math.round(it.prijs * 2.6));
const verkoopPrijs = it => Math.max(1, Math.round((it.spul ? SPUL[it.spul].prijs : it.prijs || 4) * 0.25));
function winkelScherm(n, gekozen) {
  const k = kaartEl('breed'),
    items = voorraad(n);
  k.innerHTML = `<h1>${n.def.naam.toUpperCase()}</h1><div class="rij" style="justify-content:space-between"><b>${n.def.titel}</b><span class="goud">${S.goud}</span></div><div class="winkelgrid"><div><h2>Te koop</h2><div class="tasgrid" id="koop"></div></div><div><h2>Jouw tas (tik om te verkopen)</h2><div class="tasgrid" id="verkoop"></div></div></div><div class="info" id="info"></div>`;
  toon('winkel', k);
  const info = k.querySelector('#info');
  k.appendChild(
    el(
      'div',
      'padvoet',
      '<kbd>X</kbd> meteen kopen of verkopen · <kbd>A</kbd> bekijken, nog eens <kbd>A</kbd> kopen of verkopen · <kbd>B</kbd> terug',
    ),
  );
  const kies = (it, koop) => {
    gekozen = it;
    info.innerHTML = itemInfo(it, { prijs: koop ? koopPrijs(it) : verkoopPrijs(it) }) + '<div class="rij"></div>';
    const b = el('button', 'knop mini blauw', koop ? 'Kopen' : 'Verkopen');
    if (koop) b.disabled = S.goud < koopPrijs(it);
    b.onclick = () => {
      if (koop) {
        if (S.goud < koopPrijs(it)) return;
        if (it.spul === 'rol') {
          S.punten++;
          S.vlaggen[it.eenmalig] = true;
          items.splice(items.indexOf(it), 1);
          sfx('vaardigheid');
        } else if (!inTas(it.spul ? { spul: it.spul, n: 1 } : it)) return stuur('melding', 'Je tas is vol');
        S.goud -= koopPrijs(it);
        if (!it.spul) items.splice(items.indexOf(it), 1);
        sfx('koop');
        winkelScherm(n, it.spul ? it : null);
      } else {
        S.goud += verkoopPrijs(it);
        uitTas(it);
        sfx('munt');
        winkelScherm(n, it.spul && S.tas.includes(it) ? it : null);
      }
    };
    info.querySelector('.rij').appendChild(b);
    if (!koop && !it.spul) {
      const alles = el('button', 'knop mini twee', 'Alle rommel verkopen');
      alles.onclick = () => {
        for (const r of S.tas.filter(t => t.rommel)) {
          S.goud += verkoopPrijs(r);
          uitTas(r);
        }
        sfx('munt');
        winkelScherm(n);
      };
      if (S.tas.some(t => t.rommel)) info.querySelector('.rij').appendChild(alles);
    }
  };
  const kg = k.querySelector('#koop');
  for (const it of items) {
    const b = dingKnop(it.spul ? { ...it, n: 1 } : it);
    b.onclick = () => {
      k.querySelectorAll('.ding').forEach(d => d.classList.remove('gekozen'));
      b.classList.add('gekozen');
      kies(it, true);
    };
    kg.appendChild(b);
    if (it === gekozen) setTimeout(() => b.click(), 0);
  }
  const vg = k.querySelector('#verkoop');
  for (const it of S.tas) {
    const b = dingKnop(it);
    b.onclick = () => {
      k.querySelectorAll('.ding').forEach(d => d.classList.remove('gekozen'));
      b.classList.add('gekozen');
      kies(it, false);
    };
    vg.appendChild(b);
    if (it === gekozen && !items.includes(it)) setTimeout(() => b.click(), 0);
  }
  if (!gekozen)
    info.innerHTML =
      '<p>Kies iets om te kopen of te verkopen. Een groen pijltje betekent dat het beter is dan wat je nu draagt.</p>';
}
op('winkel', n => winkelScherm(n));
