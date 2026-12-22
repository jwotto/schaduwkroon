// Mantels en amuletten: stukken die een regel van het spel veranderen. Eén blok per stuk:
//   plek (mantel of amulet), naam, kl (kleur), tekst
//   effect     een naam uit EFFECTEN, of eigen velden zoals bij een talent (per, of een moment): zie klassen/index.js
import { verdoofRondom } from './zegens.js';

export const RELIKWIE = {
  zweef: {
    plek: 'mantel',
    naam: 'Zweefmantel',
    kl: '#9fd8ff',
    tekst: 'Houd springen ingedrukt in de lucht en je zweeft langzaam omlaag.',
    per: { zweven: 1 },
  },
  wind: {
    plek: 'mantel',
    naam: 'Windmantel',
    kl: '#38c789',
    tekst: 'Je kunt twee keer sprinten in de lucht.',
    per: { luchtsprint: 1 },
  },
  schim: {
    plek: 'mantel',
    naam: 'Schimmenmantel',
    kl: '#3a3550',
    tekst: 'Na ontwijken ben je een hele tel langer onkwetsbaar.',
    per: { onkwetsbaar: 1 },
  },
  veren: {
    plek: 'mantel',
    naam: 'Verenmantel',
    kl: '#fffefb',
    tekst: 'Je dubbele sprong gaat een kwart hoger en vallen in een afgrond doet geen pijn.',
    per: { dubbelsprong: 0.25, valpijn: -1 },
  },
  stekel: {
    plek: 'mantel',
    naam: 'Stekelmantel',
    kl: '#ff5757',
    tekst: 'Wie jou van dichtbij raakt, krijgt een flink deel terug.',
    effect: 'doorn',
  },
  koning: {
    plek: 'mantel',
    naam: 'Koningsmantel',
    kl: '#f2c14e',
    tekst: 'Vijanden laten de helft meer goud en grondstoffen vallen.',
    per: { goud: 0.5, stof: 0.5 },
  },
  reus: {
    plek: 'amulet',
    naam: 'Reuzenkiezel',
    kl: '#ff8a5c',
    tekst: 'Je bent een kop groter en hebt 25% meer leven, maar loopt iets trager.',
    per: { maat: 0.22, leven: 0.25, snelheid: -0.05 },
  },
  krimp: {
    plek: 'amulet',
    naam: 'Krimpsteen',
    kl: '#f9b3d5',
    tekst: 'Je bent een stuk kleiner en loopt 12% sneller. Schoten vliegen over je heen.',
    per: { maat: -0.26, raakhoogte: -0.28, snelheid: 0.12 },
  },
  spiegel: {
    plek: 'amulet',
    naam: 'Spiegelamulet',
    kl: '#c9d2e3',
    tekst: 'Een tegenstoot verdooft alle vijanden om je heen.',
    tegenstoot: verdoofRondom,
  },
  komeet: {
    plek: 'amulet',
    naam: 'Komeetsteen',
    kl: '#ff5757',
    tekst: 'Je grondstamp is de helft groter en laat een brandende plek achter.',
    per: { stamp: 0.5 },
    stamp({ sp, vuurplas }) {
      vuurplas(sp.pos.x, sp.pos.z, { r: 3.6, wind: 0.05, blijf: 4 });
    },
  },
  bloed: {
    plek: 'amulet',
    naam: 'Bloedsteen',
    kl: '#c2452e',
    tekst: 'Je geneest bij elke treffer, maar hebt 10% minder leven.',
    effect: 'roof',
    per: { leven: -0.1 },
  },
  storm: {
    plek: 'amulet',
    naam: 'Stormoog',
    kl: '#fff069',
    tekst: 'Elke vijfde treffer slaat over op vijanden in de buurt.',
    effect: 'licht',
  },
  hanger: {
    plek: 'amulet',
    naam: 'Hanger van Botto',
    kl: '#0061e0',
    tekst: 'Botto schiet 40% harder en staat twee keer zo snel weer op.',
    per: { bottoSchade: 0.4, bottoOpstaan: 1 },
  },
  klaver: {
    plek: 'amulet',
    naam: 'Klavertje Vijf',
    kl: '#38c789',
    tekst: 'Kisten geven vaker iets zeldzaams en je vindt een kwart meer goud.',
    per: { kistgeluk: 0.2, goud: 0.25 },
  },
};
