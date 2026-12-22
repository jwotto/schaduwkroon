// Meldingen, banieren, de chat met Botto en de balk van een baas.

import { stuur, op } from '../basis.js';
import { krijgItem, G, S, isBeter, vLevel } from '../staat.js';
import { KLASSEN } from '../inhoud/klassen/index.js';
import { VAARDIG } from '../inhoud/vaardigheden.js';
import { SLOTS, maakItem } from '../inhoud/uitrusting.js';
import { SPUL } from '../inhoud/spullen.js';
import { laatLos, vraagVast, heeftTouch, knopNaam } from '../invoer.js';
import { praat } from '../botto/praten.js';
import { sfx } from '../geluid.js';
import { $, el, open } from './scherm.js';

// ------------------------------------------------------------------ chat met Botto
const chatlog = $('chatlog');
function regel(wie, tekst) {
  const p = el('p', wie === 'jan' ? 'jan' : '');
  p.innerHTML = `<b>${wie === 'jan' ? 'Jij' : 'Botto'}</b> `;
  p.appendChild(document.createTextNode(tekst));
  chatlog.appendChild(p);
  while (chatlog.children.length > 5) chatlog.firstChild.remove();
  setTimeout(
    () => {
      p.classList.add('oud');
      setTimeout(() => p.remove(), 700);
    },
    9000 + tekst.length * 40,
  );
}
op('chat', regel);
// wat Botto zegt staat in zijn ballon. In de chatregels komt het alleen als je met hem aan het praten bent, anders staat dezelfde zin twee keer in beeld
let praatT = -99;
op('chat', wie => {
  if (wie === 'jan') praatT = G.tijd;
});
export let belT = 0;
op('bottoZegt', (tekst, lang) => {
  if (lang || G.tijd - praatT < 90) regel('botto', tekst);
  const b = $('bottoBel');
  b.textContent = tekst;
  b.classList.remove('verborgen');
  belT = G.tijd + 2.5 + tekst.length * 0.05;
});
export function chatOpen() {
  if (open) return;
  const f = $('chatvorm');
  f.classList.remove('verborgen');
  laatLos();
  G.pauze = true;
  setTimeout(() => $('chatin').focus(), 20);
} // tijdens het typen staat het spel stil
$('chatvorm').addEventListener('submit', e => {
  e.preventDefault();
  const t = $('chatin').value.trim();
  $('chatin').value = '';
  chatDicht();
  if (t) praat(t);
});
$('chatin').addEventListener('keydown', e => {
  e.stopPropagation();
  if (e.code === 'Escape') chatDicht();
});
function chatDicht() {
  $('chatvorm').classList.add('verborgen');
  $('chatin').blur();
  if (!open) G.pauze = false;
  if (G.modus === 'spel' && !heeftTouch && !open) vraagVast();
}

// ------------------------------------------------------------------ meldingen
let meldT = 0;
op('melding', t => {
  const m = $('melding');
  m.textContent = t;
  m.classList.add('aan');
  meldT = G.tijd + 2 + t.length * 0.03;
});
let banT = 0;
const banRij = [];
export function werkMeldingen() {
  if (meldT && G.tijd > meldT) {
    $('melding').classList.remove('aan');
    meldT = 0;
  }
  const ban = $('banier');
  if (banT && G.tijd > banT) {
    ban.classList.remove('aan');
    banT = 0;
    G.banPauze = G.tijd + 0.4;
  }
  if (!banT && banRij.length && G.tijd > (G.banPauze || 0)) {
    const [gr, kl, duur] = banRij.shift();
    ban.firstElementChild.textContent = gr;
    ban.lastElementChild.textContent = kl;
    ban.classList.add('aan');
    banT = G.tijd + duur;
  }
}
export function banier(groot, klein, duur = 3.2) {
  banRij.push([groot, klein || '', duur]);
}
op('level', L => {
  const kl0 = KLASSEN[S.klasse],
    volgt = [0, 1, 2, 3, 4]
      .map(x => [vLevel(x), x < 4 ? VAARDIG[kl0.v[x]].naam : VAARDIG[kl0.ult].naam])
      .filter(x => x[0] > L && x[0] < 9999)
      .sort((a, b) => a[0] - b[0])[0],
    cadeau = L % 5 === 0 ? 5 : 5 - (L % 5);
  banier(
    'LEVEL ' + L,
    'Een punt voor je skilltree. ' +
      (volgt && volgt[0] - L <= cadeau
        ? `Nog ${volgt[0] - L} tot ${volgt[1]}.`
        : L % 5 === 0
          ? ''
          : `Nog ${cadeau} tot een cadeau van Botto.`),
  );
  sfx('levelOp');
  // elke vijf levels een cadeau: goud en een stuk uitrusting dat beter is dan wat je meestal vindt
  if (L % 5 === 0) {
    const goud = 40 * L,
      slot = SLOTS[Math.floor(Math.random() * 8)],
      it = maakItem(slot, L + 1, Math.min(4, 1 + Math.floor(L / 10)), S.klasse);
    S.goud += goud;
    krijgItem(it);
    banier('CADEAU VAN BOTTO', `${it.naam} en ${goud} goud`, 4);
    stuur('bottoZegt', 'Level ' + L + '. Ik heb iets voor je gemaakt. Het zat in mijn rugluik.');
    sfx('ontgrendel');
  }
  const kl = KLASSEN[S.klasse],
    i = [0, 1, 2, 3].find(x => vLevel(x) === L);
  if (i !== undefined) banier('NIEUWE KRACHT', VAARDIG[kl.v[i]].naam + ' (' + knopNaam('v' + (i + 1)) + ')');
  if (L === vLevel(4)) banier('ULTIEME KRACHT', VAARDIG[kl.ult].naam + ' (' + knopNaam('ult') + ')');
});
op('mijlpaal', (titel, tekst) => {
  banier(titel, tekst, 3.4);
  sfx('vaardigheid');
});
{
  const m = document.createElement('i');
  m.id = 'trefmerk';
  $('kruis').appendChild(m);
  op('trefmerk', soort => {
    m.className = '';
    void m.offsetWidth;
    m.className = 'aan' + (soort === 2 ? ' kop' : soort === 1 ? ' krit' : '');
  });
}
op('kerkerIn', (naam, k) => banier(k.naam.toUpperCase(), 'Kerker', 2.8));
function buitRegel(html) {
  const p = el('p', '', html);
  $('buitlog').appendChild(p);
  while ($('buitlog').children.length > 6) $('buitlog').firstChild.remove();
  setTimeout(() => p.remove(), 4600);
}
op('buit', o => {
  if (o.goud) buitRegel(`<span class="goud">${o.goud}</span>`);
  if (o.item)
    buitRegel(
      `<b class="z${o.item.z || 0}">${o.item.naam}</b>${!o.item.rommel && isBeter(o.item) ? ' <span style="color:#6fe0a8">▲ beter</span>' : ''}`,
    );
  if (o.spul) buitRegel(`${o.n}x ${SPUL[o.spul].naam}`);
  if (o.vol) buitRegel(`Tas vol: ${o.vol.naam} verkocht`);
  if (o.item && !o.item.rommel && isBeter(o.item)) $('mk_tas')?.classList.add('let');
});
op('tas', () => {
  if (open === 'tas') $('mk_tas')?.classList.remove('let');
});
op('baasBegin', v => {
  G.baas = v;
  if (!v.intro) {
    v.intro = true;
    banier((v.naam || v.def.naam).toUpperCase(), v.def.titel || 'Baas', 3);
  }
});
op('baasEind', (v, dood) => {
  if (dood) {
    banier('VERSLAGEN', v.naam || v.def.naam, 3.2);
    sfx('levelOp', { toon: 3 });
  }
});
op('baasEind', v => {
  if (G.baas === v) G.baas = null;
});
op('baasFase', (v, f) => stuur('melding', `${v.naam || v.def.naam} wordt razend!`));

op('banier', (a, b, c) => banier(a, b, c));
