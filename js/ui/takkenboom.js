// Eén skilltree tekenen: drie takken van vijf skills, met rechts wat je hebt en wat de gekozen skill doet. Voor jouw klasse en voor Botto.
import { HEX, stuur, op } from '../basis.js';
import { S, T, bewaar, kanTalent, kiesTalent, waaromNiet, puntenVoor, boomVan, inTak, KLAPPER } from '../staat.js';
import { BOMEN } from '../inhoud/klassen/index.js';
import { I, heeftTouch } from '../invoer.js';
import { sfx } from '../geluid.js';
import { el } from './scherm.js';
import { svg } from './iconen.js';
import { banier } from './meldingen.js';

const PLEK = [17, 50, 83]; // waar de takken staan, in procenten
let net = null; // wat je net leerde: die springt even op
// k: de kaart van het scherm. o = { boom, kop (html boven in het zijvak), knoppen (html eronder), aan (elke keer na het tekenen), plaatje(canvas, tak) }
export function takkenBoom(k, o) {
  const alle = boomVan(o.boom),
    { takken } = BOMEN[o.boom];
  let gekozen = null,
    vinger = false, // de laatste tik op een skill was met een vinger
    akkoord = heeftTouch && I.soort !== 'pad'; // met een vinger kun je nergens overheen zweven: tikken is lezen, leren gaat met een knop
  const doos = el(
    'div',
    'tboom geenblad', // past altijd in één keer: hier wordt nooit gebladerd
    '<div class="vkaart tveld"></div><div class="tzij"><div class="tlvl"></div><div class="tinfo" aria-live="polite"></div></div>',
  );
  k.appendChild(doos);
  const veld = doos.querySelector('.tveld'),
    lvl = doos.querySelector('.tlvl'),
    info = doos.querySelector('.tinfo');
  const punten = () => puntenVoor(alle[0]);
  function wijs(t) {
    gekozen = t;
    veld.querySelectorAll('.tn').forEach(x => x.classList.toggle('gekozen', x.dataset.tid === t.id));
    const r = T(t.id),
      dicht = waaromNiet(t),
      doen = r ? 'word meester' : 'leer deze skill';
    info.innerHTML = `<h2>${t.naam}</h2><small>${takken[t.tak].naam}${t.rij === KLAPPER ? ', de klapper' : ''}</small>
      <div class="tstap${r > 0 ? ' heb' : ''}"><b>1</b><span>${t.tekst}</span></div><div class="tstap${r > 1 ? ' heb' : ''}"><b>2</b><span>${t.meester}</span></div>
      ${
        akkoord && !dicht
          ? `<button class="knop takkoord">Akkoord, ${doen}</button>`
          : `<em class="vstand ${r >= t.max ? 'vol' : dicht ? 'dicht' : 'kan'}">${dicht || (I.soort === 'pad' ? '<kbd>A</kbd> en ' : 'Klik en ') + doen}</em>`
      }`;
    const ja = info.querySelector('.takkoord');
    if (ja) ja.onclick = () => leer(t);
    // zo groot mogelijke letters, en altijd helemaal te lezen
    for (let m = 120; m >= 70; m -= 5) {
      info.style.fontSize = m + '%';
      if (info.scrollHeight <= info.clientHeight + 1) break;
    }
  }
  function leer(t) {
    if (!kiesTalent(t)) {
      if (T(t.id) < t.max) sfx('fout', { vol: 0.4 });
      return;
    }
    sfx('vaardigheid');
    net = t.id;
    teken(t);
    setTimeout(bewaar, 250);
  }
  function teken(focus) {
    const B = veld.clientWidth,
      H = veld.clientHeight,
      kop = Math.max(108, Math.min(200, H * 0.25)),
      stap = (H - kop - 126) / KLAPPER,
      maat = Math.max(36, Math.min(66, stap * 0.54));
    veld.style.setProperty('--n', maat + 'px');
    let lijnen = '';
    veld.innerHTML = '';
    takken.forEach((tak, ti) => {
      const { skills } = inTak(o.boom, ti),
        kopje = el(
          'div',
          'tkop' + (skills >= 3 ? ' aan' : ''),
          `<canvas width="200" height="280"></canvas><b>${tak.naam}</b><small>${tak.kort}</small>`,
        );
      kopje.style.cssText = `left:${PLEK[ti]}%;--tak:${tak.kl};--kop:${kop}px`;
      veld.appendChild(kopje);
      o.plaatje(kopje.querySelector('canvas'), tak);
      for (const t of alle.filter(x => x.tak === ti)) {
        const y = kop + 16 + t.rij * stap + maat / 2,
          x = (B * PLEK[ti]) / 100,
          r = T(t.id),
          dicht = waaromNiet(t);
        if (t.rij) {
          const aan = T(alle.find(v => v.tak === ti && v.rij === t.rij - 1).id);
          lijnen += `<line x1="${x}" y1="${y - stap}" x2="${x}" y2="${y}" stroke="${aan ? '#1a1a2e' : '#a9bbb0'}" stroke-width="${aan ? 13 : 6}"/>`;
          if (aan) lijnen += `<line x1="${x}" y1="${y - stap}" x2="${x}" y2="${y}" stroke="${tak.kl}" stroke-width="6"/>`;
        }
        const b = el(
          'button',
          `tn vn${t.rij === KLAPPER ? ' klapper' : ''}${r > 1 ? ' vol' : r ? ' heeft' : ''}${dicht ? '' : ' kan'}${!r && dicht && punten() + r >= 0 && !dicht.startsWith('Geen') ? ' dicht' : ''}${net === t.id ? ' net' : ''}`,
          `${svg(t.icoon)}<i class="tstip"><u class="${r > 0 ? 'v' : ''}"></u><u class="${r > 1 ? 'v' : ''}"></u></i>`,
        );
        b.style.cssText = `left:${x}px;top:${y}px;--tak:${tak.kl}`;
        b.setAttribute('aria-label', `${t.naam}, ${r} van ${t.max}`);
        b.dataset.tid = t.id;
        b.onfocus = b.onmouseenter = () => wijs(t);
        b.onpointerdown = e => {
          vinger = e.pointerType === 'touch';
        };
        b.onclick = () => {
          akkoord = vinger; // muis, toetsen en controller leren meteen
          vinger = false;
          wijs(t);
          if (!akkoord) leer(t);
        };
        const naam = el('span', 'tnaam' + (t.rij === KLAPPER ? ' groot' : ''), t.naam);
        naam.style.cssText = `left:${x}px;top:${y + maat * (t.rij === KLAPPER ? 0.65 : 0.5) + 6}px`;
        veld.append(b, naam);
        if (net === t.id) vonken(x, y);
      }
    });
    net = null;
    veld.insertAdjacentHTML('afterbegin', `<svg width="${B}" height="${H}">${lijnen}</svg>`);
    const n = punten();
    lvl.innerHTML = `${o.kop()}<b class="vpunten${n ? ' heeft' : ''}">${n} ${n === 1 ? 'punt' : 'punten'}</b>${o.knoppen?.() || ''}`;
    o.aan?.(lvl, () => teken(gekozen));
    const doel = focus || gekozen || alle.find(kanTalent) || alle[0];
    wijs(doel);
    if (focus || I.soort === 'pad') veld.querySelector(`[data-tid="${doel.id}"]`)?.focus({ preventScroll: true });
  }
  function vonken(x, y) {
    for (let i = 0; i < 12; i++) {
      const v = el('i', 'vvonk');
      v.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(i * 0.52) * 80}px;--dy:${Math.sin(i * 0.52) * 80}px;background:${[HEX.ZON, HEX.KORAAL, HEX.MINT, HEX.BUBBLEGUM][i % 4]}`;
      veld.appendChild(v);
    }
  }
  teken();
  const kijker = new ResizeObserver(() => (veld.isConnected ? teken() : kijker.disconnect()));
  requestAnimationFrame(() => kijker.observe(doos));
}
// iets moois geleerd: een titel, een klapper, of meester
op('geleerd', (t, n) => {
  const { takken } = BOMEN[t.boom],
    tak = takken[t.tak],
    botto = t.boom === 'botto',
    { skills } = inTak(t.boom, t.tak);
  if (n === 1 && t.rij === KLAPPER) banier('KLAPPER! ' + t.naam.toUpperCase(), t.tekst, 4.5);
  else if (n === 1 && !botto && skills === 3)
    banier(tak.naam.toUpperCase(), 'Dat ben je nu. Je draagt de kleuren van je speelstijl.', 4.5);
  else if (n === 1 && botto && skills === 3)
    banier('BOTTO DE ' + tak.naam.toUpperCase(), 'Drie skills in één tak. Hij is er trots op.', 4.5);
  if (botto && n === 1)
    stuur('bottoZegt', ['Dat klonk goed, dus dat wilde ik.', 'Ik voel me nu al slimmer.', 'Klik. Zit.'][S.botto.lvl % 3]);
});
