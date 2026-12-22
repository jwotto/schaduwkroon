// Sets, gewicht en vloeken: uitrusting die je speelstijl verandert.
//
// Eén set per wereld (de naam is de id van die wereld). kl en kl2: kleuren, helm en schouders: hoe hij eruitziet (uiterlijk/).
// stappen: wat je krijgt bij 2, 4 en 6 stukken, elk met een tekst en een effect of per (zie klassen/index.js).
export const SETS = {
  marken: {
    naam: 'Houthakkers',
    kl: '#38c789',
    kl2: '#fff069',
    helm: 'veer',
    schouders: 'rand',
    stappen: [
      { tekst: '8% meer leven', per: { leven: 0.08 } },
      { tekst: '10% sneller lopen', per: { snelheid: 0.1 } },
      {
        tekst: 'Ontwijken kan 30% eerder opnieuw',
        ontwijk(k) {
          if (k.soort === 'rol') k.cd *= 0.7;
        },
      },
    ],
  },
  woud: {
    naam: 'Spinnenzijde',
    kl: '#f9b3d5',
    kl2: '#fffefb',
    helm: 'kap',
    schouders: 'rand',
    stappen: [
      { tekst: '8% meer kans op kritiek', per: { krit: 8 } },
      { tekst: 'Je treffers vergiftigen', effect: 'gif' },
      { tekst: 'Je kunt drie keer springen', effect: 'driesprong' },
    ],
  },
  berg: {
    naam: 'Orkenijzer',
    kl: '#8d93a6',
    kl2: '#ff5757',
    helm: 'hoorn',
    schouders: 'stekel',
    stappen: [
      { tekst: '15% meer pantser', per: { pantser: 0.15 } },
      { tekst: 'Wie je van dichtbij raakt krijgt een deel terug', effect: 'doorn' },
      { tekst: '20% meer schade', per: { schade: 0.2 } },
    ],
  },
  zand: {
    naam: 'Faraogoud',
    kl: '#fff069',
    kl2: '#0061e0',
    helm: 'kroon',
    schouders: 'rand',
    stappen: [
      { tekst: '15% meer goud', per: { missiegoud: 0.15 } },
      { tekst: 'Elke vijfde treffer slaat over', effect: 'licht' },
      { tekst: 'Je valt 15% sneller aan', per: { haast: 0.15 } },
    ],
  },
  schaduw: {
    naam: 'Schaduwstaal',
    kl: '#3a3550',
    kl2: '#ff5757',
    helm: 'vleugel',
    schouders: 'stekel',
    stappen: [
      { tekst: '8% meer schade', per: { schade: 0.08 } },
      { tekst: 'Je geneest een beetje bij elke treffer', effect: 'roof' },
      { tekst: '25% meer schade', per: { schade: 0.25 } },
    ],
  },
};
// licht of zwaar: pantser is keer het gewone pantser van het stuk, de rest geldt per stuk dat je draagt
export const GEWICHT = {
  licht: { naam: 'Licht', voor: 'Lichte ', tekst: 'minder pantser, je loopt sneller', pantser: 0.7, per: { snelheid: 0.015 } },
  zwaar: {
    naam: 'Zwaar',
    voor: 'Zware ',
    tekst: 'meer pantser en verdediging, je loopt trager',
    pantser: 1.35,
    per: { snelheid: -0.015 },
    blok(k, n) {
      k.kost *= 1 - 0.04 * n;
    },
  },
};
export const VLOEK = {
  broos: {
    tekst: 'Vervloekt: je krijgt 15% meer schade.',
    geslagen(k, n) {
      k.d *= 1 + 0.15 * n;
    },
  },
  dorst: { tekst: 'Vervloekt: een geneesdrankje minder op expeditie.', per: { flessen: -1 } },
  traag: { tekst: 'Vervloekt: je loopt 6% trager.', per: { snelheid: -0.06 } },
};
