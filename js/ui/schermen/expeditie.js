// Schermen rond een expeditie: het missiebord, zegens, rusten en de uitslag.

import {
  groeiGevaar,
  maakMissies,
  startExpeditie,
  eindeExpeditie,
  kiesZegens,
  neemZegen,
  rustUit,
} from '../../expeditie/index.js';
import { S, bewaar } from '../../staat.js';
import { stuur, op } from '../../basis.js';
import { el, toon, kaartEl, sluit } from '../scherm.js';
import { svg } from '../iconen.js';
import { banier } from '../meldingen.js';
import { EIGEN } from '../../inhoud/eigenaardigheden.js';
import { WERELDEN, STOF } from '../../inhoud/werelden.js';
import { ZEGENS } from '../../inhoud/zegens.js';
import { DOELEN } from '../../inhoud/doelen.js';
import { ZELDZAAM } from '../../inhoud/uitrusting.js';
import { sfx } from '../../geluid.js';
import { vraagVast, heeftTouch } from '../../invoer.js';
import { kop, schedels, stofRij, voorraadRij } from './onderdelen.js';

// ------------------------------------------------------------------ het missiebord
op('missiebord', () => {
  if (groeiGevaar()) {
    bewaar();
    stuur('bottoZegt', 'Die makkelijke missies zijn niks meer voor jou. Ik heb zwaardere opgehangen.');
    stuur('melding', 'Je bent sterker geworden. Er hangt een hoger gevaar op het bord');
    sfx('ontgrendel');
  }
  const ms = maakMissies(),
    k = kaartEl(
      'bord geenblad',
      `<h1>MISSIEBORD</h1><div class="missies"></div><p class="voorraad vast"><b>In de stad</b> ${voorraadRij()}</p>`,
    );
  toon('missiebord', k);
  const lijst = k.querySelector('.missies');
  // wat levert deze missie op voor het verhaal? Een bewoner of een schildplaat is belangrijk, de rest is een gewone missie.
  const soort = m => {
    const verhaal = DOELEN[m.doel].verhaal?.();
    return verhaal
      ? ['verhaal', 'BELANGRIJK', verhaal]
      : m.verre
        ? ['extra', 'VERRE REIS', 'Met het luchtschip, naar waar niemand komt. Heel zwaar, en veel meer buit.']
        : m.dag
          ? ['extra', 'KERKER VAN DE DAG', 'Elke dag een andere. Voor het record en dubbel goud.']
          : m.gevaar >= (S.vrij[m.wereld] || 1) && m.gevaar < 9
            ? ['stap', 'VOORUITGANG', `Haal je deze, dan kom je dichter bij gevaar ${m.gevaar + 1} in deze wereld.`]
            : ['gewoon', 'GEWONE MISSIE', 'Voor goud, grondstoffen en ervaring.'];
  };
  ms.forEach((m, i) => {
    const W = WERELDEN[m.wereld],
      d = DOELEN[m.doel],
      [srt, merk, uitleg] = soort(m);
    const b = el(
      'button',
      'missie msoort-' + srt + (m.dag ? ' dag' : ''),
      `<div class="mmerk"><b>${srt === 'verhaal' ? '★ ' : ''}${merk}</b><span>${uitleg}</span></div><div class="mkop" style="${m.dag ? kop(0x1a1a2e) : kop(W.kleur)}"><b>${m.naam}</b><span>${W.naam} · level ${m.lvl}${m.dag ? (S.dagKlaar === m.dag ? ' · vandaag al gehaald' : ' · vandaag dubbel goud') : ''}</span></div>
      <div class="mdoel">${schedels(m.gevaar)}<b>${d.naam}</b><span>${d.tekst(m)}</span>${[m.eigen, m.eigen2]
        .filter(Boolean)
        .map(e => `<span class="eigen"><b>${EIGEN[e].naam}.</b> ${EIGEN[e].tekst}</span>`)
        .join('')}</div>
      <div class="mloon"><span class="goud">${m.goud}</span><span class="stof" style="--kl:${STOF[W.stof][1]}">${m.stof} ${STOF[W.stof][0].toLowerCase()}</span><span>${m.kamers + 1} kamers</span>${m.doel === 'baas' ? '<span class="baasmerk">schildplaat van Dobber</span>' : ''}</div>`,
    );
    if (i === 0) b.dataset.eerst = 1;
    b.onclick = () => {
      sluit(true);
      startExpeditie(m);
      if (!heeftTouch) vraagVast();
    };
    lijst.appendChild(b);
  });
});
op('expeditieStart', m => {
  const W = WERELDEN[m.wereld];
  banier(m.naam.toUpperCase(), `${DOELEN[m.doel].naam} · gevaar ${m.gevaar} · ${W.naam}`, 4.5);
});
// ------------------------------------------------------------------ zegens en rusten
op('zegenKeuze', () => {
  if (!S.run) return;
  const opties = kiesZegens(),
    k = kaartEl('smal', `<h1>KIES EEN ZEGEN</h1><div class="zegens"></div>`);
  toon('zegen', k, { vast: true });
  const lijst = k.querySelector('.zegens');
  opties.forEach((z, i) => {
    const { naam, tekst, icoon } = ZEGENS[z],
      heb = S.run.zegens[z] || 0,
      b = el('button', 'zegen', `${svg(icoon)}<div><b>${naam}${heb ? ' ' + (heb + 1) : ''}</b><span>${tekst}</span></div>`);
    if (!i) b.dataset.eerst = 1;
    b.onclick = () => {
      neemZegen(z);
      sluit(true);
      if (!heeftTouch) vraagVast();
    };
    lijst.appendChild(b);
  });
});
op('rustKeuze', d => {
  const k = kaartEl('smal', `<h1>KAMPVUUR</h1><div class="zegens"></div>`);
  toon('rust', k);
  const lijst = k.querySelector('.zegens');
  const a = el(
    'button',
    'zegen',
    `${svg('hart')}<div><b>Uitrusten</b><span>Geneest 60% van je leven en vult je drankjes aan tot twee.</span></div>`,
  );
  a.dataset.eerst = 1;
  a.onclick = () => {
    sluit(true);
    rustUit(d, 'genees');
    if (!heeftTouch) vraagVast();
  };
  const b = el(
    'button',
    'zegen',
    `${svg('ster')}<div><b>Een zegen</b><span>Geen rust, wel een nieuwe kracht voor de rest van de expeditie.</span></div>`,
  );
  b.onclick = () => {
    sluit(true);
    rustUit(d, 'zegen');
  };
  lijst.append(a, b);
});
op('expeditieVraag', klaar => {
  if (klaar) return eindeExpeditie('klaar');
  const run = S.run,
    k = kaartEl(
      'smal',
      `<h1>TERUG NAAR HUIS?</h1><p>Je houdt wat je vond, maar de missie telt niet.</p><p class="voorraad"><b>Gevonden</b> ${stofRij(run.buit)} <span class="goud">${run.goud}</span></p><div class="rij"><button class="knop twee" id="eBlijf" data-eerst>Blijven</button><button class="knop" id="eWeg">Naar huis</button></div>`,
    );
  toon('expvraag', k);
  k.querySelector('#eBlijf').onclick = () => sluit();
  k.querySelector('#eWeg').onclick = () => {
    sluit(true);
    eindeExpeditie('terug');
  };
});
// ------------------------------------------------------------------ afloop
const NEER = [
  'Botto heeft je naar huis gesleept. Hij klaagt over zijn rug.',
  'Je werd wakker in Bottopia met een goblinlaars als hoofdkussen.',
  'Volgens Botto ging het "tot op zekere hoogte" goed.',
  'De monsters hebben je netjes buiten gezet. Met een briefje.',
  'Dat ging mis. Maar wel in stijl.',
];
op('expeditieEinde', u => {
  if (!u.m) return;
  setTimeout(() => {
    if ((u.reeks || 0) > (S.record || 0)) S.record = u.reeks;
  }, 600);
  const m = u.m,
    titel = { klaar: 'MISSIE GESLAAGD', terug: 'VEILIG THUIS', neer: 'JE BENT GEVALLEN' }[u.soort];
  const k = kaartEl(
    'smal',
    `<h1>${titel}</h1><p><b>${m.naam}</b><br>${u.soort === 'neer' ? NEER[Math.floor(Math.random() * NEER.length)] + ' De helft van wat je vond bleef daar liggen.' : u.soort === 'terug' ? 'Je bent heelhuids terug. De missie staat niet meer op het bord.' : DOELEN[m.doel].naam + ', gedaan in ' + u.minuten + ' minuten.'}</p>
    <p class="voorraad"><b>Mee naar huis</b> ${stofRij(u.buit, u.kwijt)} <span class="goud">${u.goud}</span></p>
    ${u.item ? `<p class="voorraad"><b>Beloning</b> <span style="color:${ZELDZAAM[u.item.z].kleur};font-weight:700">${u.item.naam}</span>${S.aan[u.item.slot] === u.item ? ' · aangetrokken' : ''}</p>` : ''}${u.baasItem ? `<p class="nieuwvrij">${svg('ster')} Van de baas: ${u.baasItem.naam}</p>` : ''}${u.relikwie ? `<p class="nieuwvrij">${svg('ster')} ${u.relikwie.naam}: ${u.relikwie.tekst}</p>` : ''}${u.xp ? `<p class="voorraad"><b>Ervaring</b> ${u.xp}</p>` : ''}${u.vrij ? `<p class="nieuwvrij">${svg('ster')} Vrijgespeeld: ${u.vrij}</p>` : ''}${u.bijna ? `<p class="voorraad"><b>${u.bijna}</b></p>` : ''}${u.sec ? `<p class="voorraad"><b>Tijd</b> ${Math.floor(u.sec / 60)}:${String(u.sec % 60).padStart(2, '0')} · ${u.record}</p>` : ''}${
      u.cijfers
        ? `<p class="voorraad"><b>Gevechtskamers</b> ${u.cijfers
            .split('')
            .map(c => `<span class="cijfer c${c}">${c}</span>`)
            .join('')}</p>`
        : ''
    }${u.reeks >= 5 ? `<p class="voorraad"><b>Langste reeks</b> ${u.reeks} vijanden zonder geraakt te worden${u.reeks > (S.record || 0) ? '. Nieuw record!' : ''}</p>` : ''}
    <div class="rij"><button class="knop" data-eerst>Verder</button></div>`,
  );
  setTimeout(
    () => {
      toon('expeinde', k, { vast: true });
      k.querySelector('.knop').onclick = () => {
        sluit();
        if (u.m.doel === 'slot' && u.soort === 'klaar') return stuur('eindeVerhaal');
        if (!heeftTouch) vraagVast();
      };
    },
    u.soort === 'neer' ? 0 : 300,
  );
});
