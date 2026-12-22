// Beloningen: buit, levels, missies. Uitleg over een blok staat in index.js.
import { mf, toon, ruis, bel, marimba, akkoord, fan, klikje } from '../../geluid/klank.js';

export const BELONINGEN = {
  // --- beloningen
  genees: [
    1.0,
    'e',
    () => {
      akkoord(0, [60, 64, 67], 0.9, 0.03);
      [72, 76, 79, 84, 88].forEach((m, i) => bel(i * 0.08, mf(m), 0.09, 0.45));
    },
    1.2,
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
    1.2,
  ],
  questNieuw: [
    0.8,
    'e',
    () => {
      bel(0, mf(76), 0.13, 0.35);
      bel(0.11, mf(83), 0.13, 0.35);
      bel(0.22, mf(88), 0.14, 0.55);
    },
    1.2,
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
    1.3,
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
    1.2,
  ],
  munt: [
    0.4,
    '',
    () => {
      toon(0, 'square', mf(83), 0, 0.07, 0.065, { lp: 5000 });
      toon(0.07, 'square', mf(88), 0, 0.3, 0.065, { lp: 5000 });
    },
    1.7,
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
    1.2,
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
    1.2,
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
    1.2,
  ],
};
