// Bewegen, dingen in de wereld, menu en praten. Uitleg over een blok staat in index.js.
import { mf, R, toon, ruis, bel, marimba, klikje } from '../../geluid/klank.js';
import { kies } from '../../basis.js';

export const WERELD = {
  // een eiland dat uit de diepte omhoog komt, en dan op zijn plek valt
  eilandOp: [
    1.3,
    '',
    () => {
      ruis(0, 'lowpass', 140, 900, 0.8, 1.1, 0.6, 0.3);
      toon(0, 'sine', 42, 110, 1.1, 0.5, { aan: 0.2 });
      for (const [i, n] of [48, 55, 60, 64].entries()) toon(0.2 + i * 0.2, 'triangle', mf(n), 0, 0.3, 0.08);
    },
  ],
  eilandVast: [
    0.7,
    'e',
    () => {
      toon(0, 'sine', 120, 38, 0.35, 0.7);
      ruis(0, 'lowpass', 1400, 180, 0.8, 0.25, 0.5);
      for (const [i, n] of [72, 76, 79].entries()) bel(0.04 + i * 0.06, mf(n), 0.14, 0.45);
    },
  ],
  // --- bewegen
  sprong: [0.18, 'v', () => toon(0, 'square', 290, 600, 0.15, 0.06, { lp: 2200 }), 1.4],
  dubbelsprong: [
    0.3,
    'v',
    () => {
      toon(0, 'square', 440, 980, 0.14, 0.06, { lp: 3000 });
      bel(0.07, 1976, 0.05, 0.2);
    },
    1.5,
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
    1.4,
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
  klik: [0.05, '', () => toon(0, 'square', 1100, 700, 0.03, 0.06, { lp: 3000 }), 1.4],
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
    1.5,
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
