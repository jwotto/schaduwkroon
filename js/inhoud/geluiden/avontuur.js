// Korte blokgolven, toonladdertjes en ruisklapjes voor bewegingen, kerkers en de stad. Uitleg over een blok staat in index.js.
import { mf, toon, ruis, arp, bel, klikje, fan, akkoord } from '../../geluid/klank.js';

export const AVONTUUR = {
  // --- het laatste gevecht en het feest erna
  instTrom: [
    0.7,
    '',
    () => {
      for (const d of [0, 0.16, 0.24]) {
        toon(d, 'sine', 150, 48, 0.3, 0.7);
        ruis(d, 'lowpass', 900, 200, 0.8, 0.1, 0.4);
      }
    },
  ],
  instBel: [
    1.4,
    'e',
    () => {
      for (const d of [0, 0.28]) {
        bel(d, mf(79), 0.34, 1);
        bel(d, mf(86), 0.14, 0.7);
      }
    },
  ],
  instTuba: [
    0.9,
    '',
    () => {
      for (const [d, n, l] of [
        [0, 43, 0.18],
        [0.2, 43, 0.12],
        [0.34, 48, 0.45],
      ])
        toon(d, 'sawtooth', mf(n), mf(n) * 0.98, l, 0.34, { lp: 900, houd: true });
    },
  ],
  instPannen: [
    0.6,
    'v',
    () => {
      for (const [i, n] of [88, 95, 83, 98].entries()) {
        bel(i * 0.07, mf(n), 0.2, 0.25);
        klikje(i * 0.07, 0.3);
      }
    },
  ],
  vuurwerk: [
    0.8,
    've',
    () => {
      toon(0, 'sine', 500, 1500, 0.22, 0.08);
      ruis(0.24, 'bandpass', 1800, 500, 0.7, 0.4, 0.5, 0.003);
    },
  ],
  fanfareGroot: [
    4.2,
    'e',
    () => {
      const wijs = [
        [0, 67],
        [0.18, 67],
        [0.36, 67],
        [0.54, 72, 0.4],
        [1, 67],
        [1.18, 72],
        [1.36, 76, 0.55],
        [2, 76],
        [2.18, 77],
        [2.36, 79, 0.4],
        [2.8, 76],
        [2.98, 74],
        [3.16, 72, 0.9],
      ];
      for (const [d, n, l = 0.15] of wijs) {
        fan(d, n, l, 0.08);
        fan(d, n - 12, l, 0.05);
      }
      for (const d of [0, 0.54, 1.08, 1.62, 2.16, 2.7, 3.16]) {
        toon(d, 'sine', 120, 50, 0.18, 0.35);
        ruis(d + 0.27, 'highpass', 5000, 0, 0.7, 0.05, 0.12);
      }
      akkoord(3.16, [48, 60, 64, 67], 0.9, 0.05);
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
};
