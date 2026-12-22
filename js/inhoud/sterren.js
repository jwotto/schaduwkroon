// Sterren: na level 30 is je boom vol en kies je elke vijf levels een ster, één uit drie. Een ster mag je vaker kiezen.
// Eén blok per ster: naam, tekst, icoon, en wat hij doet, met dezelfde velden als een talent (klassen/index.js). n = hoe vaak je hem hebt.
import { stuur } from '../basis.js';

export const STERREN = {
  opstaan: { naam: 'Nog niet', icoon: 'hart', tekst: 'Eén keer per expeditie sta je vanzelf weer op.', per: { opstaan: 1 } },
  zegen: { naam: 'Gezegend', icoon: 'ster', tekst: 'Je begint elke expeditie met een zegen.', per: { zegen: 1 } },
  lading: {
    naam: 'Dubbele lading',
    icoon: 'draai',
    tekst: 'Elke kracht kun je twee keer achter elkaar gebruiken.',
    per: { lading: 1 },
    eenmalig: true,
  },
  eerste: {
    naam: 'Eerste klap',
    icoon: 'zwaard',
    tekst: 'Je eerste klap op een vijand die nog heel is, is altijd kritiek.',
    eenmalig: true,
    klap(k) {
      if (!k.o.dot && k.v.hp >= k.v.maxHp) k.krit = true;
    },
  },
  goud: {
    naam: 'Goudregen',
    icoon: 'munt',
    tekst: 'Af en toe barst een verslagen vijand open en regent het goud.',
    dood({ v }, n) {
      if (!v.def.pop && !v.def.dier && !v.hulpje && Math.random() < 0.06 * n) stuur('goudregen', v);
    },
  },
  hartjes: {
    naam: 'Hartendief',
    icoon: 'drank',
    tekst: 'Vijanden laten vaker een hartje vallen.',
    dood({ v }, n) {
      if (!v.def.pop && !v.def.dier && Math.random() < 0.08 * n) stuur('hart', v.pos);
    },
  },
  botto: { naam: 'Botto dubbelop', icoon: 'robot', tekst: 'Botto schiet er elke keer een straal bij.', per: { bottoSchoten: 1 } },
};
