// De Schaduwkroon: alle geluidjes. Eén losse ES-module, alleen WebAudio, alles gesynthetiseerd (geen audiobestanden).
//
//   startGeluid()                    na de eerste klik/toets: maakt de AudioContext (mag vaker, doet dan alleen resume)
//   sfx(naam, { vol, toon, pan })    vol = 1, toon = halve tonen omhoog/omlaag, pan = -1..1
//   zetVolume({ geluid })            0..1, 0 = uit
//   SFX_NAMEN                        alle geldige namen
//
// Er zit bewust GEEN muziek in de game (de speler zet zelf muziek aan). zetMuziek, zetGevecht en muziekBeat bestaan
// nog wel, zodat de rest van de code niet hoeft te veranderen, maar doen niets. Daarom zijn de geluidjes kort en
// droog gehouden: geen lange galm, geen lage dreun (alles gaat door een hoogdoorlaatfilter), zodat ze prettig over
// andermans muziek heen klinken.
//
// Licht voor telefoons: hooguit 12 stemmen tegelijk, elke stem ruimt zichzelf op, de ruis wordt één keer gemaakt en
// er loopt geen timer. Safari: webkitAudioContext, geen AudioWorklet, StereoPanner met een terugvaloptie.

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
const gewaarschuwd = new Set(),
  laatst = {};
const teller = { gemist: 0, fouten: 0, max: 0 };

// ---------------- kleine hulpjes
const mf = m => 440 * Math.pow(2, (m - 69) / 12); // midinoot → Hz (72 = c5)
const R = () => Math.random();
const kies = lijst => lijst[Math.floor(R() * lijst.length)];
const klem = (x, a, b) => Math.min(b, Math.max(a, x));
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
function toon(d, type, f1, f2, duur, v, o = {}) {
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
function ruis(d, type, f1, f2, q, duur, v, aan = 0.003) {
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
function arp(noten, type, stap, duur, v, lp = 0, begin = 0) {
  noten.forEach((n, i) => toon(begin + i * stap, type, mf(n), 0, duur, v, lp ? { lp } : {}));
}
// belletje (FM): helder en glinsterend
function bel(d, f, v, duur = 0.4) {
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
function marimba(d, f, v, duur = 0.5) {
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
function akkoord(d, noten, duur, v, aan = duur * 0.3) {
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
const fan = (d, m, duur, v = 0.07, o) => toon(d, 'square', mf(m), 0, duur, v, Object.assign({ lp: 3200, houd: true }, o));
const klikje = (d, v = 0.2) => ruis(d, 'highpass', 3500, 0, 0.7, 0.02, v, 0.001);

// ---------------- de geluidjes: naam → [duur in s, vlaggen, bouwfunctie]
// vlaggen: e = met een korte echo (magische dingen), v = elke keer een fractie anders (zodat herhalen niet ratelt)
const SFX = {
  // --- stemmen van dorpelingen: een kort gebabbel. Vier klanken, de toonhoogte maakt het per persoon anders
  babbelA: [
    0.5,
    '',
    () => {
      for (let i = 0; i < 5; i++) toon(i * 0.075, 'square', mf(64 + [0, 3, -2, 5, 1][i]), 0, 0.055, 0.045, { lp: 2400 });
    },
  ],
  babbelB: [
    0.5,
    '',
    () => {
      for (let i = 0; i < 4; i++) toon(i * 0.1, 'triangle', mf(60 + [0, 4, 2, 7][i]), mf(60 + [2, 2, 5, 4][i]), 0.08, 0.13);
    },
  ],
  babbelC: [
    0.55,
    '',
    () => {
      for (let i = 0; i < 6; i++) toon(i * 0.065, 'sawtooth', mf(52 + [0, -1, 2, 0, 3, -2][i]), 0, 0.05, 0.05, { lp: 1100 });
    },
  ],
  babbelD: [
    0.5,
    '',
    () => {
      for (let i = 0; i < 4; i++)
        toon(i * 0.11, 'sine', mf(72 + [0, 5, 3, 8][i]), mf(72 + [3, 3, 7, 5][i]), 0.09, 0.14, { vib: [9, 18] });
    },
  ],
  // --- stemmen van monsters: per soort een familie, de toonhoogte maakt het per monster anders
  mGrom: [
    0.4,
    'v',
    () => {
      toon(0, 'sawtooth', 95, 70, 0.34, 0.1, { lp: 520, vib: [22, 40] });
      ruis(0, 'lowpass', 500, 250, 0.8, 0.3, 0.25, 0.04);
    },
  ],
  mKrijs: [
    0.3,
    'v',
    () => {
      toon(0, 'square', 700, 1250, 0.1, 0.05, { lp: 3800 });
      toon(0.1, 'square', 1250, 620, 0.16, 0.05, { lp: 3800, vib: [28, 60] });
    },
  ],
  mSis: [
    0.4,
    'v',
    () => {
      ruis(0, 'highpass', 3600, 5200, 0.8, 0.34, 0.4, 0.03);
      ruis(0.05, 'bandpass', 2600, 3400, 3, 0.25, 0.2, 0.03);
    },
  ],
  mRammel: [
    0.35,
    'v',
    () => {
      for (let i = 0; i < 5; i++) {
        ruis(i * 0.06, 'bandpass', 1900 + (i % 2) * 700, 0, 4, 0.035, 0.5);
        toon(i * 0.06, 'square', mf(70 + (i % 3) * 4), 0, 0.03, 0.03, { lp: 3000 });
      }
    },
  ],
  mBrul: [
    0.55,
    'v',
    () => {
      toon(0, 'sawtooth', 130, 62, 0.48, 0.13, { lp: 700, lp2: 300, vib: [14, 50] });
      toon(0, 'square', 65, 48, 0.4, 0.07, { lp: 400 });
      ruis(0, 'lowpass', 700, 200, 0.7, 0.4, 0.3, 0.05);
    },
  ],
  mGil: [
    0.5,
    'v',
    () => {
      toon(0, 'sine', 520, 880, 0.2, 0.12, { vib: [7, 45] });
      toon(0.2, 'sine', 880, 430, 0.26, 0.12, { vib: [11, 70] });
    },
  ],
  mBlub: [
    0.35,
    'v',
    () => {
      for (let i = 0; i < 3; i++) toon(i * 0.09, 'sine', 180 + i * 60, 420 + i * 80, 0.07, 0.2);
    },
  ],
  mPiep: [
    0.22,
    'v',
    () => {
      toon(0, 'square', 1500, 2100, 0.06, 0.04, { lp: 5000 });
      toon(0.08, 'square', 1900, 1500, 0.08, 0.04, { lp: 5000 });
    },
  ],
  mKakel: [
    0.3,
    'v',
    () => {
      for (let i = 0; i < 3; i++) toon(i * 0.08, 'square', 620 + (i % 2) * 260, 420, 0.06, 0.05, { lp: 2800 });
    },
  ],
  mKnor: [
    0.34,
    'v',
    () => {
      toon(0, 'sawtooth', 150, 105, 0.09, 0.1, { lp: 900, vib: [42, 90] });
      toon(0.13, 'sawtooth', 170, 95, 0.16, 0.1, { lp: 900, vib: [42, 110] });
      ruis(0, 'bandpass', 800, 500, 2, 0.28, 0.14, 0.02);
    },
  ],
  mBlaat: [
    0.5,
    'v',
    () => {
      toon(0, 'square', 470, 530, 0.08, 0.05, { lp: 2600 });
      toon(0.08, 'square', 530, 430, 0.38, 0.05, { lp: 2600, vib: [24, 85] });
    },
  ],
  mLoei: [
    0.85,
    'v',
    () => {
      toon(0, 'sawtooth', 125, 180, 0.24, 0.12, { lp: 650, aan: 0.06 });
      toon(0.24, 'sawtooth', 180, 118, 0.55, 0.12, { lp: 650, lp2: 380, vib: [5, 18] });
      toon(0, 'square', 62, 90, 0.24, 0.04, { lp: 380, aan: 0.06 });
      toon(0.24, 'square', 90, 59, 0.55, 0.04, { lp: 380 });
    },
  ],
  mKreun: [
    0.6,
    'v',
    () => {
      toon(0, 'triangle', 150, 105, 0.5, 0.2, { vib: [5, 35], aan: 0.08 });
      ruis(0.05, 'bandpass', 400, 300, 1.5, 0.4, 0.14, 0.1);
    },
  ],
  // --- Super Nintendo-stijl: korte blokgolven, snelle toonladdertjes (arp) en ruisklapjes. Voor alle bewegingen, de kerkers en de stad
  muursprong: [
    0.2,
    'v',
    () => {
      ruis(0, 'bandpass', 1500, 600, 1.4, 0.05, 0.5);
      toon(0.02, 'square', 420, 980, 0.13, 0.06, { lp: 3200 });
    },
  ],
  sprint: [
    0.24,
    'v',
    () => {
      ruis(0, 'highpass', 3200, 700, 0.8, 0.2, 0.42, 0.01);
      toon(0, 'square', 880, 440, 0.11, 0.035, { lp: 2600 });
    },
  ],
  zijsprong: [
    0.12,
    'v',
    () => {
      toon(0, 'square', 520, 720, 0.07, 0.05, { lp: 2800 });
      ruis(0, 'highpass', 2500, 0, 0.7, 0.05, 0.2);
    },
  ],
  glij: [0.36, 'v', () => ruis(0, 'bandpass', 950, 300, 1.1, 0.32, 0.5, 0.03)],
  stampVal: [0.26, '', () => toon(0, 'sawtooth', 760, 110, 0.22, 0.07, { lp: 2400, lp2: 600 })],
  stampKlap: [
    0.4,
    '',
    () => {
      toon(0, 'sine', 170, 42, 0.28, 0.5);
      ruis(0, 'lowpass', 1100, 180, 0.7, 0.2, 0.55);
      toon(0.02, 'square', 110, 55, 0.12, 0.06, { lp: 700 });
    },
  ],
  bonk: [
    0.3,
    '',
    () => {
      toon(0, 'sine', 210, 70, 0.16, 0.4);
      toon(0.01, 'square', 140, 60, 0.08, 0.07, { lp: 900 });
      ruis(0, 'lowpass', 900, 200, 0.7, 0.1, 0.4);
    },
  ],
  monsterVal: [
    0.5,
    'v',
    () => {
      toon(0, 'square', 880, 180, 0.42, 0.06, { lp: 2600 });
      toon(0.04, 'triangle', 660, 120, 0.4, 0.08);
    },
  ],
  gooi: [
    0.2,
    '',
    () => {
      ruis(0, 'bandpass', 700, 2400, 1.2, 0.16, 0.35);
      toon(0, 'triangle', 330, 520, 0.12, 0.08);
    },
  ],
  schop: [
    0.2,
    '',
    () => {
      toon(0, 'sine', 160, 90, 0.09, 0.4);
      ruis(0.01, 'lowpass', 1400, 400, 0.8, 0.06, 0.3);
    },
  ],
  puin: [
    0.8,
    'v',
    () => {
      ruis(0, 'lowpass', 1600, 220, 0.7, 0.55, 0.6);
      toon(0, 'sine', 120, 45, 0.4, 0.4);
      for (let i = 0; i < 4; i++) toon(0.08 + i * 0.09, 'square', 180 - i * 22, 60, 0.07, 0.05, { lp: 800 });
    },
  ],
  barst: [
    0.2,
    '',
    () => {
      ruis(0, 'highpass', 2200, 900, 0.9, 0.08, 0.4);
      toon(0, 'square', 240, 120, 0.06, 0.06, { lp: 1200 });
    },
  ],
  stuiter: [
    0.12,
    '',
    () => {
      toon(0, 'sine', 180, 620, 0.16, 0.3);
      toon(0.02, 'triangle', 360, 900, 0.1, 0.12);
    },
  ],
  geiser: [
    0.2,
    '',
    () => {
      ruis(0, 'bandpass', 500, 2600, 0.9, 0.5, 0.45);
      toon(0, 'sine', 90, 50, 0.3, 0.3);
    },
  ],
  windvlaag: [
    0.2,
    '',
    () => {
      ruis(0, 'bandpass', 900, 2400, 0.6, 0.6, 0.3);
    },
  ],
  wortel: [
    0.2,
    '',
    () => {
      toon(0, 'sawtooth', 70, 140, 0.25, 0.18, { lp: 500 });
      ruis(0.05, 'lowpass', 700, 300, 0.8, 0.2, 0.25);
    },
  ],
  webWeg: [
    0.1,
    '',
    () => {
      ruis(0, 'highpass', 2000, 4200, 0.7, 0.12, 0.18);
    },
  ],
  rommel: [
    0.25,
    '',
    () => {
      toon(0, 'sine', 70, 45, 0.3, 0.3);
      ruis(0, 'lowpass', 400, 200, 0.7, 0.3, 0.2);
    },
  ],
  altaar: [
    0.5,
    '',
    () => {
      toon(0, 'sine', 220, 110, 0.6, 0.25);
      toon(0.1, 'sine', 330, 660, 0.5, 0.15);
    },
  ],
  gok: [
    0.2,
    '',
    () => {
      for (let i = 0; i < 5; i++) toon(i * 0.05, 'square', 500 + ((i * 173) % 400), 300, 0.04, 0.07, { lp: 2500 });
    },
  ],
  deur: [
    0.5,
    '',
    () => {
      toon(0, 'square', 110, 70, 0.22, 0.16, { lp: 700 });
      toon(0.2, 'triangle', 392, 523, 0.2, 0.12);
    },
  ],
  reuzenvuurbal: [
    0.4,
    '',
    () => {
      toon(0, 'sawtooth', 110, 330, 0.25, 0.14, { lp: 1600 });
      ruis(0, 'lowpass', 2200, 500, 0.7, 0.2, 0.22);
    },
  ],
  sleutelval: [
    0.35,
    '',
    () => {
      toon(0, 'triangle', 880, 660, 0.12, 0.16);
      toon(0.05, 'triangle', 1320, 990, 0.1, 0.1);
      toon(0, 'sine', 160, 70, 0.1, 0.2);
    },
  ],
  maatje: [
    0.5,
    '',
    () => {
      [392, 523, 659].forEach((f, i) => toon(i * 0.08, 'triangle', f, f * 1.03, 0.16, 0.14));
    },
  ],
  maatjeSlag: [
    0.25,
    '',
    () => {
      toon(0, 'square', 260, 120, 0.07, 0.08, { lp: 1100 });
      ruis(0, 'lowpass', 1200, 400, 0.7, 0.05, 0.12);
    },
  ],
  geheim: [
    0.6,
    '',
    () => {
      [523, 659, 784, 1047].forEach((f, i) => toon(i * 0.09, 'triangle', f, f, 0.18, 0.14));
    },
  ],
  tik: [
    0.1,
    '',
    () => {
      toon(0, 'square', 1000, 1000, 0.04, 0.08, { lp: 3000 });
    },
  ],
  alarm: [
    0.5,
    '',
    () => {
      for (let i = 0; i < 3; i++) toon(i * 0.16, 'square', 660, 440, 0.14, 0.1, { lp: 2200 });
    },
  ],
  lift: [
    0.8,
    '',
    () => {
      toon(0, 'sawtooth', 80, 160, 0.6, 0.15, { lp: 900 });
      toon(0.55, 'sine', 1320, 1320, 0.5, 0.2);
      toon(0.6, 'sine', 1760, 1760, 0.5, 0.12);
    },
  ],
  draad: [
    0.3,
    '',
    () => {
      toon(0, 'sine', 1800, 700, 0.5, 0.06);
    },
  ],
  brugUit: [
    0.4,
    '',
    () => {
      for (let i = 0; i < 5; i++) toon(i * 0.07, 'square', 180 + i * 40, 160 + i * 40, 0.06, 0.09, { lp: 1500 });
    },
  ],
  piep: [
    0.3,
    '',
    () => {
      toon(0, 'square', 1400, 1900, 0.07, 0.07, { lp: 3000 });
      toon(0.08, 'square', 1700, 1200, 0.09, 0.06, { lp: 3000 });
    },
  ],
  zuig: [
    0.5,
    '',
    () => {
      toon(0, 'sine', 90, 260, 0.4, 0.18);
      ruis(0, 'bandpass', 300, 1200, 2, 0.4, 0.08);
    },
  ],
  plof: [
    0.2,
    '',
    () => {
      toon(0, 'sine', 220, 60, 0.22, 0.35);
      ruis(0, 'lowpass', 1200, 300, 0.8, 0.35, 0.3);
    },
  ],
  glas: [
    0.15,
    '',
    () => {
      toon(0, 'triangle', 2400, 1500, 0.12, 0.14);
      toon(0.03, 'triangle', 3100, 1900, 0.14, 0.1);
      ruis(0, 'highpass', 5000, 3000, 0.7, 0.18, 0.2);
    },
  ],
  botten: [
    0.2,
    '',
    () => {
      for (let i = 0; i < 4; i++) toon(i * 0.045, 'square', 700 + i * 130, 500, 0.04, 0.08, { lp: 2200 });
    },
  ],
  ratel: [
    0.3,
    '',
    () => {
      toon(0, 'square', 95, 80, 0.06, 0.07, { lp: 500 });
      toon(0.12, 'square', 105, 85, 0.06, 0.06, { lp: 500 });
    },
  ],
  nagalm: [
    0.15,
    '',
    () => {
      toon(0, 'sawtooth', 520, 140, 0.25, 0.14, { lp: 1800 });
      ruis(0, 'bandpass', 1800, 500, 0.8, 0.22, 0.2);
    },
  ],
  ontwijk: [
    0.12,
    '',
    () => {
      toon(0, 'sine', 420, 880, 0.09, 0.1);
      ruis(0, 'highpass', 2400, 5200, 0.7, 0.08, 0.1);
    },
  ],
  dekking: [
    0.15,
    '',
    () => {
      toon(0, 'triangle', 180, 90, 0.07, 0.07, { lp: 900 });
      ruis(0, 'lowpass', 1400, 600, 0.7, 0.05, 0.05);
    },
  ],
  pak: [
    0.1,
    '',
    () => {
      toon(0, 'square', mf(76), 0, 0.035, 0.05, { lp: 3500 });
      toon(0.04, 'square', mf(83), 0, 0.05, 0.05, { lp: 3500 });
    },
  ],
  klim: [
    0.16,
    '',
    () => {
      toon(0, 'triangle', mf(67), mf(72), 0.1, 0.12);
      ruis(0.02, 'lowpass', 700, 0, 0.7, 0.05, 0.2);
    },
  ],
  tegenstoot: [
    0.45,
    'e',
    () => {
      ruis(0, 'highpass', 4500, 0, 0.7, 0.04, 0.5);
      arp([84, 88, 91, 96], 'square', 0.035, 0.09, 0.055, 4200);
    },
  ],
  wachtBreek: [
    0.4,
    '',
    () => {
      toon(0, 'sawtooth', 320, 70, 0.32, 0.09, { lp: 1800, lp2: 400 });
      ruis(0, 'bandpass', 900, 300, 1.2, 0.2, 0.45);
    },
  ],
  pot: [
    0.2,
    'v',
    () => {
      ruis(0, 'highpass', 2600, 5200, 0.9, 0.09, 0.5);
      ruis(0.03, 'bandpass', 1800, 900, 2, 0.08, 0.3);
      bel(0.05, mf(91), 0.06, 0.14);
    },
  ],
  lont: [
    0.5,
    '',
    () => {
      for (let i = 0; i < 5; i++) toon(i * 0.09, 'square', 1250 + i * 120, 0, 0.03, 0.045, { lp: 4500 });
    },
  ],
  hart: [0.3, '', () => arp([76, 79, 84], 'triangle', 0.07, 0.11, 0.16)],
  rune: [
    0.6,
    'e',
    () => {
      arp([79, 84, 88, 91, 96], 'square', 0.055, 0.1, 0.045, 5000);
      bel(0.3, mf(100), 0.05, 0.3);
    },
  ],
  kamerS: [
    0.8,
    'e',
    () => {
      arp([72, 76, 79, 84, 88], 'square', 0.075, 0.1, 0.06, 4200);
      toon(0.38, 'square', mf(91), 0, 0.35, 0.06, { lp: 4200, houd: true });
      toon(0.38, 'triangle', mf(79), 0, 0.35, 0.1, { houd: true });
    },
  ],
  kamerA: [
    0.5,
    '',
    () => {
      arp([72, 76, 79], 'square', 0.08, 0.1, 0.06, 3800);
      toon(0.24, 'square', mf(84), 0, 0.2, 0.06, { lp: 3800 });
    },
  ],
  kamerB: [0.3, '', () => arp([72, 79], 'square', 0.1, 0.14, 0.055, 3400)],
  reeks: [
    0.14,
    '',
    () => {
      toon(0, 'square', mf(84), 0, 0.045, 0.05, { lp: 4500 });
      toon(0.05, 'square', mf(91), 0, 0.07, 0.05, { lp: 4500 });
    },
  ],
  golf: [
    0.4,
    '',
    () => {
      toon(0, 'square', mf(52), 0, 0.14, 0.07, { lp: 1400 });
      toon(0.16, 'square', mf(49), 0, 0.2, 0.07, { lp: 1400 });
    },
  ],
  portaal: [
    0.7,
    'e',
    () => {
      ruis(0, 'bandpass', 400, 2600, 1.6, 0.55, 0.35, 0.1);
      toon(0, 'sine', 200, 820, 0.55, 0.16, { aan: 0.1 });
      arp([72, 79, 84], 'triangle', 0.12, 0.12, 0.08);
    },
  ],
  zegen: [0.6, 'e', () => arp([60, 64, 67, 72, 76, 79, 84, 88], 'square', 0.045, 0.08, 0.055, 4200)],
  geheugen: [
    0.9,
    'e',
    () => {
      arp([69, 72, 76, 81], 'triangle', 0.14, 0.24, 0.14);
      bel(0.5, mf(88), 0.06, 0.35);
    },
  ],
  kampioen: [
    0.5,
    '',
    () => {
      toon(0, 'sawtooth', mf(45), 0, 0.18, 0.09, { lp: 900 });
      toon(0.2, 'sawtooth', mf(44), 0, 0.28, 0.09, { lp: 900 });
    },
  ],
  lavaSis: [
    0.3,
    'v',
    () => {
      ruis(0, 'highpass', 3000, 1500, 0.8, 0.26, 0.45, 0.01);
      toon(0, 'square', 300, 150, 0.1, 0.04, { lp: 1200 });
    },
  ],
  bouw: [
    0.9,
    '',
    () => {
      for (let i = 0; i < 3; i++) {
        ruis(i * 0.13, 'lowpass', 1600, 500, 0.8, 0.05, 0.5);
        toon(i * 0.13, 'sine', 190, 120, 0.06, 0.2);
      }
      arp([72, 76, 79, 84], 'square', 0.07, 0.12, 0.055, 4000, 0.45);
    },
  ],
  oogst: [
    0.25,
    'v',
    () => {
      toon(0, 'triangle', mf(72), mf(79), 0.09, 0.14);
      ruis(0, 'highpass', 1800, 0, 0.6, 0.06, 0.18);
      toon(0.1, 'triangle', mf(84), 0, 0.1, 0.1);
    },
  ],
  hak: [
    0.2,
    'v',
    () => {
      ruis(0, 'bandpass', 2300, 1400, 2.2, 0.05, 0.6);
      toon(0, 'square', mf(55), 0, 0.06, 0.07, { lp: 1800 });
      bel(0.02, mf(86), 0.04, 0.12);
    },
  ],
  visBeet: [
    0.3,
    '',
    () => {
      toon(0, 'sine', 300, 940, 0.11, 0.25);
      ruis(0.02, 'highpass', 2000, 4000, 0.7, 0.08, 0.2);
      arp([79, 84], 'triangle', 0.07, 0.1, 0.1, 0, 0.12);
    },
  ],
  visMis: [0.25, '', () => toon(0, 'sine', 420, 190, 0.2, 0.2)],
  kopen: [
    0.3,
    '',
    () => {
      toon(0, 'square', mf(83), 0, 0.06, 0.06, { lp: 5000 });
      toon(0.06, 'square', mf(88), 0, 0.08, 0.06, { lp: 5000 });
      toon(0.15, 'square', mf(95), 0, 0.12, 0.05, { lp: 5000 });
    },
  ],
  // --- boog en pijl
  boogSpan: [
    0.55,
    '',
    () => {
      // kort oplopend kraakje: trage zaagtand door een smal filter + oplopende spanning
      toon(0, 'sawtooth', 34, 92, 0.5, 0.5, { ft: 'bandpass', lp: 800, lp2: 2000, q: 7, aan: 0.03 });
      toon(0.05, 'sine', 240, 400, 0.45, 0.05, { aan: 0.3 });
    },
  ],
  pijl: [
    0.2,
    'v',
    () => {
      ruis(0, 'bandpass', 900, 4200, 2.5, 0.14, 0.5, 0.012);
      toon(0, 'triangle', 520, 190, 0.09, 0.16);
    },
  ],
  pijlGeladen: [
    0.35,
    'v',
    () => {
      // krachtiger: peeszoem, langere woesj en een fluitje
      toon(0, 'triangle', 400, 130, 0.13, 0.3);
      toon(0, 'square', 200, 130, 0.1, 0.06, { lp: 900 });
      ruis(0, 'bandpass', 700, 5500, 2, 0.26, 0.75, 0.02);
      toon(0.02, 'sine', 2600, 1100, 0.22, 0.07);
    },
  ],
  pijlRaak: [
    0.15,
    'v',
    () => {
      toon(0, 'sine', 280, 140, 0.09, 0.3);
      ruis(0, 'bandpass', 2200, 1200, 1.5, 0.05, 0.5);
      toon(0.005, 'square', 1400, 900, 0.03, 0.05);
    },
  ],
  kopschot: [
    0.5,
    'e',
    () => {
      // heldere beloningsping
      klikje(0, 0.15);
      bel(0, mf(96), 0.2, 0.3);
      bel(0.055, mf(103), 0.16, 0.42);
      toon(0, 'sine', mf(84), 0, 0.2, 0.06);
    },
  ],
  // --- zwaard en schild
  zwaard: [0.22, 'v', () => ruis(0, 'bandpass', 600, 5000, 3, 0.2, 0.7, 0.06)],
  zwaardRaak: [
    0.2,
    'v',
    () => {
      toon(0, 'square', 1250, 1250, 0.16, 0.06, { lp: 5000 });
      toon(0, 'square', 1873, 1873, 0.11, 0.045, { lp: 6000 });
      ruis(0, 'highpass', 4000, 0, 0.7, 0.05, 0.3);
      toon(0, 'sine', 240, 130, 0.09, 0.28);
    },
  ],
  blok: [
    0.25,
    'v',
    () => {
      // schild vangt een klap: doffe bons met een metalen rand
      toon(0, 'sine', 230, 130, 0.12, 0.36);
      ruis(0, 'bandpass', 2400, 1300, 1.2, 0.07, 0.4);
      toon(0, 'square', 620, 610, 0.14, 0.05, { lp: 2600 });
      toon(0, 'square', 931, 925, 0.1, 0.035, { lp: 3200 });
    },
  ],
  schild: [
    0.4,
    '',
    () => {
      toon(0, 'sine', 260, 720, 0.16, 0.24);
      toon(0.12, 'sine', 520, 1040, 0.26, 0.11, { vib: [9, 60] });
      ruis(0, 'bandpass', 700, 1400, 8, 0.3, 0.5, 0.05);
    },
  ],
  rol: [
    0.3,
    'v',
    () => {
      ruis(0, 'bandpass', 350, 1900, 1.2, 0.17, 0.6, 0.08);
      ruis(0.13, 'bandpass', 1900, 500, 1.2, 0.16, 0.4, 0.02);
    },
  ],
  // --- toverkunst en gevaar
  tover: [
    0.4,
    'e',
    () => {
      toon(0, 'triangle', 500, 1600, 0.24, 0.2, { vib: [18, 40] });
      toon(0.02, 'sine', 1000, 3200, 0.2, 0.06);
      bel(0.17, 1760, 0.1, 0.22);
    },
  ],
  vuurbal: [
    0.6,
    'v',
    () => {
      ruis(0, 'lowpass', 500, 2600, 1, 0.14, 0.5, 0.09);
      ruis(0.12, 'lowpass', 2600, 300, 1, 0.45, 0.5, 0.01);
      toon(0, 'sawtooth', 190, 100, 0.5, 0.12, { lp: 700 });
    },
  ],
  ijs: [
    0.45,
    'e',
    () => {
      bel(0, 2093, 0.12, 0.2);
      bel(0.045, 2637, 0.1, 0.2);
      bel(0.09, 3520, 0.08, 0.3);
      ruis(0, 'highpass', 7000, 0, 0.7, 0.14, 0.2);
    },
  ],
  bliksem: [
    0.45,
    'v',
    () => {
      ruis(0, 'highpass', 1500, 0, 0.7, 0.05, 0.5, 0.001);
      ruis(0.05, 'bandpass', 2800, 400, 1, 0.33, 0.5, 0.005);
      toon(0, 'sawtooth', 170, 90, 0.35, 0.12, { lp: 900 });
      ruis(0.13, 'highpass', 3000, 0, 0.7, 0.03, 0.3, 0.001);
      ruis(0.22, 'highpass', 3000, 0, 0.7, 0.03, 0.2, 0.001);
    },
  ],
  gif: [
    0.4,
    '',
    () => {
      // ziekelijk gesis met blubjes
      toon(0, 'sawtooth', 300, 180, 0.32, 0.1, { lp: 1200, q: 8, vib: [11, 90] });
      ruis(0, 'bandpass', 3000, 1800, 2, 0.3, 0.22, 0.03);
      [0.04, 0.13, 0.21].forEach((d, i) => toon(d, 'sine', 480 + i * 70, 800 + i * 90, 0.05, 0.14));
    },
  ],
  laser: [
    0.25,
    'v',
    () => {
      toon(0, 'square', 1900, 320, 0.2, 0.07, { lp: 4500 });
      toon(0, 'sine', 3800, 640, 0.18, 0.06);
    },
  ],
  lading: [
    0.65,
    '',
    () => {
      // vijand laadt op: oplopende toon die steeds sneller trilt
      toon(0, 'sawtooth', 170, 680, 0.62, 0.11, { lp: 900, lp2: 4200, aan: 0.52, vib: [24, 60] });
      toon(0, 'sine', 340, 1360, 0.62, 0.1, { aan: 0.52 });
      ruis(0, 'bandpass', 800, 5000, 3, 0.62, 0.2, 0.55);
    },
  ],
  explosie: [
    0.7,
    'v',
    () => {
      // knal in het middengebied, geen subdreun
      ruis(0, 'lowpass', 3500, 250, 0.8, 0.55, 0.9, 0.004);
      toon(0, 'sine', 260, 100, 0.22, 0.4);
      ruis(0, 'highpass', 2500, 0, 0.7, 0.06, 0.4, 0.001);
      ruis(0.2, 'bandpass', 1500, 500, 1, 0.4, 0.25, 0.05);
    },
  ],
  schokgolf: [
    0.6,
    '',
    () => {
      ruis(0, 'bandpass', 250, 2600, 0.9, 0.3, 0.6, 0.12);
      ruis(0.25, 'bandpass', 2600, 400, 0.9, 0.3, 0.4, 0.01);
      toon(0, 'sine', 320, 130, 0.45, 0.26, { vib: [13, 120] });
    },
  ],
  val: [
    0.2,
    'v',
    () => {
      // stekelval klapt: sjing en klak
      ruis(0, 'highpass', 5000, 0, 0.7, 0.07, 0.4, 0.001);
      toon(0, 'square', 2500, 1800, 0.07, 0.05);
      toon(0.03, 'sine', 320, 160, 0.06, 0.3);
      ruis(0.03, 'bandpass', 1700, 0, 2, 0.04, 0.5, 0.001);
    },
  ],
  waarschuw: [
    0.3,
    '',
    () => {
      toon(0, 'square', 880, 880, 0.09, 0.07, { lp: 3500, houd: true });
      toon(0.15, 'square', 880, 880, 0.09, 0.07, { lp: 3500, houd: true });
    },
  ],
  dempen: [
    0.8,
    '',
    () => {
      // een "stilte"-aanval: het geluid zakt weg
      toon(0, 'sawtooth', 420, 110, 0.7, 0.12, { lp: 3500, lp2: 150, aan: 0.02 });
      ruis(0, 'lowpass', 5000, 150, 0.7, 0.7, 0.3, 0.02);
      toon(0, 'sine', 300, 110, 0.75, 0.14, { aan: 0.1 });
    },
  ],
  // --- treffers
  raak: [
    0.15,
    'v',
    () => {
      toon(0, 'sine', 270, 120, 0.1, 0.34);
      ruis(0, 'bandpass', 1400, 700, 1, 0.06, 0.5);
    },
  ],
  krit: [
    0.45,
    'e',
    () => {
      toon(0, 'sine', 290, 120, 0.11, 0.36);
      ruis(0, 'bandpass', 1800, 800, 1, 0.07, 0.5);
      bel(0, 1760, 0.15, 0.3);
      bel(0.06, 2637, 0.12, 0.38);
    },
  ],
  pijn: [
    0.4,
    '',
    () => {
      toon(0, 'sawtooth', 233, 117, 0.34, 0.1, { lp: 1400 });
      toon(0, 'sawtooth', 311, 156, 0.34, 0.1, { lp: 1400 });
      ruis(0, 'bandpass', 900, 400, 1, 0.08, 0.4);
    },
  ],
  dood: [
    0.4,
    '',
    () => {
      // vrolijk plofje met een loopje omhoog
      toon(0, 'sine', 320, 900, 0.07, 0.25);
      ruis(0.05, 'bandpass', 1500, 600, 1, 0.1, 0.35);
      fan(0.08, 76, 0.07, 0.06);
      fan(0.15, 79, 0.07, 0.06);
      fan(0.22, 84, 0.14, 0.06);
    },
  ],
  spelerDood: [
    1.5,
    '',
    () => {
      // droevig loopje omlaag
      [76, 74, 72, 69].forEach((m, i) => toon(i * 0.18, 'triangle', mf(m), mf(m) * 0.97, 0.2, 0.2));
      toon(0.75, 'triangle', mf(57), mf(57) * 0.94, 0.7, 0.2, { vib: [5, 25] });
    },
  ],
  baasBrul: [
    1.0,
    '',
    () => {
      toon(0, 'sawtooth', 230, 125, 0.95, 0.2, { lp: 1900, lp2: 450, q: 3, vib: [31, 300], aan: 0.06 });
      toon(0, 'square', 172, 98, 0.95, 0.08, { lp: 800, vib: [23, 200], aan: 0.06 });
      ruis(0, 'lowpass', 1600, 400, 1, 0.9, 0.35, 0.05);
    },
  ],
  roep: [
    0.8,
    '',
    () => {
      // de baas roept hulpjes: hoornstoot, twee tonen
      toon(0, 'sawtooth', mf(64), mf(64), 0.26, 0.11, { lp: 600, lp2: 1800, q: 2, aan: 0.03, houd: true });
      toon(0.27, 'sawtooth', mf(60), mf(59.6), 0.5, 0.12, { lp: 1800, lp2: 700, q: 2, aan: 0.03, vib: [5.5, 22] });
      toon(0.27, 'sawtooth', mf(67), mf(66.6), 0.5, 0.06, { lp: 1800, lp2: 700, aan: 0.03 });
    },
  ],
  // --- beloningen
  genees: [
    1.0,
    'e',
    () => {
      akkoord(0, [60, 64, 67], 0.9, 0.03);
      [72, 76, 79, 84, 88].forEach((m, i) => bel(i * 0.08, mf(m), 0.09, 0.45));
    },
  ],
  levelOp: [
    1.3,
    'e',
    () => {
      // fanfare
      fan(0, 67, 0.09);
      fan(0.1, 72, 0.09);
      fan(0.2, 76, 0.09);
      fan(0.3, 79, 0.22);
      fan(0.55, 76, 0.08);
      fan(0.65, 84, 0.55, 0.07, { vib: [5.5, 14] });
      akkoord(0.65, [60, 64, 67], 0.6, 0.028, 0.03);
      bel(0.7, mf(91), 0.07, 0.4);
      bel(0.85, mf(96), 0.07, 0.4);
    },
  ],
  questNieuw: [
    0.8,
    'e',
    () => {
      bel(0, mf(76), 0.13, 0.35);
      bel(0.11, mf(83), 0.13, 0.35);
      bel(0.22, mf(88), 0.14, 0.55);
    },
  ],
  questKlaar: [
    1.0,
    'e',
    () => {
      fan(0, 76, 0.1);
      fan(0.12, 79, 0.1);
      fan(0.24, 88, 0.12);
      fan(0.4, 84, 0.5, 0.07, { vib: [5.5, 14] });
      akkoord(0.4, [60, 67, 72], 0.55, 0.028, 0.03);
      bel(0.4, mf(96), 0.08, 0.5);
    },
  ],
  buit: [
    0.2,
    '',
    () => {
      fan(0, 76, 0.06, 0.07);
      fan(0.065, 81, 0.12, 0.07);
    },
  ],
  buitEpisch: [
    0.9,
    'e',
    () => {
      [84, 88, 91, 96].forEach((m, i) => bel(i * 0.06, mf(m), 0.11, 0.45));
      ruis(0, 'highpass', 6500, 0, 0.7, 0.5, 0.1, 0.05);
      akkoord(0, [72, 76, 79], 0.6, 0.022);
      bel(0.3, mf(100), 0.08, 0.5);
    },
  ],
  munt: [
    0.4,
    '',
    () => {
      toon(0, 'square', mf(83), 0, 0.07, 0.065, { lp: 5000 });
      toon(0.07, 'square', mf(88), 0, 0.3, 0.065, { lp: 5000 });
    },
  ],
  koop: [
    0.5,
    '',
    () => {
      // ka-tsjing
      klikje(0, 0.25);
      toon(0, 'sine', 300, 200, 0.04, 0.2);
      klikje(0.07, 0.2);
      bel(0.1, mf(91), 0.12, 0.35);
      bel(0.1, mf(96), 0.1, 0.4);
      ruis(0.1, 'highpass', 7000, 0, 0.7, 0.25, 0.1, 0.01);
    },
  ],
  vaardigheid: [
    0.6,
    'e',
    () => {
      // skillpunt besteed: zet zich vast en licht op
      toon(0, 'sine', 330, 220, 0.07, 0.25);
      [76, 79, 84].forEach((m, i) => marimba(0.03 + i * 0.055, mf(m), 0.18, 0.3));
      bel(0.2, mf(91), 0.1, 0.4);
      ruis(0.18, 'highpass', 6000, 0, 0.7, 0.3, 0.08, 0.05);
    },
  ],
  kist: [
    0.9,
    'e',
    () => {
      toon(0, 'sawtooth', 45, 90, 0.25, 0.45, { ft: 'bandpass', lp: 600, lp2: 1400, q: 5, aan: 0.02 });
      toon(0.22, 'sine', 240, 130, 0.08, 0.25);
      [79, 84, 88, 91].forEach((m, i) => bel(0.3 + i * 0.07, mf(m), 0.1, 0.4));
    },
  ],
  drankje: [
    0.75,
    '',
    () => {
      [0, 0.1, 0.2].forEach((d, i) => toon(d, 'sine', 300 + i * 50, 520 + i * 70, 0.07, 0.24));
      bel(0.32, mf(88), 0.08, 0.4);
    },
  ],
  kristal: [
    2.2,
    'e',
    () => {
      // groot magisch moment: kristal bevrijd
      toon(0, 'sine', 131, 262, 1.5, 0.13, { aan: 0.5 });
      ruis(0, 'highpass', 1500, 9000, 0.7, 1.2, 0.12, 0.9);
      [72, 79, 84, 88, 91, 96].forEach((m, i) => bel(i * 0.13, mf(m), 0.12, 0.5));
      akkoord(0.85, [60, 67, 72, 76], 1.3, 0.03, 0.15);
      bel(0.85, mf(96), 0.13, 1.1);
      bel(1.0, mf(103), 0.08, 0.9);
      bel(1.15, mf(108), 0.06, 0.9);
    },
  ],
  kleur: [
    2.6,
    'e',
    () => {
      // groot moment: de kleur keert terug. Een akkoord bloeit open en een loopje rent omhoog
      akkoord(0, [60, 67, 74], 1.5, 0.026, 1.1);
      ruis(0, 'bandpass', 400, 6000, 1.2, 1.3, 0.2, 1.1);
      [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96].forEach((m, i) => marimba(0.25 + i * 0.085, mf(m), 0.1 + i * 0.008, 0.3));
      akkoord(1.25, [60, 64, 67, 72], 1.3, 0.034, 0.08);
      [84, 88, 91].forEach((m, i) => bel(1.25 + i * 0.02, mf(m), 0.11, 1.0));
      bel(1.6, mf(96), 0.08, 0.6);
      bel(1.8, mf(100), 0.07, 0.6);
      bel(2.0, mf(103), 0.06, 0.55);
    },
  ],
  // --- bewegen
  sprong: [0.18, 'v', () => toon(0, 'square', 290, 600, 0.15, 0.06, { lp: 2200 })],
  dubbelsprong: [
    0.3,
    'v',
    () => {
      toon(0, 'square', 440, 980, 0.14, 0.06, { lp: 3000 });
      bel(0.07, 1976, 0.05, 0.2);
    },
  ],
  land: [
    0.15,
    'v',
    () => {
      toon(0, 'sine', 240, 135, 0.1, 0.28);
      ruis(0, 'lowpass', 800, 350, 0.7, 0.07, 0.35);
    },
  ],
  stap: [
    0.06,
    'v',
    () => {
      ruis(0, 'lowpass', 1000, 450, 0.7, 0.045, 0.12, 0.002);
      toon(0, 'sine', 240, 170, 0.04, 0.05);
    },
  ],
  plons: [
    0.45,
    'v',
    () => {
      ruis(0, 'bandpass', 1800, 500, 1.2, 0.36, 0.6, 0.01);
      toon(0, 'sine', 420, 170, 0.13, 0.2);
      toon(0.18, 'sine', 700, 1300, 0.05, 0.1);
      toon(0.27, 'sine', 900, 1600, 0.04, 0.07);
    },
  ],
  zweef: [
    0.45,
    '',
    () => {
      toon(0, 'sine', 196, 330, 0.4, 0.2, { aan: 0.08, vib: [7, 35] });
      toon(0, 'triangle', 392, 660, 0.4, 0.07, { aan: 0.08 });
      ruis(0, 'bandpass', 600, 1800, 2, 0.4, 0.2, 0.15);
    },
  ],
  teleport: [
    0.9,
    'e',
    () => {
      toon(0, 'sawtooth', 180, 2400, 0.5, 0.09, { lp: 800, lp2: 6000, aan: 0.05 });
      toon(0, 'sine', 360, 4800, 0.5, 0.07, { aan: 0.05, vib: [14, 80] });
      ruis(0, 'bandpass', 500, 6000, 2, 0.5, 0.3, 0.2);
      bel(0.5, 2093, 0.12, 0.4);
    },
  ],
  // --- dingen in de wereld
  deur: [
    1.0,
    '',
    () => {
      // zware deur schuift open: schuren (in het midden, geen dreun) en een bons aan het eind
      toon(0, 'sawtooth', 44, 58, 0.85, 0.5, { ft: 'bandpass', lp: 380, lp2: 520, q: 3, aan: 0.1 });
      ruis(0, 'bandpass', 500, 800, 1.5, 0.85, 0.4, 0.15);
      toon(0.84, 'sine', 230, 120, 0.12, 0.34);
      ruis(0.84, 'lowpass', 1200, 400, 0.7, 0.08, 0.35);
    },
  ],
  hendel: [
    0.3,
    '',
    () => {
      // ratel en klik
      [0, 0.045, 0.09].forEach((d, i) => {
        klikje(d, 0.2);
        toon(d, 'square', 500 + i * 120, 0, 0.02, 0.04, { lp: 2500 });
      });
      toon(0.15, 'sine', 280, 170, 0.07, 0.3);
      ruis(0.15, 'bandpass', 1500, 0, 2, 0.05, 0.45, 0.001);
    },
  ],
  ontgrendel: [
    0.8,
    'e',
    () => {
      klikje(0, 0.3);
      toon(0, 'square', 900, 600, 0.02, 0.06);
      ruis(0.09, 'bandpass', 1800, 0, 2, 0.04, 0.6, 0.001);
      toon(0.09, 'sine', 320, 200, 0.04, 0.24);
      bel(0.2, mf(84), 0.12, 0.3);
      bel(0.29, mf(91), 0.12, 0.45);
    },
  ],
  bel: [
    1.5,
    'e',
    () => {
      bel(0, 330, 0.2, 1.4);
      toon(0, 'sine', 165, 165, 1.2, 0.09);
      toon(0, 'sine', 330 * 2.76, 0, 0.7, 0.035);
    },
  ],
  // toonsteen voor een melodiepuzzel: toon 0 = c5, elke stap precies een halve toon (gelijkzwevend), geen ontstemming
  steen: [
    0.7,
    '',
    () => {
      marimba(0, mf(72), 0.3, 0.65);
      toon(0, 'sine', mf(84), 0, 0.45, 0.05);
    },
  ],
  // --- menu en praten
  klik: [0.05, '', () => toon(0, 'square', 1100, 700, 0.03, 0.06, { lp: 3000 })],
  open: [
    0.15,
    '',
    () => {
      toon(0, 'sine', 420, 640, 0.11, 0.16);
      ruis(0, 'bandpass', 1200, 2600, 1.5, 0.1, 0.15, 0.02);
    },
  ],
  dicht: [
    0.15,
    '',
    () => {
      toon(0, 'sine', 640, 400, 0.11, 0.16);
      ruis(0, 'bandpass', 2400, 900, 1.5, 0.09, 0.15);
    },
  ],
  fout: [
    0.35,
    '',
    () => {
      toon(0, 'square', 233, 220, 0.1, 0.09, { lp: 1100 });
      toon(0.14, 'square', 185, 172, 0.17, 0.09, { lp: 1100 });
    },
  ],
  markeer: [
    0.35,
    '',
    () => {
      // Botto markeert een doelwit: twee piepjes en een vergrendelping
      toon(0, 'square', 1320, 1320, 0.04, 0.05, { lp: 4000, houd: true });
      toon(0.065, 'square', 1760, 1760, 0.04, 0.05, { lp: 4000, houd: true });
      toon(0.13, 'sine', 2217, 2217, 0.2, 0.1);
    },
  ],
  botto: [
    0.4,
    '',
    () => {
      // robot-brabbeltje: elke keer een ander rijtje piepjes
      const n = 3 + Math.floor(R() * 3);
      for (let i = 0; i < n; i++) {
        const f = 330 * Math.pow(2, kies([0, 3, 5, 7, 10, 12, 15]) / 12);
        toon(i * 0.065, 'square', f, f * (R() > 0.5 ? 1.2 : 0.85), 0.055, 0.1, { lp: 1700, q: 7 });
      }
    },
  ],
  npc: [
    0.15,
    '',
    () => {
      toon(0, 'triangle', 392 * (0.9 + R() * 0.25), 0, 0.05, 0.2);
      toon(0.07, 'triangle', 440 * (0.9 + R() * 0.25), 0, 0.06, 0.18);
    },
  ],
};

// Afregeling (gemeten met de automatische test): hoeveel harder of zachter een geluidje moet dan het gebouwd is,
// zodat alles in zijn soort ongeveer even luid is. Te hard of te zacht in het spel? Pas hier het getal aan.
const STERKTE = {
  boogSpan: 2.5,
  pijl: 1.6,
  pijlGeladen: 1.2,
  zwaard: 2,
  rol: 1.5,
  laser: 1.6,
  sprong: 1.4,
  dubbelsprong: 1.5,
  munt: 1.7,
  klik: 1.4,
  waarschuw: 1.5,
  markeer: 1.5,
  pijn: 1.5,
  tover: 1.4,
  gif: 1.4,
  teleport: 1.4,
  val: 0.85,
  questNieuw: 1.2,
  buit: 1.3,
  lading: 1.2,
  roep: 1.2,
  spelerDood: 1.2,
  genees: 1.2,
  levelOp: 1.2,
  kleur: 1.2,
  kristal: 1.2,
  buitEpisch: 1.2,
  kist: 1.2,
};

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

export function sfx(naam, opties = {}) {
  const def = Object.prototype.hasOwnProperty.call(SFX, naam) ? SFX[naam] : null;
  if (!def) {
    if (!gewaarschuwd.has(naam)) {
      gewaarschuwd.add(naam);
      console.warn('geluid.js: onbekend geluidje "' + naam + '"');
    }
    return;
  }
  if (!ctx || ctx.state !== 'running' || volume <= 0) return;
  const nu = ctx.currentTime;
  if (nu - (laatst[naam] || -1) < 0.03) return; // tien vijanden tegelijk geraakt = één klap
  laatst[naam] = nu;
  veeg(nu);
  const o = opties || {},
    v = klem(typeof o.vol === 'number' ? o.vol : 1, 0, 2),
    p = klem(+o.pan || 0, -1, 1);
  const [duur, vlag, maak] = def,
    echo = vlag.includes('e');
  if (v <= 0) return;
  sT = nu + 0.004;
  sUit = bus;
  sV = v * (STERKTE[naam] || 1);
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

// Geen muziek in deze game: deze drie bestaan alleen nog zodat de aanroepen blijven werken.
export function zetMuziek(naam) {}
export function zetGevecht(aan) {}
export function muziekBeat() {
  return (performance.now() / 1000) * 2;
} // een vaste tel van 120 per minuut

export const MUZIEK_NAMEN = [];
export const SFX_NAMEN = Object.keys(SFX);

// haakje voor tools/geluid-test.html en de automatische test: meetpunten en tellers (kost niets tijdens het spelen)
if (typeof window !== 'undefined')
  window.__geluidTest = {
    ctx: () => ctx,
    punten: () => ({ voor: eindG, na: zacht }),
    duur: naam => (SFX[naam] ? SFX[naam][0] : 0),
    tel: () => {
      const nu = ctx ? ctx.currentTime : 0;
      let klinkt = 0;
      for (const s of stemmen) if (s.t <= nu && s.eind > nu) klinkt++;
      return { stemmen: stemmen.size, klinkt, groepen: groepen.length, ...teller };
    },
  };
