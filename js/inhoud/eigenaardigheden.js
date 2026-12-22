// Eigenaardigheden: de extra regel die een missie op hoger gevaar kan krijgen, met meer beloning. Eén blok per regel: naam, tekst, en wat er anders is:
//   vijandLeven      keer het gewone leven;  extraVijanden: zoveel erbij in elke gevechtskamer
//   flessen          zoveel geneesdrankjes, wat je verder ook hebt;  geenZegens: true
//   of een moment zoals bij een talent (klassen/index.js)
export const EIGEN = {
  taai: { naam: 'Taaie rakkers', tekst: 'Vijanden hebben 40% meer leven.', vijandLeven: 1.4 },
  droog: { naam: 'Droogte', tekst: 'Je hebt maar één geneesdrankje.', flessen: 1 },
  druk: { naam: 'Druk bezocht', tekst: 'Twee vijanden extra in elke gevechtskamer.', extraVijanden: 2 },
  kaal: { naam: 'Geen zegens', tekst: 'Onderweg krijg je geen zegens.', geenZegens: true },
  broos: {
    naam: 'Glazen botten',
    tekst: 'Je krijgt 25% meer schade.',
    geslagen(k) {
      k.d *= 1.25;
    },
  },
};
