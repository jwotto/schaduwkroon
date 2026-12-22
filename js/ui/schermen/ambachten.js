// De ambachten: zaaien, vissen, koken, smeden en de markt.

import { S, bewaar, stof, geb } from '../../staat.js';
import { stuur, op } from '../../basis.js';
import { el, toon, kaartEl, sluit } from '../scherm.js';
import { svg } from '../iconen.js';
import { banier } from '../meldingen.js';
import { kanBetalen, betaal } from '../../stad.js';
import { ambLvl, eten, zaai, visVangst, kook, versterkKost, versterk, aas, aasMax, versterkMax } from '../../ambachten.js';
import { VOEDSEL, RECEPTEN } from '../../inhoud/ambachten.js';
import { SLOTS, ZELDZAAM } from '../../inhoud/uitrusting.js';
import { RUNEN, runeVakken } from '../../inhoud/runen.js';
import { STOF } from '../../inhoud/werelden.js';
import { ZEGENS } from '../../inhoud/zegens.js';
import { sfx } from '../../geluid.js';
import { voorraadRij, prijs } from './onderdelen.js';

// ------------------------------------------------------------------ zaaien
const etenRij = () =>
  Object.keys(VOEDSEL)
    .filter(n => eten(n) > 0)
    .map(n => `<span class="stof" style="--kl:${VOEDSEL[n][1]}">${eten(n)} ${VOEDSEL[n][0].toLowerCase()}</span>`)
    .join('') || '<span class="stof">nog niets</span>';
op('zaaiScherm', i => {
  const k = kaartEl(
    'smal',
    `<h1>ZAAIEN</h1><p>Boeren niveau ${ambLvl('boeren')}</p><div class="zegens"></div><p class="voorraad vast"><b>In de schuur</b> ${etenRij()}</p>`,
  );
  toon('zaai', k);
  const lijst = k.querySelector('.zegens');
  let eerst = true;
  for (const [id, v] of Object.entries(VOEDSEL)) {
    if (!v[2]) continue;
    const mag = geb('boerderij') + 1 >= v[3],
      b = el(
        'button',
        'zegen' + (mag ? '' : ' heb'),
        `<span class="stof" style="--kl:${v[1]}"></span><div><b>${v[0]}</b><span>${mag ? `Klaar na ${v[2]} expeditie${v[2] > 1 ? 's' : ''}` : 'Vanaf boerderij niveau ' + (v[3] - 1)}</span></div>`,
      );
    if (mag && eerst) {
      b.dataset.eerst = 1;
      eerst = false;
    }
    b.onclick = () => {
      if (!mag) return sfx('fout');
      zaai(i, id);
      sluit();
    };
    lijst.appendChild(b);
  }
});
// ------------------------------------------------------------------ vissen: druk als de dobber in het groene vak zit
op('visScherm', () => {
  const k = kaartEl(
    'smal',
    `<h1>VISSEN</h1><p>Vissen niveau ${ambLvl('vissen')}. Druk als de dobber in het groene vak zit. Precies in het midden vangt dubbel. <b id="visAas">Aas: ${aas()} van ${aasMax()}</b> (na elke expeditie weer vol).</p><div class="visbaan"><i class="visvak"></i><i class="dobber"></i></div><p id="visUit" class="voorraad">&nbsp;</p><div class="rij"><button class="knop" id="visKnop" data-eerst>Haal op!</button><button class="knop twee" id="visWeg">Genoeg gevist</button></div><p class="voorraad"><b>In de schuur</b> <span id="visVoorraad">${etenRij()}</span></p>`,
  );
  toon('vis', k);
  const dob = k.querySelector('.dobber'),
    vak = k.querySelector('.visvak'),
    uitEl = k.querySelector('#visUit');
  let t = 0,
    snel = 1.6,
    midden = 0.5,
    breed = 0.16 + 0.025 * geb('steiger'),
    wacht = 0,
    vorig = performance.now();
  const nieuw = () => {
    midden = 0.2 + Math.random() * 0.6;
    snel = 1.3 + Math.random() * 1.6;
    vak.style.left = (midden - breed / 2) * 100 + '%';
    vak.style.width = breed * 100 + '%';
  };
  nieuw();
  const pos = () => 0.5 + 0.5 * Math.sin(t * snel) * Math.cos(t * snel * 0.37 + 1);
  const lus = () => {
    if (!document.body.contains(dob)) return;
    const nu = performance.now();
    t += (nu - vorig) / 1000;
    wacht -= (nu - vorig) / 1000;
    vorig = nu;
    dob.style.left = pos() * 100 + '%';
    requestAnimationFrame(lus);
  };
  lus();
  k.querySelector('#visKnop').onclick = () => {
    if (wacht > 0) return;
    if (aas() <= 0) {
      uitEl.textContent = 'Je aas is op. Ga eerst op expeditie, dan liggen er weer wormen.';
      return sfx('fout', { vol: 0.5 });
    }
    wacht = 0.7;
    const a = Math.abs(pos() - midden),
      goed = a < breed * 0.18 ? 2 : a < breed / 2 ? 1 : 0,
      v = visVangst(goed);
    k.querySelector('#visAas').textContent = `Aas: ${aas()} van ${aasMax()}`;
    uitEl.innerHTML =
      v && v[0] === 'kistje'
        ? `<b>Een kistje! ${v[1]} goud.</b>`
        : v && v[0] === 'schat'
          ? `<b>Je vist iets glimmends op: ${v[1]}!</b>`
          : v
            ? `<b>${goed === 2 ? 'Prachtig! ' : ''}${v[1]} ${VOEDSEL[v[0]][0].toLowerCase()}</b>${v[0] === 'laars' ? '. Maat 43.' : v[0] === 'goudvis' ? '. Hij kijkt je verwijtend aan.' : ''}`
            : ['Mis. De vis lacht je uit.', 'Net niet.', 'Dat was een blaadje.', 'De dobber dook, jij niet.'][
                Math.floor(Math.random() * 4)
              ];
    k.querySelector('#visVoorraad').innerHTML = etenRij();
    nieuw();
  };
  k.querySelector('#visWeg').onclick = () => sluit();
});
// ------------------------------------------------------------------ koken
const ZEGENNAAM = z => ZEGENS[z].naam;
op('keukenScherm', () => {
  const k = kaartEl(
    '',
    `<h1>KEUKEN</h1><p>Koken niveau ${ambLvl('koken')}. ${S.maaltijd ? ` <b>Klaar om mee te nemen: ${RECEPTEN[S.maaltijd][0]}.</b>` : ''}</p><p class="voorraad vast"><b>In de schuur</b> ${etenRij()}</p><div class="missies"></div>`,
  );
  toon('keuken', k);
  const lijst = k.querySelector('.missies');
  let eerst = true;
  for (const [id, r] of Object.entries(RECEPTEN)) {
    const mag = geb('keuken') + 1 >= r[3],
      kan = mag && Object.entries(r[1]).every(([n, a]) => eten(n) >= a);
    const b = el(
      'button',
      'missie',
      `<div class="mkop" style="background:var(--zon)"><b>${r[0]}</b><span>${r[4]}</span></div><div class="mdoel"><span>${Object.entries(
        r[2],
      )
        .map(([z, n]) => ZEGENNAAM(z) + (n > 1 ? ' ×' + n : ''))
        .join(', ')}</span></div><div class="mloon">${
        mag
          ? Object.entries(r[1])
              .map(
                ([n, a]) =>
                  `<span class="stof" style="--kl:${VOEDSEL[n][1]};opacity:${eten(n) >= a ? 1 : 0.45}">${a} ${VOEDSEL[n][0].toLowerCase()}</span>`,
              )
              .join('')
          : 'Vanaf keuken niveau ' + (r[3] - 1)
      }</div>`,
    );
    if (kan && eerst) {
      b.dataset.eerst = 1;
      eerst = false;
    }
    b.onclick = () => {
      if (!kan) return sfx('fout', { vol: 0.5 });
      kook(id);
      banier(r[0].toUpperCase(), 'Staat klaar voor je volgende expeditie.', 3.5);
      sluit();
    };
    lijst.appendChild(b);
  }
});
// ------------------------------------------------------------------ versterken in de smederij
op('smeedScherm', () => {
  const k = kaartEl(
    '',
    `<h1>SMEDERIJ</h1><p>Smeden niveau ${ambLvl('smeden')}. Versterken kan tot +${geb('smederij')}.${geb('smederij') ? '' : ' Laat Jaimy eerst de smederij bouwen.'}</p><p class="voorraad vast"><b>Je hebt</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p><p class="voorraad"><b>Runen</b> ${
      Object.entries(S.runen || {})
        .filter(e => e[1] > 0)
        .map(([t, n]) => `${n} ${RUNEN[t].naam.toLowerCase()}`)
        .join(', ') || 'nog geen. Bazen en kampioenen laten ze vallen.'
    }</p><div class="zegens"></div>`,
  );
  toon('smeed', k);
  const lijst = k.querySelector('.zegens');
  let eerst = true;
  {
    const rij = el('div', 'verfrij', '<b>Verf je kleren</b>');
    for (const [kl, kl2] of [
      [null, null],
      ['#ff5757', '#fff069'],
      ['#0061e0', '#fffefb'],
      ['#38c789', '#fff069'],
      ['#fff069', '#ff5757'],
      ['#f9b3d5', '#0061e0'],
      ['#1a1a2e', '#ff5757'],
      ['#fffefb', '#0061e0'],
    ]) {
      const b = el('button', 'verf' + (S.verf === kl ? ' aan' : ''), kl ? '' : '✕');
      b.style.background = kl || 'var(--cream)';
      b.title = kl ? 'Deze kleur' : 'Geen verf: de kleur van je uitrusting';
      b.setAttribute('aria-label', b.title);
      b.onclick = () => {
        S.verf = kl;
        S.verf2 = kl2;
        stuur('uiterlijk');
        sfx('klik');
        bewaar();
        stuur('smeedScherm');
      };
      rij.appendChild(b);
    }
    k.insertBefore(rij, lijst);
  }
  for (const slot of SLOTS) {
    const it = S.aan[slot];
    if (!it) continue;
    const p = it.plus || 0,
      vol = p >= versterkMax(),
      kost = versterkKost(it),
      kan = !vol && kanBetalen(kost);
    const b = el(
      'button',
      'zegen' + (vol ? ' heb' : kan ? ' kan' : ' nietkan'),
      `${svg('zwaard')}<div><b style="color:${it.z ? ZELDZAAM[it.z].kleur : 'var(--ink)'}">${it.naam}${p ? ' +' + p : ''}</b><span class="mloon" style="border:0;padding:0.2rem 0 0">${vol ? (geb('smederij') >= 5 && p >= 5 ? 'Beter wordt het niet' : 'Hoger kan pas met een betere smederij') : 'Naar +' + (p + 1) + ': ' + prijs(kost)}</span></div>`,
    );
    if (kan && eerst) {
      b.dataset.eerst = 1;
      eerst = false;
    }
    b.onclick = () => {
      if (vol) return sfx('fout', { vol: 0.5 });
      if (!betaal(kost)) {
        sfx('fout');
        return stuur('melding', 'Je komt nog iets tekort');
      }
      versterk(it);
      stuur('smeedScherm');
    };
    lijst.appendChild(b);
    const nv = runeVakken(it);
    if (nv) {
      it.runen ||= [];
      const rij = el(
        'div',
        'runerij',
        `<b>Vakjes</b>` +
          Array.from(
            { length: nv },
            (_, i) =>
              `<span class="rune${it.runen[i] ? ' vol' : ''}" title="${it.runen[i] ? RUNEN[it.runen[i]].tekst : 'leeg'}">${it.runen[i] ? RUNEN[it.runen[i]].naam.replace('rune', '') : '·'}</span>`,
          ).join(''),
      );
      if (it.runen.length < nv)
        for (const [t, n] of Object.entries(S.runen || {}))
          if (n > 0) {
            const rb = el('button', 'knop twee mini', `${RUNEN[t].naam} (${n})`);
            rb.title = RUNEN[t].tekst;
            rb.onclick = () => {
              it.runen.push(t);
              S.runen[t]--;
              sfx('ontgrendel', { vol: 0.5 });
              stuur('stats');
              bewaar();
              stuur('smeedScherm');
            };
            rij.appendChild(rb);
          }
      lijst.appendChild(rij);
    }
  }
});
// ------------------------------------------------------------------ markt: grondstoffen verkopen en kopen
const WAARDE = { hout: 3, steen: 3, zijde: 6, ijzer: 8, glas: 11, schaduwsteen: 15, kristal: 40, onderdeel: 30 };
op('marktScherm', () => {
  const L = geb('markt'),
    verkoop = n => Math.max(1, Math.round(WAARDE[n] * (0.5 + 0.08 * L))),
    koop = n => Math.round(WAARDE[n] * (3 - 0.25 * L));
  const k = kaartEl(
    '',
    `<h1>MARKT</h1><p>${L ? 'Markt niveau ' + L : 'Per vijf. Een markt geeft betere prijzen'}</p><p class="voorraad vast"><b>Je hebt</b> <span class="goud">${S.goud}</span> ${voorraadRij()}</p><div class="okeuzes"></div>`,
  );
  toon('markt', k);
  const lijst = k.querySelector('.okeuzes');
  for (const n of Object.keys(WAARDE)) {
    const rij = el(
      'div',
      'okeus',
      `<button class="knop twee mini">Verkoop 5 (+${verkoop(n) * 5})</button><b>${STOF[n][0]}</b><span class="ostaal" style="background:${STOF[n][1]}">${stof(n)}</span><button class="knop twee mini">Koop 5 (${koop(n) * 5})</button>`,
    );
    const [v, kp] = rij.querySelectorAll('button');
    v.onclick = () => {
      if (stof(n) < 5) return sfx('fout', { vol: 0.5 });
      S.voorraad[n] -= 5;
      S.goud += verkoop(n) * 5;
      sfx('munt');
      bewaar();
      stuur('marktScherm');
    };
    kp.onclick = () => {
      if (S.goud < koop(n) * 5) return sfx('fout', { vol: 0.5 });
      S.goud -= koop(n) * 5;
      S.voorraad[n] = stof(n) + 5;
      sfx('munt', { toon: -3 });
      bewaar();
      stuur('marktScherm');
    };
    lijst.appendChild(rij);
  }
});
