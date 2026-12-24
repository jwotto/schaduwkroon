// Wat er tijdens het spelen in beeld staat: leven, krachten, minikaart en getallen.

import { wisselVol, alsApp } from './volscherm.js';
import { THREE, camera } from '../render.js';
import { HEX, TAU, klem, op, hoekVerschil } from '../basis.js';
import { WERELD } from '../plekken.js';
import { G, S, telSpul } from '../staat.js';
import { KLASSEN } from '../inhoud/klassen/index.js';
import { VAARDIG } from '../inhoud/vaardigheden.js';
import { xpNodig, MAX_LEVEL } from '../inhoud/niveaus.js';
import { I, tik, padKnoppen, knopNaam, heeftTouch } from '../invoer.js';
import { uiterlijk } from '../spel/held.js';
import { vaardigheidKlaar } from '../spel/lopen.js';
import { kerkers } from '../oefenkamer.js';
import { wisselStand } from '../botto/praten.js';
import { $, el, open, sluit } from './scherm.js';
import { svg } from './iconen.js';
import { toonBezit, tekenKop, tasScherm, questScherm } from './tas.js';
import { boomScherm } from './boom.js';
import { kaartBeeld, kaartScherm } from './kaart.js';
import { instelScherm } from './instellingen.js';
import { belT, chatOpen, werkMeldingen } from './meldingen.js';

// ------------------------------------------------------------------ de balken en knoppen opbouwen
const slots = [];
export function bouwHud() {
  const kl = KLASSEN[S.klasse],
    balk = $('balk');
  balk.innerHTML = '';
  slots.length = 0;
  const maak = (naam, toets, knop, slotNr, extra = '') => {
    const v = VAARDIG[naam],
      d = el('div', 'slot ' + extra, `${svg(v.icoon)}<kbd data-actie="${knop}"></kbd><div class="cd"></div>`);
    d.title = v.naam + '. ' + v.tekst;
    balk.appendChild(d);
    slots.push({ el: d, naam, knop, slotNr, cd: d.querySelector('.cd') });
  };
  maak(kl.basis, 'LM', 'vuur', -1);
  maak(kl.tweede, '', 'vuur2', -1);
  maak(kl.speciaal, 'RM', 'speciaal', -1);
  kl.v.forEach((n, i) => maak(n, 'QRFC'[i], 'v' + (i + 1), i));
  maak(kl.ult, 'X', 'ult', 4, 'ult');
  const dr = el(
    'div',
    'slot',
    `${svg('drank', HEX.KORAAL)}<kbd data-actie="drank"></kbd><em id="drankN"></em><div class="cd"></div>`,
  );
  dr.title = 'Geneesdrankje';
  balk.appendChild(dr);
  slots.push({ el: dr, drank: true, cd: dr.querySelector('.cd') });
  // aanraakknoppen
  const tk = (knop, icoon, naam) => {
    for (const d of document.querySelectorAll(`.tk[data-knop="${knop}"]`)) {
      d.innerHTML = svg(icoon) + '<div class="cd"></div>' + (knop === 'drank' ? '<em id="drankN2"></em>' : '');
      if (naam)
        slots.push({
          el: d,
          naam,
          knop,
          slotNr: knop === 'ult' ? 4 : knop[0] === 'v' && knop.length === 2 ? +knop[1] - 1 : -1,
          cd: d.querySelector('.cd'),
          touch: true,
        });
      else if (knop === 'drank') slots.push({ el: d, drank: true, cd: d.querySelector('.cd'), touch: true });
    }
  };
  tk('vuur', VAARDIG[kl.basis].icoon);
  tk('vuur2', VAARDIG[kl.tweede].icoon);
  tk('speciaal', VAARDIG[kl.speciaal].icoon);
  tk('spring', 'spring');
  tk('rol', 'rolI');
  tk('buk', 'buk');
  tk('vast', 'vast');
  tk('drank', 'drank');
  kl.v.forEach((n, i) => tk('v' + (i + 1), VAARDIG[n].icoon, n));
  tk('ult', VAARDIG[kl.ult].icoon, kl.ult);
  const mk = $('menuknoppen');
  mk.innerHTML = '';
  for (const [id, icoon, titel, f] of [
    ['tas', 'tas', 'Tas (Tab)', () => tasScherm()],
    ['boom', 'boom', 'Vaardigheden (K)', () => boomScherm()],
    ['quests', 'quest', 'Quests (L)', questScherm],
    ['kaart', 'kaart', 'Kaart (M)', kaartScherm],
    ['praat', 'praat', 'Praat met Botto (Enter)', () => chatOpen()],
    ...(heeftTouch ? [['zoom', 'oog', 'Camera dichterbij of verder', () => tik('zoom')]] : []),
    ...(heeftTouch && !alsApp() ? [['vol', 'vol', 'Volledig scherm', wisselVol]] : []),
    ['instel', 'tandwiel', 'Instellingen (Esc)', () => instelScherm()],
  ]) {
    const b = el('button', 'mk', svg(icoon));
    b.id = 'mk_' + id;
    b.title = titel;
    b.setAttribute('aria-label', titel);
    b.onclick = e => {
      e.stopPropagation();
      if (open === id) sluit();
      else f();
    };
    mk.appendChild(b);
  }
  $('kaartje').onclick = kaartScherm;
  $('prompt').onclick = () => tik('gebruik');
  $('bottoFrame').style.pointerEvents = 'auto';
  $('bottoFrame').onclick = wisselStand;
  $('bronBalk').style.background = $('bronBalk2').style.background = kl.bronKleur;
  tekenKoppen();
  {
    const nm = document.querySelector('#spelerFrame .naamregel b');
    if (nm) nm.textContent = S.naam || 'Jantje Willie';
  }
}
function tekenKoppen() {
  tekenKop($('kopJan'), uiterlijk());
  tekenKop($('kopBotto'), null, true);
}
op('uiterlijk', () => setTimeout(tekenKoppen, 0));
op('klasse', () => bouwHud());

// getallen die uit vijanden omhoog springen
const gv = new THREE.Vector3(),
  getallen = $('getallen');
function opScherm(pos, dy = 0) {
  gv.set(pos.x, pos.y + dy, pos.z).project(camera);
  if (gv.z > 1 || gv.z < -1) return null;
  return [(gv.x * 0.5 + 0.5) * innerWidth, (-gv.y * 0.5 + 0.5) * innerHeight];
}
op('getal', (pos, tekst, soort) => {
  if (getallen.children.length > 28) getallen.firstChild.remove();
  const s = opScherm(pos);
  if (!s) return;
  const i = el('i', soort);
  i.textContent = tekst;
  i.style.left = s[0] + (Math.random() - 0.5) * 40 + 'px';
  i.style.top = s[1] + (Math.random() - 0.5) * 16 + 'px';
  getallen.appendChild(i);
  setTimeout(() => i.remove(), 900);
});

// ------------------------------------------------------------------ elke beeldje bijwerken
const plaatjes = new Map(),
  plaatjesEl = $('plaatjes');
let mini = null,
  hudT = 0;
export function werkHud(dt, prompt) {
  const sp = G.speler,
    st = sp.stats,
    b = G.botto;
  if (I.soort !== werkHud.soort) {
    werkHud.soort = I.soort;
    document.body.classList.toggle('pad', I.soort === 'pad');
  }
  if (I.soort + I.versie !== werkHud.knoppen) {
    werkHud.knoppen = I.soort + I.versie;
    for (const k of document.querySelectorAll('#balk kbd')) {
      k.textContent = knopNaam(k.dataset.actie, undefined, true)
        .replace('Linkermuis', 'LM')
        .replace('Rechtermuis', 'RM')
        .replace('Muiswiel', 'MM');
      k.closest('.slot').classList.toggle('combo', I.soort === 'pad' && (padKnoppen()[k.dataset.actie] || '').startsWith('w+'));
    }
  }
  document.body.classList.toggle('wissel', I.soort === 'pad' && !!I.houd.wissel);
  {
    const w = $('wachtBalk');
    if (w) {
      w.style.width = sp.wacht + '%';
      w.parentNode.classList.toggle('breek', sp.wachtBreek > 0);
      w.parentNode.classList.toggle('vol', sp.wacht >= 100 && !sp.blokt);
    }
  }
  // balken
  const hp = klem(sp.hp / st.maxLeven, 0, 1) * 100 + '%';
  $('hpBalk').style.width = $('hpBalk2').style.width = hp;
  $('bronBalk').style.width = $('bronBalk2').style.width = sp.bron + '%';
  hudT -= dt;
  if (hudT <= 0) {
    hudT = 0.2;
    toonBezit();
    $('hpTekst').textContent = $('hpTekst2').textContent =
      Math.ceil(sp.hp) + ' / ' + st.maxLeven + (sp.schild > 0 ? ' (+' + Math.round(sp.schild) + ')' : '');
    $('bronTekst').textContent = KLASSEN[S.klasse].bron;
    $('lvl').textContent = S.level;
    $('xpBalk').style.width = (S.level >= MAX_LEVEL ? 100 : (S.xp / xpNodig(S.level)) * 100) + '%';
    $('xpTekst').textContent = S.level >= MAX_LEVEL ? 'hoogste level' : `level ${S.level} · ${S.xp} / ${xpNodig(S.level)}`;
    $('bottoBalk').style.width = klem(b.hp / b.maxHp, 0, 1) * 100 + '%';
    $('bottoStand').textContent = b.neer
      ? 'neer'
      : !S.bottoVolg
        ? 'wacht'
        : { gewoon: 'gewoon', vecht: 'vechten', genees: 'genezen' }[S.bottoStand];
    const n = (S.run ? S.run.drank : 0) + ['drank1', 'drank2', 'drank3'].reduce((a, d) => a + telSpul(d), 0); // veldflessen van de expeditie plus wat er in je tas zit for (const id of ['drankN', 'drankN2']) if ($(id)) $(id).textContent = n;
    $('mk_boom')?.classList.toggle('let', S.punten > 0);
    const bf = [];
    if (S.run && S.run.reeks >= 3)
      bf.push(
        `<span style="background:var(--zon);color:var(--ink)">reeks ${S.run.reeks} · +${Math.min(100, S.run.reeks * 5)}% buit</span>`,
      );
    for (const [k, v] of Object.entries(sp.buffs))
      if (v.t > 0)
        bf.push(
          `<span>${{ schade: 'schade', taai: 'steenhuid', snel: 'snel', woede: 'woede', laatste: 'verzet' }[k] || k} ${Math.ceil(v.t)}</span>`,
        );
    if (sp.paard) bf.push('<span>te paard</span>');
    if (sp.vast > 0) bf.push('<span style="background:var(--koraal)">vast</span>');
    if (sp.gifT > 0) bf.push('<span style="background:#6fd13f">gif</span>');
    $('buffs').innerHTML = bf.join('');
    $('zone').textContent = G.kerker
      ? kerkers[G.kerker].doelTekst
        ? kerkers[G.kerker].doelTekst()
        : kerkers[G.kerker].naam
      : 'Bottopia';
  }
  // kruisje
  const kr = $('kruis');
  kr.classList.toggle('raak', !!G.richt.vijand && !G.richt.vijand.def.dier);
  kr.classList.toggle('vol', sp.span >= 0.98);
  $('spanBoog').style.strokeDashoffset = 125.7 * (1 - sp.span);
  // knoppen
  for (const s of slots) {
    let f = 0,
      op_ = false;
    if (s.drank) f = klem(sp.drankCd / 12, 0, 1);
    else if (s.naam) {
      const v = VAARDIG[s.naam];
      if (v.cd) f = klem((sp.cd[s.naam] || 0) / v.cd, 0, 1);
      op_ = s.slotNr >= 0 && !vaardigheidKlaar(s.naam, s.slotNr);
      s.el.classList.toggle('te', !op_ && sp.bron < (v.kost || 0));
      s.el.classList.toggle('aan', !s.touch && !!I.houd[s.knop] && !op_);
    }
    s.cd.style.height = f * 100 + '%';
    s.el.classList.toggle('op', op_);
  }
  // doelwit en baas
  const v =
      G.richt.vijand ||
      (G.laatsteDoel && !G.laatsteDoel.dood && !G.laatsteDoel.weg && G.laatsteDoel.pos.distanceTo(sp.pos) < 40
        ? G.laatsteDoel
        : null),
    baas = G.baas && !G.baas.dood && !G.baas.weg ? G.baas : null;
  $('baas').classList.toggle('verborgen', !baas);
  if (baas) {
    $('baasNaam').textContent = baas.naam || baas.def.naam;
    $('baasBalk').style.width = (baas.hp / baas.maxHp) * 100 + '%';
  }
  const toonDoel = v && v !== baas && !v.def.dier;
  $('doel').classList.toggle('verborgen', !toonDoel);
  if (toonDoel) {
    $('doelNaam').textContent = `${v.naam || v.def.naam} · level ${v.lvl}`;
    $('doelBalk').style.width = (v.hp / v.maxHp) * 100 + '%';
  }
  // knop om iets te gebruiken
  const pr = $('prompt');
  pr.classList.toggle('verborgen', !prompt || !!open);
  if (prompt) {
    $('promptTekst').textContent = prompt;
    $('promptToets').textContent = I.soort === 'touch' ? '☝' : knopNaam('gebruik') || '?';
  }
  // meldingen
  werkMeldingen();
  // Botto's tekstballon
  const bel = $('bottoBel');
  if (!bel.classList.contains('verborgen')) {
    if (G.tijd > belT) bel.classList.add('verborgen');
    else {
      const s = opScherm(b.pos, 3);
      if (s) {
        const hb = bel.offsetWidth / 2 + 8;
        bel.style.left = klem(s[0], hb, innerWidth - hb) + 'px';
        bel.style.top = klem(s[1], bel.offsetHeight + 70, innerHeight - 120) + 'px';
      } else {
        bel.style.left = '50%';
        bel.style.top = '30%';
      }
    }
  }
  // naamplaatjes
  const gezien = new Set();
  const plaat = (sleutel, pos, dy, html, cls) => {
    const s = opScherm(pos, dy);
    if (!s) return null;
    gezien.add(sleutel);
    let p = plaatjes.get(sleutel);
    if (!p) {
      p = el('div', 'np ' + (cls || ''), html);
      plaatjesEl.appendChild(p);
      plaatjes.set(sleutel, p);
    }
    p.style.left = s[0] + 'px';
    p.style.top = s[1] + 'px';
    return p;
  };
  for (const w of G.vijanden) {
    if (w.dood || w.onder || w.def.dier || w === baas) continue;
    const d = w.pos.distanceTo(sp.pos);
    if (d > 45 || !(w.hp < w.maxHp || w === G.richt.vijand || w.staat === 'jaag' || w.staat === 'aanval' || d < 14)) continue;
    const p = plaat(
      w,
      w.pos,
      (w.zichtH || w.def.hoog * (w.schaal || 1)) + 0.5,
      `<b></b><div class="staaf leven"><i></i></div>`,
      w.def.elite || w.elite || w.def.baas ? 'elite' : '',
    );
    if (p) {
      p.firstChild.textContent = (w.naam || w.def.naam) + ' ' + w.lvl;
      p.lastChild.firstChild.style.width = (w.hp / w.maxHp) * 100 + '%';
    }
  }
  for (const n of G.npcs) {
    if (!n.zichtbaar || Math.hypot(n.x - sp.pos.x, n.z - sp.pos.z) > 22) continue;
    plaat(n, n.pos, 3.15 * (n.look.lang || 1), `<b>${n.def.naam}</b>${n.def.titel ? `<small>${n.def.titel}</small>` : ''}`);
  }
  for (const [k, p] of plaatjes)
    if (!gezien.has(k)) {
      p.remove();
      plaatjes.delete(k);
    }
  // lijstje met quests rechts
  tekenMini();
}
function tekenMini() {
  const cv = $('mini'),
    g = (mini ||= cv.getContext('2d')),
    n = 264,
    sp = G.speler,
    sch = 1.5,
    yaw = G.cam.yaw; // 1,5 pixel per meter
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = G.kerker ? '#120a1c' : '#0061e0';
  g.fillRect(0, 0, n, n);
  g.translate(n / 2, n / 2);
  g.rotate(yaw + Math.PI); // vooruit is omhoog
  if (G.kerker && kerkers[G.kerker].tekenKaart) kerkers[G.kerker].tekenKaart(g, sp, sch);
  else if (G.kerker) {
    const k = kerkers[G.kerker],
      geb = k.gebied,
      ox = geb.minX + 20,
      oz = geb.minZ + 20;
    g.fillStyle = '#6d6788';
    k.kaart.forEach((rij, j) => {
      for (let i = 0; i < rij.length; i++)
        if (rij[i] !== '#' && rij[i] !== ' ')
          g.fillRect((ox + i * 4 - sp.pos.x) * sch, (oz + j * 4 - sp.pos.z) * sch, 4 * sch + 0.5, 4 * sch + 0.5);
    });
  } else {
    const pps = 360 / (2 * WERELD),
      maat = (360 * sch) / pps;
    g.imageSmoothingEnabled = false;
    g.save();
    g.drawImage(kaartBeeld, -(sp.pos.x + WERELD) * sch, -(sp.pos.z + WERELD) * sch, maat, maat);
    g.restore();
  }
  const stip = (x, z, kl, r = 5, rand = true) => {
    const px = (x - sp.pos.x) * sch,
      pz = (z - sp.pos.z) * sch;
    if (Math.hypot(px, pz) > n / 2 + 8) return false;
    g.beginPath();
    g.arc(px, pz, r, 0, TAU);
    g.fillStyle = kl;
    g.fill();
    if (rand) {
      g.lineWidth = 2;
      g.strokeStyle = HEX.INK;
      g.stroke();
    }
    return true;
  };
  for (const v of G.vijanden)
    if (!v.dood && !v.def.dier && !v.def.pop && !v.onder)
      stip(v.pos.x, v.pos.z, v.def.baas ? '#9a6bff' : HEX.KORAAL, v.def.baas ? 7 : 4, false);
  if (!G.kerker) for (const np of G.npcs) if (np.zichtbaar) stip(np.x, np.z, HEX.CREAM, 3.5);
  stip(G.botto.pos.x, G.botto.pos.z, HEX.ZON, 4);
  if (false) {
    const dx = (G.doelPlek[0] - sp.pos.x) * sch,
      dz = (G.doelPlek[1] - sp.pos.z) * sch,
      l = Math.hypot(dx, dz),
      m = n / 2 - 12,
      f = l > m ? m / l : 1;
    g.beginPath();
    g.arc(dx * f, dz * f, 8, 0, TAU);
    g.strokeStyle = HEX.ZON;
    g.lineWidth = 4;
    g.stroke();
    g.strokeStyle = HEX.INK;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(dx * f, dz * f, 10.5, 0, TAU);
    g.stroke();
  }
  g.setTransform(1, 0, 0, 1, n / 2, n / 2);
  g.rotate(hoekVerschil(yaw, sp.richting) * -1);
  g.beginPath();
  g.moveTo(0, -11);
  g.lineTo(8, 8);
  g.lineTo(0, 4);
  g.lineTo(-8, 8);
  g.closePath();
  g.fillStyle = HEX.MINT;
  g.fill();
  g.lineWidth = 2.5;
  g.strokeStyle = HEX.INK;
  g.stroke();
}
