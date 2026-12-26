// Alles van Botto wat in beeld staat: zijn vak linksboven, zijn ballonnetje, zijn stip op de minikaart, en zijn plek op het startscherm.
import { HEX, klem, op, stuur } from '../basis.js';
import { G, S, inTak, KLAPPER } from '../staat.js';
import { BOMEN } from '../inhoud/klassen/index.js';
import { $, el } from '../ui/scherm.js';
import { meldMenuknop } from '../ui/hud.js';
import { banier, chatOpen } from '../ui/meldingen.js';
import { bottoRol } from './groei.js';
import { tekenBotto, tekenBottoKop } from './teken.js';
import { wisselStand } from './praten.js';

meldMenuknop(30, 'quests', 'quest', 'Botto (L)', () => stuur('bottoScherm'));
meldMenuknop(50, 'praat', 'praat', 'Praat met Botto (Enter)', () => chatOpen());
$('chatin').placeholder = 'Zeg iets tegen Botto… (het spel staat even stil)';

const vak = el(
  'div',
  'frame klein',
  '<canvas width="96" height="96"></canvas><div class="fr"><div class="naamregel"><b>Botto</b><span class="stand" id="bottoStand">gewoon</span></div><div class="staaf leven"><i id="bottoBalk"></i></div></div>',
);
vak.id = 'bottoFrame';
vak.style.pointerEvents = 'auto';
vak.onclick = wisselStand;
$('spelerFrame').after(vak);
const kop = () => S && tekenBottoKop(vak.querySelector('canvas'), bottoRol()?.id);
op('spelBegint', kop);
op('uiterlijk', () => setTimeout(kop, 0));

const bel = el('div', 'bel verborgen');
bel.id = 'bottoBel';
$('hud').appendChild(bel);
let belT = 0;
// wat Botto zegt staat in zijn ballon én linksonder, zodat je het ook kunt lezen als hij achter je loopt
op('makkerZegt', tekst => {
  stuur('chat', 'Botto', tekst);
  bel.textContent = tekst;
  bel.classList.remove('verborgen');
  belT = G.tijd + 2.5 + tekst.length * 0.05;
});
op('hudWerk', opScherm => {
  const b = G.makker;
  if (!b) return;
  $('bottoBalk').style.width = klem(b.hp / b.maxHp, 0, 1) * 100 + '%';
  const stand = b.neer
    ? 'neer'
    : !S.bottoVolg
      ? 'wacht'
      : { gewoon: 'gewoon', vecht: 'vechten', genees: 'genezen' }[S.bottoStand];
  if ($('bottoStand').textContent !== stand) $('bottoStand').textContent = stand;
  if (bel.classList.contains('verborgen')) return;
  if (G.tijd > belT) return bel.classList.add('verborgen');
  const s = opScherm(b.pos, 3);
  if (s) {
    const hb = bel.offsetWidth / 2 + 8;
    bel.style.left = klem(s[0], hb, innerWidth - hb) + 'px';
    bel.style.top = klem(s[1], bel.offsetHeight + 70, innerHeight - 120) + 'px';
  } else {
    bel.style.left = '50%';
    bel.style.top = '30%';
  }
});
op('minikaart', stip => G.makker && stip(G.makker.pos.x, G.makker.pos.z, HEX.ZON, 4));

op('startbeeld', helden => {
  const cv = el('canvas');
  cv.width = cv.height = 320;
  cv.style.cssText = 'aspect-ratio:1;height:auto';
  helden.appendChild(cv);
  tekenBotto(cv.getContext('2d'), { loop: -1, adem: 0.3, blij: true, tover: 0.5, lw: 6 });
});
op('verhaal', bladen => {
  bladen.at(-1)[0] =
    'Het plan is simpel. Dobber zwemt van kust naar kust. Jullie gaan de kerkers in, halen de bewoners terug, bouwen de stad weer op en zoeken de vijf schildplaten. Botto gaat mee. Hij weet alleen niet meer hoe iets werkt.';
});
// Botto leert iets: zijn titel, en wat hij ervan vindt
op('geleerd', (t, n) => {
  if (t.boom !== 'botto' || n > 1) return;
  if (t.rij !== KLAPPER && inTak('botto', t.tak).skills === 3)
    banier('BOTTO DE ' + BOMEN.botto.takken[t.tak].naam.toUpperCase(), 'Drie skills in één tak. Hij is er trots op.', 4.5);
  stuur('makkerZegt', ['Dat klonk goed, dus dat wilde ik.', 'Ik voel me nu al slimmer.', 'Klik. Zit.'][S.botto.lvl % 3]);
});
