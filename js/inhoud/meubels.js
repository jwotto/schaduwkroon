// Meubels voor je huis. Eén blok per meubel: naam, tekst, huis (vanaf welk huisniveau), prijs, en wat het doet met per (zie klassen/index.js).
// Een waarde in per mag ook een functie van de spelstand zijn.
export const MEUBELS = {
  bed: { naam: 'Hemelbed', tekst: '4% meer ervaring.', huis: 1, prijs: { goud: 120, hout: 15, zijde: 6 }, per: { xp: 0.04 } },
  kachel: { naam: 'Kachel', tekst: '3% meer leven.', huis: 1, prijs: { goud: 150, steen: 20, ijzer: 6 }, per: { leven: 0.03 } },
  // de kleedkamer gaat open als je hem hebt (ui/schermen/huis.js)
  kast: {
    naam: 'Kleedkast',
    tekst: 'Opent de kleedkamer: draag wat sterk is, zie eruit zoals je wilt.',
    huis: 2,
    prijs: { goud: 200, hout: 25 },
  },
  plant: {
    naam: 'Kamerplant',
    tekst: '5% meer grondstoffen.',
    huis: 2,
    prijs: { goud: 180, hout: 10, glas: 6 },
    per: { stof: 0.05 },
  },
  tapijt: {
    naam: 'Tapijt van Spinnenzijde',
    tekst: '2% sneller lopen.',
    huis: 3,
    prijs: { goud: 320, zijde: 30 },
    per: { snelheid: 0.02 },
  },
  plank: {
    naam: 'Trofeeënplank',
    tekst: 'Elke baas die je hebt verslagen geeft 3% meer schade.',
    huis: 3,
    prijs: { goud: 400, hout: 30, ijzer: 15 },
    per: { schade: S => 0.03 * [0, 1, 2, 3, 4].filter(i => S.vlaggen['baasweg_' + i]).length },
  },
  kroonluchter: {
    naam: 'Kroonluchter',
    tekst: 'Je begint elke expeditie met een geneesdrankje extra.',
    huis: 4,
    prijs: { goud: 700, glas: 30, kristal: 4 },
    per: { flessen: 1 },
  },
  standbeeld: {
    naam: 'Standbeeld van Jezelf',
    tekst: 'Doet niets. Staat wel heel goed.',
    huis: 5,
    prijs: { goud: 1500, steen: 80, kristal: 8 },
  },
};
