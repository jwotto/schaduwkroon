// Schermen van de nieuwe game: het missiebord, zegens kiezen, rusten, en de afloop van een expeditie.
import { G, S, bewaar, stof } from './staat.js';
import { stuur, op } from './basis.js';
import { el, svg, toon, kaartEl, sluit, banier } from './ui.js';
import { WERELDEN, STOF, ZEGENS, DOELEN, maakMissies, startExpeditie, eindeExpeditie, expeditie, kiesZegens, neemZegen, rustUit } from './expeditie.js';
import { VIJAND, ZELDZAAM } from './data.js';
import { sfx } from './geluid.js';
import { vraagVast, heeftTouch } from './invoer.js';

const schedels = n => '<span class="schedels">' + '☠'.repeat(Math.min(n, 5)) + (n > 5 ? ' +' + (n - 5) : '') + '</span>';
const stofRij = (buit, kwijt = {}) => Object.entries(buit).filter(([, a]) => a > 0).map(([n, a]) => `<span class="stof" style="--kl:${STOF[n][1]}">${a} ${STOF[n][0].toLowerCase()}${kwijt[n] ? ` <small>(${kwijt[n]} kwijt)</small>` : ''}</span>`).join('') || '<span class="stof">niets</span>';
export const voorraadRij = () => Object.keys(STOF).filter(n => stof(n) > 0).map(n => `<span class="stof" style="--kl:${STOF[n][1]}">${stof(n)} ${STOF[n][0].toLowerCase()}</span>`).join('') || '<span class="stof">nog geen grondstoffen</span>';

op('banier', (a, b, c) => banier(a, b, c));
// ------------------------------------------------------------------ het missiebord
op('missiebord', () => {
  const ms = maakMissies(), k = kaartEl('', `<h1>MISSIEBORD</h1><p>Kies een expeditie. Elke kerker is anders opgebouwd. Ga je neer, dan ben je de helft kwijt van wat je daar vond.</p><div class="missies"></div><p class="voorraad"><b>In de stad</b> ${voorraadRij()}</p>`);
  toon('missiebord', k); const lijst = k.querySelector('.missies');
  ms.forEach((m, i) => { const W = WERELDEN[m.wereld], d = DOELEN[m.doel];
    const b = el('button', 'missie', `<div class="mkop" style="background:#${W.themas[m.thema].plat.toString(16).padStart(6, '0')}"><b>${m.naam}</b><span>${W.naam} · level ${m.lvl}</span></div>
      <div class="mdoel">${schedels(m.gevaar)}<b>${d.naam}</b><span>${d.tekst(m)}</span></div>
      <div class="mloon"><span class="goud">${m.goud}</span><span class="stof" style="--kl:${STOF[W.stof][1]}">${m.stof} ${STOF[W.stof][0].toLowerCase()}</span><span>${m.kamers + 1} kamers</span>${m.doel === 'baas' ? '<span class="baasmerk">scherf van de Zonnekroon</span>' : ''}</div>`);
    if (i === 0) b.dataset.eerst = 1; b.onclick = () => { sluit(true); startExpeditie(m); if (!heeftTouch) vraagVast(); }; lijst.appendChild(b); });
});
op('expeditieStart', m => { const W = WERELDEN[m.wereld]; banier(m.naam.toUpperCase(), `${DOELEN[m.doel].naam} · gevaar ${m.gevaar} · ${W.naam}`, 4.5); });
// ------------------------------------------------------------------ zegens en rusten
op('zegenKeuze', () => {
  if (!S.run) return; const opties = kiesZegens(), k = kaartEl('smal', `<h1>KIES EEN ZEGEN</h1><p>Geldt tot het einde van deze expeditie.</p><div class="zegens"></div>`);
  toon('zegen', k, { vast: true }); const lijst = k.querySelector('.zegens');
  opties.forEach((z, i) => { const [naam, tekst, ic] = ZEGENS[z], heb = S.run.zegens[z] || 0, b = el('button', 'zegen', `${svg(ic)}<div><b>${naam}${heb ? ' ' + (heb + 1) : ''}</b><span>${tekst}</span></div>`); if (!i) b.dataset.eerst = 1;
    b.onclick = () => { neemZegen(z); sluit(true); if (!heeftTouch) vraagVast(); }; lijst.appendChild(b); });
});
op('rustKeuze', d => {
  const k = kaartEl('smal', `<h1>KAMPVUUR</h1><p>Eén keer per vuur. Wat wordt het?</p><div class="zegens"></div>`); toon('rust', k); const lijst = k.querySelector('.zegens');
  const a = el('button', 'zegen', `${svg('hart')}<div><b>Uitrusten</b><span>Geneest 60% van je leven en vult je drankjes aan tot twee.</span></div>`); a.dataset.eerst = 1; a.onclick = () => { sluit(true); rustUit(d, 'genees'); if (!heeftTouch) vraagVast(); };
  const b = el('button', 'zegen', `${svg('ster')}<div><b>Een zegen</b><span>Geen rust, wel een nieuwe kracht voor de rest van de expeditie.</span></div>`); b.onclick = () => { sluit(true); rustUit(d, 'zegen'); };
  lijst.append(a, b);
});
op('expeditieVraag', klaar => {
  if (klaar) return eindeExpeditie('klaar');
  const run = S.run, k = kaartEl('smal', `<h1>TERUG NAAR HUIS?</h1><p>Je houdt alles wat je tot nu toe vond, maar de missie is dan niet gehaald en het bord krijgt nieuwe missies.</p><p class="voorraad"><b>Gevonden</b> ${stofRij(run.buit)} <span class="goud">${run.goud}</span></p><div class="rij"><button class="knop twee" id="eBlijf" data-eerst>Blijven</button><button class="knop" id="eWeg">Naar huis</button></div>`);
  toon('expvraag', k); k.querySelector('#eBlijf').onclick = () => sluit(); k.querySelector('#eWeg').onclick = () => { sluit(true); eindeExpeditie('terug'); };
});
// ------------------------------------------------------------------ afloop
const NEER = ['Botto heeft je naar huis gesleept. Hij klaagt over zijn rug.', 'Je werd wakker in Bottopia met een goblinlaars als hoofdkussen.', 'Volgens Botto ging het "tot op zekere hoogte" goed.', 'De monsters hebben je netjes buiten gezet. Met een briefje.', 'Dat ging mis. Maar wel in stijl.'];
op('expeditieEinde', u => {
  const m = u.m, titel = { klaar: 'MISSIE GESLAAGD', terug: 'VEILIG THUIS', neer: 'JE BENT GEVALLEN' }[u.soort];
  const k = kaartEl('smal', `<h1>${titel}</h1><p><b>${m.naam}</b><br>${u.soort === 'neer' ? NEER[Math.floor(Math.random() * NEER.length)] + ' De helft van wat je vond bleef daar liggen.' : u.soort === 'terug' ? 'Je bent heelhuids terug. De missie staat niet meer op het bord.' : DOELEN[m.doel].naam + ', gedaan in ' + u.minuten + ' minuten.'}</p>
    <p class="voorraad"><b>Mee naar huis</b> ${stofRij(u.buit, u.kwijt)} <span class="goud">${u.goud}</span></p>
    ${u.item ? `<p class="voorraad"><b>Beloning</b> <span style="color:${ZELDZAAM[u.item.z].kleur};font-weight:700">${u.item.naam}</span></p>` : ''}${u.xp ? `<p class="voorraad"><b>Ervaring</b> ${u.xp}</p>` : ''}${u.vrij ? `<p class="nieuwvrij">${svg('ster')} Vrijgespeeld: ${u.vrij}</p>` : ''}
    <div class="rij"><button class="knop" data-eerst>Verder</button></div>`);
  setTimeout(() => { toon('expeinde', k, { vast: true }); k.querySelector('.knop').onclick = () => { sluit(); if (!heeftTouch) vraagVast(); }; }, u.soort === 'neer' ? 0 : 300);
});
