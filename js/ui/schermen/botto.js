// Botto: zijn onderdelen, zijn boom en hoe hij zich gedraagt.

import { BOTTO_KLASSEN } from '../../inhoud/bottoklassen.js';
import { S, bewaar, T, vanBotto, kanTalent, kiesTalent, talentBereikbaar } from '../../staat.js';
import { stuur, op } from '../../basis.js';
import { el, toon, kaartEl, sluit } from '../scherm.js';
import { svg } from '../iconen.js';
import { banier } from '../meldingen.js';
import { tekenKop } from '../tas.js';
import { kanBetalen, betaal } from '../../stad.js';
import { B, bottoGrens, bottoXpNodig, deel, deelKost, bottoKiest } from '../../maat.js';
import { DELEN, GEDRAG } from '../../inhoud/bottodelen.js';
import { GEHEUGEN } from '../../inhoud/bottozinnen.js';
import { BOOM } from '../../inhoud/klassen/index.js';
import { praat } from '../../botto/praten.js';
import { sfx } from '../../geluid.js';
import { voorraadRij, prijs } from './onderdelen.js';

// ------------------------------------------------------------------ Botto: wie hij is, wat hij doet en wat hij weet
// ------------------------------------------------------------------ de boom van Botto: een eigen pagina, van boven naar beneden
// Bovenaan Botto zelf, daaronder vier takken met onderdelen (die bouw je in met grondstoffen) en een tak met zijn vaardigheden (die leert hij met zijn eigen punten).
// Je ziet alleen wat hij al heeft en de eerstvolgende stap.
op('bottoBoom', houd => {
  const oud = houd && document.querySelector('#scherm_bottoboom .vkaart'),
    schuif = oud ? [oud.scrollLeft, oud.scrollTop] : null;
  const b = B(),
    inStad = !S.run,
    k = kaartEl('breed schermvullend'),
    ids = Object.keys(DELEN),
    eigen = (BOOM[S.klasse] || []).filter(t => vanBotto(t));
  k.innerHTML = `<h1>BOTTO</h1><div class="rij" style="justify-content:space-between;margin-bottom:0.4rem;flex-wrap:wrap;gap:0.3rem"><span class="voorraad" style="margin:0"><span class="goud">${S.goud}</span> ${voorraadRij()}</span><span><button class="knop twee mini" id="bZelf">${b.zelfKiezen ? 'Botto kiest zelf: aan' : 'Botto kiest zelf: uit'}</button>${b.punten > 0 ? ' <button class="knop mini" id="bNu">Laat hem nu kiezen</button>' : ''} <b class="vpunten${b.punten > 0 ? ' heeft' : ''}">${'●'.repeat(Math.min(b.punten || 0, 12))} ${b.punten || 0} ${b.punten === 1 ? 'punt' : 'punten'}</b></span></div><div class="vwrap"><div class="vkaart groot"><div class="vveld"></div></div><div class="vinfo verborgen" id="bInfo"></div></div>`;
  toon('bottoboom', k);
  k.querySelector('#bZelf').onclick = () => {
    b.zelfKiezen = !b.zelfKiezen;
    sfx('klik');
    bewaar();
    if (b.zelfKiezen && b.punten > 0) bottoKiest();
    stuur('bottoBoom');
  };
  k.querySelector('#bNu')?.addEventListener('click', () => {
    bottoKiest();
    stuur('bottoBoom');
  });
  const kaart = k.querySelector('.vkaart'),
    veld = kaart.querySelector('.vveld'),
    info = k.querySelector('#bInfo'),
    N = ids.length + 1,
    KOLOM = Math.max(170, Math.floor((kaart.clientWidth - 28) / N)),
    BREED = N * KOLOM,
    STAP = 118,
    TOP = 84,
    HOOG = TOP + 6 * STAP + 40;
  const KL = ['#ff5757', '#0061e0', '#38c789', '#fff069', '#f9b3d5'],
    ICOON = { kern: 'vuur', armen: 'zwaard', pantser: 'schild', antenne: 'oog' };
  veld.style.width = BREED + 'px';
  veld.style.height = HOOG + 'px';
  veld.style.margin = '0 auto';
  const kx = a => KOLOM * (a + 0.5),
    ry = n => TOP + (n + 1) * STAP,
    tplek = t => {
      const zelfde = eigen.filter(x => x.rij === t.rij);
      return [kx(ids.length) + (zelfde.indexOf(t) - (zelfde.length - 1) / 2) * Math.min(110, KOLOM * 0.5), ry(t.rij)];
    };
  const lijn = (x1, y1, x2, y2, aan, kleur) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1a1a2e" stroke-width="${aan ? 13 : 7}" stroke-linecap="round" opacity="${aan ? 1 : 0.45}"/>` +
    (aan ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${kleur}" stroke-width="6" stroke-linecap="round"/>` : '');
  let lijnen = '';
  ids.forEach((id, a) => {
    const L = deel(id);
    for (let n = 0; n <= Math.min(4, L); n++)
      lijnen += n ? lijn(kx(a), ry(n - 1), kx(a), ry(n), n < L, KL[a]) : lijn(BREED / 2, TOP, kx(a), ry(0), n < L, KL[a]);
  });
  const zicht = eigen.filter(t => talentBereikbaar(t));
  for (const t of zicht) {
    const [x, y] = tplek(t),
      heb = T(t.id) > 0;
    if (t.rij === 0) lijnen += lijn(BREED / 2, TOP, x, y, heb, KL[4]);
    else for (const v of eigen.filter(x => x.rij === t.rij - 1 && T(x.id) > 0)) lijnen += lijn(...tplek(v), x, y, heb, KL[4]);
  }
  veld.innerHTML = `<svg width="${BREED}" height="${HOOG}" style="position:absolute;left:0;top:0">${lijnen}</svg><div class="vmidden" style="left:${BREED / 2}px;top:${TOP}px;background:var(--cream)"><canvas width="128" height="128"></canvas></div>`;
  tekenKop(veld.querySelector('canvas'), null, true);
  const vonken = (x, y) => {
    for (let i = 0; i < 10; i++) {
      const v = el('i', 'vvonk');
      v.style.left = x + 'px';
      v.style.top = y + 'px';
      v.style.setProperty('--dx', Math.cos(i * 0.63) * 70 + 'px');
      v.style.setProperty('--dy', Math.sin(i * 0.63) * 70 + 'px');
      v.style.background = KL[i % 5];
      veld.appendChild(v);
    }
  };
  const koop = id => {
    const L = deel(id);
    if (L >= 5) return;
    if (!inStad) return stuur('melding', 'Dat kan alleen thuis in Bottopia');
    if (!betaal(deelKost(id))) {
      sfx('fout');
      return stuur('melding', 'Je komt nog iets tekort');
    }
    b.deel[id] = L + 1;
    sfx('levelOp', { toon: 5 });
    bewaar();
    stuur(
      'bottoZegt',
      ['Oeh, dat kietelt.', 'Ik voel me als nieuw. Bijna.', 'Zit er nu een schroef los of juist vast?'][
        Math.floor(Math.random() * 3)
      ],
    );
    laatsteDeel = id;
    netGeleerd = id + L;
    stuur('bottoBoom', true);
  };
  const leer = t => {
    if (kiesTalent(t)) {
      sfx('vaardigheid');
      bewaar();
      laatsteDeel = t.id;
      netGeleerd = t.id;
      stuur('bottoBoom', true);
    }
  };
  ids.forEach((id, a) => {
    const d = DELEN[id],
      L = deel(id);
    for (let n = 0; n <= Math.min(4, L); n++) {
      const heb = n < L,
        kost = heb ? null : deelKost(id),
        kan = !heb && inStad && kanBetalen(kost),
        sleutel = id + n;
      const knop = el(
        'button',
        'tn vn ' +
          (heb ? 'vol' : kan ? 'kan' : 'dicht') +
          (bottoZicht && !bottoZicht.has(sleutel) ? ' nieuw' : '') +
          (netGeleerd === sleutel ? ' net' : ''),
        svg(ICOON[id] || 'robot') + `<em>${n + 1}</em>`,
      );
      knop.style.left = kx(a) + 'px';
      knop.style.top = ry(n) + 'px';
      knop.style.setProperty('--tak', KL[a]);
      knop.title = d[0] + ' ' + (n + 1);
      knop.dataset.sl = sleutel;
      if (id === laatsteDeel && !heb) knop.dataset.eerst = 1;
      // aanwijzen laat zien wat het is en wat het kost, drukken bouwt het meteen in
      const wijs = () => {
        veld.querySelectorAll('.tn').forEach(x => x.classList.remove('gekozen'));
        knop.classList.add('gekozen');
        info.classList.remove('verborgen');
        info.innerHTML = `<b>${d[0]} ${n + 1}</b><p>${d[1]}</p>${heb ? '' : `<p class="mloon" style="border:0;padding:0">${prijs(kost)}</p>`}`;
      };
      knop.onfocus = wijs;
      knop.onmouseenter = wijs;
      knop.onclick = () => {
        wijs();
        if (!heb) koop(id);
      };
      veld.appendChild(knop);
    }
    const naam = el('div', 'vtak klein', `<b>${d[0]}</b>`);
    naam.style.left = kx(a) + 'px';
    naam.style.top = TOP + 56 + 'px';
    naam.style.setProperty('--tak', KL[a]);
    veld.appendChild(naam);
  });
  for (const t of zicht) {
    const [x, y] = tplek(t),
      rang = T(t.id),
      kan = kanTalent(t);
    const knop = el(
      'button',
      'tn vn ' +
        (rang >= t.max ? 'vol' : rang ? 'heeft' : '') +
        (kan ? ' kan' : '') +
        (bottoZicht && !bottoZicht.has(t.id) ? ' nieuw' : '') +
        (netGeleerd === t.id ? ' net' : ''),
      svg('ster') + `<em>${rang}/${t.max}</em>`,
    );
    knop.style.left = x + 'px';
    knop.style.top = y + 'px';
    knop.style.setProperty('--tak', KL[4]);
    knop.title = t.naam;
    knop.dataset.sl = t.id;
    if (laatsteDeel === t.id) knop.dataset.eerst = 1;
    const wijs = () => {
      veld.querySelectorAll('.tn').forEach(x => x.classList.remove('gekozen'));
      knop.classList.add('gekozen');
      info.classList.remove('verborgen');
      info.innerHTML = `<b>${t.naam}</b> <small>rang ${rang}/${t.max} · 1 punt van Botto</small><p>${t.tekst}</p>`;
    };
    knop.onfocus = wijs;
    knop.onmouseenter = wijs;
    knop.onclick = () => {
      wijs();
      if (rang < t.max) {
        if (kan) leer(t);
        else sfx('fout', { vol: 0.4 });
      }
    };
    veld.appendChild(knop);
  }
  {
    const naam = el('div', 'vtak klein', '<b>Vaardigheden</b>');
    naam.style.left = kx(ids.length) + 'px';
    naam.style.top = TOP + 56 + 'px';
    naam.style.setProperty('--tak', KL[4]);
    veld.appendChild(naam);
  }
  if (netGeleerd) {
    const kn = veld.querySelector(`[data-sl="${netGeleerd}"]`);
    if (kn) vonken(parseFloat(kn.style.left), parseFloat(kn.style.top));
    netGeleerd = null;
  }
  bottoZicht = new Set([...veld.querySelectorAll('.tn')].map(x => x.dataset.sl));
  if (schuif) {
    kaart.scrollLeft = schuif[0];
    kaart.scrollTop = schuif[1];
  } else
    requestAnimationFrame(() => {
      kaart.scrollLeft = (veld.offsetWidth - kaart.clientWidth) / 2;
    });
  if (houd)
    setTimeout(() => (veld.querySelector('[data-eerst]') || veld.querySelector('.tn.kan'))?.focus({ preventScroll: true }), 0);
});
let bottoZicht = null,
  netGeleerd = null;
let laatsteDeel = null; // het onderdeel dat je net inbouwde houdt de aandacht
op('bottoScherm', () => {
  const b = B(),
    inStad = !S.run,
    k = kaartEl('breed'),
    kl = b.klasse ? BOTTO_KLASSEN[b.klasse] : null,
    grens = bottoGrens();
  k.innerHTML = `<h1>BOTTO</h1><div class="bottoindeling"><div class="pop"><canvas id="bKop" width="256" height="256"></canvas>
      <b>${kl ? kl.naam : 'Hulpje'}, level ${b.lvl}${b.lvl >= grens ? ' (max)' : ''}</b>${b.lvl >= grens ? '' : `<div class="maat"><i style="width:${Math.min(100, Math.round((b.xp / bottoXpNodig(b.lvl)) * 100))}%"></i><em>${b.xp} / ${bottoXpNodig(b.lvl)}</em></div>`}<b>Band ${b.band.lvl}</b>
      <button class="knop" id="bBoom" data-eerst>Onderdelen${b.punten > 0 ? ' · ' + b.punten + (b.punten === 1 ? ' punt' : ' punten') : ''}</button></div><div>
    <div class="rij" id="bPraat" style="justify-content:flex-start;gap:0.4rem;flex-wrap:wrap"></div>
    ${b.lvl >= 10 && inStad ? `<h2>${kl ? 'Rol van Botto (wisselen kan altijd)' : 'Kies een rol voor Botto'}</h2><div class="zegens" id="bKlas"></div>` : ''}
    <h2>Gedrag</h2><div class="okeuzes" id="bGedrag"></div>
    <details class="vouw"><summary>Geheugen (${b.geheugen} van ${GEHEUGEN.length})</summary><div class="toetsen">${
      GEHEUGEN.slice(0, b.geheugen)
        .map((t, i) => `<b>${i + 1}</b><span>${t}</span>`)
        .join('') || '<b></b><span>Nog niets.</span>'
    }</div></details>
    <details class="vouw"><summary>Logboek</summary><div class="toetsen">${b.log.map(t => `<b>·</b><span>${t}</span>`).join('') || '<b></b><span>Nog leeg.</span>'}</div></details></div></div>`;
  toon('quests', k);
  tekenKop(k.querySelector('#bKop'), null, true);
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
  const bk = k.querySelector('#bKlas');
  if (bk)
    for (const [id, c] of Object.entries(BOTTO_KLASSEN)) {
      const heb = b.klasse === id,
        kost = b.klasse ? { goud: 150, onderdeel: 4 } : { goud: 0 };
      const knop = el(
        'button',
        'zegen' + (heb ? ' heb' : kanBetalen(kost) ? ' kan' : ' nietkan'),
        `${svg(c.icoon)}<div><b>${c.naam}${heb ? ' ✓' : ''}</b><span>${c.tekst}</span>${b.klasse && !heb ? `<span class="mloon" style="border:0;padding:0.2rem 0 0">Ombouwen: ${prijs(kost)}</span>` : ''}</div>`,
      );
      knop.onclick = () => {
        if (heb) return;
        if (!betaal(kost)) {
          sfx('fout');
          return stuur('melding', 'Ombouwen kost onderdelen en goud');
        }
        b.klasse = id;
        sfx('levelOp');
        bewaar();
        banier('BOTTO IS NU ' + c.naam.toUpperCase(), c.tekst, 5);
        sluit();
      };
      bk.appendChild(knop);
    }
});
