// De tas en alles wat een voorwerp laat zien.

import { MONSTERS } from '../inhoud/monsters/index.js';
import { stuur } from '../basis.js';
import {
  boekRang,
  BOEK_TRAP,
  KOP_TRAP,
  kopRang,
  G,
  S,
  stats,
  trekAan,
  uitTas,
  isBeter,
  score,
  TAS_MAX,
  bottoRol,
} from '../staat.js';
import { SETS, GEWICHT } from '../inhoud/sets.js';
import { SLOTS, SLOT_NAAM, ZELDZAAM } from '../inhoud/uitrusting.js';
import { SPUL } from '../inhoud/spullen.js';
import { tekenMens } from '../poppetjes/mens.js';
import { tekenBotto } from '../poppetjes/botto.js';
import { uiterlijk, buff } from '../spel/held.js';
import { genees } from '../spel/schade.js';
import { geefBanaan } from '../botto/praten.js';
import { sfx } from '../geluid.js';
import { $, el, toon, kaartEl, meldScherm } from './scherm.js';
import { ICOON, svg, itemIcoon, itemKleur } from './iconen.js';

// linksboven staat altijd je goud; in de stad staan daar ook je grondstoffen (kleurblokje met aantal)
const STOFKLEUR = {
  hout: '#38c789',
  steen: '#fffefb',
  zijde: '#f9b3d4',
  ijzer: '#0061e0',
  glas: '#fff069',
  schaduwsteen: '#1a1a2e',
  kristal: '#ff5757',
};
let bezitOud = '';
export function toonBezit() {
  const v = S.voorraad || {},
    stad = !G.kerker,
    sleutel = S.goud + '|' + stad + '|' + (stad ? Object.entries(v).join() : '');
  if (sleutel === bezitOud) return;
  bezitOud = sleutel;
  $('bezit').innerHTML =
    `<span class="goud">${S.goud}</span>` +
    (stad
      ? Object.entries(v)
          .filter(([, a]) => a > 0)
          .map(([n, a]) => `<span class="stof" title="${n}" style="--kl:${STOFKLEUR[n] || '#c9d2e3'}">${a}</span>`)
          .join('')
      : '');
}

// ------------------------------------------------------------------ voorwerpen tonen
const statNaam = { aanval: 'aanval', leven: 'leven', pantser: 'pantser', krit: '% kritiek', haast: '% haast' };
export function dingKnop(it, o = {}) {
  const b = el(
    'button',
    'ding ' + (it ? 'z' + (it.z || 0) : 'leeg') + (it && !it.spul && !it.rommel && isBeter(it) && !o.aan ? ' beter' : ''),
  );
  if (it) b.innerHTML = svg(itemIcoon(it), itemKleur(it)) + (it.n > 1 ? `<em>${it.n}</em>` : '');
  else if (o.slot)
    b.innerHTML = `<svg viewBox="0 0 24 24" style="color:#b5b1a0">${ICOON[o.slot === 'wapen' ? 'zwaard' : o.slot === 'mantel' ? 'schild' : o.slot === 'amulet' ? 'ster' : o.slot]}</svg>`;
  if (it) b.title = it.spul ? SPUL[it.spul].naam : it.naam;
  return b;
}
export function itemInfo(it, o = {}) {
  if (!it) return '<p>Kies een voorwerp om te zien wat het is.</p>';
  if (it.spul) {
    const s = SPUL[it.spul];
    return `<b class="z1">${s.naam}</b><p>${s.tekst}</p>` + (o.prijs ? `<span class="goud">${o.prijs}</span>` : '');
  }
  if (it.rommel)
    return `<b>${it.naam}</b><p>Alleen goed om te verkopen.</p><span class="goud">${Math.max(1, Math.round(it.prijs * 0.25))}</span>`;
  const aan = S.aan[it.slot],
    zelfde = aan === it,
    kl = ['aanval', 'leven', 'pantser', 'krit', 'haast'];
  let st = '';
  for (const k of kl) {
    const a = it.st[k] || 0,
      b = zelfde ? a : aan?.st[k] || 0;
    if (!a && !b) continue;
    const dif = Math.round((a - b) * 10) / 10;
    st += `<span>+${a} ${statNaam[k]}${!zelfde && dif ? ` <em class="${dif > 0 ? 'plus' : 'min'}">(${dif > 0 ? '+' : ''}${dif})</em>` : ''}</span>`;
  }
  const verschil = zelfde
    ? '<p class="verg">Dit draag je nu.</p>'
    : !aan
      ? '<p class="verg plus">▲ Je draagt hier nog niets. Aandoen!</p>'
      : isBeter(it)
        ? `<p class="verg plus">▲ Beter dan je ${aan.naam}</p>`
        : score(it) < score(aan) * 0.98
          ? `<p class="verg min">▼ Slechter dan je ${aan.naam}</p>`
          : `<p class="verg">Ongeveer even goed als je ${aan.naam}</p>`;
  const heb = it.set ? SLOTS.filter(s => S.aan[s] && S.aan[s].set === it.set).length : 0;
  const setTekst = it.set
    ? `<div class="setinfo"><b>Set: ${SETS[it.set].naam} (${heb} van 6 aan)</b>${SETS[it.set].stappen.map(({ tekst: t }, i) => `<span class="${heb >= (i + 1) * 2 ? 'aan' : ''}">${(i + 1) * 2} stukken: ${t}</span>`).join('')}</div>`
    : '';
  return (
    `<b class="z${it.z}">${it.naam}${it.plus ? ' +' + it.plus : ''}</b> <small>${ZELDZAAM[it.z].naam} · ${SLOT_NAAM[it.slot]} · niveau ${it.ilvl}${it.gewicht ? ' · ' + GEWICHT[it.gewicht].naam.toLowerCase() + ' (' + GEWICHT[it.gewicht].tekst + ')' : ''}</small>${verschil}<div class="st">${st}</div>${setTekst}${it.tekst ? `<i>${it.tekst}</i>` : ''}` +
    (o.prijs ? `<span class="goud">${o.prijs}</span>` : '')
  );
}
// een heel poppetje in een vak: met marge boven en opzij, zodat hoeden en wapens er altijd helemaal op staan
export function tekenPop(cv, look, p = {}) {
  const g = cv.getContext('2d'),
    s = Math.min(cv.width / 340, cv.height / 425);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  g.translate((cv.width - 256 * s) / 2, cv.height - 322 * s);
  g.scale(s, s);
  tekenMens(g, look, { loop: -1, adem: 0.2, lw: 5, ...p });
}
export function tekenKop(cv, look, botto, rol = S?.botto && bottoRol()?.id) {
  const g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  if (botto) {
    // in een hoog vak komt hij er helemaal op, anders alleen zijn hoofd
    if (cv.height > cv.width) {
      g.scale(cv.width / 270, cv.width / 270);
      g.translate(-25, cv.height / (cv.width / 270) - 300);
    } else {
      g.scale(cv.width / 150, cv.height / 150);
      g.translate(-85, -48);
    }
    tekenBotto(g, { loop: -1, adem: 0.2, wapen: rol, lw: 5 });
  } else {
    g.scale(cv.width / 128, cv.height / 128);
    g.translate(-64, -46);
    tekenMens(g, look, { loop: -1, adem: 0.2, lw: 5 });
  }
}

// ------------------------------------------------------------------ tas en uitrusting
// het jagersboek: blijvende bonussen per soort monster (staat onderaan de tas)
function jagersboek(k) {
  const soorten = Object.entries(S.boek)
    .filter(([s]) => MONSTERS[s])
    .sort((a, b) => b[1] - a[1]);
  const jb = el(
    'div',
    '',
    `<h2>Jagersboek</h2><p>Kopschoten ${S.kop}, dat geeft ${kopRang()}% kritiek${kopRang() < KOP_TRAP.length ? ' (volgende bij ' + KOP_TRAP[kopRang()] + ')' : ''}.</p><div class="boek">${soorten.map(([s, n]) => `<span class="r${boekRang(s)}"><b>${MONSTERS[s].naam}</b> ${n}${boekRang(s) < 3 ? '/' + BOEK_TRAP[boekRang(s)] : ''} · +${boekRang(s) * 3}%</span>`).join('') || '<span>Nog leeg. Ga op jacht.</span>'}</div>`,
  );
  k.appendChild(jb);
}
export function tasScherm(gekozen) {
  const k = kaartEl('breed'),
    st = stats(),
    look = uiterlijk();
  k.innerHTML = `<h1>TAS EN UITRUSTING</h1><div class="tasindeling"><div class="pop"><canvas width="256" height="320"></canvas><div class="aangrid" id="aangrid"></div>
    <div class="statlijst"><span>Niveau</span><span>${S.level}</span><span>Leven</span><span>${st.maxLeven}</span><span>Aanval</span><span>${st.aanval}</span><span>Pantser</span><span>${st.pantser}</span><span>Kritiek</span><span>${Math.round(st.krit)}%</span><span>Haast</span><span>${Math.round(st.haast * 100)}%</span></div></div>
    <div><div class="rij" style="justify-content:space-between"><b>Tas ${S.tas.length}/${TAS_MAX}</b><span class="goud">${S.goud}</span></div><div class="tasgrid" id="tasgrid" style="margin-top:0.4rem"></div><div class="info" id="info"></div></div></div>`;
  toon('tas', k);
  tekenPop(k.querySelector('canvas'), look);
  jagersboek(k.querySelector('.tasindeling > div:last-child'));
  const info = k.querySelector('#info'),
    kies = (it, aan) => {
      gekozen = it;
      k.querySelectorAll('.ding').forEach(d => d.classList.remove('gekozen'));
      info.innerHTML = itemInfo(it) + '<div class="rij"></div>';
      const rij = info.querySelector('.rij');
      if (!it) return;
      const knop = (t, f, cls = '') => {
        const b = el('button', 'knop mini ' + cls, t);
        b.onclick = f;
        rij.appendChild(b);
        return b;
      };
      if (it.spul) {
        const s = SPUL[it.spul];
        if (s.genees || s.buff || s.botto || s.punt)
          knop('Gebruiken', () => {
            gebruikSpul(it);
            tasScherm(S.tas.includes(it) ? it : null);
          });
      } else if (it.slot && !aan)
        knop(
          'Aandoen',
          () => {
            trekAan(it);
            sfx('buit');
            tasScherm();
          },
          'blauw',
        );
      if (!aan)
        knop(
          'Weggooien',
          () => {
            if (it.z >= 2 && !confirm(`${it.naam} weggooien?`)) return;
            uitTas(it, it.n || 1);
            tasScherm();
          },
          'twee',
        );
    };
  const ag = k.querySelector('#aangrid');
  for (const s of SLOTS) {
    const it = S.aan[s],
      b = dingKnop(it, { aan: true, slot: s });
    if (it)
      b.onclick = () => {
        kies(it, true);
        b.classList.add('gekozen');
      };
    ag.appendChild(b);
  }
  const tg = k.querySelector('#tasgrid');
  for (let i = 0; i < TAS_MAX; i++) {
    const it = S.tas[i],
      b = dingKnop(it);
    if (it) {
      b.onclick = () => {
        kies(it);
        b.classList.add('gekozen');
      };
      b.ondblclick = () => {
        if (it.slot) {
          trekAan(it);
          sfx('buit');
          tasScherm();
        } else if (it.spul) {
          gebruikSpul(it);
          tasScherm();
        }
      };
      if (it === gekozen) setTimeout(() => b.click(), 0);
    }
    tg.appendChild(b);
  }
  kies(gekozen && S.tas.includes(gekozen) ? gekozen : null);
}
function gebruikSpul(it) {
  const s = SPUL[it.spul],
    sp = G.speler;
  if (s.genees) {
    if (sp.hp >= sp.stats.maxLeven) return stuur('melding', 'Je leven is al vol');
    genees(sp.stats.maxLeven * s.genees);
    sfx('drankje');
  } else if (s.buff) {
    for (const [k, v] of Object.entries(s.buff)) buff(k, s.duur, v);
    sfx('drankje');
    stuur('melding', s.naam + ' werkt');
  } else if (s.botto) {
    geefBanaan();
    return;
  } else if (s.punt) {
    S.punten++;
    sfx('vaardigheid');
    stuur('melding', 'Een vaardigheidspunt erbij');
  }
  uitTas(it);
}

export const questScherm = () => stuur('bottoScherm'); // het tabblad Botto

meldScherm('tas', () => tasScherm());
meldScherm('quests', questScherm);
