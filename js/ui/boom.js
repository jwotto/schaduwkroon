// De skilltree van jouw klasse, en de sterren die je na level 30 kiest.

import { S, T, vLevel, boomVan, sterrenTegoed, bewaar, KLAPPER } from '../staat.js';
import { KLASSEN } from '../inhoud/klassen/index.js';
import { VAARDIG } from '../inhoud/vaardigheden.js';
import { STERREN } from '../inhoud/sterren.js';
import { stuur, op, kies } from '../basis.js';
import { sfx } from '../geluid.js';
import { toon, kaartEl, meldScherm, el } from './scherm.js';
import { svg } from './iconen.js';
import { tekenPop } from './tas.js';
import { takkenBoom } from './takkenboom.js';
import { banier } from './meldingen.js';

// de eerstvolgende grote beloning: [level, wat, het level ervoor]
export function volgendeBeloning() {
  const kl = KLASSEN[S.klasse],
    L = S.level,
    lijst = [
      ...[0, 1, 2, 3].map(i => [vLevel(i), 'je kracht ' + VAARDIG[kl.v[i]].naam]),
      [vLevel(4), VAARDIG[kl.ult].naam + ', je sterkste kracht'],
      [25, 'een tweede klasse'],
    ];
  const open = boomVan(S.klasse).filter(t => t.rij === KLAPPER && T(t.id)).length;
  [15, 22, 30].forEach((l, i) => i >= open && lijst.push([l, `je ${['eerste', 'tweede', 'derde'][i]} klapper`]));
  const ster = Math.max(35, (Math.floor(L / 5) + 1) * 5);
  lijst.push([ster, 'een nieuwe ster']);
  lijst.sort((a, b) => a[0] - b[0]);
  const i = lijst.findIndex(x => x[0] > L && x[0] < 9999);
  return [...lijst[i], Math.max(1, ...lijst.slice(0, i).map(x => x[0]), ster > 35 ? ster - 5 : 1)];
}
export function boomScherm() {
  const kl = KLASSEN[S.klasse];
  if (kl.beginner) return stuur('trainer', 'klasse'); // eerst een klasse, dan een boom
  const k = kaartEl('breed schermvullend', `<h1>${kl.naam.toUpperCase()}</h1>`);
  toon('boom', k);
  takkenBoom(k, {
    boom: S.klasse,
    plaatje: (cv, tak) => tekenPop(cv, { ...kl.look, ...tak.look }),
    kop() {
      const [l, wat, vorig] = volgendeBeloning(),
        nog = l - S.level;
      return `<strong>Level ${S.level}</strong><div class="maat"><i style="width:${(100 * (S.level - vorig)) / (l - vorig)}%"></i></div><span>Nog ${nog} ${nog === 1 ? 'level' : 'levels'} tot ${wat}</span>`;
    },
    knoppen: () => (sterrenTegoed() > 0 ? '<button class="knop mini" id="kSter">Kies een ster</button>' : ''),
    aan: vak => {
      const b = vak.querySelector('#kSter');
      if (b) b.onclick = () => stuur('sterKeuze');
    },
  });
}
meldScherm('boom', () => boomScherm());

// ------------------------------------------------------------------ sterren: na level 30 elke vijf levels een, één uit drie
let aanbod = null; // blijft hetzelfde tot je gekozen hebt, zodat opnieuw openen geen nieuwe keus geeft
op('sterKeuze', () => {
  if (sterrenTegoed() < 1) return boomScherm();
  if (!aanbod) {
    const kan = Object.keys(STERREN).filter(id => !(STERREN[id].eenmalig && S.sterren[id]));
    aanbod = [];
    while (aanbod.length < 3 && kan.length) {
      const id = kies(kan);
      kan.splice(kan.indexOf(id), 1);
      aanbod.push(id);
    }
  }
  const k = kaartEl('smal', '<h1>KIES EEN STER</h1><div class="zegens"></div>');
  toon('ster', k);
  aanbod.forEach((id, i) => {
    const s = STERREN[id],
      b = el(
        'button',
        'zegen kan',
        `${svg(s.icoon)}<div><b>${s.naam}${S.sterren[id] ? ' ' + (S.sterren[id] + 1) : ''}</b><span>${s.tekst}</span></div>`,
      );
    if (!i) b.dataset.eerst = 1;
    b.onclick = () => {
      S.sterren[id] = (S.sterren[id] || 0) + 1;
      aanbod = null;
      sfx('zegen');
      stuur('stats');
      bewaar();
      banier('NIEUWE STER', s.naam + '. ' + s.tekst, 4);
      boomScherm();
    };
    k.querySelector('.zegens').appendChild(b);
  });
});
