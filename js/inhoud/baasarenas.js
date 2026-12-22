// Hoe de laatste kamer eruitziet bij elke baas en elke handlanger: vallen (dingen), lavapoelen en wat er staat.
//   breuk()   mag: stukken vloer (de arena is 13 bij 13 tegels) die wegzakken als de baas bozer wordt, [i, j, breed, diep, fase]. Zet daar niets op

import { hoeken } from '../expeditie/tegels.js';

export const BAASARENA = {
  // Snagga: een rommelhol vol kruitvaten, struikeldraad en rollende wijnvaten. Geen verhoging om op te schuilen
  goblinbaas: {
    breuk: () => [
      [7, 4, 3, 1, 1],
      [7, 8, 3, 1, 1],
      [2, 4, 2, 1, 2],
      [2, 8, 2, 1, 2],
    ],
    dingen: (w, h, mid) => [
      ['wijnvat', mid, 3, { langs: true }],
      ['wijnvat', mid, h - 4, { langs: true }],
      ['struikeldraad', 4, mid],
      ['struikeldraad', mid, mid + 2],
      ['struikeldraad', mid, mid - 2],
    ],
    bouw(k, c, w, h, mid) {
      for (const [i, j] of [...hoeken(w, h, 3), [5, mid - 2], [5, mid + 2], [mid + 1, 2], [mid + 1, h - 3]]) k.pot(i, j, true);
      for (const [i, j] of [
        [3, 2],
        [3, h - 3],
      ])
        k.pot(i, j, false);
      for (const [i, j] of [[mid, mid]]) k.zuil(i, j);
    },
  },
  // Yssa: een web. Kleverige draden over de hele vloer, sporenbollen, en kleine spinnen die uit de hoeken komen
  spinnenkoningin: {
    breuk: () => [
      [6, 4, 3, 1, 1],
      [6, 8, 3, 1, 1],
      [9, 4, 2, 1, 2],
      [9, 8, 2, 1, 2],
    ],
    dingen: (w, h, mid) => [
      ['web', mid, mid],
      ['web', 4, 3],
      ['web', 4, h - 4],
      ['web', w - 5, 3],
      ['web', w - 5, h - 4],
      ['web', mid - 1, 2],
      ['web', mid - 1, h - 3],
      ['sporen', 3, mid],
      ['sporen', mid + 2, mid - 3],
      ['sporen', mid + 2, mid + 3],
    ],
    bouw(k, c, w, h, mid) {
      for (const [i, j] of [
        [mid - 2, mid - 2],
        [mid - 2, mid + 2],
      ])
        k.zuil(i, j);
      for (const [i, j] of hoeken(w, h, 2)) k.vijand('spin', i, j, { hulpje: true });
    },
  },
  // Gorruk: een smederij. Mijnkarren denderen dwars door de arena en hamers slaan op de vloer, lava in de hoeken
  orkbaas: {
    breuk: () => [
      [5, 4, 1, 2, 1],
      [5, 7, 1, 2, 1],
      [7, 4, 1, 2, 2],
      [7, 7, 1, 2, 2],
    ],
    poelen: true,
    dingen: (w, h, mid) => [
      ['mijnkar', 4, mid, { langs: false }],
      ['mijnkar', mid, mid, { langs: false }],
      ['mijnkar', w - 5, mid, { langs: false }],
      ['hamer', mid - 2, 3],
      ['hamer', mid - 2, h - 4],
      ['hamer', mid + 2, mid],
    ],
    bouw(k, c, w, h, mid) {
      for (const [i, j] of [
        [mid - 3, mid],
        [mid + 3, 3],
        [mid + 3, h - 4],
      ])
        k.pot(i, j, true);
      k.plat(2, mid, 1.4, 1, 1, { rand: true });
    },
  },
  // Khepra: een tempelzaal. Een kring van zuilen om achter te schuilen voor zijn vloeken, drukplaten ertussen
  farao: {
    breuk: () => [
      [5, 4, 1, 2, 1],
      [5, 7, 1, 2, 1],
      [8, 4, 1, 2, 2],
      [8, 7, 1, 2, 2],
    ],
    dingen: (w, h, mid) => [
      ['drukplaat', mid, mid],
      ['drukplaat', mid - 3, mid],
      ['drukplaat', mid + 1, mid - 3],
      ['drukplaat', mid + 1, mid + 3],
      ['drukplaat', 3, 3],
      ['drukplaat', 3, h - 4],
    ],
    bouw(k, c, w, h, mid) {
      for (let a = 0; a < 8; a++) {
        const hk = (a / 8) * Math.PI * 2 + Math.PI / 8;
        k.zuil(Math.round(mid + Math.cos(hk) * 4.2), Math.round(mid + Math.sin(hk) * 4.2));
      }
      for (const [i, j] of [
        [2, 2],
        [2, h - 3],
      ])
        k.pot(i, j, false);
    },
  },
  // Koning Brombeer: zijn slaapkamer, vandaar het donker. Schaduwvuur slaat uit de vloer, kristallen geven dekking, een troon achterin
  brombeer: {
    breuk: () => [
      [6, 4, 2, 1, 1],
      [6, 8, 2, 1, 1],
      [2, 4, 2, 1, 2],
      [2, 8, 2, 1, 2],
    ],
    dingen: (w, h, mid) => [
      ['schaduwvuur', mid, mid],
      ['schaduwvuur', mid - 3, 3],
      ['schaduwvuur', mid - 3, h - 4],
      ['schaduwvuur', mid + 2, 4],
      ['schaduwvuur', mid + 2, h - 5],
      ['kristal', 4, mid - 2],
      ['kristal', 4, mid + 2],
      ['kristal', mid, 2],
      ['kristal', mid, h - 3],
    ],
    bouw(k, c, w, h, mid) {
      k.plat(w - 3, mid, 1.2, 1, 3, { rand: true });
      for (const [i, j] of [
        [mid - 1, mid - 3],
        [mid - 1, mid + 3],
      ])
        k.zuil(i, j);
      for (const [i, j] of [
        [w - 3, 2],
        [w - 3, h - 3],
      ])
        k.stekel(i, j, c.r() * 3);
    },
  },
  // Vuurtand: een krater. Lava in de hoeken, geisers op de vloer en een rots in het midden om vanaf te springen
  draak: {
    poelen: true,
    dingen: (w, h, mid) => [
      ['geiser', mid - 2, 3],
      ['geiser', mid - 2, h - 4],
      ['geiser', mid + 2, mid - 2],
      ['geiser', mid + 2, mid + 2],
      ['geiser', 3, mid],
    ],
    bouw(k, c, w, h, mid) {
      for (const [i, j] of hoeken(w, h, 4)) k.zuil(i, j);
      k.plat(mid, mid, 1.4, 1, 1, { rand: true });
      for (const [i, j] of [
        [5, 3],
        [5, h - 4],
      ])
        k.pot(i, j, true);
    },
  },

  // ---- de handlangers van Koning Brombeer
  // Karel: een open plek vol omgezaagde stammen die blijven rollen
  kaalslag: {
    dingen: (w, h, mid) => [
      ['wijnvat', mid - 2, mid, { langs: false }],
      ['wijnvat', mid + 2, mid, { langs: false }],
      ['struikeldraad', 4, 3],
      ['struikeldraad', 4, h - 4],
    ],
    bouw(k, c, w, h, mid) {
      for (const [i, j] of [
        [mid, 3],
        [mid, h - 4],
      ])
        k.zuil(i, j);
      for (const [i, j] of hoeken(w, h, 2)) k.pot(i, j, false);
    },
  },
  // Moeder Mompel: haar keuken. Overal dampt het
  mompel: {
    dingen: (w, h, mid) => [
      ['sporen', mid, mid],
      ['sporen', 4, 3],
      ['sporen', 4, h - 4],
      ['zwam', mid, 2],
      ['zwam', mid, h - 3],
      ['modder', mid + 3, mid - 3],
      ['modder', mid + 3, mid + 3],
    ],
    bouw(k, c, w, h, mid) {
      for (const [i, j] of [
        [mid - 2, mid - 3],
        [mid - 2, mid + 3],
      ])
        k.zuil(i, j);
      for (const [i, j] of hoeken(w, h, 2)) k.pot(i, j, false);
    },
  },
  // Baas Blaasbalg: zijn ketelhuis. Stoom uit de vloer en hamers die nooit pauze hebben
  blaasbalg: {
    poelen: true,
    dingen: (w, h, mid) => [
      ['hamer', mid, mid],
      ['geiser', mid - 3, mid],
      ['geiser', mid, 2],
      ['geiser', mid, h - 3],
      ['geiser', mid + 2, mid - 3],
      ['geiser', mid + 2, mid + 3],
    ],
    bouw(k, c, w, h, mid) {
      for (const [i, j] of [
        [mid - 2, mid - 3],
        [mid - 2, mid + 3],
      ])
        k.pot(i, j, true);
    },
  },
  // Graaf Zandloper: een rond uurwerk met zuilen op de hele uren
  zandloper: {
    dingen: (w, h, mid) => [
      ['drukplaat', mid, mid],
      ['drukplaat', 3, mid],
      ['drukplaat', mid, 2],
      ['drukplaat', mid, h - 3],
    ],
    bouw(k, c, w, h, mid) {
      for (const [i, j] of hoeken(w, h, 3)) k.zuil(i, j);
      for (const [i, j] of hoeken(w, h, 2)) k.pot(i, j, false);
    },
  },
  // Notaris Nacht: een archief waar het licht het niet doet
  notaris: {
    dingen: (w, h, mid) => [
      ['schaduwvuur', mid, mid],
      ['schaduwvuur', 4, 3],
      ['schaduwvuur', 4, h - 4],
      ['kristal', mid, 3],
      ['kristal', mid, h - 4],
    ],
    bouw(k, c, w, h, mid) {
      for (const [i, j] of [
        [mid - 3, mid - 2],
        [mid - 3, mid + 2],
        [mid + 2, mid - 3],
        [mid + 2, mid + 3],
      ])
        k.zuil(i, j);
    },
  },

  // het laatste gevecht: de rug van Dobber, met instrumenten op de hoeken en de hele stad langs de kant
  brombeerWakker: {
    dingen: () => [],
    bouw(k) {
      k.instrument(3, 3, 'trom');
      k.instrument(9, 3, 'bel');
      k.instrument(3, 9, 'tuba');
      k.instrument(9, 9, 'pannen');
      k.publiek([
        [4.2, 0.55],
        [6, 0.55],
        [7.8, 0.55],
        [4.2, 11.45],
        [6, 11.45],
        [7.8, 11.45],
        [11.45, 4.2],
        [11.45, 7.8],
        [5.1, 0.55],
        [6.9, 0.55],
        [5.1, 11.45],
        [6.9, 11.45],
      ]);
    },
  },
};
