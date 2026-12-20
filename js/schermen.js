// Schermen van de nieuwe game: het missiebord, zegens kiezen, rusten, en de afloop van een expeditie.
import { G, S, bewaar, stof } from './staat.js';
import { stuur, op } from './basis.js';
import { el, svg, toon, kaartEl, sluit, banier, tekenPop } from './ui.js';
import { HUID, HAAR, JAN } from './poppetjes.js';
import { MOVES, kanBetalen, betaal, BEWONERS, aantalBewoners } from './stad.js';
import { NPCS } from './quests.js';
import { I } from './invoer.js';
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

// ------------------------------------------------------------------ je eigen poppetje ontwerpen
const NAMEN = ['Jantje Willie', 'Pim Paddestoel', 'Tante Storm', 'Sjors Slof', 'Mo Meloen', 'Kees Kaas', 'Roos Rammel', 'Bram Bonk', 'Fien Flits', 'Dirk Drol', 'Noor Nootje', 'Guus Gum', 'Lot Lawaai', 'Teun Toeter'];
const KEUZES = [
  ['Huid', 'huid', [HUID.jan, HUID.licht, HUID.tint, HUID.jaimy, HUID.donker, HUID.groen, HUID.grijs]], ['Kapsel', 'haarStijl', ['buzz', 'kort', 'lang', 'knot', 'staart', 'kaal']], ['Haarkleur', 'haar', Object.values(HAAR)],
  ['Gezicht', 'gezicht', ['snor', 'glad', 'baard', 'langebaard']], ['Ogen', 'ogen', ['gewoon', 'lach', 'boos']], ['Shirt', 'shirt', ['#1f3570', '#ff5757', '#38c789', '#7a4fc4', '#e8b84a', '#f9b3d5', '#3a3550', '#fffefb']],
  ['Broek', 'broek', ['#22222c', '#4a4f7a', '#8a5a3c', '#2f6b4f', '#7a3b2e', '#c9c7d4']], ['Bouw', 'bouw', ['gewoon', 'breed', 'smal', 'lang', 'klein']],
];
const BOUW = { gewoon: {}, breed: { breed: 1.2 }, smal: { breed: 0.88 }, lang: { lang: 1.07 }, klein: { lang: 0.9, breed: 1.08 } };
function maakLook(k) { const o = { huid: k.huid, haar: k.haar, haarStijl: k.haarStijl, ogen: k.ogen, shirt: k.shirt, broek: k.broek, ...BOUW[k.bouw] };
  if (k.gezicht === 'snor') { o.snor = true; o.snorKleur = k.haar; } if (k.gezicht === 'baard') { o.baard = 'kort'; o.baardKleur = k.haar; } if (k.gezicht === 'langebaard') { o.baard = 'lang'; o.baardKleur = k.haar; }
  return o; }
export function ontwerpScherm(f) {
  const k = { huid: HUID.jan, haarStijl: 'buzz', haar: JAN.haar, gezicht: 'snor', ogen: 'gewoon', shirt: '#1f3570', broek: '#22222c', bouw: 'gewoon' };
  const kaart = kaartEl('', `<h1>WIE BEN JIJ?</h1><div class="ontwerp"><div class="ovoor"><canvas width="256" height="320"></canvas><input type="text" id="oNaam" maxlength="18" value="Jantje Willie" aria-label="Naam"><button class="knop twee mini" id="oVerzin">Verzin een naam</button></div><div class="okeuzes"></div></div><div class="rij"><button class="knop twee" id="oGok">Verras me</button><button class="knop" id="oKlaar" data-eerst>Dit ben ik</button></div>`);
  toon('ontwerp', kaart, { vast: true }); G.pauze = true;
  const cv = kaart.querySelector('canvas'), lijst = kaart.querySelector('.okeuzes'); let t = 0;
  const teken = () => tekenPop(cv, { ...maakLook(k), wapen: 'zwaard' }, { adem: (t += 0.03) % 1 });
  const bouw = () => { lijst.innerHTML = ''; for (const [naam, sleutel, opties] of KEUZES) { const rij = el('div', 'okeus', `<button class="knop twee mini" aria-label="${naam} vorige">◀</button><b>${naam}</b><span class="ostaal"></span><button class="knop twee mini" aria-label="${naam} volgende">▶</button>`);
      const st = rij.querySelector('.ostaal'), v = k[sleutel]; if (typeof v === 'string' && v[0] === '#') st.style.background = v; else st.textContent = v;
      const [links, rechts] = rij.querySelectorAll('button'), stap = d => { const i = opties.indexOf(k[sleutel]); k[sleutel] = opties[(i + d + opties.length) % opties.length]; sfx('klik', { vol: 0.4 }); bouw(); (d < 0 ? lijst.querySelector(`[aria-label="${naam} vorige"]`) : lijst.querySelector(`[aria-label="${naam} volgende"]`)).focus(); };
      links.onclick = () => stap(-1); rechts.onclick = () => stap(1); lijst.appendChild(rij); } teken(); };
  bouw(); const iv = setInterval(() => { if (!document.body.contains(cv)) return clearInterval(iv); teken(); }, 60);
  kaart.querySelector('#oVerzin').onclick = () => { kaart.querySelector('#oNaam').value = NAMEN[Math.floor(Math.random() * NAMEN.length)]; sfx('klik'); };
  kaart.querySelector('#oGok').onclick = () => { for (const [, sleutel, opties] of KEUZES) k[sleutel] = opties[Math.floor(Math.random() * opties.length)]; kaart.querySelector('#oNaam').value = NAMEN[Math.floor(Math.random() * NAMEN.length)]; sfx('vaardigheid', { vol: 0.5 }); bouw(); };
  kaart.querySelector('#oNaam').addEventListener('keydown', e => e.stopPropagation());
  kaart.querySelector('#oKlaar').onclick = () => { clearInterval(iv); const naam = kaart.querySelector('#oNaam').value.trim().slice(0, 18) || 'Jantje Willie'; sluit(true); f({ naam, look: maakLook(k) }); };
}
// ------------------------------------------------------------------ bewegingen leren bij Meester Do
const prijs = k => Object.entries(k).map(([n, a]) => n === 'goud' ? `<span class="goud">${a}</span>` : `<span class="stof" style="--kl:${STOF[n][1]}">${a} ${STOF[n][0].toLowerCase()}</span>`).join('');
op('movesScherm', () => {
  const k = kaartEl('smal', `<h1>BEWEGINGEN</h1><p>Wat je hier leert, houd je voor altijd. Proberen kan in de oefenkamer.</p><div class="zegens"></div><p class="voorraad"><b>Je hebt</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p>`);
  toon('moves', k); const lijst = k.querySelector('.zegens'); let eerst = true;
  for (const [id, [naam, tekst, lvl, kost]] of Object.entries(MOVES)) { const heb = !!S.moves[id], b = el('button', 'zegen' + (heb ? ' heb' : ''), `${svg('spring')}<div><b>${naam}${heb ? ' ✓' : ''}</b><span>${tekst}</span>${heb ? '' : `<span class="mloon" style="border:0;padding:0.2rem 0 0">${S.level < lvl ? 'Vanaf level ' + lvl : prijs(kost)}</span>`}</div>`);
    if (!heb && eerst) { b.dataset.eerst = 1; eerst = false; }
    b.onclick = () => { if (heb) return; if (S.level < lvl) return stuur('melding', 'Daar ben je nog niet sterk genoeg voor'); if (!betaal(kost)) { sfx('fout'); return stuur('melding', 'Je komt nog iets tekort'); } S.moves[id] = true; sfx('levelOp'); bewaar(); banier(naam.toUpperCase(), 'Geleerd! ' + tekst, 4.5); sluit(); }; lijst.appendChild(b); }
});
// ------------------------------------------------------------------ hoe staat de stad ervoor
op('stadScherm', () => {
  const thuis = BEWONERS.filter(b => S.stad.bewoners[b[0]]), weg = BEWONERS.length - thuis.length, volgende = BEWONERS.find(b => !S.stad.bewoners[b[0]]);
  const k = kaartEl('smal', `<h1>BOTTOPIA</h1><p><b>${aantalBewoners()} bewoners</b>, nog ${weg} vermist. Expedities gedaan: ${S.expedities || 0}, waarvan ${S.klaar || 0} geslaagd. Scherven van de Zonnekroon: ${S.scherven} van 5.</p>
    <p class="voorraad"><b>Voorraad</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p>
    <p>${thuis.length ? '<b>Teruggebracht:</b> ' + thuis.map(b => NPCS[b[0]].naam).join(', ') + '.' : 'Je hebt nog niemand teruggebracht. Kies op het missiebord een missie met "Bevrijd een bewoner".'}</p>
    ${volgende ? `<p><b>Wie er hierna terugkomt:</b> ${NPCS[volgende[0]].naam}. ${volgende[2]}</p>` : '<p>Iedereen is thuis. Berta huilt een beetje.</p>'}<div class="rij"><button class="knop" data-eerst>Mooi</button></div>`);
  toon('stad', k); k.querySelector('.knop').onclick = () => sluit();
});
op('bouwScherm', () => stuur('melding', 'Jaimy zoekt zijn hamer nog. Bouwen komt eraan.'));
