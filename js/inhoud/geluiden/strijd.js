// Vechten: boog, zwaard, toverkunst, gevaar en treffers. Uitleg over een blok staat in index.js.
import { mf, toon, ruis, bel, fan, klikje, akkoord } from '../../geluid/klank.js';

export const STRIJD = {
  // --- de klappers uit de skilltrees: elke klapper zijn eigen geluid
  kaats: [
    0.3,
    'ev',
    () => {
      toon(0, 'triangle', 700, 1500, 0.07, 0.25);
      bel(0.03, mf(91), 0.16, 0.2);
    },
  ],
  groet: [
    0.35,
    'v',
    () => {
      for (const i of [0, 1, 2]) {
        ruis(i * 0.05, 'bandpass', 1200 + i * 500, 4500, 2.5, 0.12, 0.45, 0.01);
        toon(i * 0.05, 'triangle', mf(72 + i * 4), mf(60 + i * 4), 0.09, 0.16);
      }
    },
  ],
  koorts: [
    0.6,
    'e',
    () => {
      // een hartslag die op hol slaat
      for (const [i, d] of [0, 0.12, 0.3, 0.38].entries()) toon(d, 'sine', 95 + i * 12, 55, 0.11, 0.5);
      toon(0.1, 'sawtooth', 220, 660, 0.4, 0.07, { lp: 1600 });
    },
  ],
  nagalm: [
    0.8,
    'e',
    () => {
      toon(0, 'sawtooth', 520, 90, 0.4, 0.2, { lp: 1800 });
      ruis(0, 'bandpass', 2200, 300, 0.8, 0.4, 0.35);
      bel(0.02, mf(55), 0.3, 0.7);
      bel(0.05, mf(62), 0.18, 0.6);
    },
  ],
  levendeMuur: [
    0.7,
    'e',
    () => {
      toon(0, 'sine', 130, 48, 0.35, 0.6);
      ruis(0, 'lowpass', 900, 200, 0.8, 0.25, 0.5);
      for (const [i, n] of [60, 67, 72].entries()) bel(0.05 + i * 0.05, mf(n), 0.16, 0.5);
    },
  ],
  bloedbad: [
    0.6,
    'v',
    () => {
      toon(0, 'sine', 190, 40, 0.3, 0.6);
      ruis(0, 'lowpass', 1800, 160, 0.9, 0.32, 0.6);
      toon(0.02, 'sawtooth', 90, 45, 0.25, 0.16, { lp: 700 });
    },
  ],
  kettingbrand: [
    0.6,
    'v',
    () => {
      ruis(0, 'bandpass', 500, 2600, 0.8, 0.4, 0.55, 0.05);
      toon(0, 'sine', 240, 60, 0.26, 0.45);
      toon(0.06, 'triangle', mf(64), mf(76), 0.22, 0.12);
    },
  ],
  scherven: [
    0.45,
    'ev',
    () => {
      for (const [i, n] of [98, 103, 95, 107].entries()) bel(i * 0.03, mf(n), 0.1, 0.2);
      ruis(0, 'highpass', 4200, 7000, 0.8, 0.14, 0.25);
    },
  ],
  bliksemspoor: [
    0.6,
    'e',
    () => {
      ruis(0, 'highpass', 1500, 6000, 0.8, 0.16, 0.5, 0.002);
      toon(0, 'square', 1400, 120, 0.22, 0.14, { lp: 3200 });
      for (const d of [0.09, 0.15, 0.24]) ruis(d, 'bandpass', 3200, 1800, 2, 0.05, 0.35);
    },
  ],
  koepel: [
    0.8,
    'e',
    () => {
      toon(0, 'sine', 110, 330, 0.5, 0.3);
      akkoord(0.08, [60, 67, 74], 0.6, 0.07);
      ruis(0, 'bandpass', 300, 1400, 1.2, 0.35, 0.25, 0.1);
    },
  ],
  opwekken: [
    1.4,
    'e',
    () => {
      toon(0, 'sine', 130, 523, 0.5, 0.25);
      for (const [i, n] of [60, 64, 67, 72, 76, 79].entries()) bel(0.15 + i * 0.08, mf(n), 0.18, 0.6);
      akkoord(0.6, [72, 76, 79], 0.7, 0.08);
    },
  ],
  overuren: [
    0.4,
    'v',
    () => {
      for (const [i, n] of [72, 79, 76, 84].entries()) fan(i * 0.055, n, 0.05, 0.1);
      ruis(0.2, 'bandpass', 900, 3000, 2, 0.12, 0.25);
    },
  ],
  // --- monsters die reageren op hoe je vecht (inhoud/reacties.js)
  schildOpen: [
    0.4,
    '',
    () => {
      toon(0, 'triangle', 190, 70, 0.22, 0.4);
      ruis(0, 'bandpass', 900, 300, 1.2, 0.16, 0.5);
      bel(0.05, mf(79), 0.14, 0.25);
    },
  ],
  spiegel: [
    0.35,
    'ev',
    () => {
      bel(0, mf(100), 0.12, 0.22);
      toon(0, 'sine', 2600, 3800, 0.08, 0.06);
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
    2.5,
  ],
  pijl: [
    0.2,
    'v',
    () => {
      ruis(0, 'bandpass', 900, 4200, 2.5, 0.14, 0.5, 0.012);
      toon(0, 'triangle', 520, 190, 0.09, 0.16);
    },
    1.6,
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
    1.2,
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
  zwaard: [0.22, 'v', () => ruis(0, 'bandpass', 600, 5000, 3, 0.2, 0.7, 0.06), 2],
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
    1.5,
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
    1.4,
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
    1.4,
  ],
  laser: [
    0.25,
    'v',
    () => {
      toon(0, 'square', 1900, 320, 0.2, 0.07, { lp: 4500 });
      toon(0, 'sine', 3800, 640, 0.18, 0.06);
    },
    1.6,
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
    1.2,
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
    0.85,
  ],
  waarschuw: [
    0.3,
    '',
    () => {
      toon(0, 'square', 880, 880, 0.09, 0.07, { lp: 3500, houd: true });
      toon(0.15, 'square', 880, 880, 0.09, 0.07, { lp: 3500, houd: true });
    },
    1.5,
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
    1.5,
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
    1.2,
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
    1.2,
  ],
};
