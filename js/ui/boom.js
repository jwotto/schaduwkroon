// De vaardighedenboom.

import { ALGEMEEN_TAKKEN } from '../inhoud/klassen/algemeen.js';
import { HEX } from '../basis.js';
import { talentBereikbaar, S, T, bewaar, kanTalent, kiesTalent } from '../staat.js';
import { BOOM } from '../inhoud/klassen/index.js';
import { KLASSEN } from '../inhoud/klassen/index.js';
import { I } from '../invoer.js';
import { uiterlijk } from '../spel/held.js';
import { sfx } from '../geluid.js';
import { el, toon, kaartEl, meldScherm } from './scherm.js';
import { svg, talentIcoon } from './iconen.js';
import { tekenKop } from './tas.js';

// ------------------------------------------------------------------ vaardighedenboom
let boomZicht = null,
  boomNet = null; // wat je de vorige keer zag en wat je net leerde: nieuwe vaardigheden ploppen tevoorschijn
const TAK_KLEUR = ['#ff5757', '#0061e0', '#38c789', '#fff069', '#f9b3d5', '#ff9a3c', '#9a6bff'];
export function boomScherm(gekozen) {
  const kl = KLASSEN[S.klasse],
    k = kaartEl('breed schermvullend'),
    takken = [...kl.takken, 'Botto', ...ALGEMEEN_TAKKEN],
    alle = BOOM[S.klasse];
  k.innerHTML = `<h1>VAARDIGHEDEN</h1><div class="rij" style="justify-content:space-between;margin-bottom:0.5rem"><b>${kl.naam}, level ${S.level}</b><b class="vpunten${S.punten ? ' heeft' : ''}">${'●'.repeat(Math.min(S.punten, 12))}${S.punten > 12 ? ' +' + (S.punten - 12) : ''} ${S.punten} ${S.punten === 1 ? 'punt' : 'punten'}</b></div><div class="vwrap"><div class="vkaart groot"><div class="vveld"></div></div><div class="vinfo verborgen" id="info"></div></div>`;
  toon('boom', k);
  const info = k.querySelector('#info'),
    kaart = k.querySelector('.vkaart'),
    veld = k.querySelector('.vveld');
  // bij leren wordt alleen de boom opnieuw getekend: het scherm blijft openstaan en verspringt niet, dat houdt het soepel
  const teken = eerste => {
    k.querySelector('.vpunten').outerHTML =
      `<b class="vpunten${S.punten ? ' heeft' : ''}">${'●'.repeat(Math.min(S.punten, 12))}${S.punten > 12 ? ' +' + (S.punten - 12) : ''} ${S.punten} ${S.punten === 1 ? 'punt' : 'punten'}</b>`;
    // een boom van boven naar beneden: bovenaan begin je, dan het algemene deel (dat neem je mee), dan de poort van je klasse en daaronder de takken van je klasse.
    // Je ziet alleen wat je kunt bereiken: de rest verschijnt pas als je het stuk ervoor leert.
    const algemeen = takken.map((n, t) => (ALGEMEEN_TAKKEN.includes(n) ? t : -1)).filter(t => t >= 0),
      vanKlasse = takken.map((n, t) => (n && n !== 'Botto' && !ALGEMEEN_TAKKEN.includes(n) ? t : -1)).filter(t => t >= 0),
      heeftKlasse = !kl.beginner;
    const KOLOM = Math.max(230, Math.floor((kaart.clientWidth - 28) / 3)),
      BREED = 3 * KOLOM,
      STAP = 118,
      TOP = 84,
      UIT = Math.min(128, KOLOM * 0.34),
      rijen = t => Math.max(...alle.filter(x => x.tak === t).map(x => x.rij)) + 1,
      diepA = Math.max(...algemeen.map(rijen)),
      POORT = TOP + (diepA + 1) * STAP + 34,
      diepK = heeftKlasse ? Math.max(...vanKlasse.map(rijen)) : 0,
      HOOG = POORT + (diepK + 1) * STAP + 60;
    veld.style.width = BREED + 'px';
    veld.style.height = HOOG + 'px';
    veld.style.margin = '0 auto';
    const kolom = t => (algemeen.includes(t) ? algemeen.indexOf(t) : vanKlasse.indexOf(t)),
      kleurVan = t => TAK_KLEUR[(algemeen.includes(t) ? 4 + algemeen.indexOf(t) : vanKlasse.indexOf(t)) % TAK_KLEUR.length];
    const plek = t => {
      const zelfde = alle.filter(x => x.tak === t.tak && x.rij === t.rij),
        nr = zelfde.indexOf(t);
      return [
        KOLOM * (kolom(t.tak) + 0.5) + (nr - (zelfde.length - 1) / 2) * UIT,
        (algemeen.includes(t.tak) ? TOP : POORT) + (t.rij + 1) * STAP,
      ];
    };
    // je ziet de hele boom: wat je nog niet kunt bereiken staat er grijs bij, zodat je weet waar je naartoe werkt
    const zichtbaar = t => algemeen.includes(t.tak) || (vanKlasse.includes(t.tak) && heeftKlasse),
      boomdeel = alle.filter(zichtbaar);
    const lijn = (x1, y1, x2, y2, aan, kleur) =>
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1a1a2e" stroke-width="${aan ? 13 : 7}" stroke-linecap="round" opacity="${aan ? 1 : 0.45}"/>` +
      (aan
        ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${kleur}" stroke-width="6" stroke-linecap="round"/>`
        : '');
    let lijnen = '';
    for (const t of boomdeel) {
      const [x, y] = plek(t),
        heb = T(t.id) > 0,
        kleur = kleurVan(t.tak);
      if (t.rij === 0)
        lijnen += algemeen.includes(t.tak)
          ? lijn(BREED / 2, TOP, x, y, heb, kleur)
          : lijn(KOLOM * (kolom(t.tak) + 0.5), POORT, x, y, heb, kleur);
      else {
        const boven = alle.filter(x => x.tak === t.tak && x.rij === t.rij - 1),
          geleerd = boven.filter(x => T(x.id) > 0);
        for (const v of geleerd.length ? geleerd : boven.slice(0, 1)) {
          const [vx, vy] = plek(v);
          lijnen += lijn(vx, vy, x, y, heb, kleur);
        }
      }
    }
    // de stam: van elke algemene tak loopt een lijn door naar de poort van je klasse
    for (const t of algemeen) {
      const onder = boomdeel.filter(x => x.tak === t).reduce((m, x) => Math.max(m, plek(x)[1]), TOP),
        x = KOLOM * (algemeen.indexOf(t) + 0.5);
      lijnen += `<line x1="${x}" y1="${onder}" x2="${x}" y2="${POORT}" stroke="#1a1a2e" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" opacity="0.4"/>`;
    }
    const poortTekst = heeftKlasse
      ? `<b>${kl.naam.toUpperCase()}</b><small>jouw klasse</small>`
      : S.level >= 10
        ? '<b>KIES JE KLASSE</b><small>bij Meester Do op het oefenveld</small>'
        : `<b>KLASSE</b><small>vanaf level 10</small>`;
    veld.innerHTML = `<svg width="${BREED}" height="${HOOG}" style="position:absolute;left:0;top:0">${lijnen}</svg><div class="vmidden" style="left:${BREED / 2}px;top:${TOP}px"><canvas width="128" height="128"></canvas></div><div class="vpoort${heeftKlasse ? ' open' : S.level >= 10 ? ' klaar' : ''}" style="top:${POORT}px">${poortTekst}</div>`;
    tekenKop(veld.querySelector('canvas'), uiterlijk());
    const kies = t => {
      gekozen = t;
      const r = T(t.id),
        kan = kanTalent(t);
      const boven = alle.find(x => x.tak === t.tak && x.rij === t.rij - 1),
        stand =
          r >= t.max
            ? ['vol', 'Helemaal geleerd']
            : kan
              ? ['kan', (I.soort === 'pad' ? '<kbd>A</kbd> leren' : 'Klik om te leren') + ' · kost 1 punt']
              : !talentBereikbaar(t)
                ? ['slot', 'Leer eerst ' + (boven ? boven.naam : 'het vorige')]
                : ['slot', 'Geen punten. Elk level geeft er een'];
      info.classList.remove('verborgen');
      info.innerHTML = `<div class="vkop"><span class="vicoon" style="--tak:${kleurVan(t.tak)}">${svg(talentIcoon(t.id))}</span><div><b>${t.naam}</b><small>${takken[t.tak]} · rang ${r} van ${t.max}</small></div><em class="vstand ${stand[0]}">${stand[1]}</em></div><p>${t.tekst}</p>`;
    };
    for (const t of boomdeel) {
      const [x, y] = plek(t),
        rang = T(t.id);
      const b = el(
        'button',
        'tn vn ' +
          (rang >= t.max ? 'vol' : rang ? 'heeft' : '') +
          (kanTalent(t) ? ' kan' : '') +
          (!talentBereikbaar(t) ? ' slot' : '') +
          (boomZicht && !boomZicht.has(t.id) ? ' nieuw' : '') +
          (boomNet === t.id ? ' net' : ''),
        svg(talentIcoon(t.id)) + `<em>${rang}/${t.max}</em>`,
      );
      b.style.left = x + 'px';
      b.style.top = y + 'px';
      b.style.setProperty('--tak', kleurVan(t.tak));
      b.title = t.naam;
      b.dataset.tid = t.id;
      if (gekozen ? gekozen.id === t.id : false) b.dataset.eerst = 1;
      // aanwijzen (met de stick of de muis) laat zien wat het is, drukken leert het meteen
      const wijs = () => {
        veld.querySelectorAll('.tn').forEach(x => x.classList.remove('gekozen'));
        b.classList.add('gekozen');
        kies(t);
      };
      // met de controller schuift de kaart mee, zodat wat je aanwijst in beeld staat en niet onder het uitlegvak
      b.onfocus = () => {
        wijs();
        if (I.soort === 'pad')
          kaart.scrollTo({
            left: x - kaart.clientWidth / 2,
            top: y - (kaart.clientHeight - info.offsetHeight) / 2,
            behavior: 'smooth',
          });
      };
      b.onmouseenter = wijs;
      b.onclick = () => {
        if (kiesTalent(t)) {
          sfx('vaardigheid');
          boomNet = t.id;
          gekozen = t;
          teken(false);
          setTimeout(bewaar, 250);
        } else {
          wijs();
          if (T(t.id) < t.max) sfx('fout', { vol: 0.4 });
        }
      };
      veld.appendChild(b);
    }
    // de naam van elke tak boven zijn eerste vaardigheid
    for (const t of [...algemeen, ...(heeftKlasse ? vanKlasse : [])]) {
      const d = el('div', 'vtak klein', `<b>${takken[t]}</b>`);
      d.style.left = KOLOM * (kolom(t) + 0.5) + 'px';
      d.style.top = (algemeen.includes(t) ? TOP : POORT) + 56 + 'px';
      d.style.setProperty('--tak', kleurVan(t));
      veld.appendChild(d);
    }
    boomZicht = new Set(boomdeel.map(t => t.id));
    if (boomNet) {
      const [x, y] = plek(alle.find(t => t.id === boomNet));
      for (let i = 0; i < 10; i++) {
        const v = el('i', 'vvonk');
        v.style.left = x + 'px';
        v.style.top = y + 'px';
        v.style.setProperty('--dx', Math.cos(i * 0.63) * 70 + 'px');
        v.style.setProperty('--dy', Math.sin(i * 0.63) * 70 + 'px');
        v.style.background = [HEX.ZON, HEX.KORAAL, HEX.MINT, HEX.BUBBLEGUM][i % 4];
        veld.appendChild(v);
      }
      boomNet = null;
    }
    // begin bovenaan, of bij wat je net koos
    if (eerste) {
      const doel = gekozen && veld.querySelector(`[data-tid="${gekozen.id}"]`),
        cy = doel ? plek(gekozen)[1] : 0;
      requestAnimationFrame(() => {
        kaart.scrollLeft = (veld.offsetWidth - kaart.clientWidth) / 2;
        kaart.scrollTop = Math.max(0, cy - kaart.clientHeight / 2);
      });
    }
    if (I.soort === 'pad' || !eerste)
      setTimeout(
        () =>
          (
            (gekozen && veld.querySelector(`[data-tid="${gekozen.id}"]`)) ||
            veld.querySelector('.tn.kan') ||
            veld.querySelector('.tn')
          )?.focus({ preventScroll: true }),
        eerste ? 60 : 0,
      );
    if (gekozen) {
      veld.querySelector(`[data-tid="${gekozen.id}"]`)?.classList.add('gekozen');
      kies(gekozen);
    }
  };
  teken(true);
}

meldScherm('boom', () => boomScherm());
