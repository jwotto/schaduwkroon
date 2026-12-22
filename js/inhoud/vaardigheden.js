// Naam, icoon, kosten en uitleg van elke kracht. Wat een kracht doet staat onder dezelfde naam in krachten.js.

// vaardigheden: kost = bron, cd = seconden wachten
export const VAARDIG = {
  slinger: { naam: 'Slinger', icoon: 'pijl', tekst: 'Een steen uit je slinger. Niet hard, wel ver.' },
  klassekeuze: {
    naam: 'Nog geen klasse',
    icoon: 'ster',
    tekst:
      'Op level 10 kies je bij Meester Do of je boogschutter, zwaardvechter of magiër wordt. Dan krijg je ook een ultieme kracht.',
  },
  verdedig: {
    naam: 'Verdedigen',
    icoon: 'schild',
    tekst:
      'Houd ingedrukt om klappen van voren op te vangen. Elke klap kost verdediging, is die op dan sta je even open. Druk je precies op tijd, dan geef je een tegenstoot: geen schade en de vijand is verdoofd. Met boog en staf zoom je ook in.',
  },
  snelschot: { naam: 'Snel schot', icoon: 'pijl', tekst: 'Een pijl zonder te spannen. Minder schade, maar meteen. Kost Focus.' },
  zwareklap: { naam: 'Zware klap', icoon: 'zwaard', tekst: 'Een trage, brede klap die veel schade doet en vijanden wegslaat.' },
  // boogschutter
  schot: {
    naam: 'Schot',
    icoon: 'pijl',
    tekst:
      'Houd ingedrukt om je boog te spannen. Helemaal gespannen doet een pijl ruim drie keer zoveel schade. Raak het hoofd voor een kopschot.',
  },
  richten: {
    naam: 'Richten',
    icoon: 'oog',
    tekst: 'Houd ingedrukt om in te zoomen. Je loopt langzamer, maar je mikt preciezer.',
  },
  splijtpijl: { naam: 'Splijtpijl', icoon: 'waaier', kost: 20, cd: 6, tekst: 'Schiet drie pijlen tegelijk in een waaier.' },
  pijlenregen: {
    naam: 'Pijlenregen',
    icoon: 'regen',
    kost: 30,
    cd: 14,
    tekst: 'Een regen van pijlen op de plek waar je richt. Raakt alles in de cirkel, 3 seconden lang.',
  },
  explosiefpijl: {
    naam: 'Explosieve pijl',
    icoon: 'bom',
    kost: 25,
    cd: 10,
    tekst: 'Een pijl die ontploft waar hij inslaat en alles eromheen raakt.',
  },
  vriespijl: {
    naam: 'Vriespijl',
    icoon: 'ijs',
    kost: 20,
    cd: 15,
    tekst: 'Bevriest de vijand die je raakt 3 seconden. Bevroren vijanden krijgen meer schade.',
  },
  stormsalvo: {
    naam: 'Stormsalvo',
    icoon: 'storm',
    kost: 40,
    cd: 45,
    tekst: 'Je vuurt 3 seconden lang razendsnel pijlen af op waar je richt.',
  },
  // zwaardvechter
  houw: { naam: 'Houw', icoon: 'zwaard', tekst: 'Hak naar alles wat voor je staat. Elke derde klap is een zware slag.' },
  blok: {
    naam: 'Blokken',
    icoon: 'schild',
    tekst: 'Houd ingedrukt om je schild te heffen. Schade van voren wordt bijna helemaal tegengehouden, zolang je Woede hebt.',
  },
  stormloop: {
    naam: 'Stormloop',
    icoon: 'storm',
    kost: 15,
    cd: 9,
    tekst: 'Storm vooruit door je vijanden heen. Wie je raakt is even versuft.',
  },
  wervelwind: {
    naam: 'Wervelwind',
    icoon: 'draai',
    kost: 25,
    cd: 11,
    tekst: 'Draai anderhalve seconde rond en raak alles om je heen.',
  },
  grondklap: {
    naam: 'Grondklap',
    icoon: 'bom',
    kost: 25,
    cd: 13,
    tekst: 'Spring naar de plek waar je richt en sla een krater. Vijanden daar zijn versuft.',
  },
  strijdkreet: {
    naam: 'Strijdkreet',
    icoon: 'roep',
    kost: 0,
    cd: 30,
    tekst: '10 seconden lang 30% meer schade, en 6 seconden lang vang je 30% van alle schade op.',
  },
  titanenwoede: {
    naam: 'Titanenwoede',
    icoon: 'kroon',
    kost: 0,
    cd: 60,
    tekst: '12 seconden lang: 50% meer schade, je klappen genezen je en niets houdt je tegen.',
  },
  // magiër
  vuurbal: { naam: 'Vuurbal', icoon: 'vuur', tekst: 'Een vuurbal die ontploft waar hij inslaat.' },
  ijsstraal: {
    naam: 'IJsstraal',
    icoon: 'ijs',
    tekst: 'Houd ingedrukt voor een straal van ijs die schade doet en vertraagt. Kost Mana.',
  },
  flits: { naam: 'Flits', icoon: 'flits', kost: 15, cd: 9, tekst: 'Teleporteer een stuk in de richting waarin je loopt.' },
  vorstnova: { naam: 'Vorstnova', icoon: 'ijs', kost: 25, cd: 14, tekst: 'Bevriest alle vijanden om je heen 3 seconden.' },
  kettingbliksem: {
    naam: 'Kettingbliksem',
    icoon: 'bliksem',
    kost: 25,
    cd: 8,
    tekst: 'Bliksem die van vijand naar vijand springt, tot vier keer.',
  },
  meteoor: {
    naam: 'Meteoor',
    icoon: 'bom',
    kost: 35,
    cd: 18,
    tekst: 'Roep een meteoor op waar je richt. Slaat na een tel in met een enorme klap.',
  },
  arcanestorm: {
    naam: 'Arcane storm',
    icoon: 'storm',
    kost: 40,
    cd: 50,
    tekst: '6 seconden lang slaan arcane schichten in op alle vijanden in je buurt.',
  },
};
