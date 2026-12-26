// Praten met een bewoner: het portret, de tekst en de knoppen.

import { stuur, op } from '../basis.js';
import { G, S, bewaar, wisTalenten, pauzeer } from '../staat.js';
import { I, laatLos, vraagVast, heeftTouch } from '../invoer.js';
import { tekenMens } from '../poppetjes/mens.js';
import { sfx } from '../geluid.js';
import { $, el, open, zetOpen, toon, sluit, kaartEl } from './scherm.js';
import { boomScherm } from './boom.js';
import { klasseScherm } from './start.js';

// ------------------------------------------------------------------ praten met dorpelingen (kaart onderin)
// Het portret bij een gesprek: het gezicht staat bij iedereen in het midden, hoe lang of kort iemand ook is. Een hoge hoed past er altijd op:
// dan wordt het poppetje iets kleiner. piept = iemand die met opzet net boven de rand uit komt (Mees)
function tekenPortret(cv, look, piept) {
  const g = cv.getContext('2d'),
    M = cv.width / 176,
    H = cv.height / M,
    hou = { loop: -1, adem: 0.2, praat: true, lw: 5 },
    kop = 300 - 190 * (look.lang || 1); // kop = hoogte van het gezicht in de tekening
  if (piept) {
    g.scale(M, M);
    g.translate(-40, 44);
    return tekenMens(g, look, hou);
  }
  const proef = document.createElement('canvas');
  proef.width = 256;
  proef.height = 420;
  const p = proef.getContext('2d', { willReadFrequently: true });
  p.translate(0, 100);
  tekenMens(p, look, hou);
  const px = p.getImageData(78, 0, 100, 420).data;
  let top = 0;
  while (top < px.length && px[top + 3] < 40) top += 4; // waar begint het haar of de hoed
  const boven = kop - (Math.floor(top / 400) - 100),
    midden = H * 0.52,
    s = Math.min(1, (midden - 8) / boven);
  g.scale(M, M);
  g.translate(88, midden);
  g.scale(s, s);
  g.translate(-128, -kop);
  tekenMens(g, look, hou);
}
op('dialoog', d => {
  sluit(true);
  zetOpen('dialoog');
  pauzeer(true);
  document.body.classList.add('menu');
  laatLos();
  const box = $('dialoog'),
    n = d.n;
  const gekozen = null;
  box.classList.remove('verborgen');
  const k = kaartEl(
    '',
    `<canvas width="208" height="260"></canvas><h1>${n.def.naam}<small>${n.def.titel || ''}</small></h1><p class="dtekst">${d.tekst}</p>`,
  );
  box.innerHTML = '';
  box.appendChild(k);
  tekenPortret(k.querySelector('canvas'), n.look, n.def.piept);
  const op_ = el('div', 'dopties');
  d.opties.forEach((o, i) => {
    const b = el('button', 'knop' + (o.hoofd ? '' : ' twee'), o.t + (heeftTouch ? '' : ` <kbd>${i + 1}</kbd>`));
    if (o.hoofd || i === 0) b.dataset.eerst = 1;
    b.onclick = () => {
      sluit(true);
      o.f(gekozen);
      if (open === null && G.modus === 'spel' && !heeftTouch) vraagVast();
    };
    op_.appendChild(b);
  });
  k.appendChild(op_);
  if (I.soort === 'pad') setTimeout(() => op_.querySelector('.knop')?.focus(), 30);
  n.praat = G.tijd + 2;
  n.vers = true;
});
addEventListener(
  'keydown',
  e => {
    if (open === 'dialoog' && /^Digit[1-9]$/.test(e.code)) {
      const b = $('dialoog').querySelectorAll('.dopties .knop')[+e.code.slice(5) - 1];
      if (b) {
        e.preventDefault();
        b.click();
      }
    }
    if (open === 'dialoog' && (e.code === 'Enter' || e.code === 'KeyE')) {
      const b = $('dialoog').querySelector('.dopties .knop');
      if (b) {
        e.preventDefault();
        e.stopPropagation();
        b.click();
      }
    }
  },
  true,
);
op('rust', () => {
  const sp = G.speler;
  sp.hp = sp.stats.maxLeven;
  sfx('genees', { vol: 0.5 });
  bewaar();
  stuur('melding', 'Uitgerust. Je leven is vol en je voortgang is bewaard.');
});
op('trainer', wat => {
  if (wat === 'talenten') {
    const prijs = S.level * 5;
    const k = kaartEl(
      'smal',
      `<h1>OPNIEUW VERDELEN</h1><p>Voor <span class="goud">${prijs}</span> krijg je al je vaardigheidspunten terug en mag je opnieuw kiezen.</p><div class="rij"><button class="knop" data-eerst>Doen</button></div>`,
    );
    toon('trainer', k);
    k.querySelector('.knop').onclick = () => {
      if (S.goud < prijs) return stuur('melding', 'Te weinig goud');
      S.goud -= prijs;
      wisTalenten();
      bewaar();
      sfx('vaardigheid');
      boomScherm();
    };
  } else klasseScherm(true);
});
