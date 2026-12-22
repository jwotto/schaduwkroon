// De klankmotor: opstarten, volume, en de bouwstenen waar geluidjes van gemaakt worden.
import { klem } from '../basis.js';
const AC = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
const MAX_STEMMEN = 12;
const NIVEAU = 0.62; // sterkte van de geluidjes-bus bij volume 1 (gemeten: pieken ruim onder de begrenzer)

let ctx = null,
  bus = null,
  echoIn = null,
  ruisBuf = null,
  eindG = null,
  zacht = null;
let volume = 0.8;
const stemmen = new Set(); // alles wat nu klinkt of ingepland staat
const groepen = []; // volume/pan-knooppunten per sfx-aanroep, opgeruimd bij een volgende aanroep
const laatst = {};
const teller = { gemist: 0, fouten: 0, max: 0 };

// ---------------- kleine hulpjes
export const mf = m => 440 * Math.pow(2, (m - 69) / 12); // midinoot → Hz (72 = c5)
export const R = () => Math.random();
const G = (w = 1) => {
  const g = ctx.createGain();
  g.gain.value = w;
  return g;
};
// connect() geeft in oud Safari niets terug, dus nooit a.connect(b).connect(c) schrijven
const keten = (...n) => {
  for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]);
  return n[n.length - 1];
};
function filter(type, f, q = 0.7) {
  const fl = ctx.createBiquadFilter();
  fl.type = type;
  fl.frequency.value = f;
  fl.Q.value = q;
  return fl;
}
function pan(w) {
  if (ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = w;
    return p;
  }
  if (ctx.createPanner) {
    const p = ctx.createPanner();
    p.panningModel = 'equalpower';
    p.setPosition(w, 0, 1 - Math.abs(w));
    return p;
  } // oud Safari
  return G(1);
}
// omhullenden: pluk = snel aan en uitsterven, houd = aan, vasthouden, los
const pluk = (p, t, piek, aan, af) => {
  p.setValueAtTime(0.0001, t);
  p.exponentialRampToValueAtTime(Math.max(piek, 0.0002), t + aan);
  p.exponentialRampToValueAtTime(0.0001, t + aan + af);
};
const houd = (p, t, piek, aan, tot, los) => {
  p.setValueAtTime(0.0001, t);
  p.linearRampToValueAtTime(piek, t + aan);
  p.setValueAtTime(piek, t + tot);
  p.linearRampToValueAtTime(0.0001, t + tot + los);
};

// ---------------- stemmen: één omhullende met zijn bronnen; telt mee voor de grens en ruimt zichzelf op
let sT = 0,
  sK = 1,
  sV = 1,
  sUit = null; // het geluidje dat nu gebouwd wordt: begintijd, toonfactor, sterkte en uitgang
function druk(t, eind) {
  // het hoogste aantal stemmen dat ergens tussen t en eind tegelijk klinkt
  let hoogste = 0;
  for (const a of stemmen) {
    if (a.eind <= t || a.t >= eind) continue;
    const p = Math.max(a.t, t);
    let n = 0;
    for (const s of stemmen) if (s.t <= p && s.eind > p) n++;
    if (n > hoogste) hoogste = n;
  }
  return hoogste;
}
function stem(t, eind) {
  const n = druk(t, eind);
  if (n >= MAX_STEMMEN) {
    teller.gemist++;
    return null;
  } // vol: dit stukje geluid vervalt
  if (n + 1 > teller.max) teller.max = n + 1;
  const s = { t, eind, v: ctx.createGain(), n: [], b: 0 };
  s.v.gain.value = 0;
  s.v.connect(sUit);
  s.n.push(s.v);
  stemmen.add(s);
  return s;
}
function ruim(s) {
  if (!stemmen.delete(s)) return;
  for (const n of s.n) {
    try {
      n.disconnect();
    } catch (e) {}
  }
}
function bron(s, b) {
  s.n.push(b);
  b.start(s.t);
  b.stop(s.eind);
  if (!s.b++) b.onended = () => ruim(s);
  return b;
}
function golf(s, type, f, naar) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, s.t);
  o.connect(naar || s.v);
  return bron(s, o);
}
function veeg(nu) {
  // vangnet: wat allang voorbij is en om wat voor reden ook nog niet is opgeruimd
  for (const s of stemmen) if (nu > s.eind + 0.5) ruim(s);
  for (let i = groepen.length - 1; i >= 0; i--)
    if (nu > groepen[i].eind) {
      for (const n of groepen[i].n) {
        try {
          n.disconnect();
        } catch (e) {}
      }
      groepen.splice(i, 1);
    }
}

// ---------------- bouwstenen (tijden d zijn seconden na het begin van het geluidje; alles volgt opties.toon)
// toon die van f1 naar f2 glijdt en duur seconden klinkt. o: { aan, lp, lp2, q, ft, vib: [hz, cent], houd }
export function toon(d, type, f1, f2, duur, v, o = {}) {
  const t = sT + d,
    aan = o.aan || 0.004,
    s = stem(t, t + duur + 0.03);
  if (!s) return;
  let naar = s.v;
  if (o.lp) {
    const fl = filter(o.ft || 'lowpass', o.lp * sK, o.q);
    fl.frequency.setValueAtTime(o.lp * sK, t);
    if (o.lp2) fl.frequency.exponentialRampToValueAtTime(o.lp2 * sK, t + duur);
    fl.connect(s.v);
    s.n.push(fl);
    naar = fl;
  }
  const g = golf(s, type, f1 * sK, naar);
  if (f2 && f2 !== f1) g.frequency.exponentialRampToValueAtTime(f2 * sK, t + duur);
  if (o.vib) {
    const lg = G(o.vib[1]);
    s.n.push(lg);
    golf(s, 'sine', o.vib[0], lg);
    lg.connect(g.detune);
  }
  if (o.houd) houd(s.v.gain, t, v * sV, aan, duur - 0.04, 0.04);
  else pluk(s.v.gain, t, v * sV, aan, duur - aan);
}
// gefilterde ruis, het filter glijdt van f1 naar f2 (0 = blijft staan)
export function ruis(d, type, f1, f2, q, duur, v, aan = 0.003) {
  const t = sT + d,
    s = stem(t, t + duur + 0.03);
  if (!s) return;
  const fl = filter(type, f1 * sK, q),
    b = ctx.createBufferSource();
  fl.frequency.setValueAtTime(f1 * sK, t);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2 * sK, t + duur);
  fl.connect(s.v);
  s.n.push(fl);
  b.buffer = ruisBuf;
  b.loop = true;
  b.loopStart = R() * 0.5;
  b.connect(fl);
  bron(s, b);
  pluk(s.v.gain, t, v * sV, aan, duur - aan);
}
// een snel toonladdertje, zoals de geluidjes van een spelcomputer uit de jaren negentig. noten = midinoten
export function arp(noten, type, stap, duur, v, lp = 0, begin = 0) {
  noten.forEach((n, i) => toon(begin + i * stap, type, mf(n), 0, duur, v, lp ? { lp } : {}));
}
// belletje (FM): helder en glinsterend
export function bel(d, f, v, duur = 0.4) {
  const t = sT + d,
    s = stem(t, t + duur + 0.03);
  if (!s) return;
  f *= sK;
  const mg = G(0);
  s.n.push(mg);
  const o = golf(s, 'sine', f);
  golf(s, 'sine', f * 3.5, mg);
  mg.gain.setValueAtTime(f * 2.2, t);
  mg.gain.exponentialRampToValueAtTime(1, t + duur * 0.7);
  mg.connect(o.frequency);
  pluk(s.v.gain, t, v * sV, 0.003, duur - 0.003);
}
// marimba/klokje: zuivere grondtoon met een korte tik twee octaven hoger (allebei precies harmonisch)
export function marimba(d, f, v, duur = 0.5) {
  const t = sT + d,
    s = stem(t, t + duur + 0.03);
  if (!s) return;
  f *= sK;
  const bg = G(0);
  s.n.push(bg);
  bg.connect(s.v);
  golf(s, 'sine', f);
  golf(s, 'sine', f * 4, bg);
  pluk(bg.gain, t, 0.3, 0.001, 0.06);
  pluk(s.v.gain, t, v * sV, 0.002, duur - 0.002);
}
// zacht akkoord dat opbloeit: per noot twee ontstemde zaagtanden door één filter dat opengaat
export function akkoord(d, noten, duur, v, aan = duur * 0.3) {
  const t = sT + d,
    s = stem(t, t + duur + 0.03);
  if (!s) return;
  const fl = filter('lowpass', 700);
  fl.frequency.setValueAtTime(700, t);
  fl.frequency.exponentialRampToValueAtTime(2600, t + aan);
  fl.connect(s.v);
  s.n.push(fl);
  for (const m of noten) for (const det of [-8, 8]) golf(s, 'sawtooth', mf(m) * sK, fl).detune.value = det;
  houd(s.v.gain, t, v * sV, aan, duur * 0.6, duur * 0.4);
}
// fanfarenoot: blokgolf, strak aan en uit
export const fan = (d, m, duur, v = 0.07, o) => toon(d, 'square', mf(m), 0, duur, v, Object.assign({ lp: 3200, houd: true }, o));
export const klikje = (d, v = 0.2) => ruis(d, 'highpass', 3500, 0, 0.7, 0.02, v, 0.001);

// ---------------- opstarten en de uitgang
function zachteKap() {
  // rechte lijn tot 0,7, daarna een zachte knie naar hooguit 0,98: er kan nooit iets clippen
  const n = 2049,
    c = new Float32Array(n),
    a = 0.7,
    L = 0.98;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1,
      ax = Math.abs(x);
    c[i] = Math.sign(x) * (ax <= a ? ax : a + (L - a) * Math.tanh((ax - a) / (L - a)));
  }
  return c;
}
function bouw() {
  // 'ambient' (Safari): mengen met andere apps, zodat de muziek van de speler gewoon doorloopt
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
  } catch (e) {}
  ctx = new AC();
  const n = ctx.sampleRate;
  ruisBuf = ctx.createBuffer(1, n, n);
  const d = ruisBuf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = R() * 2 - 1;
  // bus → hoogdoorlaat (geen gemodder onder de muziek) → compressor → eindniveau → zachte kap → luidspreker
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 10;
  comp.ratio.value = 6;
  comp.attack.value = 0.003;
  comp.release.value = 0.15;
  bus = G(volume * NIVEAU);
  eindG = G(0.6);
  zacht = ctx.createWaveShaper();
  zacht.curve = zachteKap();
  keten(bus, filter('highpass', 140), comp, eindG, zacht, ctx.destination);
  // korte echo zonder terugkoppeling: twee zachte tikken, links en rechts
  echoIn = G(1);
  for (const [tijd, sterk, kant] of [
    [0.11, 0.2, -0.5],
    [0.22, 0.1, 0.5],
  ]) {
    const v = ctx.createDelay(1);
    v.delayTime.value = tijd;
    keten(echoIn, v, filter('lowpass', 2600), G(sterk), pan(kant), bus);
  }
  // tabblad op de achtergrond: audio pauzeren (batterij), bij terugkomst weer aan
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    try {
      if (document.hidden) ctx.suspend();
      else hervat();
    } catch (e) {}
  });
}
function hervat() {
  if (ctx.state !== 'running' && ctx.resume) {
    const p = ctx.resume();
    if (p && p.catch) p.catch(() => {});
  }
}

// ---------------- de API
export function startGeluid() {
  if (!AC) return;
  if (!ctx) {
    try {
      bouw();
    } catch (e) {
      ctx = null;
      return;
    }
  }
  hervat();
}

// speel één geluidje (een blok uit js/inhoud/geluiden/). opties: { vol 0..2, pan -1..1, toon in halve tonen }
export function speel(naam, [duur, vlag, maak, sterkte = 1], opties) {
  if (!ctx || ctx.state !== 'running' || volume <= 0) return;
  const nu = ctx.currentTime;
  if (nu - (laatst[naam] || -1) < 0.03) return; // tien vijanden tegelijk geraakt = één klap
  laatst[naam] = nu;
  veeg(nu);
  const o = opties || {},
    v = klem(typeof o.vol === 'number' ? o.vol : 1, 0, 2),
    p = klem(+o.pan || 0, -1, 1);
  const echo = vlag.includes('e');
  if (v <= 0) return;
  sT = nu + 0.004;
  sUit = bus;
  sV = v * sterkte;
  sK = Math.pow(2, ((+o.toon || 0) + (vlag.includes('v') ? (R() - 0.5) * 0.7 : 0)) / 12);
  if (p || echo) {
    // eigen plek of echo: een groepje ertussen
    const g = G(1),
      uit = p ? pan(p) : g;
    if (p) g.connect(uit);
    uit.connect(bus);
    if (echo) uit.connect(echoIn);
    groepen.push({ eind: sT + duur + (echo ? 0.5 : 0.1), n: p ? [g, uit] : [g] });
    sUit = g;
  }
  try {
    maak();
  } catch (e) {
    if (!teller.fouten++) console.error('geluid.js: fout in geluidje "' + naam + '"', e);
  }
}

export function zetVolume(v = {}) {
  if (v && typeof v.geluid === 'number' && isFinite(v.geluid)) volume = klem(v.geluid, 0, 1);
  if (ctx) bus.gain.setTargetAtTime(volume * NIVEAU, ctx.currentTime, 0.02);
}

// haakje voor tools/geluid-test.html en de automatische test: meetpunten en tellers (kost niets tijdens het spelen)
if (typeof window !== 'undefined')
  window.__geluidTest = {
    ctx: () => ctx,
    punten: () => ({ voor: eindG, na: zacht }),
    tel: () => {
      const nu = ctx ? ctx.currentTime : 0;
      let klinkt = 0;
      for (const s of stemmen) if (s.t <= nu && s.eind > nu) klinkt++;
      return { stemmen: stemmen.size, klinkt, groepen: groepen.length, ...teller };
    },
  };
