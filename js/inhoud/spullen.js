// Spullen uit je tas die je gebruikt, en de rommel die monsters laten vallen.

// spullen die je gebruikt: genees (deel van je leven), buff met duur, punt, of een eigen gebruik(it) dat ook zelf uitTas(it) doet
export const SPUL = {
  drank1: { naam: 'Geneesdrankje', tekst: 'Geneest 40% van je leven.', prijs: 12, genees: 0.4, icoon: 'drank', kl: '#ff5757' },
  drank2: {
    naam: 'Sterk geneesdrankje',
    tekst: 'Geneest 60% van je leven.',
    prijs: 40,
    genees: 0.6,
    icoon: 'drank',
    kl: '#ff5757',
  },
  drank3: {
    naam: 'Reuzen-geneesdrank',
    tekst: 'Geneest 85% van je leven.',
    prijs: 110,
    genees: 0.85,
    icoon: 'drank',
    kl: '#ff5757',
  },
  vuurolie: {
    naam: 'Vuurolie',
    tekst: '5 minuten lang 15% meer schade.',
    prijs: 45,
    buff: { schade: 0.15 },
    duur: 300,
    icoon: 'fles',
    kl: '#ff9a3c',
  },
  steenhuid: {
    naam: 'Steenhuid-elixer',
    tekst: '5 minuten lang 20% minder schade.',
    prijs: 45,
    buff: { taai: 0.2 },
    duur: 300,
    icoon: 'fles',
    kl: '#8d93a6',
  },
  snelsap: {
    naam: 'Hazensap',
    tekst: '5 minuten lang 15% sneller lopen.',
    prijs: 35,
    buff: { snel: 0.15 },
    duur: 300,
    icoon: 'fles',
    kl: '#38c789',
  },
  rol: {
    naam: 'Rol der Wijsheid',
    tekst: 'Geeft één extra vaardigheidspunt.',
    prijs: 0,
    punt: true,
    icoon: 'rol',
    kl: '#f9b3d5',
  },
};
// rommel die vijanden laten vallen (alleen om te verkopen)
export const ROMMEL = {
  dier: ['Wolventand', 'Ruige pels', 'Stuk gewei', 'Scherpe klauw'],
  goblin: ['Goblin-oorbel', 'Gestolen lepel', 'Roestig mes', 'Stinkende buidel'],
  mens: ['Vals muntje', 'Dobbelsteen', 'Gestolen ring'],
  spin: ['Spinnenpoot', 'Kluwen zijde', 'Gifklier'],
  plant: ['Knoestige tak', 'Hars', 'Eikel'],
  ork: ['Orkentand', 'Oorlogstrommeltje', 'Botte bijl'],
  steen: ['Glimmende kiezel', 'Brok erts'],
  ondood: ['Oud bot', 'Stoffig zwachtel', 'Gebarsten schedel'],
  magie: ['Gloeiende as', 'Schimmenstof', 'Vonkje in een fles'],
  slijm: ['Klodder slijm'],
  elite: ['Zware goudklomp'],
  baas: ['Trofee'],
};
