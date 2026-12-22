// Stemmen: het gebabbel van dorpelingen en de geluiden van monsters. Uitleg over een blok staat in index.js.
import { mf, toon, ruis } from '../../geluid/klank.js';

export const STEMMEN = {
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
};
