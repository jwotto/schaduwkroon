// Je eigen poppetje ontwerpen en verkleden.

import { S, bewaar, pauzeer } from '../../staat.js';
import { stuur, op } from '../../basis.js';
import { el, toon, kaartEl, sluit } from '../scherm.js';
import { tekenPop } from '../tas.js';
import { HUID, HAAR, JAN } from '../../inhoud/uiterlijk/kleuren.js';
import { SLOT_NAAM } from '../../inhoud/uitrusting.js';
import { uiterlijk } from '../../spel/held.js';
import { sfx } from '../../geluid.js';

// ------------------------------------------------------------------ je eigen poppetje ontwerpen
const NAMEN = [
  'Jantje Willie',
  'Pim Paddestoel',
  'Tante Storm',
  'Sjors Slof',
  'Mo Meloen',
  'Kees Kaas',
  'Roos Rammel',
  'Bram Bonk',
  'Fien Flits',
  'Dirk Drol',
  'Noor Nootje',
  'Guus Gum',
  'Lot Lawaai',
  'Teun Toeter',
];
const KEUZES = [
  ['Huid', 'huid', [HUID.jan, HUID.licht, HUID.tint, HUID.jaimy, HUID.donker, HUID.groen, HUID.grijs]],
  [
    'Kapsel',
    'haarStijl',
    ['buzz', 'kort', 'kuif', 'stekels', 'hanenkam', 'krullen', 'bob', 'lang', 'vlechten', 'knot', 'staart', 'kaal'],
  ],
  ['Haarkleur', 'haar', Object.values(HAAR)],
  ['Gezicht', 'gezicht', ['snor', 'glad', 'baard', 'langebaard']],
  ['Ogen', 'ogen', ['gewoon', 'lach', 'boos']],
  ['Shirt', 'shirt', ['#1f3570', '#ff5757', '#38c789', '#7a4fc4', '#e8b84a', '#f9b3d5', '#3a3550', '#fffefb']],
  ['Broek', 'broek', ['#22222c', '#4a4f7a', '#8a5a3c', '#2f6b4f', '#7a3b2e', '#c9c7d4']],
  ['Bouw', 'bouw', ['gewoon', 'breed', 'smal', 'lang', 'klein']],
];
const BOUW = {
  gewoon: {},
  breed: { breed: 1.2 },
  smal: { breed: 0.88 },
  lang: { lang: 1.07 },
  klein: { lang: 0.9, breed: 1.08 },
};
function maakLook(k) {
  const o = { huid: k.huid, haar: k.haar, haarStijl: k.haarStijl, ogen: k.ogen, shirt: k.shirt, broek: k.broek, ...BOUW[k.bouw] };
  if (k.gezicht === 'snor') {
    o.snor = true;
    o.snorKleur = k.haar;
  }
  if (k.gezicht === 'baard') {
    o.baard = 'kort';
    o.baardKleur = k.haar;
  }
  if (k.gezicht === 'langebaard') {
    o.baard = 'lang';
    o.baardKleur = k.haar;
  }
  return o;
}
export function ontwerpScherm(f) {
  const k = {
    huid: HUID.jan,
    haarStijl: 'buzz',
    haar: JAN.haar,
    gezicht: 'snor',
    ogen: 'gewoon',
    shirt: '#1f3570',
    broek: '#22222c',
    bouw: 'gewoon',
  };
  const kaart = kaartEl(
    '',
    `<h1>WIE BEN JIJ?</h1><div class="ontwerp"><div class="ovoor"><canvas width="256" height="320"></canvas><input type="text" id="oNaam" maxlength="18" value="Jantje Willie" aria-label="Naam"><button class="knop twee mini" id="oVerzin">Verzin een naam</button></div><div class="okeuzes"></div></div><div class="rij"><button class="knop twee" id="oGok">Verras me</button><button class="knop" id="oKlaar" data-eerst>Dit ben ik</button></div>`,
  );
  toon('ontwerp', kaart, { vast: true });
  pauzeer(true);
  const cv = kaart.querySelector('canvas'),
    lijst = kaart.querySelector('.okeuzes');
  let t = 0;
  const teken = () => tekenPop(cv, { ...maakLook(k), wapen: 'zwaard' }, { adem: (t += 0.03) % 1 });
  const bouw = () => {
    lijst.innerHTML = '';
    for (const [naam, sleutel, opties] of KEUZES) {
      const rij = el(
        'div',
        'okeus',
        `<button class="knop twee mini" aria-label="${naam} vorige">◀</button><b>${naam}</b><span class="ostaal"></span><button class="knop twee mini" aria-label="${naam} volgende">▶</button>`,
      );
      const st = rij.querySelector('.ostaal'),
        v = k[sleutel];
      if (typeof v === 'string' && v[0] === '#') st.style.background = v;
      else st.textContent = v;
      const [links, rechts] = rij.querySelectorAll('button'),
        stap = d => {
          const i = opties.indexOf(k[sleutel]);
          k[sleutel] = opties[(i + d + opties.length) % opties.length];
          sfx('klik', { vol: 0.4 });
          bouw();
          (d < 0
            ? lijst.querySelector(`[aria-label="${naam} vorige"]`)
            : lijst.querySelector(`[aria-label="${naam} volgende"]`)
          ).focus();
        };
      links.onclick = () => stap(-1);
      rechts.onclick = () => stap(1);
      lijst.appendChild(rij);
    }
    teken();
  };
  bouw();
  const iv = setInterval(() => {
    if (!document.body.contains(cv)) return clearInterval(iv);
    teken();
  }, 60);
  kaart.querySelector('#oVerzin').onclick = () => {
    kaart.querySelector('#oNaam').value = NAMEN[Math.floor(Math.random() * NAMEN.length)];
    sfx('klik');
  };
  kaart.querySelector('#oGok').onclick = () => {
    for (const [, sleutel, opties] of KEUZES) k[sleutel] = opties[Math.floor(Math.random() * opties.length)];
    kaart.querySelector('#oNaam').value = NAMEN[Math.floor(Math.random() * NAMEN.length)];
    sfx('vaardigheid', { vol: 0.5 });
    bouw();
  };
  kaart.querySelector('#oNaam').addEventListener('keydown', e => e.stopPropagation());
  kaart.querySelector('#oKlaar').onclick = () => {
    clearInterval(iv);
    const naam = kaart.querySelector('#oNaam').value.trim().slice(0, 18) || 'Jantje Willie';
    sluit(true);
    f({ naam, look: maakLook(k) });
  };
}
op('kleedScherm', () => {
  S.mom ||= {};
  S.kast ||= {};
  const k = kaartEl(
    '',
    `<h1>KLEEDKAMER</h1><div class="ontwerp"><div class="ovoor"><canvas width="256" height="320"></canvas></div><div class="okeuzes"></div></div><div class="rij"><button class="knop" data-eerst id="klKlaar">Klaar</button></div>`,
  );
  toon('kleed', k);
  const cv = k.querySelector('canvas'),
    lijst = k.querySelector('.okeuzes'),
    teken = () => tekenPop(cv, uiterlijk(), { adem: 0.2 });
  for (const slot of ['hoofd', 'schouders', 'borst', 'handen', 'benen', 'voeten']) {
    const l = S.kast[slot] || [],
      nr = S.mom[slot],
      nu = nr === undefined ? null : l[nr];
    const rij = el(
      'div',
      'okeus',
      `<button class="knop twee mini" aria-label="${slot} vorige">◀</button><b>${SLOT_NAAM[slot]}</b><span class="ostaal" style="background:${nu ? nu.kl : 'var(--cream)'}">${nu ? nu.naam : 'wat je draagt'}</span><button class="knop twee mini" aria-label="${slot} volgende">▶</button>`,
    );
    const [li, re] = rij.querySelectorAll('button'),
      stap = d => {
        if (!l.length) return sfx('fout', { vol: 0.4 });
        let i = S.mom[slot] === undefined ? (d > 0 ? 0 : l.length - 1) : S.mom[slot] + d;
        if (i < 0 || i >= l.length) delete S.mom[slot];
        else S.mom[slot] = i;
        stuur('uiterlijk');
        sfx('klik', { vol: 0.4 });
        bewaar();
        setTimeout(() => {
          stuur('kleedScherm');
          setTimeout(
            () => document.querySelector(`#schermen [aria-label="${slot} ${d < 0 ? 'vorige' : 'volgende'}"]`)?.focus(),
            60,
          );
        }, 10);
      };
    li.onclick = () => stap(-1);
    re.onclick = () => stap(1);
    lijst.appendChild(rij);
  }
  setTimeout(teken, 30);
  k.querySelector('#klKlaar').onclick = () => sluit();
});
