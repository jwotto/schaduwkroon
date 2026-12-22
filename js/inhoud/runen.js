// Runen: stenen die je in een vakje van een stuk uitrusting zet. Eén blok per rune: naam, tekst, en een effect of per (zie klassen/index.js).
export const RUNEN = {
  vuur: { naam: 'Vuurrune', tekst: 'Je treffers zetten vijanden in brand.', effect: 'brand' },
  gif: { naam: 'Gifrune', tekst: 'Je treffers vergiftigen.', effect: 'gif' },
  bloed: { naam: 'Bloedrune', tekst: 'Je geneest een beetje bij elke treffer.', effect: 'roof' },
  storm: { naam: 'Stormrune', tekst: 'Elke vijfde treffer slaat over.', effect: 'licht' },
  doorn: { naam: 'Doornrune', tekst: 'Wie je van dichtbij raakt krijgt een deel terug.', effect: 'doorn' },
  kracht: { naam: 'Krachtrune', tekst: '6% meer schade.', per: { schade: 0.06 } },
  leven: { naam: 'Levensrune', tekst: '8% meer leven.', per: { leven: 0.08 } },
  haast: { naam: 'Haastrune', tekst: 'Je valt 6% sneller aan.', per: { haast: 0.06 } },
  geluk: { naam: 'Geluksrune', tekst: '10% meer goud.', per: { missiegoud: 0.1 } },
};
// hoeveel vakjes heeft een stuk? Hoe zeldzamer, hoe meer
export const runeVakken = it => (!it || it.relikwie || !it.slot ? 0 : it.z >= 4 ? 3 : it.z >= 3 ? 2 : it.z >= 2 ? 1 : 0);
