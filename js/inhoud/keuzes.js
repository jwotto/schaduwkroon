// De eilanden waar je op een kruispunt uit kiest: er komen er twee boven, jij kiest er één, de andere zakt weer weg. Eén blok per keuze:
//   naam, tekst    op het bordje bij het kruispunt
//   plaatje, kl    wat er op het kleine eilandje staat dat je lokt, en de kleur ervan
//   maak(c)        mag: vult de kamer aan (soort, slot, teken ...). De maat ligt vast: 11 bij 9 tegels, ingang en uitgang in het midden
//   bouw(k, c)     richt de kamer in

const gevecht = (k, c, n, wie) => {
  for (let a = 0; a < n; a++) k.vijand(wie(a), c.ri(4, 8), c.ri(1, 7));
};
export const KEUZES = {
  zwaar: {
    naam: 'Het zware gevecht',
    tekst: 'Veel monsters en een hele grote. Er staat wel een prachtige kist.',
    plaatje: 'kist',
    kl: 0xff5757,
    maak: () => ({ soort: 'gevecht', slot: true }),
    bouw(k, c) {
      k.zuil(4, 2);
      k.zuil(4, 6);
      k.kist(9, 4, 0, Math.min(4, 3 + (c.gevaar >= 5 ? 1 : 0)));
      k.vijand(c.W.elite, 7, 4, { schaal: 1.1 });
      gevecht(k, c, 3 + Math.ceil(Math.min(8, c.gevaar) * 0.6), a => c.rk(a % 3 ? c.W.zwak : c.W.sterk));
      for (const j of [1, 7]) k.pot(6, j, true);
    },
  },
  rustig: {
    naam: 'De rustige route',
    tekst: 'Een kampvuur en een handelaar. Niemand die iets van je wil, behalve goud.',
    plaatje: 'vuur',
    kl: 0x38c789,
    maak: () => ({ soort: 'rust' }),
    bouw(k, c) {
      k.kampvuur(5, 4);
      k.kraam(7, 2);
      for (let a = c.ri(2, 4); a > 0; a--) k.pot(c.ri(3, 8), c.rk([1, 7]), false);
    },
  },
  voorraad: {
    naam: 'De voorraadschuur',
    tekst: 'Kratten vol grondstoffen, met stekels ertussen. Kijk waar je loopt.',
    plaatje: 'decor_kratten',
    kl: 0xf2c14e,
    maak: () => ({ soort: 'schat' }),
    bouw(k, c) {
      for (const [i, j] of [
        [3, 2],
        [5, 6],
        [7, 2],
        [8, 6],
      ])
        k.stofKrat(i, j);
      for (const [i, j] of [
        [4, 2],
        [4, 6],
        [6, 2],
        [7, 6],
        [5, 4],
        [8, 3],
      ])
        k.stekel(i, j, c.r() * 3);
      for (let a = 0; a < 4; a++) k.raap(c.rk(['stof', 'hout', 'steen', 'goud']), 14 + a * 6, c.rk([6, 30]), 0.1);
    },
  },
  gok: {
    naam: 'Het gokhol',
    tekst: 'Drie gokkisten en geen toezicht. Botto heeft hier een slecht gevoel over.',
    plaatje: 'gokkist',
    kl: 0x9a6bff,
    maak: () => ({ soort: 'schat' }),
    bouw(k, c) {
      for (const [i, j] of [
        [4, 2],
        [6, 6],
        [8, 2],
      ])
        k.gokkist(i, j);
      for (let a = 0; a < 5; a++) k.pot(c.ri(3, 8), c.rk([1, 7]), a > 3);
    },
  },
  heiligdom: {
    naam: 'Het bewaakte heiligdom',
    tekst: 'Een altaar met een zegen. De bewakers zijn het er niet mee eens.',
    plaatje: 'altaar',
    kl: 0xf9b3d5,
    maak: () => ({ soort: 'gevecht', slot: true }),
    bouw(k, c) {
      for (const [i, j] of [
        [3, 2],
        [3, 6],
        [7, 2],
        [7, 6],
      ])
        k.zuil(i, j);
      k.altaar(9, 4);
      gevecht(k, c, 2 + Math.ceil(Math.min(8, c.gevaar) * 0.5), a => c.rk(a % 2 ? c.W.schut : c.W.zwak));
    },
  },
};
// de kamer die hoort bij een gemaakte keuze
export const keuzeKamer = (c, id) => {
  const o = KEUZES[id];
  return { ...KEUZEMAAT, ...o.maak(c), bouw: k => o.bouw(k, c) };
};
export const KEUZEMAAT = { w: 11, h: 9, rIn: 4, rOut: 4, uitY: 0, hoek: 2 };
