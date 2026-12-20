// Alles op het scherm: balken, kruisje, kaartje, tas, vaardighedenboom, quests, winkels, praten.
import { THREE, camera } from './render.js';
import { K, HEX, TAU, klem, stuur, op, hoekVerschil, hex } from './basis.js';
import { hoogte, zoneOp, kerkerGebieden } from './wereld.js';
import { ZONES, WERELD, P, WEGEN } from './plekken.js';
import { boekRang, BOEK_TRAP, KOP_TRAP, kopRang, RIJ_EIS, heeftVorige, haalVorigeTerug } from './staat.js';
import { G, S, T, stats, bewaar, kanTalent, kiesTalent, wisTalenten, puntenInTak, trekAan, uitTas, inTas, isBeter, score, TAS_MAX, instel, bewaarInstel, telSpul } from './staat.js';
import { VIJAND } from './data.js';
import { ALGEMEEN_TAKKEN, SETS, GEWICHT } from './data.js';
import { vLevel } from './staat.js';
import { KLASSEN, VAARDIG, BOOM, SLOTS, SLOT_NAAM, ZELDZAAM, SPUL, xpNodig, maakItem, MAX_LEVEL } from './data.js';
import { I, pad, laatLos, vraagVast, heeftTouch, tik, ACTIES, TOETS_ACTIES, PAD_INDELING, padKnoppen, toetsen, zetKnop, zetIndeling, knopNaam, vangKnop, stopVang, vangt } from './invoer.js';
import { tekenMens, tekenBotto, JAN } from './poppetjes.js';
import { uiterlijk, vaardigheidKlaar, buff, genees } from './spel.js';
import { Q, QUESTS, NPCS } from './quests.js';
import { kampvuren, kerkers } from './kaart.js';
import { praat, heeftServer, geefBanaan, wisselStand, zoekServer } from './botto.js';
import { sfx, zetVolume } from './geluid.js';
import { groei, vlotPlek } from './schildpad.js';

const $ = id => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
// ------------------------------------------------------------------ icoontjes (24 x 24, lijntekening)
const L = d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`, V = d => `<path d="${d}" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`;
const ICOON = {
  pijl: L('M4 20 L19 5 M12 5 H19 V12 M4 20 l1 -5 M4 20 l5 -1'), boog: L('M6 3 Q18 12 6 21 M6 3 V21 M3 12 H19 M16 9 l3 3 l-3 3'), oog: L('M2 12 Q12 3 22 12 Q12 21 2 12 Z') + V('M12 9 a3 3 0 1 0 0.01 0 Z'),
  waaier: L('M12 21 L4 5 M12 21 L12 3 M12 21 L20 5 M4 5 l0 4 M4 5 l4 1 M12 3 l-2 3 M12 3 l2 3 M20 5 l-4 1 M20 5 l0 4'), regen: L('M6 3 L4 9 M12 3 L10 9 M18 3 L16 9 M9 11 L7 17 M15 11 L13 17 M5 21 H19'),
  bom: V('M11 9 a6.5 6.5 0 1 0 0.01 0 Z') + L('M13 8 Q14 4 18 4 M19 2 l1 2 M21 5 l-2 0.5'), ijs: L('M12 2 V22 M3.5 7 L20.5 17 M20.5 7 L3.5 17 M9 3.5 l3 2.5 l3 -2.5 M9 20.5 l3 -2.5 l3 2.5'),
  storm: L('M12 12 m-2 0 a2 2 0 1 1 4 0 a4 4 0 1 1 -8 0 a6.5 6.5 0 1 1 13 0 a9 9 0 0 1 -9 9'), zwaard: L('M5 19 L17 7 L20 4 L19 8 L7 20 M4 16 l4 4 M3 21 l2.5 -2.5'), schild: L('M12 3 L20 6 V12 Q20 18 12 21 Q4 18 4 12 V6 Z M12 7 V17 M8 11 H16'),
  draai: L('M20 12 a8 8 0 1 1 -3 -6.2 M20 3 V7 H16'), roep: L('M4 10 V14 H8 L14 19 V5 L8 10 Z M17 9 Q19 12 17 15 M19.5 6.5 Q23 12 19.5 17.5'), kroon: L('M3 18 L5 7 L9 12 L12 5 L15 12 L19 7 L21 18 Z M3 21 H21'),
  vuur: L('M12 2 Q17 8 17 13 a5 5 0 0 1 -10 0 Q7 10 9 8 Q10 11 12 10 Q11 6 12 2 Z'), flits: L('M5 12 H19 M14 7 l5 5 l-5 5 M3 6 v12'), bliksem: V('M13 2 L5 13 H11 L9 22 L19 9 H13 Z'),
  drank: L('M9 2 H15 M10 2 V8 L5 18 Q4 21 7 21 H17 Q20 21 19 18 L14 8 V2') + V('M7.5 15 H16.5 L18 18.5 Q18.5 20 17 20 H7 Q5.5 20 6 18.5 Z'), fles: L('M10 2 H14 V7 Q18 9 18 14 V19 Q18 21 16 21 H8 Q6 21 6 19 V14 Q6 9 10 7 Z M6 14 H18'),
  tas: L('M5 8 H19 L20 20 Q20 21 19 21 H5 Q4 21 4 20 Z M9 8 V6 a3 3 0 0 1 6 0 V8 M9 13 H15'), quest: L('M6 3 H16 L19 6 V21 H6 Z M9 9 H15 M9 13 H15 M9 17 H13'), boom: L('M12 21 V13 M12 13 L6 8 M12 13 L18 8 M6 8 V4 M18 8 V4') + V('M12 11 a2 2 0 1 0 0.01 0 Z M6 2 a2 2 0 1 0 0.01 0 Z M18 2 a2 2 0 1 0 0.01 0 Z'),
  kaart: L('M3 6 L9 4 L15 6 L21 4 V18 L15 20 L9 18 L3 20 Z M9 4 V18 M15 6 V20'), tandwiel: L('M12 8.5 a3.5 3.5 0 1 0 0.01 0 Z M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M5 5 L7 7 M17 17 L19 19 M19 5 L17 7 M7 17 L5 19'),
  praat: L('M4 5 H20 V16 H12 L7 20 V16 H4 Z M8 9 H16 M8 12 H13'), hoofd: L('M5 14 Q5 4 12 4 Q19 4 19 14 V17 H15 V13 H9 V17 H5 Z M12 4 V10'), schouders: L('M3 16 Q3 9 9 8 L12 11 L15 8 Q21 9 21 16 Z M9 8 Q12 5 15 8'),
  borst: L('M7 3 L4 6 L6 10 L7 9 V21 H17 V9 L18 10 L20 6 L17 3 Q12 7 7 3 Z'), handen: L('M7 21 V12 L5 8 Q5 6 7 7 L8.5 10 V4 Q10 3 10.5 5 V10 V3.5 Q12 2.5 12.5 4.5 V10 V4.5 Q14 3.5 14.5 5.5 V11 V7 Q16 6 16.5 8 V15 Q16.5 19 15 21 Z'),
  benen: L('M6 3 H18 L19 21 H13.5 L12 10 L10.5 21 H5 Z M6 7 H18'), voeten: L('M7 3 H13 V13 L20 16 Q21 20 19 20 H7 Z M7 16 H14'), ring: L('M12 9 a6 6 0 1 0 0.01 0 Z M9 9 L10 4 H14 L15 9'), staf: L('M6 21 L16 7 M14 4 a3 3 0 1 0 5 3 a3 3 0 0 0 -5 -3'),
  munt: L('M12 4 a8 8 0 1 0 0.01 0 Z M12 8 V16 M9.5 10 Q12 8 14.5 10 M9.5 14 Q12 16 14.5 14'), banaan: L('M5 5 Q6 18 19 19 Q21 19 20 17 Q11 15 8 4 Q6 3 5 5 Z'), rol: L('M6 5 H18 V19 H6 Z M4 5 H8 M4 19 H8 M16 5 H20 M16 19 H20 M9 9 H15 M9 13 H15'),
  spring: L('M12 20 V5 M5 12 L12 5 L19 12'), rolI: L('M19 12 a7 7 0 1 1 -7 -7 M12 2 l3 3 l-3 3 M5 20 H19'), hand: L('M12 21 V9 M12 9 L8 13 M12 9 L16 13 M5 5 H19'), ster: V('M12 2 L15 9 L22 9.5 L16.5 14 L18.5 21.5 L12 17.5 L5.5 21.5 L7.5 14 L2 9.5 L9 9 Z'),
  hart: V('M12 21 Q2 13 4 7 Q6 3 9.5 4.5 Q11.5 5.5 12 7.5 Q12.5 5.5 14.5 4.5 Q18 3 20 7 Q22 13 12 21 Z'), paard: L('M5 21 V13 Q5 8 10 8 L14 3 L18 5 L20 10 L17 11 L16 9 Q14 13 15 21 M9 21 V15'), vol: L('M4 9 V4 H9 M20 9 V4 H15 M4 15 V20 H9 M20 15 V20 H15'),
  rommel: L('M5 9 L12 4 L19 9 L17 20 H7 Z M9 12 L15 16 M15 12 L9 16'), robot: L('M6 8 H18 V17 H6 Z M12 8 V4 M9 12 h1.5 M13.5 12 h1.5 M9 15 H15') + V('M12 2 a1.6 1.6 0 1 0 0.01 0 Z'),
};
const svg = (naam, kleur) => `<svg viewBox="0 0 24 24" style="color:${kleur || 'var(--ink)'}">${ICOON[naam] || ICOON.ster}</svg>`;
const itemIcoon = it => it.relikwie ? (it.slot === 'mantel' ? 'schild' : 'ster') : it.spul ? SPUL[it.spul].icoon : it.rommel ? 'rommel' : it.slot === 'wapen' ? { jager: 'boog', krijger: 'zwaard', magier: 'staf' }[S.klasse] : it.slot;
const itemKleur = it => it.spul ? SPUL[it.spul].kl : it.rommel ? '#6b6880' : it.kl || HEX.INK;
const TALENT_ICOON = { geladen: 'boog', zoom: 'oog', executie: 'pijl', snel: 'flits', dubbel: 'waaier', adem: 'hart', schaduw: 'rolI', combo: 'zwaard', bloed: 'drank', bereik: 'zwaard', kaats: 'schild', doorn: 'schild', laatste: 'hart', woede: 'vuur', groot: 'bom', fenix: 'vuur', traag: 'ijs', breek: 'ijs', spoor: 'ijs', mana: 'fles', echo: 'vuur', krit: 'oog', leven: 'hart', voet: 'voeten', schade: 'zwaard', genees: 'hart', schild: 'schild', merk: 'oog', opwek: 'robot', rol: 'rolI', kop: 'oog', door: 'pijl', waaier: 'waaier', wolk: 'regen', brand: 'vuur', salvo: 'storm', vuur: 'vuur', nova: 'ijs', ketting: 'bliksem', storm: 'storm', meteoor: 'bom', flits: 'flits', blok: 'schild', pantser: 'borst', wervel: 'draai', roof: 'hart', titaan: 'kroon', klem: 'rommel', schil: 'bliksem' };
const talentIcoon = id => TALENT_ICOON[id.split('_')[1]] || 'ster';

// ------------------------------------------------------------------ schermen open en dicht
let open = null;
export const schermOpen = () => open;
export const typt = () => document.activeElement && (document.activeElement.tagName === 'INPUT');
const TABS = [['instel', 'Pauze', 'tandwiel'], ['tas', 'Tas', 'tas'], ['boom', 'Krachten', 'boom'], ['quests', 'Botto', 'robot'], ['kaart', 'Kaart', 'kaart']];
const naarTab = id => ({ instel: () => instelScherm(), tas: () => tasScherm(), boom: () => boomScherm(), quests: () => questScherm(), kaart: () => kaartScherm() })[id]();
let padPlek = null;   // waar stond de controller het laatst (scherm, vak, hoeveelste)
const VAKKEN = '#koop, #verkoop, #tasgrid, #aangrid, .boom, .qlijst, .lijst';
function toon(naam, kaart, o = {}) {
  const vorig = open, plek = padPlek && { ...padPlek }; sluit(true); open = naam;
  if (TABS.some(t => t[0] === naam) && G.modus === 'spel' && !o.geenTabs) {
    const balk = el('div', 'tabbalk', '<kbd class="padhint">LB</kbd>' + TABS.map(([id, tekst, ic]) => `<button class="tab${id === naam ? ' aan' : ''}" data-tab-id="${id}">${svg(ic)}<span>${tekst}</span></button>`).join('') + '<kbd class="padhint">RB</kbd>');
    balk.querySelectorAll('.tab').forEach(b => b.onclick = () => { if (b.dataset.tabId !== open) naarTab(b.dataset.tabId); });
    kaart.prepend(balk); kaart.classList.add('mettabs');
    kaart.appendChild(el('div', 'padvoet', { tas: '<kbd>X</kbd> meteen aandoen of gebruiken · <kbd>A</kbd> kiezen, nog eens <kbd>A</kbd> aandoen · <kbd>LB</kbd> <kbd>RB</kbd> ander scherm · <kbd>B</kbd> terug', boom: '<kbd>X</kbd> meteen leren · <kbd>A</kbd> kiezen, nog eens <kbd>A</kbd> leren · <kbd>LB</kbd> <kbd>RB</kbd> ander scherm · <kbd>B</kbd> terug', quests: '<kbd>A</kbd> deze quest volgen · <kbd>LB</kbd> <kbd>RB</kbd> ander scherm · <kbd>B</kbd> terug' }[naam] || '<kbd>A</kbd> kiezen · links en rechts verstelt een schuif · <kbd>LB</kbd> <kbd>RB</kbd> ander scherm · <kbd>B</kbd> terug'));
  }
  const s = el('div', 'scherm' + (o.vol ? ' vol' : '')); s.id = 'scherm_' + naam; s.appendChild(kaart);
  if (!o.vast) { const x = el('button', 'sluit', '✕'); x.setAttribute('aria-label', 'Sluiten'); x.onclick = () => sluit(); kaart.appendChild(x); s.addEventListener('pointerdown', e => { if (e.target === s) sluit(); }); }
  $('schermen').appendChild(s); document.body.classList.add('menu'); G.pauze = true; laatLos(); sfx('open', { vol: 0.5 });
  setTimeout(() => { if (I.soort !== 'pad') return;
    // hetzelfde scherm opnieuw getekend (iets verkocht, aangedaan, geleerd): blijf staan waar je stond
    if (vorig === naam && plek && plek.scherm === naam) { const vak = s.querySelector(plek.vak), l = vak ? [...vak.querySelectorAll('button:not(.leeg):not(:disabled)')] : []; if (l.length) return l[Math.max(0, Math.min(plek.idx, l.length - 1))].focus(); const ander = s.querySelector('#verkoop .ding:not(.leeg), #koop .ding, #tasgrid .ding:not(.leeg)'); if (ander) return ander.focus(); }
    padFocus(s, naam); }, 30);
  return s;
}
// waar staat de controller als een scherm opent? Bij pauze meteen op de tabbladen bovenaan, anders op het eerste nuttige ding
function padFocus(s, naam) {
  const f = naam === 'instel' ? s.querySelector('.tab:not(.aan)') : s.querySelector('#tasgrid .ding:not(.leeg), .tn.kan, .tn, .qkaart, #koop .ding, [data-eerst]') || s.querySelector('.knop:not(.sluit)') || s.querySelector('.tab.aan');
  if (f) f.focus();
}
export function sluit(stil) {
  $('schermen').innerHTML = ''; $('dialoog').classList.add('verborgen'); $('dialoog').innerHTML = '';
  if (open && !stil) sfx('dicht', { vol: 0.5 });
  const was = open; open = null; document.body.classList.remove('menu'); G.pauze = false;
  if (!stil && was && G.modus === 'spel' && !heeftTouch) vraagVast();
  if (was === 'winkel' || was === 'tas') bewaar();
}
const kaartEl = (cls, html) => el('div', 'kaart ' + (cls || ''), html);

// ------------------------------------------------------------------ voorwerpen tonen
const statNaam = { aanval: 'aanval', leven: 'leven', pantser: 'pantser', krit: '% kritiek', haast: '% haast' };
function dingKnop(it, o = {}) {
  const b = el('button', 'ding ' + (it ? 'z' + (it.z || 0) : 'leeg') + (it && !it.spul && !it.rommel && isBeter(it) && !o.aan ? ' beter' : ''));
  if (it) b.innerHTML = svg(itemIcoon(it), itemKleur(it)) + (it.n > 1 ? `<em>${it.n}</em>` : '');
  else if (o.slot) b.innerHTML = `<svg viewBox="0 0 24 24" style="color:#b5b1a0">${ICOON[o.slot === 'wapen' ? 'zwaard' : o.slot === 'mantel' ? 'schild' : o.slot === 'amulet' ? 'ster' : o.slot]}</svg>`;
  if (it) b.title = it.spul ? SPUL[it.spul].naam : it.naam;
  return b;
}
function itemInfo(it, o = {}) {
  if (!it) return '<p>Kies een voorwerp om te zien wat het is.</p>';
  if (it.spul) { const s = SPUL[it.spul]; return `<b class="z1">${s.naam}</b><p>${s.tekst}</p>` + (o.prijs ? `<span class="goud">${o.prijs}</span>` : ''); }
  if (it.rommel) return `<b>${it.naam}</b><p>Alleen goed om te verkopen.</p><span class="goud">${Math.max(1, Math.round(it.prijs * 0.25))}</span>`;
  const aan = S.aan[it.slot], zelfde = aan === it, kl = ['aanval', 'leven', 'pantser', 'krit', 'haast'];
  let st = ''; for (const k of kl) { const a = it.st[k] || 0, b = zelfde ? a : aan?.st[k] || 0; if (!a && !b) continue; const dif = Math.round((a - b) * 10) / 10; st += `<span>+${a} ${statNaam[k]}${!zelfde && dif ? ` <em class="${dif > 0 ? 'plus' : 'min'}">(${dif > 0 ? '+' : ''}${dif})</em>` : ''}</span>`; }
  const verschil = zelfde ? '<p class="verg">Dit draag je nu.</p>' : !aan ? '<p class="verg plus">▲ Je draagt hier nog niets. Aandoen!</p>' : isBeter(it) ? `<p class="verg plus">▲ Beter dan je ${aan.naam}</p>` : score(it) < score(aan) * 0.98 ? `<p class="verg min">▼ Slechter dan je ${aan.naam}</p>` : `<p class="verg">Ongeveer even goed als je ${aan.naam}</p>`;
  const heb = it.set ? SLOTS.filter(s => S.aan[s] && S.aan[s].set === it.set).length : 0;
  const setTekst = it.set ? `<div class="setinfo"><b>Set: ${SETS[it.set][0]} (${heb} van 6 aan)</b>${SETS[it.set][1].map((t, i) => `<span class="${heb >= (i + 1) * 2 ? 'aan' : ''}">${(i + 1) * 2} stukken: ${t}</span>`).join('')}</div>` : '';
  return `<b class="z${it.z}">${it.naam}${it.plus ? ' +' + it.plus : ''}</b> <small>${ZELDZAAM[it.z].naam} · ${SLOT_NAAM[it.slot]} · niveau ${it.ilvl}${it.gewicht ? ' · ' + GEWICHT[it.gewicht][0].toLowerCase() + ' (' + GEWICHT[it.gewicht][1] + ')' : ''}</small>${verschil}<div class="st">${st}</div>${setTekst}${it.tekst ? `<i>${it.tekst}</i>` : ''}` + (o.prijs ? `<span class="goud">${o.prijs}</span>` : '');
}
function tekenPop(cv, look, p = {}) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.scale(cv.width / 256, cv.height / 320); tekenMens(g, look, { loop: -1, adem: 0.2, lw: 5, ...p }); }
function tekenKop(cv, look, botto) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  if (botto) { g.scale(cv.width / 150, cv.height / 150); g.translate(-85, -48); tekenBotto(g, { loop: -1, adem: 0.2, lw: 5 }); } else { g.scale(cv.width / 128, cv.height / 128); g.translate(-64, -46); tekenMens(g, look, { loop: -1, adem: 0.2, lw: 5 }); } }

// ------------------------------------------------------------------ tas en uitrusting
function tasScherm(gekozen) {
  const k = kaartEl('breed'), st = stats(), look = uiterlijk();
  k.innerHTML = `<h1>TAS EN UITRUSTING</h1><div class="tasindeling"><div class="pop"><canvas width="256" height="320"></canvas><div class="aangrid" id="aangrid"></div>
    <div class="statlijst"><span>Niveau</span><span>${S.level}</span><span>Leven</span><span>${st.maxLeven}</span><span>Aanval</span><span>${st.aanval}</span><span>Pantser</span><span>${st.pantser}</span><span>Kritiek</span><span>${Math.round(st.krit)}%</span><span>Haast</span><span>${Math.round(st.haast * 100)}%</span></div></div>
    <div><div class="rij" style="justify-content:space-between"><b>Tas ${S.tas.length}/${TAS_MAX}</b><span class="goud">${S.goud}</span></div><div class="tasgrid" id="tasgrid" style="margin-top:0.4rem"></div><div class="info" id="info"></div></div></div>`;
  toon('tas', k); tekenPop(k.querySelector('canvas'), look);
  const info = k.querySelector('#info'), kies = (it, aan) => {
    gekozen = it; k.querySelectorAll('.ding').forEach(d => d.classList.remove('gekozen'));
    info.innerHTML = itemInfo(it) + '<div class="rij"></div>'; const rij = info.querySelector('.rij'); if (!it) return;
    const knop = (t, f, cls = '') => { const b = el('button', 'knop mini ' + cls, t); b.onclick = f; rij.appendChild(b); return b; };
    if (it.spul) { const s = SPUL[it.spul]; if (s.genees || s.buff || s.botto || s.punt) knop('Gebruiken', () => { gebruikSpul(it); tasScherm(S.tas.includes(it) ? it : null); }); }
    else if (it.slot && !aan) knop('Aandoen', () => { trekAan(it); sfx('buit'); tasScherm(); }, 'blauw');
    if (!aan) knop('Weggooien', () => { if (it.z >= 2 && !confirm(`${it.naam} weggooien?`)) return; uitTas(it, it.n || 1); tasScherm(); }, 'twee');
  };
  const ag = k.querySelector('#aangrid'); for (const s of SLOTS) { const it = S.aan[s], b = dingKnop(it, { aan: true, slot: s }); if (it) b.onclick = () => { kies(it, true); b.classList.add('gekozen'); }; ag.appendChild(b); }
  const tg = k.querySelector('#tasgrid'); for (let i = 0; i < TAS_MAX; i++) { const it = S.tas[i], b = dingKnop(it); if (it) { b.onclick = () => { kies(it); b.classList.add('gekozen'); }; b.ondblclick = () => { if (it.slot) { trekAan(it); sfx('buit'); tasScherm(); } else if (it.spul) { gebruikSpul(it); tasScherm(); } }; if (it === gekozen) setTimeout(() => b.click(), 0); } tg.appendChild(b); }
  kies(gekozen && S.tas.includes(gekozen) ? gekozen : null);
}
function gebruikSpul(it) {
  const s = SPUL[it.spul], sp = G.speler;
  if (s.genees) { if (sp.hp >= sp.stats.maxLeven) return stuur('melding', 'Je leven is al vol'); genees(sp.stats.maxLeven * s.genees); sfx('drankje'); }
  else if (s.buff) { for (const [k, v] of Object.entries(s.buff)) buff(k, s.duur, v); sfx('drankje'); stuur('melding', s.naam + ' werkt'); }
  else if (s.botto) { geefBanaan(); return; }
  else if (s.punt) { S.punten++; sfx('vaardigheid'); stuur('melding', 'Een vaardigheidspunt erbij'); }
  uitTas(it);
}

// ------------------------------------------------------------------ vaardighedenboom
function boomScherm(gekozen) {
  const kl = KLASSEN[S.klasse], k = kaartEl('breed'), takken = [...kl.takken, 'Botto', ...ALGEMEEN_TAKKEN];
  k.innerHTML = `<h1>VAARDIGHEDEN</h1><div class="rij" style="justify-content:space-between;margin-bottom:0.5rem"><b>${kl.naam}, level ${S.level}</b><b style="color:${S.punten ? 'var(--koraal)' : 'inherit'}">Punten over: ${S.punten}</b></div><div class="boom"></div><div class="info" id="info"></div>
    <h2>Je krachten</h2><div class="toetsen" id="krachten"></div>`;
  toon('boom', k);
  const info = k.querySelector('#info'), boom = k.querySelector('.boom');
  const kies = t => { gekozen = t; const r = T(t.id), kan = kanTalent(t), eis = RIJ_EIS[t.rij] - puntenInTak(t.tak);
    info.innerHTML = `<b>${t.naam}</b> <small>rang ${r}/${t.max}</small><p>${t.tekst}</p>${eis > 0 ? `<p class="min">Nog ${eis} punt${eis > 1 ? 'en' : ''} in ${takken[t.tak]} nodig.</p>` : ''}<div class="rij"></div>`;
    if (r < t.max) { const b = el('button', 'knop mini blauw', 'Leren (1 punt)'); b.disabled = !kan; b.onclick = () => { if (kiesTalent(t)) { sfx('vaardigheid'); bewaar(); boomScherm(t); } }; info.querySelector('.rij').appendChild(b); } };
  takken.forEach((naam, tak) => { if (!naam) return; const d = el('div', 'tak', `<h2>${naam}<small>${puntenInTak(tak)} punten</small></h2>`);
    for (let rij = 0; rij < 5; rij++) { const r = el('div', 'trij'); for (const t of BOOM[S.klasse].filter(x => x.tak === tak && x.rij === rij)) { const rang = T(t.id), b = el('button', 'tn ' + (rang >= t.max ? 'vol' : rang ? 'heeft' : puntenInTak(tak) < RIJ_EIS[rij] ? 'dicht' : '') + (kanTalent(t) ? ' kan' : ''), svg(talentIcoon(t.id)) + `<em>${rang}/${t.max}</em>`); b.title = t.naam; b.onclick = () => { boom.querySelectorAll('.tn').forEach(x => x.classList.remove('gekozen')); b.classList.add('gekozen'); kies(t); }; b.ondblclick = () => { if (kiesTalent(t)) { sfx('vaardigheid'); bewaar(); boomScherm(t); } }; r.appendChild(b); } d.appendChild(r); }
    boom.appendChild(d); });
  const kr = k.querySelector('#krachten'), rij = (toets, naam, lvl) => { const v = VAARDIG[naam]; kr.innerHTML += `<b>${toets} · ${v.naam}${lvl && S.level < lvl ? ` (level ${lvl})` : ''}</b><span>${v.tekst}</span>`; };
  rij(knopNaam('vuur'), kl.basis); rij(knopNaam('vuur2'), kl.tweede); rij(knopNaam('speciaal'), kl.speciaal); kl.v.forEach((n, i) => rij(knopNaam('v' + (i + 1)), n, vLevel(i))); rij(knopNaam('ult'), kl.ult, vLevel(4) < 9999 ? vLevel(4) : 0);
  // jagersboek: blijvende bonussen
  const soorten = Object.entries(S.boek).filter(([s]) => VIJAND[s]).sort((a, b) => b[1] - a[1]);
  const jb = el('div', '', `<h2>Jagersboek</h2><p>Hoe meer je van een soort verslaat, hoe meer schade je ertegen doet (10, 25 en 50 stuks, telkens 3%). Kopschoten ${S.kop}, dat geeft ${kopRang()}% kritiek${kopRang() < KOP_TRAP.length ? ' (volgende bij ' + KOP_TRAP[kopRang()] + ')' : ''}.</p><div class="boek">${soorten.map(([s, n]) => `<span class="r${boekRang(s)}"><b>${VIJAND[s].naam}</b> ${n}${boekRang(s) < 3 ? '/' + BOEK_TRAP[boekRang(s)] : ''} · +${boekRang(s) * 3}%</span>`).join('') || '<span>Nog leeg. Ga op jacht.</span>'}</div>`);
  k.appendChild(jb);
  if (gekozen && I.soort === 'pad') setTimeout(() => (info.querySelector('.knop:not(:disabled)') || [...k.querySelectorAll('.tn')].find(b => b.title === gekozen.naam))?.focus(), 60);
  if (gekozen) kies(gekozen); else info.innerHTML = '<p>Elk level krijg je een punt. Kies een vaardigheid om te zien wat hij doet. Elke rij lager vraagt een paar punten meer in die tak (3, 5, 7 en 9).</p>';
}

// ------------------------------------------------------------------ quests
function questScherm() {
  if (S.v >= 2) return stuur('bottoScherm');
  const k = kaartEl(), l = Q.lijst(), af = QUESTS.filter(q => Q.af(q.id)).length;
  k.innerHTML = `<h1>QUESTS</h1><p>${af} van de ${QUESTS.length} gedaan · scherven van de Zonnekroon: ${S.scherven} van 5. Tik op een quest om hem te volgen op je kompas.</p><div class="qlijst"></div>`;
  toon('quests', k); const ql = k.querySelector('.qlijst'), volg = Q.gevolgd();
  if (!l.length) ql.innerHTML = '<p>Geen quests op dit moment. Zoek iemand met een geel uitroepteken boven het hoofd.</p>';
  for (const q of l) { const s = S.quests[q.id], b = el('button', 'qkaart' + (volg === q ? ' volg' : ''));
    b.innerHTML = `<b>${q.naam}</b> <small>level ${q.lvl} · ${ZONES[zoneVanQuest(q)].naam}${s.st === 'klaar' ? ' · klaar, lever in bij ' + NPCS[q.inlever || q.gever].naam : ''}</small><ul>${q.doel.map((dd, i) => `<li class="${s.d[i] >= dd.n ? 'af' : ''}">${dd.tekst}${dd.n > 1 ? ` ${s.d[i]}/${dd.n}` : ''}</li>`).join('')}</ul>`;
    b.onclick = () => { S.volg = q.id; sfx('klik'); questScherm(); }; ql.appendChild(b); }
  if (volg) { const rij = el('div', 'rij', ''); rij.style.marginTop = '0.6rem'; const stop = el('button', 'knop mini twee', `Stop met "${volg.naam}"`); let zeker = false;
    stop.onclick = () => { if (!zeker) { zeker = true; stop.textContent = 'Zeker weten? Druk nog een keer'; stop.classList.remove('twee'); return; } Q.laatVallen(volg); questScherm(); };
    rij.appendChild(stop); rij.appendChild(el('small', '', 'Je kunt hem later opnieuw aannemen bij dezelfde persoon.')); k.insertBefore(rij, k.querySelector('.padvoet')); }
}
const zoneVanQuest = q => +q.id.slice(1) <= 10 ? 0 : +q.id.slice(1) <= 19 ? 1 : +q.id.slice(1) <= 28 ? 2 : +q.id.slice(1) <= 38 ? 3 : 4;

// ------------------------------------------------------------------ kaart
let kaartBeeld = null;
export function maakKaartBeeld() {
  const n = 360, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'), img = g.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n * 2 * WERELD - WERELD, z = (j + 0.5) / n * 2 * WERELD - WERELD, h = hoogte(x, z), zo = ZONES[zoneOp(x, z)];
    let kl = h < -0.3 ? 0x0061e0 : h < 0.9 ? zo.strand : zo.sneeuw && h > zo.sneeuw ? 0xfffefb : zo.gras[(i + j) % 2];
    const sch = h < -0.3 ? 1 : klem(1 + (hoogte(x - 3, z - 3) - h) * 0.06, 0.72, 1.18), o = (j * n + i) * 4;
    img.data[o] = Math.min(255, ((kl >> 16) & 255) * sch); img.data[o + 1] = Math.min(255, ((kl >> 8) & 255) * sch); img.data[o + 2] = Math.min(255, (kl & 255) * sch); img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  g.strokeStyle = '#f6e7b0'; g.lineWidth = 1.6; g.lineJoin = 'round';
  // wegen in kleine stukjes, alleen waar land is (rond Bottopia is de rest zee)
  const kp = v => (v + WERELD) / (2 * WERELD) * n;
  for (const w of WEGEN) for (let i = 0; i < w.length - 1; i++) { const [ax, az] = w[i], [bx, bz] = w[i + 1], st = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3));
    for (let k = 0; k < st; k++) { const x1 = ax + (bx - ax) * k / st, z1 = az + (bz - az) * k / st, x2 = ax + (bx - ax) * (k + 1) / st, z2 = az + (bz - az) * (k + 1) / st;
      if (hoogte(x1, z1) < 0.5 || hoogte(x2, z2) < 0.5) continue; g.beginPath(); g.moveTo(kp(x1), kp(z1)); g.lineTo(kp(x2), kp(z2)); g.stroke(); } }
  kaartBeeld = cv;
}
// de kaart van Bottopia: het eiland op de schildpad van dichtbij, met de vlotten en de vaste plekken
function kaartBottopia() {
  const k = kaartEl(); k.innerHTML = `<h1>KAART VAN BOTTOPIA</h1><canvas id="grotekaart" width="900" height="900"></canvas><div class="legenda"><span><i style="background:var(--mint)"></i>jij</span><span><i style="background:var(--zon)"></i>missiebord</span><span><i style="background:#b8935f"></i>vlot</span></div>`;
  toon('kaart', k); const cv = k.querySelector('canvas'), g = cv.getContext('2d'), n = 900, D = P.dorp, V = 42 + 3 * groei() + 46, pps = 360 / (2 * WERELD);
  const nk = (x, z) => [(x - D[0] + V) / (2 * V) * n, (z - D[1] + V) / (2 * V) * n], sch = n / (2 * V);
  g.fillStyle = '#0061e0'; g.fillRect(0, 0, n, n); g.imageSmoothingEnabled = false;
  g.drawImage(kaartBeeld, (D[0] - V + WERELD) * pps, (D[1] - V + WERELD) * pps, 2 * V * pps, 2 * V * pps, 0, 0, n, n);
  const tekst = (t, x, y, kl = HEX.CREAM, maat = 22) => { g.font = `700 ${maat}px Fredoka, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = maat / 4; g.strokeStyle = HEX.INK; g.strokeText(t, x, y); g.fillStyle = kl; g.fillText(t, x, y); };
  for (const [naam, label] of [['plankW', ''], ['plankO', ''], ['boerderij', 'Boerderijvlot'], ['steiger', 'Visvlot']]) { const v = vlotPlek(naam), [x, y] = nk(v.x - v.w / 2, v.z - v.d / 2); g.fillStyle = label ? '#b8935f' : '#8a6f4d'; g.strokeStyle = HEX.INK; g.lineWidth = 3; g.fillRect(x, y, v.w * sch, v.d * sch); g.strokeRect(x, y, v.w * sch, v.d * sch); if (label) tekst(label, x + v.w * sch / 2, y + v.d * sch + 26); }
  { const [x, y] = nk(D[0] + 5, D[1] + 9); g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fillStyle = HEX.ZON; g.fill(); g.lineWidth = 3; g.strokeStyle = HEX.INK; g.stroke(); tekst('Missiebord', x, y + 32); }
  { const [x, y] = nk(P.oefenveld[0], P.oefenveld[1] + 2); tekst('Oefenveld', x, y); }
  { const [x, y] = nk(D[0], D[1] - V + 14); tekst('kop van de schildpad', x, y, '#8fe3b8', 20); }
  const sp = G.speler, [px, pz] = G.kerker ? nk(D[0], D[1]) : nk(sp.pos.x, sp.pos.z);
  g.save(); g.translate(px, pz); g.rotate(-G.cam.yaw + Math.PI); g.beginPath(); g.moveTo(0, -17); g.lineTo(12, 13); g.lineTo(0, 6); g.lineTo(-12, 13); g.closePath(); g.fillStyle = HEX.MINT; g.fill(); g.lineWidth = 4; g.strokeStyle = HEX.INK; g.stroke(); g.restore();
  k.querySelector('.legenda').insertAdjacentHTML('afterend', `<div class="kaartquests"><span>${G.kerker ? 'Je bent op expeditie. De schildpad wacht op je.' : 'Het eiland groeit met elke bewoner en elk niveau van het stadhuis.'}</span></div>`);
}
const KR = 340;   // de grote kaart toont -340 tot 340
const naarKaart = (x, z, n) => [(x + KR) / (2 * KR) * n, (z + KR) / (2 * KR) * n];
function kaartScherm() {
  if (S.v >= 2) return kaartBottopia();
  const k = kaartEl(); k.innerHTML = `<h1>KAART VAN ALDORIA</h1><canvas id="grotekaart" width="900" height="900"></canvas><div class="legenda"><span><i style="background:var(--zon)"></i>quest</span><span><i style="background:var(--koraal)"></i>kampvuur</span><span><i style="background:var(--cream)"></i>dorp</span><span><i style="background:#9a6bff"></i>kerker</span><span><i style="background:var(--mint)"></i>jij</span></div>`;
  toon('kaart', k); const cv = k.querySelector('canvas'), g = cv.getContext('2d'), n = 900;
  g.imageSmoothingEnabled = false; { const r = (WERELD - KR) / (2 * WERELD) * 360; g.drawImage(kaartBeeld, r, r, 360 - 2 * r, 360 - 2 * r, 0, 0, n, n); }
  // verstomde gebieden grijs
  g.font = '700 26px Fredoka, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round';
  const tekst = (t, x, y, kl = HEX.CREAM, maat = 26) => { g.font = `700 ${maat}px Fredoka, sans-serif`; g.lineWidth = maat / 4; g.strokeStyle = HEX.INK; g.strokeText(t, x, y); g.fillStyle = kl; g.fillText(t, x, y); };
  const stip = (x, z, kl, r = 9) => { const [px, pz] = naarKaart(x, z, n); g.beginPath(); g.arc(px, pz, r, 0, TAU); g.fillStyle = kl; g.fill(); g.lineWidth = 3; g.strokeStyle = HEX.INK; g.stroke(); return [px, pz]; };
  const LABEL = [[0, 262], [-205, 138], [-20, -112], [205, 96], [112, -262]];
  ZONES.forEach((zo, i) => { const [px, pz] = naarKaart(LABEL[i][0], LABEL[i][1], n); tekst(zo.naam, px, pz, i > S.scherven ? '#b5b1c4' : HEX.ZON, 30); tekst(`level ${zo.lvl[0]} tot ${zo.lvl[1]}${i > S.scherven ? ' · op slot' : ''}`, px, pz + 24, HEX.CREAM, 18); });
  for (const [id, naam] of [['dorp', 'Eikenrode'], ['mosbrug', 'Mosbrug'], ['steenwacht', 'Steenwacht'], ['zandhaven', 'Zandhaven'], ['laatstelicht', 'Laatste Licht']]) { const [px, pz] = stip(P[id][0], P[id][1], HEX.CREAM, 11); tekst(naam, px, pz + 30, HEX.CREAM, 20); }
  for (const v of kampvuren) if (S.vlaggen['vuur_' + v.id]) stip(v.x, v.z, HEX.KORAAL, 7);
  for (const [id, p] of [['spinnengrot', P.spinnengrot], ['orkenmijn', P.mijn], ['tombe', P.piramide], ['burcht', P.burcht]]) { const [px, pz] = stip(p[0], p[1], '#9a6bff', 9); tekst(kerkers[id].naam.replace('De ', ''), px, pz - 14, '#d9c4ff', 16); }
  const qd = Q.doelen();
  for (const d of qd.slice().reverse()) { const [x, y] = stip(d.p[0], d.p[1], d.klaar ? HEX.MINT : HEX.ZON, d.volg ? 19 : 15); g.fillStyle = HEX.INK; g.font = `700 ${d.volg ? 24 : 19}px Fredoka, sans-serif`; g.textBaseline = 'middle'; g.fillText(d.nr, x, y + 1); g.textBaseline = 'alphabetic'; }
  k.querySelector('.legenda').insertAdjacentHTML('afterend', `<div class="kaartquests">${qd.map(d => `<span><em class="qnr">${d.nr}</em> <b>${d.q.naam}</b> ${d.tekst}</span>`).join('') || '<span>Geen lopende quests.</span>'}</div>`);
  if (Q.bezig('q32')) for (const o of ['obelisk1', 'obelisk2', 'obelisk3', 'obelisk4']) stip(P[o][0], P[o][1], HEX.ZON, 8);
  if (Q.bezig('q43')) for (const o of ['zegel1', 'zegel2', 'zegel3']) stip(P[o][0], P[o][1], HEX.ZON, 8);
  const sp = G.speler, [px, pz] = naarKaart(G.kerker ? P[{ spinnengrot: 'spinnengrot', orkenmijn: 'mijn', tombe: 'piramide', burcht: 'burcht' }[G.kerker]][0] : sp.pos.x, G.kerker ? P[{ spinnengrot: 'spinnengrot', orkenmijn: 'mijn', tombe: 'piramide', burcht: 'burcht' }[G.kerker]][1] : sp.pos.z, n);
  g.save(); g.translate(px, pz); g.rotate(-G.cam.yaw + Math.PI); g.beginPath(); g.moveTo(0, -17); g.lineTo(12, 13); g.lineTo(0, 6); g.lineTo(-12, 13); g.closePath(); g.fillStyle = HEX.MINT; g.fill(); g.lineWidth = 4; g.strokeStyle = HEX.INK; g.stroke(); g.restore();
}
function reisScherm(id) {
  const k = kaartEl('smal'), hier = kampvuren.find(v => v.id === id);
  k.innerHTML = `<h1>KAMPVUUR</h1><p>Je rust uit bij ${hier.naam}. Je leven is vol en je voortgang is bewaard. Ga je neer, dan word je hier wakker.</p><h2>Snel reizen naar een kampvuur dat je kent</h2><div class="lijst"></div>`;
  toon('reis', k); const l = k.querySelector('.lijst');
  for (const v of kampvuren) if (S.vlaggen['vuur_' + v.id] && v.id !== id) { const b = el('button', 'knop twee', `<span>${v.naam}</span><span>${ZONES[zoneOp(v.x, v.z)].naam}</span>`); b.onclick = () => { sluit(); stuur('reis', v); }; l.appendChild(b); }
  if (!l.children.length) l.innerHTML = '<p>Je kent nog geen andere kampvuren. Loop erlangs om ze te ontdekken.</p>';
}

// ------------------------------------------------------------------ winkel
function voorraad(n) {
  const zone = zoneOp(n.x, n.z), zo = ZONES[zone], soort = n.def.handel, sleutel = n.id;
  if (S.winkel[sleutel]?.lvl === S.level) return S.winkel[sleutel].items;
  const items = [], lvl = klem(S.level + 1, zo.lvl[0] + 1, zo.lvl[1] + 2), dr = zone >= 3 ? 'drank3' : zone >= 1 ? 'drank2' : 'drank1';
  if (soort === 'uitrusting' || soort === 'alles') { const slots = ['wapen', 'wapen', 'hoofd', 'schouders', 'borst', 'handen', 'benen', 'voeten']; for (const s of slots) items.push(maakItem(s, lvl - (Math.random() < 0.5 ? 1 : 0), Math.random() < 0.2 ? 2 : Math.random() < 0.6 ? 1 : 0, S.klasse)); }
  if (soort === 'drank' || soort === 'alles') { items.push({ spul: 'drank1' }, { spul: dr }, { spul: 'banaan' }); if (zone >= 1) items.push({ spul: 'vuurolie' }, { spul: 'steenhuid' }, { spul: 'snelsap' }); }
  if (soort === 'curiosa') { for (let i = 0; i < 3; i++) items.push(maakItem('ring', lvl, i ? 1 : 2, S.klasse)); items.push({ spul: 'banaan' }, { spul: 'snelsap' }); if (!S.vlaggen['rol_' + sleutel]) items.push({ spul: 'rol', prijs: 250 + zone * 150, eenmalig: 'rol_' + sleutel }); }
  S.winkel[sleutel] = { lvl: S.level, items }; return items;
}
const koopPrijs = it => it.prijs && it.spul ? it.prijs : it.spul ? SPUL[it.spul].prijs : Math.round(it.prijs * 2.6);
const verkoopPrijs = it => Math.max(1, Math.round((it.spul ? SPUL[it.spul].prijs : it.prijs || 4) * 0.25));
function winkelScherm(n, gekozen) {
  const k = kaartEl('breed'), items = voorraad(n);
  k.innerHTML = `<h1>${n.def.naam.toUpperCase()}</h1><div class="rij" style="justify-content:space-between"><b>${n.def.titel}</b><span class="goud">${S.goud}</span></div><div class="winkelgrid"><div><h2>Te koop</h2><div class="tasgrid" id="koop"></div></div><div><h2>Jouw tas (tik om te verkopen)</h2><div class="tasgrid" id="verkoop"></div></div></div><div class="info" id="info"></div>`;
  toon('winkel', k); const info = k.querySelector('#info');
  k.appendChild(el('div', 'padvoet', '<kbd>X</kbd> meteen kopen of verkopen · <kbd>A</kbd> bekijken, nog eens <kbd>A</kbd> kopen of verkopen · <kbd>B</kbd> terug'));
  const kies = (it, koop) => { gekozen = it; info.innerHTML = itemInfo(it, { prijs: koop ? koopPrijs(it) : verkoopPrijs(it) }) + '<div class="rij"></div>';
    const b = el('button', 'knop mini blauw', koop ? 'Kopen' : 'Verkopen'); if (koop) b.disabled = S.goud < koopPrijs(it);
    b.onclick = () => { if (koop) { if (S.goud < koopPrijs(it)) return; if (it.spul === 'rol') { S.punten++; S.vlaggen[it.eenmalig] = true; items.splice(items.indexOf(it), 1); sfx('vaardigheid'); } else if (!inTas(it.spul ? { spul: it.spul, n: 1 } : it)) return stuur('melding', 'Je tas is vol'); S.goud -= koopPrijs(it); if (!it.spul) items.splice(items.indexOf(it), 1); sfx('koop'); winkelScherm(n, it.spul ? it : null); }
      else { S.goud += verkoopPrijs(it); uitTas(it); sfx('munt'); winkelScherm(n, it.spul && S.tas.includes(it) ? it : null); } };
    info.querySelector('.rij').appendChild(b); if (!koop && !it.spul) { const alles = el('button', 'knop mini twee', 'Alle rommel verkopen'); alles.onclick = () => { for (const r of S.tas.filter(t => t.rommel)) { S.goud += verkoopPrijs(r); uitTas(r); } sfx('munt'); winkelScherm(n); }; if (S.tas.some(t => t.rommel)) info.querySelector('.rij').appendChild(alles); } };
  const kg = k.querySelector('#koop'); for (const it of items) { const b = dingKnop(it.spul ? { ...it, n: 1 } : it); b.onclick = () => { k.querySelectorAll('.ding').forEach(d => d.classList.remove('gekozen')); b.classList.add('gekozen'); kies(it, true); }; kg.appendChild(b); if (it === gekozen) setTimeout(() => b.click(), 0); }
  const vg = k.querySelector('#verkoop'); for (const it of S.tas) { const b = dingKnop(it); b.onclick = () => { k.querySelectorAll('.ding').forEach(d => d.classList.remove('gekozen')); b.classList.add('gekozen'); kies(it, false); }; vg.appendChild(b); if (it === gekozen && !items.includes(it)) setTimeout(() => b.click(), 0); }
  if (!gekozen) info.innerHTML = '<p>Kies iets om te kopen of te verkopen. Een groen pijltje betekent dat het beter is dan wat je nu draagt.</p>';
}

// ------------------------------------------------------------------ praten met dorpelingen (kaart onderin)
op('dialoog', d => {
  sluit(true); open = 'dialoog'; G.pauze = true; document.body.classList.add('menu'); laatLos();
  const box = $('dialoog'), n = d.n, q = d.quest; let gekozen = d.keuze ? 0 : null; box.classList.remove('verborgen');
  const k = kaartEl('', `<canvas width="208" height="260"></canvas><h1>${n.def.naam}<small>${n.def.titel || ''}</small></h1><p class="dtekst">${d.tekst}</p>`); box.innerHTML = ''; box.appendChild(k);
  const cv = k.querySelector('canvas'), g = cv.getContext('2d'); g.scale(208 / 128, 260 / 160); g.translate(-64, -40); tekenMens(g, n.look, { loop: -1, adem: 0.2, praat: true, lw: 5 });
  if (q) { const g_ = q.geef || {}, dq = el('div', 'dquest');
    dq.innerHTML = `<b>${q.naam}</b> <small>level ${q.lvl}</small>${d.soort === 'nieuw' ? `<ul>${q.doel.map(dd => `<li>${dd.tekst}${dd.n > 1 ? ' (' + dd.n + ')' : ''}</li>`).join('')}</ul>` : ''}<div class="beloning"><small><b>Beloning</b></small></div>`;
    const bl = dq.querySelector('.beloning'), tekst = [];
    if (g_.goud) tekst.push(`<span class="goud">${g_.goud}</span>`); for (const [s, a] of g_.spul || []) tekst.push(`${a}x ${SPUL[s].naam}`); if (g_.rol) tekst.push('<b class="z3">Rol der Wijsheid</b>'); if (g_.paard) tekst.push('<b class="z3">Een paard</b>'); if (g_.scherf) tekst.push('<b class="z4">Scherf van de Zonnekroon</b>');
    if (g_.uniek || g_.item) tekst.push('<b class="z2">een bijzonder voorwerp</b>'); if (g_.keuze && d.soort === 'nieuw') tekst.push('keuze uit ' + g_.keuze.length + ' voorwerpen');
    bl.innerHTML += tekst.map(t => `<span>${t}</span>`).join(' · ');
    if (d.keuze) { const rij = el('div', 'rij', '<small>Kies er één</small>'); rij.style.justifyContent = 'flex-start'; const inf = el('div', 'info'); d.keuze.forEach((it, i) => { const b = dingKnop(it); b.onclick = () => { gekozen = i; rij.querySelectorAll('.ding').forEach(x => x.classList.remove('gekozen')); b.classList.add('gekozen'); inf.innerHTML = itemInfo(it); }; rij.appendChild(b); if (!i) setTimeout(() => b.click(), 0); }); dq.appendChild(rij); dq.appendChild(inf); }
    k.appendChild(dq); }
  const op_ = el('div', 'dopties'); d.opties.forEach((o, i) => { const b = el('button', 'knop' + (o.hoofd ? '' : ' twee'), o.t + (heeftTouch ? '' : ` <kbd>${i + 1}</kbd>`)); if (o.hoofd || i === 0) b.dataset.eerst = 1; b.onclick = () => { sluit(true); o.f(gekozen); if (open === null && G.modus === 'spel' && !heeftTouch) vraagVast(); }; op_.appendChild(b); }); k.appendChild(op_);
  if (I.soort === 'pad') setTimeout(() => op_.querySelector('.knop')?.focus(), 30);
  n.praat = G.tijd + 2; n.vers = true;
});
addEventListener('keydown', e => { if (open === 'dialoog' && /^Digit[1-9]$/.test(e.code)) { const b = $('dialoog').querySelectorAll('.dopties .knop')[+e.code.slice(5) - 1]; if (b) { e.preventDefault(); b.click(); } } if (open === 'dialoog' && (e.code === 'Enter' || e.code === 'KeyE')) { const b = $('dialoog').querySelector('.dopties .knop'); if (b) { e.preventDefault(); e.stopPropagation(); b.click(); } } }, true);
op('winkel', n => winkelScherm(n));
op('rust', id => { S.rust = id; S.vlaggen['vuur_' + id] = true; const sp = G.speler; sp.hp = sp.stats.maxLeven; sfx('genees', { vol: 0.5 }); bewaar(); reisScherm(id); });
op('trainer', wat => {
  if (wat === 'talenten') { const prijs = S.level * 5; const k = kaartEl('smal', `<h1>OPNIEUW VERDELEN</h1><p>Voor <span class="goud">${prijs}</span> krijg je al je vaardigheidspunten terug en mag je opnieuw kiezen.</p><div class="rij"><button class="knop" data-eerst>Doen</button></div>`); toon('trainer', k); k.querySelector('.knop').onclick = () => { if (S.goud < prijs) return stuur('melding', 'Te weinig goud'); S.goud -= prijs; wisTalenten(); bewaar(); sfx('vaardigheid'); boomScherm(); }; }
  else klasseScherm(true);
});

// ------------------------------------------------------------------ start, klasse kiezen, verhaal, neer, einde, instellingen
const LOOKS = { jager: { ...JAN, wapen: 'boog', koker: '#8a5a3c', helm: 'kap', helmKleur: '#2f6b4f', cape: '#2f6b4f', shirt: '#3d8a5f', shirt2: '#e8c66a' }, krijger: { ...JAN, wapen: 'zwaard', schild: '#0061e0', helm: 'hoorn', helmKleur: '#8d93a6', shirt: '#8d93a6', shirt2: '#c9d2e3', schouder: '#c9d2e3', schouderStijl: 'rand', broek: '#4a4f7a' }, magier: { ...JAN, wapen: 'staf', helm: 'punthoed', helmKleur: '#5b3797', shirt: '#5b3797', shirt2: '#f9b3d5', broek: '#5b3797', cape: '#7a4fc4', wapenGloed: '#f9b3d5' } };
export function startScherm(heeft, f) {
  const k = el('div', 'startinhoud', `<h1 class="titel">BOTTOPIA</h1><p class="ondertitel">Bouw de stad van Botto weer op</p><div class="helden"><canvas id="sJan" width="256" height="320"></canvas><canvas id="sBotto" width="320" height="320" style="aspect-ratio:1;height:auto"></canvas></div><div class="rij"></div>`);
  toon('start', k, { vol: true, vast: true }); G.pauze = true;
  tekenPop(k.querySelector('#sJan'), LOOKS.jager, { juich: 1, adem: 0.1 }); { const g = k.querySelector('#sBotto').getContext('2d'); tekenBotto(g, { loop: -1, adem: 0.3, blij: true, tover: 0.5, lw: 6 }); }
  const rij = k.querySelector('.rij');
  if (heeft) { const b = el('button', 'knop groot', 'Verder spelen'); b.dataset.eerst = 1; b.onclick = () => f('verder'); rij.appendChild(b); }
  const nw = el('button', 'knop ' + (heeft ? 'twee' : 'groot'), 'Nieuw avontuur'); if (!heeft) nw.dataset.eerst = 1; let nwZeker = !heeft; nw.onclick = () => { if (!nwZeker) { nwZeker = true; nw.textContent = 'Echt opnieuw beginnen?'; nw.style.background = 'var(--koraal)'; nw.style.color = 'var(--cream)'; setTimeout(() => { nwZeker = false; nw.textContent = 'Nieuw avontuur'; nw.style.background = ''; nw.style.color = ''; }, 4000); return; } f('nieuw'); }; rij.appendChild(nw);   // twee keer drukken, zodat je niet per ongeluk je avontuur wist (er blijft ook een reservekopie)
  { const v = heeftVorige(); if (v) { const b = el('button', 'knop twee', `Vorige terug (level ${v.level})`); b.title = 'Het avontuur dat je het laatst hebt gewist terughalen'; b.onclick = () => { if (heeft && !confirm('Je huidige avontuur wordt vervangen door het vorige. Zeker weten?')) return; if (haalVorigeTerug()) f('verder'); }; rij.appendChild(b); } }
  { const st = el('button', 'knop twee', 'Spelstanden'); st.title = 'Een andere spelstand kiezen of een nieuwe beginnen'; st.onclick = () => stuur('standenScherm', f); rij.appendChild(st); }
  const inst = el('button', 'knop twee icoonknop', svg('tandwiel')); inst.title = 'Besturing en instellingen'; inst.setAttribute('aria-label', 'Besturing en instellingen'); inst.onclick = () => instelScherm(() => startScherm(heeft, f)); rij.appendChild(inst);
}
export function klasseScherm(wissel, f) {
  const k = kaartEl('', `<h1>${wissel ? (S.klasse === 'avonturier' ? 'WAT WORD JE?' : 'EEN ANDERE KLASSE') : 'WIE BEN JIJ?'}</h1><p>${wissel ? 'Je houdt je level en je spullen. Je wapens worden omgesmeed. Tot level 25 krijg je je vaardigheidspunten terug, daarna houd je de vaardigheden van elke klasse die je hebt geleerd en kun je vrij wisselen. Je krachten komen op level 10, 12, 15 en 18, je ultieme kracht op 22.' : 'Kies hoe Jantje Willie vecht. Je kunt later altijd wisselen bij Meester Do.'}</p><div class="klassen"></div>`);
  toon('klasse', k, { vast: !wissel }); const kg = k.querySelector('.klassen');
  for (const [id, kl] of Object.entries(KLASSEN)) { if (id === 'avonturier') continue; const b = el('button', 'klas', `<canvas width="256" height="320"></canvas><div><b>${kl.naam}</b><small>${kl.kort}</small></div>`); if (id === 'jager') b.dataset.eerst = 1;
    b.onclick = () => { if (wissel) { if (id === S.klasse) return sluit(); S.klasse = id; for (const it of [...S.tas, ...Object.values(S.aan)]) if (it && it.slot === 'wapen') { const nieuw = maakItem('wapen', it.ilvl, it.z, id, { tier: it.tier }); if (!it.effect) it.naam = nieuw.naam; } S.klassen ||= []; if (!S.klassen.includes(id)) S.klassen.push(id); if (S.level < 25) wisTalenten(); G.speler.bron = id === 'krijger' ? 0 : 100; stuur('uiterlijk'); stuur('klasse'); bewaar(); sluit(); stuur('melding', 'Je bent nu ' + kl.naam); } else f(id); }; kg.appendChild(b); tekenPop(b.querySelector('canvas'), LOOKS[id]); }
}
export function verhaalScherm(f) {
  const blz = [['Bottopia was de vrolijkste stad van Aldoria. Gebouwd door een robot die Botto heette, en door iedereen die hij onderweg had opgepikt.', 'robot'], ['Tot de Schaduwkoning Morvath de Zonnekroon in vijf scherven sloeg. Het land werd grauw, de bewoners werden meegenomen en van Bottopia bleef een put en een paar scheve huizen over.', 'kroon'], [`Botto zelf raakte zijn geheugen kwijt. En dan val jij, ${S.naam}, op een dag zomaar uit de lucht. Midden in zijn stad. Met een zwaard dat je nog nooit hebt vastgehad.`, 'zwaard'], ['Het plan: expedities de kerkers in, bewoners terughalen, de stad opbouwen en de scherven terugvinden. Botto gaat mee. Hij weet alleen niet meer hoe iets werkt.', 'ster']];
  let nr = 0; const k = kaartEl('smal verhaal'); toon('verhaal', k, { vast: true });
  const teken = () => { k.innerHTML = `<div style="display:flex;justify-content:center;margin-bottom:0.5rem"><div style="width:5rem;height:5rem;background:var(--zon);border:4px solid var(--ink);border-radius:1.2rem;box-shadow:4px 4px 0 var(--ink);padding:0.6rem;box-sizing:border-box">${svg(blz[nr][1])}</div></div><p>${blz[nr][0]}</p><div class="rij" style="margin-top:0.8rem"><button class="knop" data-eerst>${nr < blz.length - 1 ? 'Verder' : 'Op avontuur!'}</button></div>`;
    k.querySelector('.knop').onclick = () => { sfx('klik'); if (++nr >= blz.length) { sluit(true); f(); } else teken(); }; if (I.soort === 'pad') k.querySelector('.knop').focus(); };
  teken();
}
op('spelerNeerScherm', (tekst, f) => { const k = kaartEl('smal', `<h1>JE BENT GEVALLEN</h1><p>${tekst}</p><div class="rij"><button class="knop" data-eerst>Sta weer op</button></div>`); toon('dood', k, { vast: true }); k.querySelector('.knop').onclick = () => { sluit(true); f(); if (!heeftTouch) vraagVast(); }; });
op('einde', () => { const u = Math.floor(S.speeltijd / 3600), m = Math.floor(S.speeltijd % 3600 / 60); G.feest = true;
  const k = kaartEl('smal', `<h1>ALDORIA IS GERED</h1><p>De Zonnekroon is heel, de schaduw is weg en in Eikenrode wordt tot diep in de nacht gedanst. Botto ook. Vooral Botto.</p><p><b>Speeltijd</b> ${u} uur en ${m} minuten · <b>level</b> ${S.level} · <b>vijanden verslagen</b> ${S.gedood}</p><p>Een game van Studio Wotto, met Jantje Willie, Botto en Jaimy. Je kunt gewoon verder spelen. Er liggen vast nog schatkisten die je niet hebt gevonden.</p><div class="rij"><button class="knop" data-eerst>Verder spelen</button></div>`);
  toon('einde', k, { vast: true }); k.querySelector('.knop').onclick = () => sluit(); sfx('levelOp'); });
export function instelScherm(terug) {
  const k = kaartEl();
  k.innerHTML = `<h1>${terug ? 'INSTELLINGEN' : 'PAUZE'}</h1><div class="tabs"><button class="knop aan" data-tab="a">Spel</button><button class="knop" data-tab="c">Knoppen controller</button><button class="knop" data-tab="b">Knoppen toetsenbord</button></div>
  <div data-paneel="a">
    ${true ? '' : `<div class="hubknoppen"><button class="hub" data-hub="tas">${svg('tas')}Tas</button><button class="hub" data-hub="boom">${svg('boom')}Krachten</button><button class="hub" data-hub="quests">${svg('quest')}Quests</button><button class="hub" data-hub="kaart">${svg('kaart')}Kaart</button></div>`}
    <label class="schakel"><span>Geluidjes</span><input type="range" id="iGeluid" min="0" max="1" step="0.05" value="${instel.geluid ?? 0.8}"></label>
    <label class="schakel"><span>Muisgevoeligheid</span><input type="range" id="iGevoel" min="0.3" max="2.5" step="0.1" value="${instel.gevoel ?? 1}"></label>
    <label class="schakel"><span>Controller: rondkijken</span><input type="range" id="iPad" min="0.4" max="2.5" step="0.1" value="${instel.padGevoel ?? 1}"></label>
    <label class="schakel"><span>Tekstgrootte</span><input type="range" id="iTekst" min="0.8" max="1.5" step="0.05" value="${instel.tekst ?? 1}"></label>
    <label class="schakel"><span>Richthulp <small>trekt je schot naar een vijand vlak bij het kruisje. Helemaal links is uit</small></span><input type="range" id="iHulp" min="0" max="2" step="0.1" value="${instel.hulp ?? 1}"></label>
    <div class="schakel"><span>Spelstand <small>${window.__wolk ? window.__wolk() : ''}</small></span></div>
    <label class="schakel"><span>Controller trilt</span><input type="checkbox" id="iTril" ${instel.tril !== false ? 'checked' : ''}></label>
    <label class="schakel"><span>Omhoog en omlaag omdraaien</span><input type="checkbox" id="iOmY" ${instel.omY ? 'checked' : ''}></label>
    <label class="schakel"><span>Muis vastzetten in het spel <small>uit: rondkijken met de rechtermuisknop ingedrukt</small></span><input type="checkbox" id="iVast" ${instel.muisVast !== false ? 'checked' : ''}></label>
    <label class="schakel"><span>Botto denkt mee via de server thuis <small id="iServerTekst">${heeftServer() ? 'verbonden, Botto geeft echt antwoord' : 'niet verbonden, Botto gebruikt vaste zinnen'}</small></span><input type="text" id="iUrl" placeholder="adres van de server" value="${instel.bottoUrl || ''}"></label>
    <div class="rij" style="margin-top:0.8rem;flex-wrap:nowrap"><button class="knop twee icoonknop" id="iVol" title="Volledig scherm" aria-label="Volledig scherm">${svg('vol')}</button>${terug ? '' : `<button class="knop twee" id="iOefen">${G.kerker === 'oefen' ? 'Uit de oefenkamer' : 'Oefenkamer'}</button><button class="knop twee" id="iStop">Stoppen</button>`}<button class="knop" id="iKlaar" data-eerst>${terug ? 'Terug' : 'Verder spelen'}</button></div>
  </div>
  <div data-paneel="c" class="verborgen"></div><div data-paneel="b" class="verborgen"></div>`;
  toon('instel', k, { vast: !!terug, geenTabs: !!terug });
  k.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { k.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('aan', x === b)); k.querySelectorAll('[data-paneel]').forEach(p => p.classList.toggle('verborgen', p.dataset.paneel !== b.dataset.tab)); });
  // knoppen zelf kiezen: kies een actie en druk daarna op de knop die je wilt. Zat die knop al ergens op, dan wisselen ze van plek
  const knopPaneel = soort => { const p = k.querySelector(`[data-paneel="${soort === 'pad' ? 'c' : 'b'}"]`), lijst = soort === 'pad' ? ACTIES : TOETS_ACTIES;
    p.innerHTML = `<p class="knopuitleg">${soort === 'pad' ? (pad.actief ? 'Controller gevonden. ' : 'Geen controller gevonden. Sluit er een aan en druk op een knop. ') + 'Kies een actie en druk daarna op de knop die je wilt. Voor een combinatie houd je de krachtenknop vast en druk je de tweede knop. Start annuleert. Lopen (linkerstick), kijken (rechterstick) en pauze (Start) staan vast.' : 'Kies een actie en druk daarna op de toets of muisknop die je wilt. Esc annuleert. De pijltjes lopen altijd mee en Esc is altijd pauze.'}</p>
      <div class="rij indeling">${soort === 'pad' ? Object.entries(PAD_INDELING).map(([id, d]) => `<button class="knop twee" data-indeling="${id}">${d.naam}</button>`).join('') : '<button class="knop twee" data-indeling="nieuw">Terug naar standaard</button>'}</div>
      <div class="bindlijst">${lijst.map(([id, naam]) => `<button class="bind" data-actie="${id}"><span>${naam}</span><kbd>${knopNaam(id, soort) || 'geen'}</kbd></button>`).join('')}</div>`;
    p.querySelectorAll('[data-indeling]').forEach(b => b.onclick = () => { zetIndeling(soort, b.dataset.indeling); sfx('klik'); knopPaneel(soort); p.querySelector('[data-indeling]')?.focus(); });
    p.querySelectorAll('.bind').forEach(b => b.onclick = () => { if (vangt()) return; b.classList.add('vangt'); b.querySelector('kbd').textContent = 'druk…'; sfx('klik');
      vangKnop(soort, b.dataset.actie, knop => { if (knop && !(soort === 'pad' && knop === 'b9')) { zetKnop(soort, b.dataset.actie, knop); sfx('ontgrendel', { vol: 0.5 }); } const actie = b.dataset.actie; knopPaneel(soort); p.querySelector(`[data-actie="${actie}"]`)?.focus(); }); }); };
  knopPaneel('pad'); knopPaneel('toets');
  const pas = () => { instel.geluid = +k.querySelector('#iGeluid').value; instel.gevoel = +k.querySelector('#iGevoel').value; instel.padGevoel = +k.querySelector('#iPad').value; instel.omY = k.querySelector('#iOmY').checked; instel.hulp = +k.querySelector('#iHulp').value; instel.tekst = +k.querySelector('#iTekst').value; instel.tril = k.querySelector('#iTril').checked; instel.padOmY = instel.omY; instel.muisVast = k.querySelector('#iVast').checked; instel.bottoUrl = k.querySelector('#iUrl').value.trim(); pasInstelToe(); bewaarInstel(); };
  k.querySelectorAll('input').forEach(i => i.oninput = pas); k.querySelector('#iUrl').onchange = () => { pas(); zoekServer().then(ok => { const t = k.querySelector('#iServerTekst'); if (t) t.textContent = ok ? 'verbonden, Botto geeft echt antwoord' : 'niet verbonden, Botto gebruikt vaste zinnen'; }); };
  k.querySelector('#iVol').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  k.querySelector('#iKlaar').onclick = () => { stopVang(); if (terug) terug(); else sluit(); };
  k.querySelectorAll('[data-hub]').forEach(b => b.onclick = () => ({ tas: () => tasScherm(), boom: () => boomScherm(), quests: questScherm, kaart: kaartScherm })[b.dataset.hub]());
  { const oe = k.querySelector('#iOefen'); if (oe) oe.onclick = () => { sluit(); stuur('oefen'); }; }
  const stop = k.querySelector('#iStop'); if (stop) stop.onclick = () => { bewaar(); location.reload(); };
}
export function pasInstelToe() { document.documentElement.style.setProperty('--tekst', instel.tekst ?? 1); zetVolume({ geluid: instel.geluid ?? 0.8 }); window.__gevoel = instel.gevoel ?? 1; window.__omY = !!instel.omY; }

// ------------------------------------------------------------------ de balken en knoppen opbouwen
const slots = [];
export function bouwHud() {
  const kl = KLASSEN[S.klasse], balk = $('balk'); balk.innerHTML = ''; slots.length = 0;
  const maak = (naam, toets, knop, slotNr, extra = '') => { const v = VAARDIG[naam], d = el('div', 'slot ' + extra, `${svg(v.icoon)}<kbd data-actie="${knop}"></kbd><div class="cd"></div>`); d.title = v.naam + '. ' + v.tekst; balk.appendChild(d); slots.push({ el: d, naam, knop, slotNr, cd: d.querySelector('.cd') }); };
  maak(kl.basis, 'LM', 'vuur', -1); maak(kl.tweede, '', 'vuur2', -1); maak(kl.speciaal, 'RM', 'speciaal', -1); kl.v.forEach((n, i) => maak(n, 'QRFC'[i], 'v' + (i + 1), i)); maak(kl.ult, 'X', 'ult', 4, 'ult');
  const dr = el('div', 'slot', `${svg('drank', HEX.KORAAL)}<kbd data-actie="drank"></kbd><em id="drankN"></em><div class="cd"></div>`); dr.title = 'Geneesdrankje'; balk.appendChild(dr); slots.push({ el: dr, drank: true, cd: dr.querySelector('.cd') });
  // aanraakknoppen
  const tk = (knop, icoon, naam) => { for (const d of document.querySelectorAll(`.tk[data-knop="${knop}"]`)) { d.innerHTML = svg(icoon) + '<div class="cd"></div>' + (knop === 'drank' ? '<em id="drankN2"></em>' : ''); if (naam) slots.push({ el: d, naam, knop, slotNr: knop === 'ult' ? 4 : knop[0] === 'v' && knop.length === 2 ? +knop[1] - 1 : -1, cd: d.querySelector('.cd'), touch: true }); else if (knop === 'drank') slots.push({ el: d, drank: true, cd: d.querySelector('.cd'), touch: true }); } };
  tk('vuur', VAARDIG[kl.basis].icoon); tk('speciaal', VAARDIG[kl.speciaal].icoon); tk('spring', 'spring'); tk('rol', 'rolI'); tk('drank', 'drank'); kl.v.forEach((n, i) => tk('v' + (i + 1), VAARDIG[n].icoon, n)); tk('ult', VAARDIG[kl.ult].icoon, kl.ult);
  const mk = $('menuknoppen'); mk.innerHTML = '';
  for (const [id, icoon, titel, f] of [['tas', 'tas', 'Tas (Tab)', () => tasScherm()], ['boom', 'boom', 'Vaardigheden (K)', () => boomScherm()], ['quests', 'quest', 'Quests (L)', questScherm], ['kaart', 'kaart', 'Kaart (M)', kaartScherm], ['praat', 'praat', 'Praat met Botto (Enter)', () => chatOpen()], ['instel', 'tandwiel', 'Instellingen (Esc)', () => instelScherm()]]) { const b = el('button', 'mk', svg(icoon)); b.id = 'mk_' + id; b.title = titel; b.setAttribute('aria-label', titel); b.onclick = e => { e.stopPropagation(); if (open === id) sluit(); else f(); }; mk.appendChild(b); }
  $('kaartje').onclick = kaartScherm; $('prompt').onclick = () => tik('gebruik'); $('bottoFrame').style.pointerEvents = 'auto'; $('bottoFrame').onclick = wisselStand;
  $('bronBalk').style.background = $('bronBalk2').style.background = kl.bronKleur; tekenKoppen(); { const nm = document.querySelector('#spelerFrame .naamregel b'); if (nm) nm.textContent = S.naam || 'Jantje Willie'; }
}
function tekenKoppen() { tekenKop($('kopJan'), uiterlijk()); tekenKop($('kopBotto'), null, true); }
op('uiterlijk', () => setTimeout(tekenKoppen, 0)); op('klasse', () => bouwHud());
export function openScherm(naam) { if (open === naam) return sluit(); if (open === 'dialoog' || open === 'dood' || open === 'start' || open === 'klasse' || open === 'verhaal') return; ({ tas: () => tasScherm(), boom: () => boomScherm(), quests: questScherm, kaart: kaartScherm, menu: () => open ? sluit() : instelScherm() })[naam](); }

// ------------------------------------------------------------------ chat met Botto
const chatlog = $('chatlog');
function regel(wie, tekst) { const p = el('p', wie === 'jan' ? 'jan' : ''); p.innerHTML = `<b>${wie === 'jan' ? 'Jij' : 'Botto'}</b> `; p.appendChild(document.createTextNode(tekst)); chatlog.appendChild(p); while (chatlog.children.length > 5) chatlog.firstChild.remove(); setTimeout(() => { p.classList.add('oud'); setTimeout(() => p.remove(), 700); }, 9000 + tekst.length * 40); }
op('chat', regel);
let belT = 0; op('bottoZegt', (tekst, lang) => { regel('botto', tekst); const b = $('bottoBel'); b.textContent = tekst; b.classList.remove('verborgen'); belT = G.tijd + 2.5 + tekst.length * 0.05; });
export function chatOpen() { if (open) return; const f = $('chatvorm'); f.classList.remove('verborgen'); laatLos(); G.pauze = true; setTimeout(() => $('chatin').focus(), 20); }   // tijdens het typen staat het spel stil
$('chatvorm').addEventListener('submit', e => { e.preventDefault(); const t = $('chatin').value.trim(); $('chatin').value = ''; chatDicht(); if (t) praat(t); });
$('chatin').addEventListener('keydown', e => { e.stopPropagation(); if (e.code === 'Escape') chatDicht(); });
function chatDicht() { $('chatvorm').classList.add('verborgen'); $('chatin').blur(); if (!open) G.pauze = false; if (G.modus === 'spel' && !heeftTouch && !open) vraagVast(); }

// ------------------------------------------------------------------ meldingen
let meldT = 0; op('melding', t => { const m = $('melding'); m.textContent = t; m.classList.add('aan'); meldT = G.tijd + 2 + t.length * 0.03; });
let banT = 0; const banRij = [];
export function banier(groot, klein, duur = 3.2) { banRij.push([groot, klein || '', duur]); }
op('level', L => { banier('LEVEL ' + L, L === 10 && S.klasse === 'avonturier' ? 'Je mag een klasse kiezen bij Meester Do!' : 'Je hebt een vaardigheidspunt erbij.'); sfx('levelOp'); const kl = KLASSEN[S.klasse], i = [0, 1, 2, 3].find(x => vLevel(x) === L); if (i !== undefined) banier('NIEUWE KRACHT', VAARDIG[kl.v[i]].naam + ' (' + knopNaam('v' + (i + 1)) + ')'); if (L === vLevel(4)) banier('ULTIEME KRACHT', VAARDIG[kl.ult].naam + ' (' + knopNaam('ult') + ')'); });
op('quest', (q, wat, gekregen) => { if (wat === 'nieuw') banier(q.naam, 'Nieuwe quest', 2.4); else if (wat === 'klaar') stuur('melding', `${q.naam}: klaar! Terug naar ${NPCS[q.inlever || q.gever].naam}`); else if (wat === 'af') { banier('QUEST GEDAAN', q.naam, 2.6); for (const it of gekregen || []) buitRegel(`<b class="z${it.z || 0}">${it.naam}</b>`); } });
op('questTel', (q, i) => { const dd = q.doel[i], s = S.quests[q.id]; if (dd.t !== 'item') stuur('melding', `${dd.tekst}${dd.n > 1 ? ` ${s.d[i]}/${dd.n}` : ''}`); });
op('scherf', n => { banier('DE KLEUR KEERT TERUG', ZONES[n - 1].naam + ' is bevrijd. Scherf ' + n + ' van 5.', 5); });
op('grens', zn => stuur('melding', `De schaduw is hier te dik. Haal eerst de scherf uit ${ZONES[zn - 1].naam}.`));
op('mijlpaal', (titel, tekst) => { banier(titel, tekst, 3.4); sfx('vaardigheid'); });
{ const m = document.createElement('i'); m.id = 'trefmerk'; $('kruis').appendChild(m); op('trefmerk', soort => { m.className = ''; void m.offsetWidth; m.className = 'aan' + (soort === 2 ? ' kop' : soort === 1 ? ' krit' : ''); }); }
op('rol', () => banier('ROL DER WIJSHEID', 'Een vaardigheidspunt erbij', 2.6));
op('kerkerIn', (naam, k) => banier(k.naam.toUpperCase(), 'Kerker', 2.8));
function buitRegel(html) { const p = el('p', '', html); $('buitlog').appendChild(p); while ($('buitlog').children.length > 6) $('buitlog').firstChild.remove(); setTimeout(() => p.remove(), 4600); }
op('buit', o => { if (o.goud) buitRegel(`<span class="goud">${o.goud}</span>`); if (o.item) buitRegel(`<b class="z${o.item.z || 0}">${o.item.naam}</b>${!o.item.rommel && isBeter(o.item) ? ' <span style="color:#6fe0a8">▲ beter</span>' : ''}`); if (o.spul) buitRegel(`${o.n}x ${SPUL[o.spul].naam}`); if (o.vol) buitRegel(`Tas vol: ${o.vol.naam} verkocht`); if (o.item && !o.item.rommel && isBeter(o.item)) $('mk_tas')?.classList.add('let'); });
op('tas', () => { if (open === 'tas') $('mk_tas')?.classList.remove('let'); });
let klok = null; op('klok', (n, tekst) => { klok = n == null ? null : [n, tekst]; });
const BAASTITEL = { goblinbaas: 'Hoofdman van de goblins', spinnenkoningin: 'Moeder van duizend spinnen', orkbaas: 'Krijgsheer van de Donderbergen', draak: 'Schrik van de bergtop', farao: 'De onsterfelijke farao', lich: 'Breker van de Zonnekroon' };
op('baasBegin', v => { G.baas = v; if (!v.intro) { v.intro = true; banier((v.naam || v.def.naam).toUpperCase(), BAASTITEL[v.soort] || 'Baas', 3); } });
op('baasEind', (v, dood) => { if (dood) { banier('VERSLAGEN', v.naam || v.def.naam, 3.2); sfx('levelOp', { toon: 3 }); } }); op('baasEind', v => { if (G.baas === v) G.baas = null; });
op('baasFase', (v, f) => stuur('melding', `${v.naam || v.def.naam} wordt razend!`));

// getallen die uit vijanden omhoog springen
const gv = new THREE.Vector3(), getallen = $('getallen');
function opScherm(pos, dy = 0) { gv.set(pos.x, pos.y + dy, pos.z).project(camera); if (gv.z > 1 || gv.z < -1) return null; return [(gv.x * 0.5 + 0.5) * innerWidth, (-gv.y * 0.5 + 0.5) * innerHeight]; }
op('getal', (pos, tekst, soort) => { if (getallen.children.length > 28) getallen.firstChild.remove(); const s = opScherm(pos); if (!s) return; const i = el('i', soort); i.textContent = tekst; i.style.left = s[0] + (Math.random() - 0.5) * 40 + 'px'; i.style.top = s[1] + (Math.random() - 0.5) * 16 + 'px'; getallen.appendChild(i); setTimeout(() => i.remove(), 900); });

// ------------------------------------------------------------------ elke beeldje bijwerken
const plaatjes = new Map(), plaatjesEl = $('plaatjes'); let trackT = 0, mini = null, hudT = 0, miniDoelen = [];
export function werkHud(dt, prompt) {
  const sp = G.speler, st = sp.stats, b = G.botto;
  if (I.soort !== werkHud.soort) { werkHud.soort = I.soort; document.body.classList.toggle('pad', I.soort === 'pad'); }
  if (I.soort + I.versie !== werkHud.knoppen) { werkHud.knoppen = I.soort + I.versie; for (const k of document.querySelectorAll('#balk kbd')) { k.textContent = knopNaam(k.dataset.actie, undefined, true).replace('Linkermuis', 'LM').replace('Rechtermuis', 'RM').replace('Muiswiel', 'MM'); k.closest('.slot').classList.toggle('combo', I.soort === 'pad' && (padKnoppen()[k.dataset.actie] || '').startsWith('w+')); } }
  document.body.classList.toggle('wissel', I.soort === 'pad' && !!I.houd.wissel);
  { const w = $('wachtBalk'); if (w) { w.style.width = sp.wacht + '%'; w.parentNode.classList.toggle('breek', sp.wachtBreek > 0); w.parentNode.classList.toggle('vol', sp.wacht >= 100 && !sp.blokt); } }
  // balken
  const hp = klem(sp.hp / st.maxLeven, 0, 1) * 100 + '%'; $('hpBalk').style.width = $('hpBalk2').style.width = hp; $('bronBalk').style.width = $('bronBalk2').style.width = sp.bron + '%';
  hudT -= dt; if (hudT <= 0) { hudT = 0.2;
    $('hpTekst').textContent = $('hpTekst2').textContent = Math.ceil(sp.hp) + ' / ' + st.maxLeven + (sp.schild > 0 ? ' (+' + Math.round(sp.schild) + ')' : ''); $('bronTekst').textContent = KLASSEN[S.klasse].bron;
    $('lvl').textContent = S.level; $('xpBalk').style.width = (S.level >= MAX_LEVEL ? 100 : S.xp / xpNodig(S.level) * 100) + '%'; $('xpTekst').textContent = S.level >= MAX_LEVEL ? 'hoogste level' : `level ${S.level} · ${S.xp} / ${xpNodig(S.level)}`;
    $('bottoBalk').style.width = klem(b.hp / b.maxHp, 0, 1) * 100 + '%'; $('bottoStand').textContent = b.neer ? 'neer' : !S.bottoVolg ? 'wacht' : { gewoon: 'gewoon', vecht: 'vechten', genees: 'genezen' }[S.bottoStand];
    const n = S.run ? S.run.drank : ['drank1', 'drank2', 'drank3'].reduce((a, d) => a + telSpul(d), 0); for (const id of ['drankN', 'drankN2']) if ($(id)) $(id).textContent = n;
    $('mk_boom')?.classList.toggle('let', S.punten > 0);
    const bf = []; if (S.run && S.run.reeks >= 3) bf.push(`<span style="background:var(--zon);color:var(--ink)">reeks ${S.run.reeks} · +${Math.min(100, S.run.reeks * 5)}% buit</span>`); for (const [k, v] of Object.entries(sp.buffs)) if (v.t > 0) bf.push(`<span>${{ schade: 'schade', taai: 'steenhuid', snel: 'snel', woede: 'woede', laatste: 'verzet' }[k] || k} ${Math.ceil(v.t)}</span>`); if (sp.paard) bf.push('<span>te paard</span>'); if (sp.vast > 0) bf.push('<span style="background:var(--koraal)">vast</span>'); if (sp.gifT > 0) bf.push('<span style="background:#6fd13f">gif</span>'); $('buffs').innerHTML = bf.join('');
    $('zone').textContent = G.kerker ? (kerkers[G.kerker].doelTekst ? kerkers[G.kerker].doelTekst() : kerkers[G.kerker].naam) : S.v >= 2 ? 'Bottopia' : ZONES[zoneOp(sp.pos.x, sp.pos.z)].naam;
  }
  // kruisje
  const kr = $('kruis'); kr.classList.toggle('raak', !!G.richt.vijand && !G.richt.vijand.def.dier); kr.classList.toggle('vol', sp.span >= 0.98); $('spanBoog').style.strokeDashoffset = 125.7 * (1 - sp.span);
  // knoppen
  for (const s of slots) { let f = 0, op_ = false;
    if (s.drank) f = klem(sp.drankCd / 12, 0, 1); else if (s.naam) { const v = VAARDIG[s.naam]; if (v.cd) f = klem((sp.cd[s.naam] || 0) / v.cd, 0, 1); op_ = s.slotNr >= 0 && !vaardigheidKlaar(s.naam, s.slotNr); s.el.classList.toggle('te', !op_ && sp.bron < (v.kost || 0)); s.el.classList.toggle('aan', !s.touch && !!I.houd[s.knop] && !op_); }
    s.cd.style.height = f * 100 + '%'; s.el.classList.toggle('op', op_); }
  // doelwit en baas
  const v = G.richt.vijand || (G.laatsteDoel && !G.laatsteDoel.dood && !G.laatsteDoel.weg && G.laatsteDoel.pos.distanceTo(sp.pos) < 40 ? G.laatsteDoel : null), baas = G.baas && !G.baas.dood && !G.baas.weg ? G.baas : null;
  $('baas').classList.toggle('verborgen', !baas); if (baas) { $('baasNaam').textContent = baas.naam || baas.def.naam; $('baasBalk').style.width = baas.hp / baas.maxHp * 100 + '%'; }
  const toonDoel = v && v !== baas && !v.def.dier; $('doel').classList.toggle('verborgen', !toonDoel); if (toonDoel) { $('doelNaam').textContent = `${v.naam || v.def.naam} · level ${v.lvl}`; $('doelBalk').style.width = v.hp / v.maxHp * 100 + '%'; }
  // kompas
  const doel = Q.doelPlek(), kp = $('kompas'); kp.classList.toggle('verborgen', !doel || !!G.kerker);
  if (doel && !G.kerker) { const dx = doel.p[0] - sp.pos.x, dz = doel.p[1] - sp.pos.z, afst = Math.hypot(dx, dz), hoek = hoekVerschil(G.cam.yaw, Math.atan2(dx, dz)); $('kompasPijl').style.transform = `rotate(${-hoek}rad)`; $('kompasTekst').textContent = `${doel.tekst} · ${Math.round(afst)} m`; G.doelPlek = doel.p; } else G.doelPlek = null;
  $('klok').classList.toggle('verborgen', !klok); if (klok) $('klok').textContent = klok[1] + (klok[0] > 4 ? ' · ' + klok[0] : '');
  // knop om iets te gebruiken
  const pr = $('prompt'); pr.classList.toggle('verborgen', !prompt || !!open); if (prompt) { $('promptTekst').textContent = prompt; $('promptToets').textContent = I.soort === 'touch' ? '☝' : knopNaam('gebruik') || '?'; }
  // meldingen
  if (meldT && G.tijd > meldT) { $('melding').classList.remove('aan'); meldT = 0; }
  const ban = $('banier'); if (banT && G.tijd > banT) { ban.classList.remove('aan'); banT = 0; G.banPauze = G.tijd + 0.4; }
  if (!banT && banRij.length && G.tijd > (G.banPauze || 0)) { const [gr, kl, duur] = banRij.shift(); ban.firstElementChild.textContent = gr; ban.lastElementChild.textContent = kl; ban.classList.add('aan'); banT = G.tijd + duur; }
  // Botto's tekstballon
  const bel = $('bottoBel'); if (!bel.classList.contains('verborgen')) { if (G.tijd > belT) bel.classList.add('verborgen'); else { const s = opScherm(b.pos, 3); if (s) { const hb = bel.offsetWidth / 2 + 8; bel.style.left = klem(s[0], hb, innerWidth - hb) + 'px'; bel.style.top = klem(s[1], bel.offsetHeight + 70, innerHeight - 120) + 'px'; } else { bel.style.left = '50%'; bel.style.top = '30%'; } } }
  // naamplaatjes
  const gezien = new Set();
  const plaat = (sleutel, pos, dy, html, cls) => { const s = opScherm(pos, dy); if (!s) return null; gezien.add(sleutel); let p = plaatjes.get(sleutel); if (!p) { p = el('div', 'np ' + (cls || ''), html); plaatjesEl.appendChild(p); plaatjes.set(sleutel, p); } p.style.left = s[0] + 'px'; p.style.top = s[1] + 'px'; return p; };
  for (const w of G.vijanden) { if (w.dood || w.onder || w.def.dier || w === baas) continue; const d = w.pos.distanceTo(sp.pos); if (d > 45 || !(w.hp < w.maxHp || w === G.richt.vijand || w.staat === 'jaag' || w.staat === 'aanval' || d < 14)) continue;
    const p = plaat(w, w.pos, w.def.hoog * (w.schaal || 1) + 0.5, `<b></b><div class="staaf leven"><i></i></div>`, w.def.elite || w.elite || w.def.baas ? 'elite' : ''); if (p) { p.firstChild.textContent = (w.naam || w.def.naam) + ' ' + w.lvl; p.lastChild.firstChild.style.width = w.hp / w.maxHp * 100 + '%'; } }
  for (const n of G.npcs) { if (!n.zichtbaar || Math.hypot(n.x - sp.pos.x, n.z - sp.pos.z) > 22) continue; plaat(n, n.pos, (n.teken ? 5.2 : 3.15) * (n.look.lang || 1), `<b>${n.def.naam}</b>${n.def.titel ? `<small>${n.def.titel}</small>` : ''}`); }
  for (const [k, p] of plaatjes) if (!gezien.has(k)) { p.remove(); plaatjes.delete(k); }
  // lijstje met quests rechts
  trackT -= dt; if (trackT <= 0) { trackT = 0.5; const l = Q.lijst(), volg = Q.gevolgd(); let html = ''; miniDoelen = Q.doelen(); let tnr = 0;
    for (const q of [volg, ...l.filter(x => x !== volg)].filter(Boolean).slice(0, 4)) { const s = S.quests[q.id]; html += `<div class="tq ${s.st === 'klaar' ? 'klaar' : ''}"><b><em class="qnr">${++tnr}</em> ${q.naam}</b>${s.st === 'klaar' ? 'Terug naar ' + NPCS[q.inlever || q.gever].naam : q.doel.map((dd, i) => s.d[i] >= dd.n ? `<s>${dd.tekst}</s>` : `${dd.tekst}${dd.n > 1 ? ` ${s.d[i]}/${dd.n}` : ''}`).join('<br>')}</div>`; }
    $('tracker').innerHTML = html; }
  tekenMini();
}
function tekenMini() {
  const cv = $('mini'), g = mini ||= cv.getContext('2d'), n = 264, sp = G.speler, sch = 1.5, yaw = G.cam.yaw;   // 1,5 pixel per meter
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = G.kerker ? '#120a1c' : '#0061e0'; g.fillRect(0, 0, n, n);
  g.translate(n / 2, n / 2); g.rotate(yaw + Math.PI);   // vooruit is omhoog
  if (G.kerker && kerkers[G.kerker].tekenKaart) kerkers[G.kerker].tekenKaart(g, sp, sch);
  else if (G.kerker) { const k = kerkers[G.kerker], geb = k.gebied, ox = geb.minX + 20, oz = geb.minZ + 20; g.fillStyle = '#6d6788';
    k.kaart.forEach((rij, j) => { for (let i = 0; i < rij.length; i++) if (rij[i] !== '#' && rij[i] !== ' ') g.fillRect((ox + i * 4 - sp.pos.x) * sch, (oz + j * 4 - sp.pos.z) * sch, 4 * sch + 0.5, 4 * sch + 0.5); }); }
  else { const pps = 360 / (2 * WERELD), maat = 360 * sch / pps; g.imageSmoothingEnabled = false; g.save(); g.drawImage(kaartBeeld, -(sp.pos.x + WERELD) * sch, -(sp.pos.z + WERELD) * sch, maat, maat); g.restore(); }
  const stip = (x, z, kl, r = 5, rand = true) => { const px = (x - sp.pos.x) * sch, pz = (z - sp.pos.z) * sch; if (Math.hypot(px, pz) > n / 2 + 8) return false; g.beginPath(); g.arc(px, pz, r, 0, TAU); g.fillStyle = kl; g.fill(); if (rand) { g.lineWidth = 2; g.strokeStyle = HEX.INK; g.stroke(); } return true; };
  for (const v of G.vijanden) if (!v.dood && !v.def.dier && !v.def.pop && !v.onder) stip(v.pos.x, v.pos.z, v.def.baas ? '#9a6bff' : HEX.KORAAL, v.def.baas ? 7 : 4, false);
  if (!G.kerker) { for (const k of kampvuren) stip(k.x, k.z, '#ff9a3c', 4); for (const np of G.npcs) if (np.zichtbaar) stip(np.x, np.z, np.teken ? HEX.ZON : HEX.CREAM, np.teken ? 6 : 3.5); }
  for (const d of G.dingen) if (d.quest && (!d.als || d.als())) stip(d.x, d.z, HEX.ZON, 4);
  stip(G.botto.pos.x, G.botto.pos.z, HEX.ZON, 4);
  if (!G.kerker) for (const d of miniDoelen.slice().reverse()) { const dx = (d.p[0] - sp.pos.x) * sch, dz = (d.p[1] - sp.pos.z) * sch, l = Math.hypot(dx, dz), m = n / 2 - 15, f = l > m ? m / l : 1, x = dx * f, y = dz * f;
    g.beginPath(); g.arc(x, y, d.volg ? 13 : 10.5, 0, TAU); g.fillStyle = d.klaar ? HEX.MINT : HEX.ZON; g.fill(); g.lineWidth = d.volg ? 4 : 2.5; g.strokeStyle = HEX.INK; g.stroke();
    g.save(); g.translate(x, y); g.rotate(-(yaw + Math.PI)); g.fillStyle = HEX.INK; g.font = `700 ${d.volg ? 17 : 14}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d.nr, 0, 1); g.restore(); }
  if (false) { const dx = (G.doelPlek[0] - sp.pos.x) * sch, dz = (G.doelPlek[1] - sp.pos.z) * sch, l = Math.hypot(dx, dz), m = n / 2 - 12, f = l > m ? m / l : 1; g.beginPath(); g.arc(dx * f, dz * f, 8, 0, TAU); g.strokeStyle = HEX.ZON; g.lineWidth = 4; g.stroke(); g.strokeStyle = HEX.INK; g.lineWidth = 1.5; g.beginPath(); g.arc(dx * f, dz * f, 10.5, 0, TAU); g.stroke(); }
  g.setTransform(1, 0, 0, 1, n / 2, n / 2); g.rotate(hoekVerschil(yaw, sp.richting) * -1);
  g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 8); g.lineTo(0, 4); g.lineTo(-8, 8); g.closePath(); g.fillStyle = HEX.MINT; g.fill(); g.lineWidth = 2.5; g.strokeStyle = HEX.INK; g.stroke();
}

// ------------------------------------------------------------------ menu's bedienen met een controller
let padStil = 0;
// met de controller: sta je op een voorwerp of vaardigheid, dan zie je meteen wat het is (zonder eerst op A te drukken)
document.addEventListener('focusin', e => { const t = e.target; { const vak = t.closest && t.closest(VAKKEN); if (vak && open) padPlek = { scherm: open, vak: vak.id ? '#' + vak.id : '.' + vak.className.split(' ')[0], idx: [...vak.querySelectorAll('button:not(.leeg):not(:disabled)')].indexOf(t) }; } if (I.soort === 'pad' && t.matches && t.matches('.ding:not(.leeg), .tn') && !t.classList.contains('gekozen')) t.click(); });
let padOpen = null, padWacht = 0;
export function padMenu(dt) {
  const m = pad.menu; padStil -= dt;
  document.body.classList.toggle('pad', I.soort === 'pad');
  if (open !== padOpen) { padOpen = open; padWacht = open === 'dialoog' ? 0.4 : 0.1; }   // net geopend: eerst even niets aannemen, zodat je de tekst kunt lezen
  if (padWacht > 0) { padWacht -= dt; for (const k in m) delete m[k]; return; }
  const wortel = open === 'dialoog' ? $('dialoog') : $('schermen').lastElementChild; if (!wortel) { for (const k in m) delete m[k]; return; }
  if ((m[4] || m[5]) && TABS.some(t => t[0] === open) && wortel.querySelector('.tabbalk')) { const i = TABS.findIndex(t => t[0] === open); sfx('klik', { vol: 0.4 }); naarTab(TABS[(i + (m[5] ? 1 : TABS.length - 1)) % TABS.length][0]); for (const k in m) delete m[k]; return; }
  if (I.soort === 'pad' && !wortel.contains(document.activeElement)) (wortel.querySelector('[data-eerst]') || wortel.querySelector('button:not(.sluit):not(:disabled)'))?.focus();
  let dx = 0, dy = 0; if (m[12]) dy = -1; if (m[13]) dy = 1; if (m[14]) dx = -1; if (m[15]) dx = 1;
  if (padStil <= 0 && (Math.abs(pad.x) > 0.6 || Math.abs(pad.z) > 0.6)) { if (Math.abs(pad.x) > Math.abs(pad.z)) dx = Math.sign(pad.x); else dy = -Math.sign(pad.z); padStil = 0.22; }
  { const nu = document.activeElement;   // een schuif verstel je met links en rechts
    if (dx && nu && nu.type === 'range' && wortel.contains(nu)) { nu.value = +nu.value + dx * (+nu.step || 0.1); nu.dispatchEvent(new Event('input', { bubbles: true })); sfx('klik', { vol: 0.3 }); dx = 0; } }
  if (dx || dy) { const knoppen = [...wortel.querySelectorAll('button:not(:disabled):not(.leeg), input')].filter(b => b.offsetParent), nu = document.activeElement, r0 = knoppen.includes(nu) ? nu.getBoundingClientRect() : null;
    if (!r0) knoppen[0]?.focus(); else { let best = null, bs = 1e9; const cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2;
      for (const b of knoppen) { if (b === nu) continue; const r = b.getBoundingClientRect(), ex = r.left + r.width / 2 - cx, ey = r.top + r.height / 2 - cy, langs = ex * dx + ey * dy, dwars = Math.abs(ex * dy) + Math.abs(ey * dx); if (langs < 6) continue; const sc = langs + dwars * 2.5; if (sc < bs) { bs = sc; best = b; } }
      if (!best) { let ver = -1e9;   // niets meer in die richting: omslaan naar de overkant
        for (const b of knoppen) { if (b === nu) continue; const r = b.getBoundingClientRect(), ex = r.left + r.width / 2 - cx, ey = r.top + r.height / 2 - cy, langs = -(ex * dx + ey * dy), dwars = Math.abs(ex * dy) + Math.abs(ey * dx); const sc = langs - dwars * 4; if (langs > 6 && sc > ver) { ver = sc; best = b; } } }
      if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); sfx('klik', { vol: 0.3 }); } } }
  if (m[0]) { const nu = document.activeElement; if (nu && wortel.contains(nu)) { const wasDing = nu.classList.contains('ding') || nu.classList.contains('tn'); nu.click(); if (wasDing) setTimeout(() => (open === 'dialoog' ? $('dialoog') : $('schermen')).querySelector('.info .knop:not(:disabled)')?.focus(), 40); } else wortel.querySelector('[data-eerst]')?.click(); }   // A op een voorwerp: daarna sta je meteen op Aandoen, Kopen of Leren
  if (m[2] || m[3]) { const nu = document.activeElement; if (nu && wortel.contains(nu) && nu.matches('.ding, .tn')) { nu.click(); const actie = wortel.querySelector('.info .knop.blauw:not(:disabled)') || wortel.querySelector('.info .knop:not(:disabled):not(.twee)'); if (actie) actie.click(); else sfx('fout', { vol: 0.4 }); } }
  if (m[1] || m[9]) { if (open !== 'start' && open !== 'klasse' && open !== 'verhaal' && open !== 'dood') { if (open === 'dialoog') $('dialoog').querySelector('.dopties .knop:last-child')?.click(); else sluit(); } }
  for (const k in m) delete m[k];
}
export { tasScherm, boomScherm, questScherm, kaartScherm, el, svg, toon, kaartEl, tekenPop };
