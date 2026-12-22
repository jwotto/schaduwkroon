// De stad: bouwen, bewegingen leren en het stadhuis.

import { S, bewaar, geb } from '../../staat.js';
import { stuur, op } from '../../basis.js';
import { el, toon, kaartEl, sluit } from '../scherm.js';
import { svg } from '../iconen.js';
import { banier } from '../meldingen.js';
import { MOVES } from '../../inhoud/bewegingen.js';
import { kanBetalen, betaal, aantalBewoners } from '../../stad.js';
import { gunst, offerKost, offer, magBouwen, bouwKost, bouwGrens, bouw } from '../../stadbouw.js';
import { GEBOUWEN, MAX_GEBOUW } from '../../inhoud/gebouwen.js';
import { AMBACHT, PERKS } from '../../inhoud/ambachten.js';
import { BEWONERS, VERMIST, volgendeBewoner } from '../../inhoud/bewoners.js';
import { sfx } from '../../geluid.js';
import { kop, voorraadRij, prijs } from './onderdelen.js';

op('movesScherm', () => {
  const k = kaartEl(
    'smal',
    `<h1>BEWEGINGEN</h1><div class="zegens"></div><p class="voorraad vast"><b>Je hebt</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p>`,
  );
  toon('moves', k);
  const lijst = k.querySelector('.zegens');
  let eerst = true;
  for (const [id, { naam, tekst, lvl, kost }] of Object.entries(MOVES)) {
    const heb = !!S.moves[id],
      b = el(
        'button',
        'zegen' + (heb ? ' heb' : S.level >= lvl && kanBetalen(kost) ? ' kan' : ' nietkan'),
        `${svg('spring')}<div><b>${naam}${heb ? ' ✓' : ''}</b><span>${tekst}</span>${heb ? '' : `<span class="mloon" style="border:0;padding:0.2rem 0 0">${S.level < lvl ? 'Vanaf level ' + lvl : prijs(kost)}</span>`}</div>`,
      );
    if (!heb && eerst) {
      b.dataset.eerst = 1;
      eerst = false;
    }
    b.onclick = () => {
      if (heb) return;
      if (S.level < lvl) return stuur('melding', 'Daar ben je nog niet sterk genoeg voor');
      if (!betaal(kost)) {
        sfx('fout');
        return stuur('melding', 'Je komt nog iets tekort');
      }
      S.moves[id] = true;
      sfx('zegen');
      bewaar();
      banier(naam.toUpperCase(), 'Geleerd! ' + tekst, 4.5);
      stuur('movesScherm');
    };
    lijst.appendChild(b);
  }
});
// ------------------------------------------------------------------ hoe staat de stad ervoor
op('stadScherm', () => {
  const thuis = VERMIST.filter(id => S.stad.bewoners[id]),
    weg = VERMIST.length - thuis.length,
    volgende = BEWONERS[volgendeBewoner()];
  const k = kaartEl(
    'smal',
    `<h1>BOTTOPIA</h1>
    <div class="tegels"><div><b>${aantalBewoners()}</b><span>bewoners</span><small>nog ${weg} vermist</small></div><div><b>${S.klaar || 0}</b><span>expedities gehaald</span><small>van ${S.expedities || 0}</small></div><div><b>${S.scherven} / 5</b><span>schildplaten</span><small>van Dobber</small></div></div>
    <p class="voorraad vast"><b>Voorraad</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p>
    <p>${thuis.length ? '<b>Teruggebracht:</b> ' + thuis.map(id => BEWONERS[id].naam).join(', ') + '.' : 'Je hebt nog niemand teruggebracht. Kies op het missiebord een missie met "Bevrijd een bewoner".'}</p>
    <h2>Ambachten</h2><div class="ambachten">${Object.entries(AMBACHT)
      .map(([a, naam]) => {
        const o = S.ambacht?.[a] || { lvl: 1, xp: 0 },
          vp = PERKS[a].find(x => x[0] > o.lvl),
          deel_ = Math.min(100, Math.round((o.xp / (20 * o.lvl)) * 100));
        return `<b>${naam} ${o.lvl}</b><div class="maat"><i style="width:${deel_}%"></i><em>${o.xp} / ${20 * o.lvl}</em></div><span>${vp ? `${vp[1].split(':')[0]} op niveau ${vp[0]}` : 'Alles vrijgespeeld'}</span>`;
      })
      .join('')}</div>
    ${volgende ? `<p><b>Wie er hierna terugkomt:</b> ${volgende.naam}. ${volgende.vrij}</p>` : '<p>Iedereen is thuis. Berta huilt een beetje.</p>'}<div class="rij"><button class="knop" data-eerst>Mooi</button></div>`,
  );
  toon('stad', k);
  k.querySelector('.knop').onclick = () => sluit();
});

// ------------------------------------------------------------------ bouwen bij Jaimy
let laatstGekocht = null,
  netGekocht = false; // wat je net kocht: het scherm blijft open en de aandacht blijft daar
op('bouwScherm', () => {
  if (!netGekocht) laatstGekocht = null;
  netGekocht = false;
  const k = kaartEl(
    'breed',
    `<h1>BOUWEN</h1><p class="voorraad vast"><b>Je hebt</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p><div class="missies"></div>`,
  );
  toon('bouw', k);
  const lijst = k.querySelector('.missies');
  let eerst = true;
  {
    const kost = offerKost(),
      kan = kanBetalen(kost),
      b = el(
        'button',
        'missie' + (kan ? ' kan' : ' nietkan'),
        `<div class="mkop" style="${kop(0x38c789)}"><b>Altaar van de Schildpad</b><span>gunst ${gunst()} · zonder einde</span></div><div class="mdoel"><span>Elke gunst geeft 1% meer leven en schade. Elke vijfde laat het eiland groeien.</span></div><div class="mloon">${prijs(kost)}</div>`,
      );
    b.onclick = () => {
      if (!betaal(kost)) {
        sfx('fout');
        return stuur('melding', 'Je komt nog iets tekort');
      }
      offer();
      laatstGekocht = 'altaar';
      netGekocht = true;
      stuur('bouwScherm');
    };
    if (laatstGekocht === 'altaar') {
      b.dataset.eerst = 1;
      eerst = false;
    }
    lijst.appendChild(b);
  }
  for (const [id, g] of Object.entries(GEBOUWEN)) {
    const L = geb(id),
      mag = magBouwen(id),
      vol = L >= MAX_GEBOUW,
      grens = L >= bouwGrens(id),
      kost = vol ? null : bouwKost(id),
      kanNu = mag && !vol && !grens && kanBetalen(kost);
    const b = el(
      'button',
      'missie' + (kanNu ? ' kan' : ' nietkan'),
      `<div class="mkop" style="${kop(g[3])}"><b>${g[0]}</b><span>${'●'.repeat(L)}${'○'.repeat(MAX_GEBOUW - L)} niveau ${L}</span></div><div class="mdoel"><span>${g[4]}</span></div>
      <div class="mloon">${!mag ? 'Eerst ' + BEWONERS[g[1]].naam + ' terughalen' : vol ? 'Helemaal af' : grens ? 'Eerst het stadhuis hoger' : prijs(kost)}</div>`,
    );
    if (laatstGekocht ? laatstGekocht === id : kanNu && eerst) {
      b.dataset.eerst = 1;
      eerst = false;
    }
    b.onclick = () => {
      if (!mag || vol || grens) return sfx('fout', { vol: 0.5 });
      if (!betaal(kost)) {
        sfx('fout');
        return stuur('melding', 'Je komt nog iets tekort');
      }
      bouw(id);
      laatstGekocht = id;
      netGekocht = true;
      stuur('bouwScherm');
    };
    lijst.appendChild(b);
  }
});
