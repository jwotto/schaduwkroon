// Runen: stenen die je in een vakje van je uitrusting zet.

// ------------------------------------------------------------------ runen: stenen die je in een vakje van een stuk uitrusting zet. [naam, wat het doet, effect]
export const RUNEN = {
  vuur: ['Vuurrune', 'Je treffers zetten vijanden in brand.', 'brand'],
  gif: ['Gifrune', 'Je treffers vergiftigen.', 'gif'],
  bloed: ['Bloedrune', 'Je geneest een beetje bij elke treffer.', 'roof'],
  storm: ['Stormrune', 'Elke vijfde treffer slaat over.', 'licht'],
  doorn: ['Doornrune', 'Wie je van dichtbij raakt krijgt een deel terug.', 'doorn'],
  kracht: ['Krachtrune', '6% meer schade.'],
  leven: ['Levensrune', '8% meer leven.'],
  haast: ['Haastrune', 'Je valt 6% sneller aan.'],
  geluk: ['Geluksrune', '10% meer goud.'],
};
// hoeveel vakjes heeft een stuk? Hoe zeldzamer, hoe meer
export const runeVakken = it => (!it || it.relikwie || !it.slot ? 0 : it.z >= 4 ? 3 : it.z >= 3 ? 2 : it.z >= 2 ? 1 : 0);
