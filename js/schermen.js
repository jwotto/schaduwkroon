// Schermen van de nieuwe game: het missiebord, zegens kiezen, rusten, en de afloop van een expeditie.
import { G, S, bewaar, stof } from './staat.js';
import { stuur, op } from './basis.js';
import { el, svg, toon, kaartEl, sluit, banier, tekenPop, tekenKop, startScherm } from './ui.js';
import { alleStanden, haalNieuwste, wisOpServer } from './wolk.js';
import { kiesSlot, heeftSpel, slot as huidigSlot, lokaleSlots } from './staat.js';
import { heeftServer } from './botto.js';
import { KLASSEN } from './data.js';
import { HUID, HAAR, JAN } from './poppetjes.js';
import { MOVES, kanBetalen, betaal, BEWONERS, aantalBewoners } from './stad.js';
import { gunst, offerKost, offer } from './stadbouw.js';
import { GEBOUWEN, MAX_GEBOUW, magBouwen, bouwKost, bouwGrens, bouw, AMBACHT, ambLvl, VOEDSEL, eten, zaai, visVangst, RECEPTEN, kook, versterkKost, versterk, PERKS, aas, aasMax, versterkMax } from './stadbouw.js';
import { geb, krijgStof } from './staat.js';
import { SLOTS, SLOT_NAAM, RUNEN, runeVakken, MEUBELS } from './data.js';
import { uiterlijk } from './spel.js';
import { B, BOTTO_KLASSEN, DELEN, GEDRAG, GEHEUGEN, bottoGrens, bottoXpNodig, deel, deelKost, bottoKiest } from './maat.js';
import { T, vanBotto, kanTalent, kiesTalent, talentBereikbaar } from './staat.js';
import { BOOM } from './data.js';
import { NPCS } from './dorpelingen.js';
import { I } from './invoer.js';
import { praat } from './botto.js';
import { EIGEN, groeiGevaar } from './expeditie.js';
import { WERELDEN, STOF, ZEGENS, DOELEN, maakMissies, startExpeditie, eindeExpeditie, expeditie, kiesZegens, neemZegen, rustUit } from './expeditie.js';
import { VIJAND, ZELDZAAM } from './data.js';
import { sfx } from './geluid.js';
import { vraagVast, heeftTouch } from './invoer.js';

// een kaartkop in een merkkleur: op blauw, koraal en ink hoort cream tekst
const kop = kl => `background:#${kl.toString(16).padStart(6, '0')};color:${[0x0061e0, 0xff5757, 0x1a1a2e].includes(kl) ? 'var(--cream)' : 'var(--ink)'}`;
const schedels = n => '<span class="schedels">' + '☠'.repeat(Math.min(n, 5)) + (n > 5 ? ' +' + (n - 5) : '') + '</span>';
const stofRij = (buit, kwijt = {}) => Object.entries(buit).filter(([, a]) => a > 0).map(([n, a]) => `<span class="stof" style="--kl:${STOF[n][1]}">${a} ${STOF[n][0].toLowerCase()}${kwijt[n] ? ` <small>(${kwijt[n]} kwijt)</small>` : ''}</span>`).join('') || '<span class="stof">niets</span>';
export const voorraadRij = () => Object.keys(STOF).filter(n => stof(n) > 0).map(n => `<span class="stof" style="--kl:${STOF[n][1]}">${stof(n)} ${STOF[n][0].toLowerCase()}</span>`).join('') || '<span class="stof">nog geen grondstoffen</span>';

op('banier', (a, b, c) => banier(a, b, c));
// ------------------------------------------------------------------ het missiebord
op('missiebord', () => {
  if (groeiGevaar()) { bewaar(); stuur('bottoZegt', 'Die makkelijke missies zijn niks meer voor jou. Ik heb zwaardere opgehangen.'); stuur('melding', 'Je bent sterker geworden. Er hangt een hoger gevaar op het bord'); sfx('ontgrendel'); }
  const ms = maakMissies(), k = kaartEl('', `<h1>MISSIEBORD</h1><div class="missies"></div><p class="voorraad vast"><b>In de stad</b> ${voorraadRij()}</p>`);
  toon('missiebord', k); const lijst = k.querySelector('.missies');
  // wat levert deze missie op voor het verhaal? Een bewoner of een schildplaat is belangrijk, de rest is een gewone missie.
  const volgende = BEWONERS.find(x => !S.stad.bewoners[x[0]]);
  const soort = m => m.doel === 'red' && volgende ? ['verhaal', 'BELANGRIJK', `Je bevrijdt ${NPCS[volgende[0]].naam}. ${volgende[2]}`]
    : m.doel === 'baas' ? ['verhaal', 'BELANGRIJK', `Versla de baas en breng een schildplaat van Dobber terug. Het eiland groeit en er gaat een nieuwe wereld open.`]
    : m.dag ? ['extra', 'KERKER VAN DE DAG', 'Elke dag een andere. Voor het record en dubbel goud.']
    : m.gevaar >= (S.vrij[m.wereld] || 1) && m.gevaar < 9 ? ['stap', 'VOORUITGANG', `Haal je deze, dan kom je dichter bij gevaar ${m.gevaar + 1} in deze wereld.`]
    : ['gewoon', 'GEWONE MISSIE', 'Voor goud, grondstoffen en ervaring.'];
  ms.forEach((m, i) => { const W = WERELDEN[m.wereld], d = DOELEN[m.doel], [srt, merk, uitleg] = soort(m);
    const b = el('button', 'missie msoort-' + srt + (m.dag ? ' dag' : ''), `<div class="mmerk"><b>${srt === 'verhaal' ? '★ ' : ''}${merk}</b><span>${uitleg}</span></div><div class="mkop" style="${m.dag ? kop(0x1a1a2e) : kop(W.kleur)}"><b>${m.naam}</b><span>${W.naam} · level ${m.lvl}${m.dag ? (S.dagKlaar === m.dag ? ' · vandaag al gehaald' : ' · vandaag dubbel goud') : ''}</span></div>
      <div class="mdoel">${schedels(m.gevaar)}<b>${d.naam}</b><span>${d.tekst(m)}</span>${[m.eigen, m.eigen2].filter(Boolean).map(e => `<span class="eigen"><b>${EIGEN[e][0]}.</b> ${EIGEN[e][1]}</span>`).join('')}</div>
      <div class="mloon"><span class="goud">${m.goud}</span><span class="stof" style="--kl:${STOF[W.stof][1]}">${m.stof} ${STOF[W.stof][0].toLowerCase()}</span><span>${m.kamers + 1} kamers</span>${m.doel === 'baas' ? '<span class="baasmerk">schildplaat van Dobber</span>' : ''}</div>`);
    if (i === 0) b.dataset.eerst = 1; b.onclick = () => { sluit(true); startExpeditie(m); if (!heeftTouch) vraagVast(); }; lijst.appendChild(b); });
});
op('expeditieStart', m => { const W = WERELDEN[m.wereld]; banier(m.naam.toUpperCase(), `${DOELEN[m.doel].naam} · gevaar ${m.gevaar} · ${W.naam}`, 4.5); });
// ------------------------------------------------------------------ zegens en rusten
op('zegenKeuze', () => {
  if (!S.run) return; const opties = kiesZegens(), k = kaartEl('smal', `<h1>KIES EEN ZEGEN</h1><div class="zegens"></div>`);
  toon('zegen', k, { vast: true }); const lijst = k.querySelector('.zegens');
  opties.forEach((z, i) => { const [naam, tekst, ic] = ZEGENS[z], heb = S.run.zegens[z] || 0, b = el('button', 'zegen', `${svg(ic)}<div><b>${naam}${heb ? ' ' + (heb + 1) : ''}</b><span>${tekst}</span></div>`); if (!i) b.dataset.eerst = 1;
    b.onclick = () => { neemZegen(z); sluit(true); if (!heeftTouch) vraagVast(); }; lijst.appendChild(b); });
});
op('rustKeuze', d => {
  const k = kaartEl('smal', `<h1>KAMPVUUR</h1><div class="zegens"></div>`); toon('rust', k); const lijst = k.querySelector('.zegens');
  const a = el('button', 'zegen', `${svg('hart')}<div><b>Uitrusten</b><span>Geneest 60% van je leven en vult je drankjes aan tot twee.</span></div>`); a.dataset.eerst = 1; a.onclick = () => { sluit(true); rustUit(d, 'genees'); if (!heeftTouch) vraagVast(); };
  const b = el('button', 'zegen', `${svg('ster')}<div><b>Een zegen</b><span>Geen rust, wel een nieuwe kracht voor de rest van de expeditie.</span></div>`); b.onclick = () => { sluit(true); rustUit(d, 'zegen'); };
  lijst.append(a, b);
});
op('expeditieVraag', klaar => {
  if (klaar) return eindeExpeditie('klaar');
  const run = S.run, k = kaartEl('smal', `<h1>TERUG NAAR HUIS?</h1><p>Je houdt wat je vond, maar de missie telt niet.</p><p class="voorraad"><b>Gevonden</b> ${stofRij(run.buit)} <span class="goud">${run.goud}</span></p><div class="rij"><button class="knop twee" id="eBlijf" data-eerst>Blijven</button><button class="knop" id="eWeg">Naar huis</button></div>`);
  toon('expvraag', k); k.querySelector('#eBlijf').onclick = () => sluit(); k.querySelector('#eWeg').onclick = () => { sluit(true); eindeExpeditie('terug'); };
});
// ------------------------------------------------------------------ afloop
const NEER = ['Botto heeft je naar huis gesleept. Hij klaagt over zijn rug.', 'Je werd wakker in Bottopia met een goblinlaars als hoofdkussen.', 'Volgens Botto ging het "tot op zekere hoogte" goed.', 'De monsters hebben je netjes buiten gezet. Met een briefje.', 'Dat ging mis. Maar wel in stijl.'];
op('expeditieEinde', u => {
  if (!u.m) return; setTimeout(() => { if ((u.reeks || 0) > (S.record || 0)) S.record = u.reeks; }, 600);
  const m = u.m, titel = { klaar: 'MISSIE GESLAAGD', terug: 'VEILIG THUIS', neer: 'JE BENT GEVALLEN' }[u.soort];
  const k = kaartEl('smal', `<h1>${titel}</h1><p><b>${m.naam}</b><br>${u.soort === 'neer' ? NEER[Math.floor(Math.random() * NEER.length)] + ' De helft van wat je vond bleef daar liggen.' : u.soort === 'terug' ? 'Je bent heelhuids terug. De missie staat niet meer op het bord.' : DOELEN[m.doel].naam + ', gedaan in ' + u.minuten + ' minuten.'}</p>
    <p class="voorraad"><b>Mee naar huis</b> ${stofRij(u.buit, u.kwijt)} <span class="goud">${u.goud}</span></p>
    ${u.item ? `<p class="voorraad"><b>Beloning</b> <span style="color:${ZELDZAAM[u.item.z].kleur};font-weight:700">${u.item.naam}</span></p>` : ''}${u.baasItem ? `<p class="nieuwvrij">${svg('ster')} Van de baas: ${u.baasItem.naam}</p>` : ''}${u.relikwie ? `<p class="nieuwvrij">${svg('ster')} ${u.relikwie.naam}: ${u.relikwie.tekst}</p>` : ''}${u.xp ? `<p class="voorraad"><b>Ervaring</b> ${u.xp}</p>` : ''}${u.vrij ? `<p class="nieuwvrij">${svg('ster')} Vrijgespeeld: ${u.vrij}</p>` : ''}${u.bijna ? `<p class="voorraad"><b>${u.bijna}</b></p>` : ''}${u.sec ? `<p class="voorraad"><b>Tijd</b> ${Math.floor(u.sec / 60)}:${String(u.sec % 60).padStart(2, '0')} · ${u.record}</p>` : ''}${u.cijfers ? `<p class="voorraad"><b>Gevechtskamers</b> ${u.cijfers.split('').map(c => `<span class="cijfer c${c}">${c}</span>`).join('')}</p>` : ''}${u.reeks >= 5 ? `<p class="voorraad"><b>Langste reeks</b> ${u.reeks} vijanden zonder geraakt te worden${u.reeks > (S.record || 0) ? '. Nieuw record!' : ''}</p>` : ''}
    <div class="rij"><button class="knop" data-eerst>Verder</button></div>`);
  setTimeout(() => { toon('expeinde', k, { vast: true }); k.querySelector('.knop').onclick = () => { sluit(); if (!heeftTouch) vraagVast(); }; }, u.soort === 'neer' ? 0 : 300);
});

// ------------------------------------------------------------------ je eigen poppetje ontwerpen
const NAMEN = ['Jantje Willie', 'Pim Paddestoel', 'Tante Storm', 'Sjors Slof', 'Mo Meloen', 'Kees Kaas', 'Roos Rammel', 'Bram Bonk', 'Fien Flits', 'Dirk Drol', 'Noor Nootje', 'Guus Gum', 'Lot Lawaai', 'Teun Toeter'];
const KEUZES = [
  ['Huid', 'huid', [HUID.jan, HUID.licht, HUID.tint, HUID.jaimy, HUID.donker, HUID.groen, HUID.grijs]], ['Kapsel', 'haarStijl', ['buzz', 'kort', 'kuif', 'stekels', 'hanenkam', 'krullen', 'bob', 'lang', 'vlechten', 'knot', 'staart', 'kaal']], ['Haarkleur', 'haar', Object.values(HAAR)],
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
  const k = kaartEl('smal', `<h1>BEWEGINGEN</h1><div class="zegens"></div><p class="voorraad vast"><b>Je hebt</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p>`);
  toon('moves', k); const lijst = k.querySelector('.zegens'); let eerst = true;
  for (const [id, [naam, tekst, lvl, kost]] of Object.entries(MOVES)) { const heb = !!S.moves[id], b = el('button', 'zegen' + (heb ? ' heb' : S.level >= lvl && kanBetalen(kost) ? ' kan' : ' nietkan'), `${svg('spring')}<div><b>${naam}${heb ? ' ✓' : ''}</b><span>${tekst}</span>${heb ? '' : `<span class="mloon" style="border:0;padding:0.2rem 0 0">${S.level < lvl ? 'Vanaf level ' + lvl : prijs(kost)}</span>`}</div>`);
    if (!heb && eerst) { b.dataset.eerst = 1; eerst = false; }
    b.onclick = () => { if (heb) return; if (S.level < lvl) return stuur('melding', 'Daar ben je nog niet sterk genoeg voor'); if (!betaal(kost)) { sfx('fout'); return stuur('melding', 'Je komt nog iets tekort'); } S.moves[id] = true; sfx('zegen'); bewaar(); banier(naam.toUpperCase(), 'Geleerd! ' + tekst, 4.5); stuur('movesScherm'); }; lijst.appendChild(b); }
});
// ------------------------------------------------------------------ hoe staat de stad ervoor
op('stadScherm', () => {
  const thuis = BEWONERS.filter(b => S.stad.bewoners[b[0]]), weg = BEWONERS.length - thuis.length, volgende = BEWONERS.find(b => !S.stad.bewoners[b[0]]);
  const k = kaartEl('smal', `<h1>BOTTOPIA</h1><p><b>${aantalBewoners()} bewoners</b>, nog ${weg} vermist. Expedities gedaan: ${S.expedities || 0}, waarvan ${S.klaar || 0} geslaagd. Schildplaten terug: ${S.scherven} van 5.</p>
    <p class="voorraad vast"><b>Voorraad</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p>
    <p>${thuis.length ? '<b>Teruggebracht:</b> ' + thuis.map(b => NPCS[b[0]].naam).join(', ') + '.' : 'Je hebt nog niemand teruggebracht. Kies op het missiebord een missie met "Bevrijd een bewoner".'}</p>
    <h2>Ambachten</h2><div class="toetsen">${Object.entries(AMBACHT).map(([a, naam]) => { const o = S.ambacht?.[a] || { lvl: 1, xp: 0 }, vp = PERKS[a].find(x => x[0] > o.lvl); return `<b>${naam} ${o.lvl}</b><span>${o.xp} van ${20 * o.lvl} naar het volgende niveau.${vp ? ` Op niveau ${vp[0]}: ${vp[1]}` : ' Alles vrijgespeeld.'}</span>`; }).join('')}</div>
    ${volgende ? `<p><b>Wie er hierna terugkomt:</b> ${NPCS[volgende[0]].naam}. ${volgende[2]}</p>` : '<p>Iedereen is thuis. Berta huilt een beetje.</p>'}<div class="rij"><button class="knop" data-eerst>Mooi</button></div>`);
  toon('stad', k); k.querySelector('.knop').onclick = () => sluit();
});

// ------------------------------------------------------------------ bouwen bij Jaimy
let laatstGekocht = null, netGekocht = false;   // wat je net kocht: het scherm blijft open en de aandacht blijft daar
op('bouwScherm', () => {
  if (!netGekocht) laatstGekocht = null; netGekocht = false;
  const k = kaartEl('breed', `<h1>BOUWEN</h1><p class="voorraad vast"><b>Je hebt</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p><div class="missies"></div>`);
  toon('bouw', k); const lijst = k.querySelector('.missies'); let eerst = true;
  { const kost = offerKost(), kan = kanBetalen(kost), b = el('button', 'missie' + (kan ? ' kan' : ' nietkan'), `<div class="mkop" style="${kop(0x38c789)}"><b>Altaar van de Schildpad</b><span>gunst ${gunst()} · zonder einde</span></div><div class="mdoel"><span>Offer goud en grondstoffen. Elke gunst geeft 1% meer leven en schade. Elke vijfde gunst groeit het eiland.</span></div><div class="mloon">${prijs(kost)}</div>`);
    b.onclick = () => { if (!betaal(kost)) { sfx('fout'); return stuur('melding', 'Je komt nog iets tekort'); } offer(); laatstGekocht = 'altaar'; netGekocht = true; stuur('bouwScherm'); }; if (laatstGekocht === 'altaar') { b.dataset.eerst = 1; eerst = false; } lijst.appendChild(b); }
  for (const [id, g] of Object.entries(GEBOUWEN)) { const L = geb(id), mag = magBouwen(id), vol = L >= MAX_GEBOUW, grens = L >= bouwGrens(id), kost = vol ? null : bouwKost(id), kanNu = mag && !vol && !grens && kanBetalen(kost);
    const b = el('button', 'missie' + (kanNu ? ' kan' : ' nietkan'), `<div class="mkop" style="${kop(g[3])}"><b>${g[0]}</b><span>${'●'.repeat(L)}${'○'.repeat(MAX_GEBOUW - L)} niveau ${L}</span></div><div class="mdoel"><span>${g[4]}</span></div>
      <div class="mloon">${!mag ? 'Eerst ' + NPCS[g[1]].naam + ' terughalen' : vol ? 'Helemaal af' : grens ? 'Eerst het stadhuis hoger' : prijs(kost)}</div>`);
    if (laatstGekocht ? laatstGekocht === id : kanNu && eerst) { b.dataset.eerst = 1; eerst = false; }
    b.onclick = () => { if (!mag || vol || grens) return sfx('fout', { vol: 0.5 }); if (!betaal(kost)) { sfx('fout'); return stuur('melding', 'Je komt nog iets tekort'); } bouw(id); laatstGekocht = id; netGekocht = true; stuur('bouwScherm'); }; lijst.appendChild(b); }
});
// ------------------------------------------------------------------ zaaien
const etenRij = () => Object.keys(VOEDSEL).filter(n => eten(n) > 0).map(n => `<span class="stof" style="--kl:${VOEDSEL[n][1]}">${eten(n)} ${VOEDSEL[n][0].toLowerCase()}</span>`).join('') || '<span class="stof">nog niets</span>';
op('zaaiScherm', i => {
  const k = kaartEl('smal', `<h1>ZAAIEN</h1><p>Boeren niveau ${ambLvl('boeren')}</p><div class="zegens"></div><p class="voorraad vast"><b>In de schuur</b> ${etenRij()}</p>`); toon('zaai', k); const lijst = k.querySelector('.zegens'); let eerst = true;
  for (const [id, v] of Object.entries(VOEDSEL)) { if (!v[2]) continue; const mag = geb('boerderij') + 1 >= v[3], b = el('button', 'zegen' + (mag ? '' : ' heb'), `<span class="stof" style="--kl:${v[1]}"></span><div><b>${v[0]}</b><span>${mag ? `Klaar na ${v[2]} expeditie${v[2] > 1 ? 's' : ''}` : 'Vanaf boerderij niveau ' + (v[3] - 1)}</span></div>`);
    if (mag && eerst) { b.dataset.eerst = 1; eerst = false; } b.onclick = () => { if (!mag) return sfx('fout'); zaai(i, id); sluit(); }; lijst.appendChild(b); }
});
// ------------------------------------------------------------------ vissen: druk als de dobber in het groene vak zit
op('visScherm', () => {
  const k = kaartEl('smal', `<h1>VISSEN</h1><p>Vissen niveau ${ambLvl('vissen')}. Druk als de dobber in het groene vak zit. Precies in het midden vangt dubbel. <b id="visAas">Aas: ${aas()} van ${aasMax()}</b> (na elke expeditie weer vol).</p><div class="visbaan"><i class="visvak"></i><i class="dobber"></i></div><p id="visUit" class="voorraad">&nbsp;</p><div class="rij"><button class="knop" id="visKnop" data-eerst>Haal op!</button><button class="knop twee" id="visWeg">Genoeg gevist</button></div><p class="voorraad"><b>In de schuur</b> <span id="visVoorraad">${etenRij()}</span></p>`);
  toon('vis', k); const dob = k.querySelector('.dobber'), vak = k.querySelector('.visvak'), uitEl = k.querySelector('#visUit');
  let t = 0, snel = 1.6, midden = 0.5, breed = 0.16 + 0.025 * geb('steiger'), wacht = 0, vorig = performance.now();
  const nieuw = () => { midden = 0.2 + Math.random() * 0.6; snel = 1.3 + Math.random() * 1.6; vak.style.left = (midden - breed / 2) * 100 + '%'; vak.style.width = breed * 100 + '%'; };
  nieuw(); const pos = () => 0.5 + 0.5 * Math.sin(t * snel) * Math.cos(t * snel * 0.37 + 1);
  const lus = () => { if (!document.body.contains(dob)) return; const nu = performance.now(); t += (nu - vorig) / 1000; wacht -= (nu - vorig) / 1000; vorig = nu; dob.style.left = pos() * 100 + '%'; requestAnimationFrame(lus); }; lus();
  k.querySelector('#visKnop').onclick = () => { if (wacht > 0) return; if (aas() <= 0) { uitEl.textContent = 'Je aas is op. Ga eerst op expeditie, dan liggen er weer wormen.'; return sfx('fout', { vol: 0.5 }); } wacht = 0.7; const a = Math.abs(pos() - midden), goed = a < breed * 0.18 ? 2 : a < breed / 2 ? 1 : 0, v = visVangst(goed);
    k.querySelector('#visAas').textContent = `Aas: ${aas()} van ${aasMax()}`;
    uitEl.innerHTML = v && v[0] === 'kistje' ? `<b>Een kistje! ${v[1]} goud.</b>` : v && v[0] === 'schat' ? `<b>Je vist iets glimmends op: ${v[1]}!</b>` : v ? `<b>${goed === 2 ? 'Prachtig! ' : ''}${v[1]} ${VOEDSEL[v[0]][0].toLowerCase()}</b>${v[0] === 'laars' ? '. Maat 43.' : v[0] === 'goudvis' ? '. Hij kijkt je verwijtend aan.' : ''}` : ['Mis. De vis lacht je uit.', 'Net niet.', 'Dat was een blaadje.', 'De dobber dook, jij niet.'][Math.floor(Math.random() * 4)];
    k.querySelector('#visVoorraad').innerHTML = etenRij(); nieuw(); };
  k.querySelector('#visWeg').onclick = () => sluit();
});
// ------------------------------------------------------------------ koken
const ZEGENNAAM = z => ZEGENS[z][0];
op('keukenScherm', () => {
  const k = kaartEl('', `<h1>KEUKEN</h1><p>Koken niveau ${ambLvl('koken')}. ${S.maaltijd ? ` <b>Klaar om mee te nemen: ${RECEPTEN[S.maaltijd][0]}.</b>` : ''}</p><p class="voorraad vast"><b>In de schuur</b> ${etenRij()}</p><div class="missies"></div>`);
  toon('keuken', k); const lijst = k.querySelector('.missies'); let eerst = true;
  for (const [id, r] of Object.entries(RECEPTEN)) { const mag = geb('keuken') + 1 >= r[3], kan = mag && Object.entries(r[1]).every(([n, a]) => eten(n) >= a);
    const b = el('button', 'missie', `<div class="mkop" style="background:var(--zon)"><b>${r[0]}</b><span>${r[4]}</span></div><div class="mdoel"><span>${Object.entries(r[2]).map(([z, n]) => ZEGENNAAM(z) + (n > 1 ? ' ×' + n : '')).join(', ')}</span></div><div class="mloon">${mag ? Object.entries(r[1]).map(([n, a]) => `<span class="stof" style="--kl:${VOEDSEL[n][1]};opacity:${eten(n) >= a ? 1 : 0.45}">${a} ${VOEDSEL[n][0].toLowerCase()}</span>`).join('') : 'Vanaf keuken niveau ' + (r[3] - 1)}</div>`);
    if (kan && eerst) { b.dataset.eerst = 1; eerst = false; } b.onclick = () => { if (!kan) return sfx('fout', { vol: 0.5 }); kook(id); banier(r[0].toUpperCase(), 'Staat klaar voor je volgende expeditie.', 3.5); sluit(); }; lijst.appendChild(b); }
});
// ------------------------------------------------------------------ versterken in de smederij
op('smeedScherm', () => {
  const k = kaartEl('', `<h1>SMEDERIJ</h1><p>Smeden niveau ${ambLvl('smeden')}. Versterken kan tot +${geb('smederij')}.${geb('smederij') ? '' : ' Laat Jaimy eerst de smederij bouwen.'}</p><p class="voorraad vast"><b>Je hebt</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p><p class="voorraad"><b>Runen</b> ${Object.entries(S.runen || {}).filter(e => e[1] > 0).map(([t, n]) => `${n} ${RUNEN[t][0].toLowerCase()}`).join(', ') || 'nog geen. Kampioenen, grote vijanden en bazen laten ze vallen. Zeldzame stukken hebben vakjes.'}</p><div class="zegens"></div>`);
  toon('smeed', k); const lijst = k.querySelector('.zegens'); let eerst = true;
  { const rij = el('div', 'verfrij', '<b>Verf je kleren</b>'); for (const [kl, kl2] of [[null, null], ['#ff5757', '#fff069'], ['#0061e0', '#fffefb'], ['#38c789', '#fff069'], ['#fff069', '#ff5757'], ['#f9b3d5', '#0061e0'], ['#1a1a2e', '#ff5757'], ['#fffefb', '#0061e0']]) { const b = el('button', 'verf' + (S.verf === kl ? ' aan' : ''), kl ? '' : '✕'); b.style.background = kl || 'var(--cream)'; b.title = kl ? 'Deze kleur' : 'Geen verf: de kleur van je uitrusting'; b.setAttribute('aria-label', b.title); b.onclick = () => { S.verf = kl; S.verf2 = kl2; stuur('uiterlijk'); sfx('klik'); bewaar(); stuur('smeedScherm'); }; rij.appendChild(b); } k.insertBefore(rij, lijst); }
  for (const slot of SLOTS) { const it = S.aan[slot]; if (!it) continue; const p = it.plus || 0, vol = p >= versterkMax(), kost = versterkKost(it), kan = !vol && kanBetalen(kost);
    const b = el('button', 'zegen' + (vol ? ' heb' : kan ? ' kan' : ' nietkan'), `${svg('zwaard')}<div><b style="color:${it.z ? ZELDZAAM[it.z].kleur : 'var(--ink)'}">${it.naam}${p ? ' +' + p : ''}</b><span class="mloon" style="border:0;padding:0.2rem 0 0">${vol ? (geb('smederij') >= 5 && p >= 5 ? 'Beter wordt het niet' : 'Hoger kan pas met een betere smederij') : 'Naar +' + (p + 1) + ': ' + prijs(kost)}</span></div>`);
    if (kan && eerst) { b.dataset.eerst = 1; eerst = false; } b.onclick = () => { if (vol) return sfx('fout', { vol: 0.5 }); if (!betaal(kost)) { sfx('fout'); return stuur('melding', 'Je komt nog iets tekort'); } versterk(it); stuur('smeedScherm'); }; lijst.appendChild(b);
    const nv = runeVakken(it); if (nv) { it.runen ||= []; const rij = el('div', 'runerij', `<b>Vakjes</b>` + Array.from({ length: nv }, (_, i) => `<span class="rune${it.runen[i] ? ' vol' : ''}" title="${it.runen[i] ? RUNEN[it.runen[i]][1] : 'leeg'}">${it.runen[i] ? RUNEN[it.runen[i]][0].replace('rune', '') : '·'}</span>`).join(''));
      if (it.runen.length < nv) for (const [t, n] of Object.entries(S.runen || {})) if (n > 0) { const rb = el('button', 'knop twee mini', `${RUNEN[t][0]} (${n})`); rb.title = RUNEN[t][1]; rb.onclick = () => { it.runen.push(t); S.runen[t]--; sfx('ontgrendel', { vol: 0.5 }); stuur('stats'); bewaar(); stuur('smeedScherm'); }; rij.appendChild(rb); }
      lijst.appendChild(rij); } }
});
// ------------------------------------------------------------------ markt: grondstoffen verkopen en kopen
const WAARDE = { hout: 3, steen: 3, zijde: 6, ijzer: 8, glas: 11, schaduwsteen: 15, kristal: 40, onderdeel: 30 };
op('marktScherm', () => {
  const L = geb('markt'), verkoop = n => Math.max(1, Math.round(WAARDE[n] * (0.5 + 0.08 * L))), koop = n => Math.round(WAARDE[n] * (3 - 0.25 * L));
  const k = kaartEl('', `<h1>MARKT</h1><p>${L ? 'Markt niveau ' + L : 'Per vijf. Een markt geeft betere prijzen'}</p><p class="voorraad vast"><b>Je hebt</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p><div class="okeuzes"></div>`);
  toon('markt', k); const lijst = k.querySelector('.okeuzes');
  for (const n of Object.keys(WAARDE)) { const rij = el('div', 'okeus', `<button class="knop twee mini">Verkoop 5 (+${verkoop(n) * 5})</button><b>${STOF[n][0]}</b><span class="ostaal" style="background:${STOF[n][1]}">${stof(n)}</span><button class="knop twee mini">Koop 5 (${koop(n) * 5})</button>`);
    const [v, kp] = rij.querySelectorAll('button'); v.onclick = () => { if (stof(n) < 5) return sfx('fout', { vol: 0.5 }); S.voorraad[n] -= 5; S.goud += verkoop(n) * 5; sfx('munt'); bewaar(); stuur('marktScherm'); };
    kp.onclick = () => { if (S.goud < koop(n) * 5) return sfx('fout', { vol: 0.5 }); S.goud -= koop(n) * 5; S.voorraad[n] = stof(n) + 5; sfx('munt', { toon: -3 }); bewaar(); stuur('marktScherm'); }; lijst.appendChild(rij); }
});

// ------------------------------------------------------------------ Botto: wie hij is, wat hij doet en wat hij weet
let laatsteDeel = null;   // het onderdeel dat je net inbouwde houdt de aandacht
op('bottoScherm', () => {
  const b = B(), inStad = !S.run, k = kaartEl('breed'), kl = b.klasse ? BOTTO_KLASSEN[b.klasse] : null, grens = bottoGrens();
  k.innerHTML = `<h1>BOTTO</h1><div class="rij" style="justify-content:space-between;margin-bottom:0.4rem"><b>${kl ? kl[0] : 'Hulpje'}, level ${b.lvl}${b.lvl >= grens ? ' (hoger kan met een betere werkplaats)' : ` · ${b.xp} / ${bottoXpNodig(b.lvl)}`}</b><b>Jullie band: ${b.band.lvl}</b></div>
    <p>${kl ? kl[1] : 'Schiet lichtflitsen. Op level 10 kiest hij in Bottopia wat hij wordt.'}${inStad ? '' : ' <i>Onderdelen en zijn klasse regel je thuis in Bottopia.</i>'}</p>
    <h2>Praat met Botto</h2><div class="rij" id="bPraat" style="justify-content:flex-start;gap:0.4rem;flex-wrap:wrap"></div>
    <h2>Onderdelen en vaardigheden</h2><p class="voorraad vast"><b>Je hebt</b> <span class="goud">${S.goud}</span> ${voorraadRij()} <b style="margin-left:0.6rem">Punten van Botto</b> ${b.punten || 0}</p>
    <div class="rij" style="justify-content:flex-start;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.5rem"><button class="knop twee mini" id="bZelf">${b.zelfKiezen ? 'Botto kiest zelf: aan' : 'Botto kiest zelf: uit'}</button>${b.punten > 0 ? '<button class="knop mini" id="bNu">Laat Botto nu kiezen</button>' : ''}</div><div class="vwrap"><div class="vkaart" id="bKaart" style="height:min(62vh, 34rem)"><div class="vveld"></div></div><div class="vinfo verborgen" id="bInfo"></div></div>
    ${b.lvl >= 10 && inStad ? `<h2>${kl ? 'Iets anders worden' : 'Wat wordt Botto?'}</h2><div class="zegens" id="bKlas"></div>` : ''}
    <h2>Zijn geheugen (${b.geheugen} van ${GEHEUGEN.length})</h2><div class="toetsen">${GEHEUGEN.slice(0, b.geheugen).map((t, i) => `<b>${i + 1}</b><span>${t}</span>`).join('') || '<b></b><span>Nog niets. Geheugenkaarten liggen op lastige plekken in de kerkers.</span>'}</div>
    <h2>Logboek van Botto</h2><div class="toetsen">${b.log.map(t => `<b>·</b><span>${t}</span>`).join('') || '<b></b><span>Nog leeg. "Dag één: we zijn nog nergens geweest."</span>'}</div>
    <h2>Hoe hij zich gedraagt</h2><div class="okeuzes" id="bGedrag"></div>`;
  toon('quests', k);
  { const VRAGEN = S.run ? ['Wat moeten we hier doen?', 'Heb je een tip voor dit gevecht?', 'Hoe gaat het met je?', 'Vertel een grap'] : ['Wat zullen we nu doen?', 'Wat weet je nog van Bottopia?', 'Wat zal ik bouwen?', 'Vertel een grap'];
    for (const v of VRAGEN) { const kn = el('button', 'knop twee mini', v); kn.onclick = () => { sluit(); praat(v); }; k.querySelector('#bPraat').appendChild(kn); } }
  const gd = k.querySelector('#bGedrag');
  for (const [sleutel, naam] of [['houding', 'Houding'], ['doel', 'Doelwit'], ['kracht', 'Krachten']]) { const opties = GEDRAG[sleutel], nu = opties.find(o => o[0] === b.gedrag[sleutel]) || opties[0];
    const rij = el('div', 'okeus', `<button class="knop twee mini" aria-label="${naam} vorige">◀</button><b>${naam}</b><span class="ostaal" title="${nu[2]}">${nu[1]}</span><button class="knop twee mini" aria-label="${naam} volgende">▶</button>`);
    const [l, r] = rij.querySelectorAll('button'), stap = d => { const i = opties.indexOf(nu); b.gedrag[sleutel] = opties[(i + d + opties.length) % opties.length][0]; sfx('klik', { vol: 0.4 }); bewaar(); stuur('bottoScherm'); setTimeout(() => document.querySelector(`#schermen [aria-label="${naam} ${d < 0 ? 'vorige' : 'volgende'}"]`)?.focus(), 60); };
    l.onclick = () => stap(-1); r.onclick = () => stap(1); gd.appendChild(rij); }
  k.querySelector('#bZelf').onclick = () => { b.zelfKiezen = !b.zelfKiezen; sfx('klik'); bewaar(); if (b.zelfKiezen && b.punten > 0) bottoKiest(); stuur('bottoScherm'); };
  k.querySelector('#bNu')?.addEventListener('click', () => { bottoKiest(); stuur('bottoScherm'); });
  // de onderdelen als kaart die vanuit Botto uitgroeit: elke arm is een onderdeel, elke stap naar buiten een niveau
  { const kaart = k.querySelector('#bKaart'), veld = kaart.querySelector('.vveld'), info = k.querySelector('#bInfo'), ids = Object.keys(DELEN), R0 = 120, STAP = 78, MAAT = 2 * (R0 + 4 * STAP + 92), M = MAAT / 2, KL = ['#ff5757', '#0061e0', '#38c789', '#fff069'], ICOON = { kern: 'vuur', armen: 'zwaard', pantser: 'schild', antenne: 'oog' };
    veld.style.width = veld.style.height = MAAT + 'px';
    const ARMEN = ids.length + 1, plek = (a, n, dwars = 0) => { const h = a / ARMEN * Math.PI * 2 - Math.PI / 2; return [M + Math.cos(h) * (R0 + n * STAP) - Math.sin(h) * dwars, M + Math.sin(h) * (R0 + n * STAP) + Math.cos(h) * dwars]; };
    const eigen = (BOOM[S.klasse] || []).filter(t => vanBotto(t)), ta = ids.length, tplek = t => { const zelfde = eigen.filter(x => x.rij === t.rij); return plek(ta, t.rij, (zelfde.indexOf(t) - (zelfde.length - 1) / 2) * 60); };
    let lijnen = ''; ids.forEach((id, a) => { const L = deel(id); for (let n = 0; n < 5; n++) { const [x, y] = plek(a, n), [vx, vy] = n ? plek(a, n - 1) : [M, M], heb = n < L; lijnen += `<line x1="${vx}" y1="${vy}" x2="${x}" y2="${y}" stroke="#1a1a2e" stroke-width="${heb ? 13 : 7}" stroke-linecap="round" opacity="${n <= L ? 1 : 0.18}"/>` + (heb ? `<line x1="${vx}" y1="${vy}" x2="${x}" y2="${y}" stroke="${KL[a]}" stroke-width="6" stroke-linecap="round"/>` : ''); } });
    for (const t of eigen) { const [x, y] = tplek(t), heb = T(t.id) > 0, van = t.rij === 0 ? [[M, M, true]] : eigen.filter(x => x.rij === t.rij - 1).map(x => [...tplek(x), T(x.id) > 0]); for (const [vx, vy, vHeb] of van) lijnen += `<line x1="${vx}" y1="${vy}" x2="${x}" y2="${y}" stroke="#1a1a2e" stroke-width="${heb && vHeb ? 13 : 7}" stroke-linecap="round" opacity="${vHeb ? 1 : 0.18}"/>` + (heb && vHeb ? `<line x1="${vx}" y1="${vy}" x2="${x}" y2="${y}" stroke="#f9b3d5" stroke-width="6" stroke-linecap="round"/>` : ''); }
    veld.innerHTML = `<svg width="${MAAT}" height="${MAAT}" style="position:absolute;left:0;top:0">${lijnen}</svg><div class="vmidden" style="left:${M}px;top:${M}px;background:var(--cream)"><canvas width="128" height="128"></canvas></div>`;
    tekenKop(veld.querySelector('canvas'), null, true);
    const koop = (id) => { const L = deel(id); if (L >= 5) return; if (!inStad) return stuur('melding', 'Dat kan alleen thuis in Bottopia'); if (!betaal(deelKost(id))) { sfx('fout'); return stuur('melding', 'Je komt nog iets tekort'); } b.deel[id] = L + 1; sfx('levelOp', { toon: 5 }); bewaar(); stuur('bottoZegt', ['Oeh, dat kietelt.', 'Ik voel me als nieuw. Bijna.', 'Zit er nu een schroef los of juist vast?'][Math.floor(Math.random() * 3)]); laatsteDeel = id; stuur('bottoScherm'); };
    ids.forEach((id, a) => { const d = DELEN[id], L = deel(id);
      for (let n = 0; n < 5; n++) { const [x, y] = plek(a, n), heb = n < L, volgende = n === L, kost = volgende ? deelKost(id) : null, kan = volgende && inStad && kanBetalen(kost), ver = n > L;
        const knop = el('button', 'tn vn ' + (heb ? 'vol' : ver ? 'ver' : kan ? 'kan' : 'dicht'), ver ? '' : svg(ICOON[id] || 'robot') + `<em>${n + 1}</em>`); knop.style.left = x + 'px'; knop.style.top = y + 'px'; knop.style.setProperty('--tak', KL[a]); knop.title = d[0] + ' ' + (n + 1); if (id === laatsteDeel && (volgende || L >= 5 && n === 4)) knop.dataset.eerst = 1;
        knop.onclick = () => { veld.querySelectorAll('.tn').forEach(x => x.classList.remove('gekozen')); knop.classList.add('gekozen');
          info.classList.remove('verborgen'); info.innerHTML = `<b>${d[0]} ${n + 1}</b><p>${d[1]}</p>${heb ? '<p>Dit zit er al in.</p>' : ver ? '<p class="min">Bouw eerst het niveau ervoor.</p>' : `<p class="mloon" style="border:0;padding:0">${prijs(kost)}</p><div class="rij"></div>`}`;
          if (volgende) { const bb = el('button', 'knop mini blauw', 'Inbouwen'); bb.disabled = !kan; bb.onclick = () => koop(id); info.querySelector('.rij').appendChild(bb); } };
        knop.ondblclick = () => { if (volgende) koop(id); }; veld.appendChild(knop); }
      const [tx, ty] = plek(a, 4.75), naam = el('div', 'vtak', `<b>${d[0]}</b><small>${L} van 5</small>`); naam.style.left = tx + 'px'; naam.style.top = ty + 'px'; naam.style.setProperty('--tak', KL[a]); veld.appendChild(naam); });
    // zijn eigen vaardigheden: die leert hij met zijn eigen punten (één per level)
    const leer = t => { if (kiesTalent(t)) { sfx('vaardigheid'); bewaar(); laatsteDeel = t.id; stuur('bottoScherm'); } };
    for (const t of eigen) { const [x, y] = tplek(t), rang = T(t.id), bij = talentBereikbaar(t), ver = !bij && !eigen.some(x => x.rij === t.rij - 1 && talentBereikbaar(x)), kan = kanTalent(t);
      const knop = el('button', 'tn vn ' + (rang >= t.max ? 'vol' : rang ? 'heeft' : ver ? 'ver' : !bij ? 'dicht' : '') + (kan ? ' kan' : ''), ver ? '' : svg('ster') + `<em>${rang}/${t.max}</em>`); knop.style.left = x + 'px'; knop.style.top = y + 'px'; knop.style.setProperty('--tak', '#f9b3d5'); knop.title = ver ? 'Nog onbekend' : t.naam; if (laatsteDeel === t.id) knop.dataset.eerst = 1;
      knop.onclick = () => { if (ver) { info.classList.remove('verborgen'); info.innerHTML = '<p>Nog onbekend.</p>'; return; } veld.querySelectorAll('.tn').forEach(x => x.classList.remove('gekozen')); knop.classList.add('gekozen');
        info.classList.remove('verborgen'); info.innerHTML = `<b>${t.naam}</b> <small>rang ${rang}/${t.max}</small><p>${t.tekst}</p>${!bij ? '<p class="min">Leer eerst wat ervoor ligt.</p>' : !(b.punten > 0) && rang < t.max ? '<p class="min">Botto heeft geen punten over. Hij krijgt er een per level.</p>' : ''}<div class="rij"></div>`;
        if (rang < t.max) { const bb = el('button', 'knop mini blauw', 'Leren (1 punt van Botto)'); bb.disabled = !kan; bb.onclick = () => leer(t); info.querySelector('.rij').appendChild(bb); } };
      knop.ondblclick = () => leer(t); veld.appendChild(knop); }
    { const [tx, ty] = plek(ta, 4.75), naam = el('div', 'vtak', `<b>Zijn vaardigheden</b><small>${b.punten || 0} punten over</small>`); naam.style.left = tx + 'px'; naam.style.top = ty + 'px'; naam.style.setProperty('--tak', '#f9b3d5'); veld.appendChild(naam); }

    requestAnimationFrame(() => { kaart.scrollLeft = M - kaart.clientWidth / 2; kaart.scrollTop = M - kaart.clientHeight / 2; }); }
  const bk = k.querySelector('#bKlas');
  if (bk) for (const [id, c] of Object.entries(BOTTO_KLASSEN)) { const heb = b.klasse === id, kost = b.klasse ? { goud: 150, onderdeel: 4 } : { goud: 0 };
    const knop = el('button', 'zegen' + (heb ? ' heb' : kanBetalen(kost) ? ' kan' : ' nietkan'), `${svg(c[2])}<div><b>${c[0]}${heb ? ' ✓' : ''}</b><span>${c[1]}</span>${b.klasse && !heb ? `<span class="mloon" style="border:0;padding:0.2rem 0 0">Ombouwen: ${prijs(kost)}</span>` : ''}</div>`);
    knop.onclick = () => { if (heb) return; if (!betaal(kost)) { sfx('fout'); return stuur('melding', 'Ombouwen kost onderdelen en goud'); } b.klasse = id; sfx('levelOp'); bewaar(); banier('BOTTO IS NU ' + c[0].toUpperCase(), c[1], 5); sluit(); }; bk.appendChild(knop); }
});

// ------------------------------------------------------------------ je huis: meubels, trofeeën, de kleedkamer
op('huisScherm', () => {
  const bazen = [0, 1, 2, 3, 4].filter(i => S.vlaggen['baasweg_' + i]); S.meubels ||= {};
  const k = kaartEl('', `<h1>JOUW HUIS</h1><p>Huis niveau ${geb('huis')}. </p><p class="voorraad vast"><b>Je hebt</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p>
    <div class="rij" style="justify-content:flex-start;gap:0.4rem;flex-wrap:wrap"><button class="knop twee" id="hStad">De stad en je ambachten</button>${S.meubels.kast ? '<button class="knop twee" id="hKast">Kleedkamer</button>' : ''}</div>
    <h2>Meubels</h2><div class="zegens"></div><h2>Trofeeën</h2><p>${bazen.length ? bazen.map(i => 'De kop van ' + VIJAND[WERELDEN[i].baas].naam).join(', ') + '.' : 'Nog niets aan de muur. Versla de baas van een wereld.'}${S.record ? ` Langste reeks zonder geraakt te worden: ${S.record}.` : ''}</p>`);
  toon('huis', k); k.querySelector('#hStad').onclick = () => stuur('stadScherm'); const kb = k.querySelector('#hKast'); if (kb) kb.onclick = () => stuur('kleedScherm');
  const lijst = k.querySelector('.zegens'); let eerst = true;
  for (const [id, m] of Object.entries(MEUBELS)) { const heb = !!S.meubels[id], mag = geb('huis') >= m[2], kan = !heb && mag && kanBetalen(m[3]);
    const b = el('button', 'zegen' + (heb ? ' heb' : kan ? ' kan' : ' nietkan'), `${svg('ster')}<div><b>${m[0]}${heb ? ' ✓' : ''}</b><span>${m[1]}</span>${heb ? '' : `<span class="mloon" style="border:0;padding:0.2rem 0 0">${mag ? prijs(m[3]) : 'Vanaf huis niveau ' + m[2]}</span>`}</div>`);
    if (kan && eerst) { b.dataset.eerst = 1; eerst = false; }
    b.onclick = () => { if (heb || !mag) return sfx('fout', { vol: 0.5 }); if (!betaal(m[3])) { sfx('fout'); return stuur('melding', 'Je komt nog iets tekort'); } S.meubels[id] = true; sfx('kopen'); stuur('stats'); bewaar(); banier(m[0].toUpperCase(), 'Staat mooi. ' + m[1], 4); stuur('huisScherm'); }; lijst.appendChild(b); }
});
op('kleedScherm', () => {
  S.mom ||= {}; S.kast ||= {};
  const k = kaartEl('', `<h1>KLEEDKAMER</h1><div class="ontwerp"><div class="ovoor"><canvas width="256" height="320"></canvas></div><div class="okeuzes"></div></div><div class="rij"><button class="knop" data-eerst id="klKlaar">Klaar</button></div>`);
  toon('kleed', k); const cv = k.querySelector('canvas'), lijst = k.querySelector('.okeuzes'), teken = () => tekenPop(cv, uiterlijk(), { adem: 0.2 });
  for (const slot of ['hoofd', 'schouders', 'borst', 'handen', 'benen', 'voeten']) { const l = S.kast[slot] || [], nr = S.mom[slot], nu = nr === undefined ? null : l[nr];
    const rij = el('div', 'okeus', `<button class="knop twee mini" aria-label="${slot} vorige">◀</button><b>${SLOT_NAAM[slot]}</b><span class="ostaal" style="background:${nu ? nu.kl : 'var(--cream)'}">${nu ? nu.naam : 'wat je draagt'}</span><button class="knop twee mini" aria-label="${slot} volgende">▶</button>`);
    const [li, re] = rij.querySelectorAll('button'), stap = d => { if (!l.length) return sfx('fout', { vol: 0.4 }); let i = S.mom[slot] === undefined ? (d > 0 ? 0 : l.length - 1) : S.mom[slot] + d; if (i < 0 || i >= l.length) delete S.mom[slot]; else S.mom[slot] = i; stuur('uiterlijk'); sfx('klik', { vol: 0.4 }); bewaar(); setTimeout(() => { stuur('kleedScherm'); setTimeout(() => document.querySelector(`#schermen [aria-label="${slot} ${d < 0 ? 'vorige' : 'volgende'}"]`)?.focus(), 60); }, 10); };
    li.onclick = () => stap(-1); re.onclick = () => stap(1); lijst.appendChild(rij); }
  setTimeout(teken, 30); k.querySelector('#klKlaar').onclick = () => sluit();
});

// ------------------------------------------------------------------ spelstanden: meerdere, en via de server op elk apparaat dezelfde
op('standenScherm', async f => {
  const k = kaartEl('', `<h1>SPELSTANDEN</h1><p>${heeftServer() ? 'Je standen staan ook op de server, voor pc en iPad.' : 'De server is niet bereikbaar. Je ziet alleen dit apparaat.'}</p><div class="zegens"><p>Even kijken…</p></div><div class="rij"><button class="knop twee" id="sNieuw">Nieuwe spelstand</button><button class="knop" id="sTerug">Terug</button></div>`);
  toon('standen', k, { vast: true, vol: false }); const lijst = k.querySelector('.zegens');
  const terug = () => { sluit(true); startScherm(heeftSpel(), f); };
  k.querySelector('#sTerug').onclick = terug;
  const standen = await alleStanden(); if (!document.body.contains(k)) return;
  lijst.innerHTML = standen.length ? '' : '<p>Nog geen spelstanden. Begin er een.</p>';
  standen.forEach((st, i) => { const uur = Math.floor((st.speeltijd || 0) / 3600), min = Math.floor((st.speeltijd || 0) % 3600 / 60), waar = st.server && st.lokaal ? (st.server > st.lokaal + 2000 ? 'nieuwer op de server' : st.lokaal > st.server + 2000 ? 'nieuwer op dit apparaat' : 'overal gelijk') : st.server ? 'op de server' : 'alleen op dit apparaat';
    const rij = el('div', 'standrij'), b = el('button', 'zegen' + (st.slot === huidigSlot ? ' nu' : ''), `${svg('ster')}<div><b>${st.naam || 'Naamloos'} · level ${st.level || 1}</b><span>${KLASSEN[st.klasse]?.naam || ''} · ${uur ? uur + ' uur ' : ''}${min} min gespeeld · scherven ${st.scherven || 0} van 5 · ${waar}</span></div>`);
    if (!i) b.dataset.eerst = 1;
    b.onclick = async () => { b.disabled = true; kiesSlot(st.slot); await haalNieuwste(st.slot); sluit(true); f('verder'); };
    const wis = el('button', 'knop twee mini', 'Wissen'); let zeker = false; wis.onclick = async () => { if (!zeker) { zeker = true; wis.textContent = 'Echt wissen?'; wis.style.background = 'var(--koraal)'; wis.style.color = 'var(--cream)'; return setTimeout(() => { zeker = false; wis.textContent = 'Wissen'; wis.style.background = ''; wis.style.color = ''; }, 4000); }
      try { localStorage.removeItem('bottopia-spel-2' + (st.slot === 'spel1' ? '' : '-' + st.slot)); } catch {} await wisOpServer(st.slot); stuur('standenScherm', f); };
    rij.append(b, wis); lijst.appendChild(rij); });
  k.querySelector('#sNieuw').onclick = () => { const bezet = new Set([...standen.map(s_ => s_.slot), ...lokaleSlots()]); let n = 1; while (bezet.has('spel' + n)) n++; kiesSlot('spel' + n); sluit(true); f('nieuw'); };
});
op('wolkNieuwer', () => stuur('melding', 'Let op: op de server staat een nieuwere stand van een ander apparaat. Deze wordt daar niet overschreven.'));
