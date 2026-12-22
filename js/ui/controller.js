// Menu's bedienen met de controller.

import { I, pad } from '../invoer.js';
import { sfx } from '../geluid.js';
import { blader } from '../bladen.js';
import { $, open, TABS, naarTab, onthoudPlek, sluit } from './scherm.js';

// ------------------------------------------------------------------ menu's bedienen met een controller
let padStil = 0,
  padRicht = '0,0',
  padLaatst = null;
// met de controller: sta je op een voorwerp of vaardigheid, dan zie je meteen wat het is (zonder eerst op A te drukken)
document.addEventListener('focusin', e => {
  const t = e.target;
  onthoudPlek(t);
  if (I.soort === 'pad' && t.matches && t.matches('.ding:not(.leeg), .tn') && !t.classList.contains('gekozen')) t.click();
});
let padOpen = null,
  padWacht = 0;
const PAD_WACHT = { dialoog: 0.4, expeinde: 1.1, expvraag: 0.5, zegen: 0.7, rust: 0.6, dood: 0.8 }; // schermen met een uitslag of een keuze wachten wat langer
export function padMenu(dt) {
  const m = pad.menu;
  padStil -= dt;
  document.body.classList.toggle('pad', I.soort === 'pad');
  if (open !== padOpen) {
    padOpen = open;
    padWacht = PAD_WACHT[open] ?? 0.35;
  } // net geopend: eerst even niets aannemen, zodat je het scherm niet per ongeluk wegdrukt met de knop die je net indrukte
  if (padWacht > 0) {
    padWacht -= dt;
    for (const k in m) delete m[k];
    return;
  }
  const wortel = open === 'dialoog' ? $('dialoog') : $('schermen').lastElementChild;
  if (!wortel) {
    for (const k in m) delete m[k];
    return;
  }
  if ((m[4] || m[5]) && TABS.some(t => t[0] === open) && wortel.querySelector('.tabbalk')) {
    const i = TABS.findIndex(t => t[0] === open);
    sfx('klik', { vol: 0.4 });
    naarTab(TABS[(i + (m[5] ? 1 : TABS.length - 1)) % TABS.length][0]);
    for (const k in m) delete m[k];
    return;
  }
  // het scherm is opnieuw getekend (na kopen, leren, bouwen) en de keuze is weg: terug naar dezelfde knop, anders de knop op dezelfde plek
  {
    const nu = document.activeElement,
      knoppen = () =>
        [...wortel.querySelectorAll('button:not(:disabled):not(.leeg):not(.sluit), input')].filter(b => b.offsetParent),
      sleutel = b => b.dataset.tid || b.dataset.id || b.textContent.trim().slice(0, 40);
    if (nu && wortel.contains(nu) && nu !== wortel) {
      const ks = knoppen();
      padLaatst = { scherm: open, sleutel: sleutel(nu), nr: ks.indexOf(nu) };
    } else if (I.soort === 'pad') {
      const ks = knoppen(),
        oud = padLaatst && padLaatst.scherm === open ? padLaatst : null;
      (
        (oud && (ks.find(b => sleutel(b) === oud.sleutel) || ks[Math.min(oud.nr, ks.length - 1)])) ||
        wortel.querySelector('[data-eerst]') ||
        ks[0]
      )?.focus();
    }
  }
  // met de rechterstick schuif je over de vaardighedenboom; LT en RT bladeren door een lange lijst
  if (Math.abs(pad.rx) > 0.15 || Math.abs(pad.ry) > 0.15) {
    const doel = wortel.querySelector('.vkaart') || (open === 'dialoog' ? $('dialoog') : null);
    doel?.scrollBy(pad.rx * dt * 1100, pad.ry * dt * 1100);
  }
  if (m[6] || m[7]) {
    blader(m[7] ? 1 : -1);
    for (const k in m) delete m[k];
    return;
  }
  // richting van de pijltjes of de stick. Eén tik is één stap; vasthouden loopt na een korte pauze vlot door
  let dx = 0,
    dy = 0;
  {
    const h = pad.nu || [];
    let rx = 0,
      ry = 0;
    if (h[12] || m[12]) ry = -1;
    else if (h[13] || m[13]) ry = 1;
    else if (h[14] || m[14]) rx = -1;
    else if (h[15] || m[15]) rx = 1;
    else if (Math.abs(pad.x) > 0.6 || Math.abs(pad.z) > 0.6) {
      if (Math.abs(pad.x) > Math.abs(pad.z)) rx = Math.sign(pad.x);
      else ry = -Math.sign(pad.z);
    }
    const richt = rx + ',' + ry;
    if (richt === '0,0') padRicht = richt;
    else if (richt !== padRicht) {
      padRicht = richt;
      padStil = 0.34;
      dx = rx;
      dy = ry;
    } else if (padStil <= 0) {
      padStil = 0.12;
      dx = rx;
      dy = ry;
    }
  }
  {
    const nu = document.activeElement; // een schuif verstel je met links en rechts
    if (dx && nu && nu.type === 'range' && wortel.contains(nu)) {
      nu.value = +nu.value + dx * (+nu.step || 0.1);
      nu.dispatchEvent(new Event('input', { bubbles: true }));
      sfx('klik', { vol: 0.3 });
      dx = 0;
    }
  }
  if (dx || dy) {
    const knoppen = [...wortel.querySelectorAll('button:not(:disabled):not(.leeg), input')].filter(b => b.offsetParent),
      nu = document.activeElement,
      r0 = knoppen.includes(nu) ? nu.getBoundingClientRect() : null;
    if (!r0) knoppen[0]?.focus();
    else {
      let best = null,
        bs = 1e9;
      const cx = r0.left + r0.width / 2,
        cy = r0.top + r0.height / 2;
      for (const b of knoppen) {
        if (b === nu) continue;
        const r = b.getBoundingClientRect(),
          ex = r.left + r.width / 2 - cx,
          ey = r.top + r.height / 2 - cy,
          langs = ex * dx + ey * dy,
          dwars = Math.abs(ex * dy) + Math.abs(ey * dx);
        if (langs < 6) continue;
        const sc = langs + dwars * 2.5;
        if (sc < bs) {
          bs = sc;
          best = b;
        }
      }
      if (!best) {
        let ver = -1e9; // niets meer in die richting: omslaan naar de overkant
        for (const b of knoppen) {
          if (b === nu) continue;
          const r = b.getBoundingClientRect(),
            ex = r.left + r.width / 2 - cx,
            ey = r.top + r.height / 2 - cy,
            langs = -(ex * dx + ey * dy),
            dwars = Math.abs(ex * dy) + Math.abs(ey * dx);
          const sc = langs - dwars * 4;
          if (langs > 6 && sc > ver) {
            ver = sc;
            best = b;
          }
        }
      }
      if (best) {
        best.focus();
        best.scrollIntoView({ block: 'nearest' });
        sfx('klik', { vol: 0.3 });
      }
    }
  }
  if (m[0]) {
    const nu = document.activeElement;
    if (nu && wortel.contains(nu)) {
      const wasDing = nu.classList.contains('ding') || nu.classList.contains('tn');
      nu.click();
      if (wasDing)
        setTimeout(
          () => (open === 'dialoog' ? $('dialoog') : $('schermen')).querySelector('.info .knop:not(:disabled)')?.focus(),
          40,
        );
    } else wortel.querySelector('[data-eerst]')?.click();
  } // A op een voorwerp: daarna sta je meteen op Aandoen, Kopen of Leren
  if (m[2] || m[3]) {
    const nu = document.activeElement;
    if (nu && wortel.contains(nu) && nu.matches('.ding, .tn')) {
      nu.click();
      const actie =
        wortel.querySelector('.info .knop.blauw:not(:disabled)') || wortel.querySelector('.info .knop:not(:disabled):not(.twee)');
      if (actie) actie.click();
      else sfx('fout', { vol: 0.4 });
    }
  }
  if (m[1] || m[9]) {
    if (open !== 'start' && open !== 'klasse' && open !== 'verhaal' && open !== 'dood') {
      if (open === 'dialoog') $('dialoog').querySelector('.dopties .knop:last-child')?.click();
      else sluit();
    }
  }
  for (const k in m) delete m[k];
}
