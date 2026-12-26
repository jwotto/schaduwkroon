// Een menu openen en sluiten, de tabbladen, en onthouden waar je stond.

import { G, bewaar, pauzeer } from '../staat.js';
import { I, laatLos, vraagVast, heeftTouch } from '../invoer.js';
import { sfx } from '../geluid.js';
import { bladen } from '../bladen.js';
import { svg } from './iconen.js';

export const $ = id => document.getElementById(id);
export const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
};

// ------------------------------------------------------------------ schermen open en dicht
export let open = null;
export const zetOpen = naam => (open = naam);
export const schermOpen = () => open;
export const typt = () => document.activeElement && document.activeElement.tagName === 'INPUT';
const VOLUIT = ['standen', 'klasse']; // een ander scherm vraagt het met toon(..., { voluit: true })
export const TABS = [
  ['instel', 'Pauze', 'tandwiel'],
  ['tas', 'Tas', 'tas'],
  ['boom', 'Krachten', 'boom'],
  ['kaart', 'Kaart', 'kaart'],
];
// een onderdeel zet er een tabblad bij, voor het tabblad dat voor heet. voet: de regel met knoppen onderin
const VOET = {
  tas: '<kbd>X</kbd> meteen aandoen of gebruiken · <kbd>A</kbd> kiezen, nog eens <kbd>A</kbd> aandoen · <kbd>LB</kbd> <kbd>RB</kbd> ander scherm · <kbd>B</kbd> terug',
  boom: 'stick of pijltjes kiezen · <kbd>A</kbd> leren · <kbd>LB</kbd> <kbd>RB</kbd> ander scherm · <kbd>B</kbd> terug',
};
export function meldTab(voor, tab, voet) {
  TABS.splice(
    TABS.findIndex(t => t[0] === voor),
    0,
    tab,
  );
  if (voet) VOET[tab[0]] = voet;
}
// Elk eigen menu meldt zichzelf aan met meldScherm(naam, openen). Een nieuw tabblad: één regel in TABS en één meldScherm.
const SCHERMEN = {};
export const meldScherm = (naam, openen) => (SCHERMEN[naam] = openen);
export const naarTab = naam => SCHERMEN[naam]();
let padPlek = null; // waar stond de controller het laatst (scherm, vak, hoeveelste)
export function onthoudPlek(t) {
  const vak = t.closest && t.closest(VAKKEN);
  if (vak && open)
    padPlek = {
      scherm: open,
      vak: vak.id ? '#' + vak.id : '.' + vak.className.split(' ')[0],
      idx: [...vak.querySelectorAll('button:not(.leeg):not(:disabled)')].indexOf(t),
    };
}
// de knop waar je het laatst op drukte in een scherm: welk scherm, de hoeveelste knop, wat erop stond en hoe ver het scherm geschoven was.
// Tekent het scherm zich daarna opnieuw (na kopen, verkopen, bouwen), dan blijf je op die knop staan en verspringt er niets.
let laatsteDruk = null;
const knopSleutel = b => (b.title || b.textContent || '').trim().slice(0, 36);
document.addEventListener(
  'click',
  e => {
    const knop = e.target.closest && e.target.closest('button'),
      sch = knop && knop.closest('.scherm');
    if (!sch || knop.classList.contains('sluit') || knop.classList.contains('tab')) return;
    laatsteDruk = {
      scherm: sch.id.replace('scherm_', ''),
      idx: [...sch.querySelectorAll('button')].indexOf(knop),
      tekst: knopSleutel(knop),
      top: sch.scrollTop,
      t: performance.now(),
    };
  },
  true,
);
const VAKKEN = '#koop, #verkoop, #tasgrid, #aangrid, .boom, .qlijst, .lijst';
export function toon(naam, kaart, o = {}) {
  const vorig = open,
    plek = padPlek && { ...padPlek };
  // wordt hetzelfde scherm opnieuw getekend (iets gekocht, verkocht, gebouwd)? Onthoud dan waar je stond: dezelfde knop en dezelfde plek in het scherm
  // (de knop waar je net op drukte is onthouden in laatsteDruk, ook als het scherm tussendoor even dicht was)
  // In de tas en de winkel geldt de eigen regel hieronder (je blijft in hetzelfde vak op dezelfde plek staan, ook als het voorwerp weg is).
  const eigenVak = vorig === naam && plek && plek.scherm === naam,
    onthoud =
      !eigenVak && laatsteDruk && laatsteDruk.scherm === naam && performance.now() - laatsteDruk.t < 900 ? laatsteDruk : null;
  const schuifOud = eigenVak ? document.getElementById('scherm_' + naam)?.scrollTop : null;
  sluit(true);
  open = naam;
  if (TABS.some(t => t[0] === naam) && G.modus === 'spel' && !o.geenTabs) {
    const balk = el(
      'div',
      'tabbalk',
      '<kbd class="padhint">LB</kbd>' +
        TABS.map(
          ([id, tekst, ic]) =>
            `<button class="tab${id === naam ? ' aan' : ''}" data-tab-id="${id}">${svg(ic)}<span>${tekst}</span></button>`,
        ).join('') +
        '<kbd class="padhint">RB</kbd>',
    );
    balk.querySelectorAll('.tab').forEach(
      b =>
        (b.onclick = () => {
          if (b.dataset.tabId !== open) naarTab(b.dataset.tabId);
        }),
    );
    kaart.prepend(balk);
    kaart.classList.add('mettabs');
    kaart.appendChild(
      el(
        'div',
        'padvoet',
        VOET[naam] ||
          '<kbd>A</kbd> kiezen · links en rechts verstelt een schuif · <kbd>LB</kbd> <kbd>RB</kbd> ander scherm · <kbd>B</kbd> terug',
      ),
    );
  }
  const s = el('div', 'scherm' + (o.vol ? ' vol' : ''));
  s.id = 'scherm_' + naam;
  s.appendChild(kaart);
  // je eigen menu's (pauze, tas, krachten, kaart) vullen het scherm; wat je bij iemand of iets in de wereld opent blijft een kaart. Scrollen hoeft nergens
  if (!o.vol && naam !== 'verhaal') {
    kaart.classList.add(TABS.some(t => t[0] === naam) || o.voluit || VOLUIT.includes(naam) ? 'schermvullend' : 'past');
    bladen(kaart, naam);
  }
  if (!o.vast) {
    const x = el('button', 'sluit', '✕');
    x.setAttribute('aria-label', 'Sluiten');
    x.onclick = () => sluit();
    kaart.appendChild(x);
    s.addEventListener('pointerdown', e => {
      if (e.target === s) sluit();
    });
  }
  $('schermen').appendChild(s);
  document.body.classList.add('menu');
  pauzeer(true);
  laatLos();
  sfx('open', { vol: 0.5 });
  // het scherm vult zijn knoppen pas na deze functie: daarom direct daarna (nog voor er iets getekend wordt) terug naar dezelfde knop en dezelfde schuifstand
  if (onthoud) {
    queueMicrotask(() => {
      if (!s.isConnected) return;
      s.scrollTop = onthoud.top;
      const kn = [...s.querySelectorAll('button')],
        opPlek = kn[onthoud.idx],
        opTekst = kn.filter(b => knopSleutel(b) === onthoud.tekst),
        doel =
          opPlek && knopSleutel(opPlek) === onthoud.tekst ? opPlek : opTekst.length === 1 ? opTekst[0] : opPlek || opTekst[0];
      if (doel && !doel.disabled) doel.focus({ preventScroll: true });
      else padFocus(s, naam);
      s.scrollTop = onthoud.top;
      requestAnimationFrame(() => {
        if (s.isConnected) s.scrollTop = onthoud.top;
      });
    });
    return s;
  }
  if (schuifOud)
    queueMicrotask(() => {
      if (s.isConnected) s.scrollTop = schuifOud;
    });
  setTimeout(() => {
    if (I.soort !== 'pad') return;
    // hetzelfde scherm opnieuw getekend (iets verkocht, aangedaan, geleerd): blijf staan waar je stond
    if (vorig === naam && plek && plek.scherm === naam) {
      const vak = s.querySelector(plek.vak),
        l = vak ? [...vak.querySelectorAll('button:not(.leeg):not(:disabled)')] : [];
      if (l.length) return l[Math.max(0, Math.min(plek.idx, l.length - 1))].focus();
      const ander = s.querySelector('#verkoop .ding:not(.leeg), #koop .ding, #tasgrid .ding:not(.leeg)');
      if (ander) return ander.focus();
    }
    padFocus(s, naam);
  }, 30);
  return s;
}
// waar staat de controller als een scherm opent? Bij pauze meteen op de tabbladen bovenaan, anders op het eerste nuttige ding
function padFocus(s, naam) {
  const f =
    naam === 'instel'
      ? s.querySelector('.tab:not(.aan)')
      : s.querySelector('#tasgrid .ding:not(.leeg), .tn.kan, .tn, .qkaart, #koop .ding, [data-eerst]') ||
        [...s.querySelectorAll('.knop:not(.sluit)')].find(b => !b.closest('.bladnav')) ||
        s.querySelector('.tab.aan');
  if (f) f.focus();
}
export function sluit(stil) {
  $('schermen').innerHTML = '';
  $('dialoog').classList.add('verborgen');
  $('dialoog').innerHTML = '';
  if (open && !stil) sfx('dicht', { vol: 0.5 });
  const was = open;
  open = null;
  document.body.classList.remove('menu');
  pauzeer(false);
  if (!stil && was && G.modus === 'spel' && !heeftTouch) vraagVast();
  if (was === 'winkel' || was === 'tas') bewaar();
}
export const kaartEl = (cls, html) => el('div', 'kaart ' + (cls || ''), html);
export function openScherm(naam) {
  if (open === naam) return sluit();
  if (['dialoog', 'dood', 'start', 'klasse', 'verhaal'].includes(open)) return;
  if (naam !== 'menu') return naarTab(naam);
  if (open) sluit();
  else naarTab('instel');
}
