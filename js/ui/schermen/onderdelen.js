// Kleine stukjes die in meer schermen terugkomen: kopkleuren, prijzen en de voorraad.

import { stof } from '../../staat.js';
import { STOF } from '../../inhoud/werelden.js';

// een kaartkop in een merkkleur: op blauw, koraal en ink hoort cream tekst
export const kop = kl =>
  `background:#${kl.toString(16).padStart(6, '0')};color:${[0x0061e0, 0xff5757, 0x1a1a2e].includes(kl) ? 'var(--cream)' : 'var(--ink)'}`;
export const schedels = n => '<span class="schedels">' + '☠'.repeat(Math.min(n, 5)) + (n > 5 ? ' +' + (n - 5) : '') + '</span>';
export const stofRij = (buit, kwijt = {}) =>
  Object.entries(buit)
    .filter(([, a]) => a > 0)
    .map(
      ([n, a]) =>
        `<span class="stof" style="--kl:${STOF[n][1]}">${a} ${STOF[n][0].toLowerCase()}${kwijt[n] ? ` <small>(${kwijt[n]} kwijt)</small>` : ''}</span>`,
    )
    .join('') || '<span class="stof">niets</span>';
export const voorraadRij = () =>
  Object.keys(STOF)
    .filter(n => stof(n) > 0)
    .map(n => `<span class="stof" style="--kl:${STOF[n][1]}">${stof(n)} ${STOF[n][0].toLowerCase()}</span>`)
    .join('') || '<span class="stof">nog geen grondstoffen</span>';
// ------------------------------------------------------------------ bewegingen leren bij Meester Do
export const prijs = k =>
  Object.entries(k)
    .map(([n, a]) =>
      n === 'goud'
        ? `<span class="goud">${a}</span>`
        : `<span class="stof" style="--kl:${STOF[n][1]}">${a} ${STOF[n][0].toLowerCase()}</span>`,
    )
    .join('');
