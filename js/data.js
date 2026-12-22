// Spelgegevens: klassen, vaardigheden, de vaardighedenboom, voorwerpen, vijanden en waar ze rondlopen.
import { HEX, rndInt, kies, klem } from './basis.js';
import { P } from './plekken.js';

export const MAX_LEVEL = 9999; // geen hoogste level meer
export const xpNodig = L => Math.round((13 + 2.3 * L) * (12 + 5 * L));
export const xpVijand = L => 12 + 5 * L;
export const xpQuest = L => 8 * (12 + 5 * L);
export const vijandLeven = L => (60 + 50 * L + 1.2 * L * L) * 2.5;
export const vijandSchade = L => (6 + 4.6 * L) * 1.55; // vijanden slaan hard: ontwijken, verdedigen of neergaan

// ------------------------------------------------------------------ klassen
// knoppen: basis = linkermuisknop, speciaal = rechtermuisknop, v1..v4 = Q R F C, ult = X
export const KLASSEN = {
  // tot level 10 ben je avonturier: een zwaard, een slinger en van elke klasse een kracht om te proeven
  avonturier: {
    naam: 'Avonturier',
    kort: 'Nog van alles een beetje. Op level 10 kies je bij Meester Do wat je echt wordt.',
    wapen: 'zwaard',
    stijl: 'krijger',
    bron: 'Adem',
    bronKleur: '#38c789',
    levenF: 1.1,
    pantserF: 1.1,
    basis: 'houw',
    tweede: 'slinger',
    speciaal: 'verdedig',
    v: ['stormloop', 'vriespijl', 'vorstnova', 'strijdkreet'],
    ult: 'klassekeuze',
    vLevels: [2, 4, 6, 8],
    ultLevel: 99999,
    takken: ['', '', ''],
  },
  jager: {
    naam: 'Boogschutter',
    kort: 'Span je boog, richt zelf en schiet van ver. Kopschoten doen extra pijn.',
    wapen: 'boog',
    bron: 'Focus',
    bronKleur: HEX.ZON,
    levenF: 1,
    pantserF: 1,
    basis: 'schot',
    tweede: 'snelschot',
    speciaal: 'verdedig',
    v: ['splijtpijl', 'pijlenregen', 'explosiefpijl', 'vriespijl'],
    ult: 'stormsalvo',
    takken: ['Scherpschutter', 'Stormschutter', 'Woudloper'],
  },
  krijger: {
    naam: 'Zwaardvechter',
    kort: 'Midden in het gevecht. Hakken, blokken met je schild en door vijanden heen stormen.',
    wapen: 'zwaard',
    bron: 'Woede',
    bronKleur: HEX.KORAAL,
    levenF: 1.3,
    pantserF: 1.35,
    basis: 'houw',
    tweede: 'zwareklap',
    speciaal: 'verdedig',
    v: ['stormloop', 'wervelwind', 'grondklap', 'strijdkreet'],
    ult: 'titanenwoede',
    takken: ['Wapenmeester', 'Schildwacht', 'Berserker'],
  },
  magier: {
    naam: 'Magiër',
    kort: 'Vuurballen, ijs en bliksem. Breekbaar, maar met de grootste knallen.',
    wapen: 'staf',
    bron: 'Mana',
    bronKleur: '#6aa8ff',
    levenF: 0.88,
    pantserF: 0.8,
    basis: 'vuurbal',
    tweede: 'ijsstraal',
    speciaal: 'verdedig',
    v: ['flits', 'vorstnova', 'kettingbliksem', 'meteoor'],
    ult: 'arcanestorm',
    takken: ['Vuur', 'Vorst', 'Arcaan'],
  },
};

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

// ------------------------------------------------------------------ vaardighedenboom
// rij r kun je kiezen als je 3 x r punten in die tak hebt. tak 0..2 = je klasse, tak 3 = Botto
const t = (id, tak, rij, max, naam, tekst) => ({ id, tak, rij, max, naam, tekst });
const BOTTO_TAK = [
  t('b_genees', 3, 0, 3, 'Extra kalium', 'Botto geneest 10% meer per rang.'),
  t('b_schade', 3, 0, 3, 'Rijpe stralen', "Botto's bananenstralen doen 15% meer schade per rang."),
  t('b_schild', 3, 1, 2, 'Dikke schil', "Botto's schild vangt 25% meer op per rang."),
  t(
    'b_schil',
    3,
    2,
    1,
    'Bananenschil',
    'Botto gooit af en toe een schil voor een vijand. Die glijdt uit en is 2 seconden versuft.',
  ),
  t('b_merk', 3, 3, 1, 'Jachtmaatje', 'Botto markeert een vijand. Jouw treffers op die vijand doen 20% meer schade.'),
  t('b_overuren', 3, 5, 1, 'Overuren', 'Na elke vijand die jullie verslaan schiet Botto 4 seconden dubbel zo snel.'),
  t('b_opwek', 3, 4, 1, 'Tweede schil', 'Ga je neer, dan wekt Botto je één keer per 3 minuten meteen weer op.'),
];
export const BOOM = {
  jager: [
    t('j_geladen', 0, 0, 3, 'Vaste hand', 'Een volledig gespannen schot verdooft de vijand. 0,3 seconde per rang.'),
    t('j_krit', 0, 0, 3, 'Arendsoog', 'Elke zesde treffer is zeker kritiek. Per rang één treffer eerder.'),
    t('j_kop', 0, 1, 2, 'Koppensneller', 'Kopschoten doen 20% extra schade per rang.'),
    t('j_door', 0, 2, 1, 'Doorboren', 'Volledig gespannen pijlen vliegen door vijanden heen en raken ook wie erachter staat.'),
    t('j_zoom', 0, 3, 2, 'Sluipschutter', 'Tijdens richten span je je boog 20% sneller per rang.'),
    t('j_kaats', 0, 5, 1, 'Kaatspijl', 'Een volledig gespannen pijl springt na de treffer door naar een tweede vijand.'),
    t(
      'j_executie',
      0,
      4,
      1,
      'Genadeschot',
      'Een volledig gespannen schot op een vijand met minder dan een kwart leven doet dubbele schade.',
    ),
    t('j_snel', 1, 0, 3, 'Snelle vingers', 'Je spant je boog 7% sneller per rang.'),
    t('j_dubbel', 1, 0, 3, 'Dubbel geluk', '8% kans per rang dat een schot een tweede pijl gratis meestuurt.'),
    t('j_waaier', 1, 1, 1, 'Brede waaier', 'Splijtpijl schiet vijf pijlen in plaats van drie.'),
    t('j_wolk', 1, 2, 2, 'Zwarte wolk', 'Pijlenregen is 20% groter en duurt een seconde langer per rang.'),
    t('j_brand', 1, 3, 1, 'Brandpijl', 'Explosieve pijl laat 4 seconden brandende grond achter.'),
    t('j_groet', 1, 5, 1, 'Afscheidsgroet', 'Na elke koprol schiet je vanzelf drie pijlen in een waaier.'),
    t('j_salvo', 1, 4, 1, 'Eindeloos salvo', 'Stormsalvo duurt 2 seconden langer en elke treffer geeft Focus terug.'),
    t('j_leven', 2, 0, 3, 'Taai leer', '5% meer leven per rang.'),
    t('j_voet', 2, 0, 3, 'Lichtvoetig', 'Je loopt 3% sneller per rang.'),
    t('j_rol', 2, 1, 2, 'Rolmeester', 'Je kunt 0,3 seconden eerder opnieuw rollen per rang.'),
    t('j_klem', 2, 2, 1, 'Valstrik', 'Je koprol laat een klem achter. De eerste vijand die erin stapt zit 3 seconden vast.'),
    t('j_adem', 2, 3, 2, 'Tweede adem', 'Een vijand verslaan geneest je voor 3% van je leven per rang.'),
    t(
      'j_koorts',
      2,
      5,
      1,
      'Jachtkoorts',
      'Elke vijand die je verslaat laat je 4 seconden een kwart sneller rennen en je boog spannen.',
    ),
    t('j_schaduw', 2, 4, 1, 'Schaduwsprong', 'Na een koprol is je eerstvolgende schot altijd kritiek.'),
    ...BOTTO_TAK,
  ],
  krijger: [
    t(
      'k_schade',
      0,
      0,
      3,
      'Scherp staal',
      'Elke rake klap maakt de volgende sterker, tot vijf keer. Raak je 2 seconden niets, dan ben je het kwijt.',
    ),
    t('k_krit', 0, 0, 3, 'Zwakke plek', 'Elke zesde klap is zeker kritiek. Per rang één klap eerder.'),
    t('k_combo', 0, 1, 2, 'Zware slag', 'Je derde klap doet 25% extra schade per rang.'),
    t('k_bloed', 0, 2, 1, 'Diepe wonden', 'Je zware slag laat vijanden 4 seconden bloeden.'),
    t('k_bereik', 0, 3, 2, 'Lange armen', 'Je zwaard reikt 12% verder per rang.'),
    t('k_nagalm', 0, 5, 1, 'Nagalm', 'Je zware slag stuurt een schokgolf vooruit die door alle vijanden heen snijdt.'),
    t('k_executie', 0, 4, 1, 'Genadeslag', 'Dubbele schade op vijanden met minder dan een kwart leven.'),
    t('k_leven', 1, 0, 3, 'IJzeren gestel', '6% meer leven per rang.'),
    t('k_pantser', 1, 0, 3, 'Dik pantser', '8% meer pantser per rang.'),
    t('k_blok', 1, 1, 2, 'Schildmeester', 'Blokken kost 25% minder Woede per rang.'),
    t('k_kaats', 1, 2, 1, 'Terugkaatsen', 'Projectielen die je blokt, vliegen terug naar de schutter.'),
    t('k_doorn', 1, 3, 2, 'Doornen', 'Wie jou van dichtbij raakt, krijgt 15% van die schade terug per rang.'),
    t('k_muur', 1, 5, 1, 'Levende muur', 'Een tegenstoot smijt alle vijanden om je heen weg en geeft je een schild.'),
    t(
      'k_laatste',
      1,
      4,
      1,
      'Laatste verzet',
      'Zakt je leven onder de 30%, dan krijg je 6 seconden lang de helft minder schade. Eén keer per minuut.',
    ),
    t('k_woede', 2, 0, 3, 'Opgekropte woede', 'Een klap incasseren maakt je kwaad. Je krijgt er Woede van, meer per rang.'),
    t('k_voet', 2, 0, 3, 'Stormpas', 'Je loopt 3% sneller per rang.'),
    t('k_storm', 2, 1, 1, 'Doorstormen', 'Versla je iemand met Stormloop, dan kun je meteen opnieuw.'),
    t('k_wervel', 2, 2, 2, 'Orkaan', 'Wervelwind is 20% groter en duurt een halve seconde langer per rang.'),
    t('k_roof', 2, 3, 2, 'Bloeddorst', 'Je klappen genezen je voor 2% van de schade per rang.'),
    t('k_bloedbad', 2, 5, 1, 'Bloedbad', 'Wie je verslaat ontploft en raakt iedereen die ernaast staat.'),
    t('k_titaan', 2, 4, 1, 'Onstuitbaar', 'Titanenwoede duurt 5 seconden langer.'),
    ...BOTTO_TAK,
  ],
  magier: [
    t('m_vuur', 0, 0, 3, 'Heter vuur', 'Elke zesde vuurbal is een reuzenvuurbal. Per rang één eerder.'),
    t('m_krit', 0, 0, 3, 'Vonkenregen', 'Elke zesde treffer is zeker kritiek. Per rang één treffer eerder.'),
    t('m_brand', 0, 1, 2, 'Nabranden', 'Vuurballen laten vijanden 3 seconden branden, voor 15% extra schade per rang.'),
    t('m_groot', 0, 2, 1, 'Grote knal', 'Vuurballen ontploffen twee keer zo groot.'),
    t('m_meteoor', 0, 3, 2, 'Sterrenregen', 'Meteoor slaat met één extra kleinere meteoor in per rang.'),
    t('m_inferno', 0, 5, 1, 'Kettingbrand', 'Een brandende vijand die sneuvelt ontploft en steekt zijn buren aan.'),
    t('m_fenix', 0, 4, 1, 'Fenixvuur', 'Een kritieke vuurbal maakt je volgende vuurbal gratis en dubbel zo sterk.'),
    t('m_leven', 1, 0, 3, 'IJspantser', '6% meer leven per rang.'),
    t('m_traag', 1, 0, 3, 'Bittere kou', 'IJs vertraagt 10% sterker per rang.'),
    t('m_breek', 1, 1, 2, 'Versplinteren', 'Bevroren vijanden krijgen 15% meer schade per rang.'),
    t('m_nova', 1, 2, 1, 'Diepvries', 'Vorstnova bevriest 2 seconden langer en is groter.'),
    t('m_spoor', 1, 3, 1, 'IJsspoor', 'Flits laat een ijsexplosie achter op de plek waar je vertrok.'),
    t(
      'm_scherf',
      1,
      5,
      1,
      'IJsscherven',
      'Raak je een bevroren vijand, dan vliegen er scherven naar wie ernaast staat. Die krijgen schade en worden traag.',
    ),
    t('m_schild', 1, 4, 1, 'IJsblok', 'Zakt je leven onder de 30%, dan bevries je alles om je heen. Eén keer per minuut.'),
    t('m_mana', 2, 0, 3, 'Diepe bron', 'Elke vijand die je verslaat geeft Mana terug, meer per rang.'),
    t('m_voet', 2, 0, 3, 'Zweefpas', 'Je loopt 3% sneller per rang.'),
    t('m_ketting', 2, 1, 2, 'Geleiding', 'Kettingbliksem springt één keer vaker per rang.'),
    t('m_flits', 2, 2, 1, 'Dubbele flits', 'Je kunt Flits twee keer achter elkaar gebruiken.'),
    t('m_echo', 2, 3, 2, 'Echo', '10% kans per rang dat een vuurbal een tweede meekrijgt.'),
    t('m_spoorflits', 2, 5, 1, 'Bliksemspoor', 'Flits slaat in op alles tussen de plek waar je vertrok en waar je aankomt.'),
    t('m_storm', 2, 4, 1, 'Oog van de storm', 'Arcane storm duurt 3 seconden langer en geneest je per schicht.'),
    ...BOTTO_TAK,
  ],
};

// ------------------------------------------------------------------ voorwerpen
export const SLOTS = ['wapen', 'hoofd', 'schouders', 'borst', 'handen', 'benen', 'voeten', 'ring', 'mantel', 'amulet'];
export const SLOT_NAAM = {
  mantel: 'Mantel',
  amulet: 'Amulet',
  wapen: 'Wapen',
  hoofd: 'Hoofd',
  schouders: 'Schouders',
  borst: 'Borst',
  handen: 'Handen',
  benen: 'Benen',
  voeten: 'Voeten',
  ring: 'Ring',
};
const SLOT_GEWICHT = { wapen: 0, hoofd: 0.8, schouders: 0.7, borst: 1, handen: 0.6, benen: 0.9, voeten: 0.6, ring: 0.6 };
export const ZELDZAAM = [
  { naam: 'Gewoon', kleur: '#fffefb', f: 1 },
  { naam: 'Bijzonder', kleur: '#38c789', f: 1.25 },
  { naam: 'Zeldzaam', kleur: '#3f8cf0', f: 1.55 },
  { naam: 'Episch', kleur: '#b98bff', f: 1.9 },
  { naam: 'Legendarisch', kleur: '#ff9a3c', f: 2.4 },
];
// per gebied een materiaal: [bijvoeglijk, kleur, tweede kleur]
const STOF = [
  ['Leren', '#8a5a3c', '#e8c66a'],
  ['Mosgroene', '#2f6b4f', '#e8c66a'],
  ['IJzeren', '#8d93a6', '#c9d2e3'],
  ['Zonnegouden', '#e8b84a', '#ff5757'],
  ['Schaduwstalen', '#5b3797', '#f9b3d5'],
];
const NAAM = {
  jager: {
    wapen: ['Jachtboog', 'Langboog', 'Hoornboog', 'Zonneboog', 'Schaduwboog'],
    hoofd: 'Kap',
    schouders: 'Schouderlappen',
    borst: 'Wambuis',
    handen: 'Handschoenen',
    benen: 'Broek',
    voeten: 'Laarzen',
    ring: 'Ring',
  },
  krijger: {
    wapen: ['Kortzwaard', 'Slagzwaard', 'Strijdzwaard', 'Zonnekling', 'Schaduwkling'],
    hoofd: 'Helm',
    schouders: 'Schouderplaten',
    borst: 'Kuras',
    handen: 'Handschoenen',
    benen: 'Beenplaten',
    voeten: 'Laarzen',
    ring: 'Ring',
  },
  magier: {
    wapen: ['Wandelstaf', 'Eikenstaf', 'Runenstaf', 'Zonnestaf', 'Schaduwstaf'],
    hoofd: 'Punthoed',
    schouders: 'Mantelkraag',
    borst: 'Gewaad',
    handen: 'Handschoenen',
    benen: 'Rok',
    voeten: 'Sloffen',
    ring: 'Ring',
  },
};
// Vormen van wapens en hoofddeksels. Gewone vormen wisselen vrij, een grap valt af en toe (met een eigen naam en tekening)
export const WAPENVORM = {
  krijger: {
    gewoon: ['recht', 'breed', 'krom', 'zaag'],
    grap: [
      ['stokbrood', 'Stokbrood van gisteren'],
      ['makreel', 'Bevroren makreel'],
      ['koekenpan', 'Koekenpan van oma'],
      ['pollepel', 'Pollepel'],
    ],
  },
  jager: {
    gewoon: ['gewoon', 'recurve', 'lang'],
    grap: [
      ['kleerhanger', 'Kleerhanger met elastiek'],
      ['banaan', 'Banaan met een touwtje'],
      ['harp', 'Valse harp'],
    ],
  },
  magier: {
    gewoon: ['bol', 'ster', 'maan', 'kristal'],
    grap: [
      ['bezem', 'Bezem'],
      ['ontstopper', 'Ontstopper'],
      ['lolly', 'Reuzenlolly'],
      ['vork', 'Hooivork'],
    ],
  },
};
const HOEDGRAP = [
  ['emmer', 'Emmer'],
  ['pan', 'Steelpan'],
  ['theemuts', 'Theemuts'],
  ['vergiet', 'Vergiet'],
];
const KLEDINGGRAP = {
  borst: ['Kamerjas', 'Kersttrui', 'Regenton'],
  handen: ['Ovenwanten', 'Afwashandschoenen'],
  benen: ['Pyjamabroek', 'Zwembroek'],
  voeten: ['Badslippers', 'Klompen', 'Geitenwollen sokken'],
  schouders: ['Sierkussens', 'Epauletten van opa'],
};
const GRAPTEKST = [
  'Het werkt. Niemand weet waarom.',
  'Gevonden, dus van jou.',
  'Botto vindt dit een prima keuze.',
  'Iemand mist dit vast.',
  'Ruikt een beetje vreemd.',
];
const ACHTER = [
  ['van de Beer', 'leven'],
  ['van de Valk', 'krit'],
  ['van de Wolf', 'aanval'],
  ['van de Haas', 'haast'],
  ['van de Schildpad', 'pantser'],
];
// eigen krachten per soort voorwerp: [effect, voorvoegsel, uitleg, gloed]
const KRACHTEN = {
  wapen: [
    ['brand', 'Vlammende', 'Je treffers zetten vijanden in brand: 30% extra schade over 4 seconden.', '#ff9a3c'],
    ['gif', 'Giftige', 'Je treffers vergiftigen: 20% extra schade over 4 seconden.', '#6fd13f'],
    ['licht', 'Stralende', 'Elke vijfde treffer slaat in als een lichtflits op alle vijanden vlakbij.', '#fff069'],
    ['roof', 'Dorstige', '4% van je schade geneest jou.', '#ff5757'],
  ],
  ring: [
    ['roof', 'Bloedrode', '4% van je schade geneest jou.'],
    ['goud', 'Gouden geluks-', 'Vijanden laten 30% meer goud vallen.'],
    ['snel', 'Rappe', 'Je loopt 8% sneller.'],
  ],
  voeten: [
    ['snel', 'Rappe', 'Je loopt 8% sneller.'],
    ['driesprong', 'Verende', 'Je kunt drie keer springen.'],
  ],
  borst: [
    ['web', 'Kleverige', 'Wie jou van dichtbij raakt, wordt trager.'],
    ['doorn', 'Stekelige', 'Wie jou van dichtbij raakt, krijgt een kwart van die schade terug.'],
  ],
  handen: [['krit', 'Trefzekere', 'Kritieke treffers doen nog eens 20% extra schade.']],
  hoofd: [['wijs', 'Wijze', 'Je krijgt 10% meer ervaring.']],
};
let itemNr = 1;
export const zetItemNr = n => {
  itemNr = Math.max(itemNr, n);
};
export function maakItem(slot, ilvl, zeldzaam, klasse, o = {}) {
  if (slot === 'mantel' || slot === 'amulet') slot = 'ring'; // mantels en amuletten zijn eigen stukken (maakRelikwie), geen gewone buit
  const r = ZELDZAAM[zeldzaam].f,
    tier = klem(o.tier ?? Math.floor((ilvl - 1) / 4), 0, 4),
    w = SLOT_GEWICHT[slot],
    stof = STOF[tier];
  const it = { id: itemNr++, slot, ilvl, z: zeldzaam, tier, st: {}, kl: stof[1], kl2: stof[2] };
  if (slot === 'wapen') {
    it.st.aanval = Math.round(3 * ilvl * r + 3);
    it.naam = NAAM[klasse].wapen[tier];
  } else {
    if (slot !== 'ring') it.st.pantser = Math.round(0.9 * w * ilvl * r + 1);
    it.st.leven = Math.round(3.8 * w * ilvl * r + 2);
    it.naam =
      (slot === 'ring' ? ['Koperen', 'Zilveren', 'Stalen', 'Gouden', 'Obsidiaan'][tier] : stof[0]) +
      ' ' +
      NAAM[klasse][slot].toLowerCase();
  }
  // de vorm: wapens wisselen van vorm, en soms valt er iets wat eigenlijk geen wapen of harnas is
  if (!o.naam && !o.stijl && slot !== 'ring') {
    const gr = Math.random() < 0.07,
      wv = WAPENVORM[klasse];
    if (slot === 'wapen' && wv) {
      if (gr) {
        const [vorm, naam] = kies(wv.grap);
        it.vorm = vorm;
        it.naam = naam;
        it.grap = kies(GRAPTEKST);
      } else it.vorm = kies(wv.gewoon);
    } else if (slot === 'hoofd' && gr) {
      const [stijl, naam] = kies(HOEDGRAP);
      it.stijl = stijl;
      it.naam = naam;
      it.grap = kies(GRAPTEKST);
    } else if (gr && KLEDINGGRAP[slot]) {
      it.naam = kies(KLEDINGGRAP[slot]);
      it.grap = kies(GRAPTEKST);
    }
  }
  // bijzonder of beter: een bonus
  if (zeldzaam >= 1 || slot === 'ring') {
    const [achter, stat] = o.bonus ? ACHTER.find(a => a[1] === o.bonus) : kies(ACHTER);
    const sterkte = (slot === 'wapen' ? 1 : Math.max(w, 0.6)) * ilvl * r;
    if (stat === 'leven') it.st.leven = (it.st.leven || 0) + Math.round(3 * sterkte);
    if (stat === 'aanval') it.st.aanval = (it.st.aanval || 0) + Math.round(0.45 * sterkte + 1);
    if (stat === 'pantser') it.st.pantser = (it.st.pantser || 0) + Math.round(0.9 * sterkte + 1);
    if (stat === 'krit') it.st.krit = Math.round((1 + sterkte * 0.09) * 10) / 10;
    if (stat === 'haast') it.st.haast = Math.round((1 + sterkte * 0.11) * 10) / 10;
    it.naam += ' ' + achter;
  }
  // zeldzaam of beter: kans op een eigen kracht (episch en legendarisch altijd)
  const kr = KRACHTEN[slot];
  if (kr && !o.effect && !o.naam && zeldzaam >= 2 && Math.random() < (zeldzaam >= 3 ? 1 : 0.4)) {
    const [eff, voor, tekst, gloed] = kies(kr);
    it.effect = eff;
    it.tekst = tekst;
    it.naam =
      voor + ' ' + (it.naam.startsWith('IJ') ? 'ij' + it.naam.slice(2) : it.naam.charAt(0).toLowerCase() + it.naam.slice(1));
    if (gloed) it.gloed = gloed;
  }
  it.prijs = Math.round((6 + ilvl * 5) * r * r * (slot === 'wapen' ? 1.5 : 0.7 + w) * (it.effect ? 1.5 : 1));
  if (o.naam) it.naam = o.naam;
  if (o.kl) it.kl = o.kl;
  if (o.kl2) it.kl2 = o.kl2;
  if (o.effect) it.effect = o.effect;
  if (o.tekst) it.tekst = o.tekst;
  if (o.stijl) it.stijl = o.stijl;
  if (o.gloed) it.gloed = o.gloed;
  if (it.grap && !it.tekst) it.tekst = it.grap;
  return it;
}
// unieke voorwerpen (bazen en quests): [slot, ilvl, zeldzaamheid, opties]
export const UNIEK = {
  snaggaboog: [
    'wapen',
    5,
    2,
    {
      naam: { jager: "Snagga's Scheve Boog", krijger: "Snagga's Hakmes", magier: "Snagga's Stinkstok" },
      bonus: 'krit',
      kl: '#6b8f3a',
      kl2: '#e8c66a',
    },
  ],
  wolvenkap: ['hoofd', 4, 2, { naam: 'Kap van de Roedelleider', bonus: 'haast', kl: '#8d93a6', stijl: 'kap' }],
  springlaarzen: [
    'voeten',
    4,
    2,
    { naam: 'Springveerlaarzen', bonus: 'haast', kl: '#38c789', effect: 'driesprong', tekst: 'Je kunt drie keer springen.' },
  ],
  zijdemantel: [
    'borst',
    9,
    3,
    {
      naam: 'Mantel van Spinnenzijde',
      bonus: 'leven',
      kl: '#f3f1ea',
      kl2: '#b98bff',
      effect: 'web',
      tekst: 'Wie jou van dichtbij raakt, wordt 20% trager.',
    },
  ],
  gifboog: [
    'wapen',
    9,
    3,
    {
      naam: { jager: 'Gifklier-boog', krijger: 'Gifklier-kling', magier: 'Gifklier-staf' },
      bonus: 'aanval',
      kl: '#6fd13f',
      gloed: '#6fd13f',
      effect: 'gif',
      tekst: 'Je treffers vergiftigen: 20% extra schade over 4 seconden.',
    },
  ],
  gorrukhelm: ['hoofd', 12, 3, { naam: 'IJzerkaak', bonus: 'pantser', kl: '#8d93a6', kl2: '#ff5757', stijl: 'hoorn' }],
  drakenboog: [
    'wapen',
    13,
    4,
    {
      naam: { jager: 'Vuurtands Adem', krijger: 'Vuurtands Tand', magier: 'Vuurtands Oog' },
      bonus: 'krit',
      kl: '#ff5757',
      kl2: '#fff069',
      gloed: '#ff9a3c',
      effect: 'brand',
      tekst: 'Je treffers zetten vijanden in brand: 30% extra schade over 4 seconden.',
    },
  ],
  drakenschubben: [
    'schouders',
    13,
    3,
    { naam: 'Drakenschubben', bonus: 'leven', kl: '#ff5757', kl2: '#fff069', stijl: 'stekel' },
  ],
  faraomasker: ['hoofd', 16, 3, { naam: 'Masker van Khepra', bonus: 'krit', kl: '#e8b84a', kl2: '#0061e0', stijl: 'kroon' }],
  zonnering: [
    'ring',
    16,
    4,
    { naam: 'Ring van de Eeuwige Zon', bonus: 'aanval', effect: 'roof', tekst: '4% van je schade geneest jou.' },
  ],
  schaduwmantel: ['borst', 19, 4, { naam: 'Mantel van de Laatste Nacht', bonus: 'leven', kl: '#2a1f3d', kl2: '#b98bff' }],
  kroonboog: [
    'wapen',
    20,
    4,
    {
      naam: { jager: 'Dageraad', krijger: 'Dageraad', magier: 'Dageraad' },
      bonus: 'krit',
      kl: '#fff069',
      kl2: '#fffefb',
      gloed: '#fff069',
      effect: 'licht',
      tekst: 'Elke vijfde treffer slaat in als een lichtflits op alle vijanden vlakbij.',
    },
  ],
  ruiterring: ['ring', 10, 2, { naam: 'Ring van de Bergpas', bonus: 'haast' }],
  arenagordel: ['handen', 15, 3, { naam: 'Vuisten van de Kampioen', bonus: 'aanval', kl: '#ff5757', kl2: '#fff069' }],
  imkerhoed: ['hoofd', 3, 1, { naam: 'Strohoed van boer Barend', bonus: 'leven', kl: '#e8c66a', kl2: '#ff5757', stijl: 'veer' }],
};
export function maakUniek(sleutel, klasse) {
  const [slot, ilvl, z, o] = UNIEK[sleutel];
  return maakItem(slot, ilvl, z, klasse, { ...o, naam: typeof o.naam === 'object' ? o.naam[klasse] : o.naam, uniek: sleutel });
}
// toevallige buit van een vijand
export function rolBuit(ilvl, klasse, geluk = 0) {
  const x = Math.random() - geluk * 0.02;
  const z = x < 0.015 ? 3 : x < 0.1 ? 2 : x < 0.42 ? 1 : 0;
  return maakItem(kies(SLOTS), Math.max(1, ilvl + rndInt(-1, 1)), z, klasse);
}
// spullen die je gebruikt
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
  banaan: {
    naam: 'Verse banaan',
    tekst: 'Voor Botto. Hij staat meteen weer op en geneest helemaal.',
    prijs: 20,
    botto: true,
    icoon: 'banaan',
    kl: '#fff069',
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

// ------------------------------------------------------------------ vijanden
// hp/dmg = factor, snel = m/s, r = straal, hoog = hoogte (voor kopschoten), aanvallen: zie gevecht.js
// aanval: { t: soort, cd, bereik: [min, max], ... }
const mep = (o = {}) => ({ t: 'mep', cd: 1.9, bereik: [0, 2.6], wind: 0.55, r: 2.3, ...o });
const sprong = (o = {}) => ({ t: 'sprong', cd: 6, bereik: [5, 13], wind: 0.7, r: 2.6, f: 1.3, ...o });
const storm = (o = {}) => ({ t: 'storm', cd: 7, bereik: [6, 16], wind: 0.85, lang: 15, breed: 2.6, f: 1.5, ...o });
const schot = (o = {}) => ({ t: 'schot', cd: 2.6, bereik: [5, 22], wind: 0.6, snel: 17, f: 0.8, ...o });
const bom = (o = {}) => ({ t: 'bom', cd: 5, bereik: [5, 20], wind: 0.5, r: 3, vlucht: 1.2, f: 1.1, ...o });
const cirkel = (o = {}) => ({ t: 'cirkel', cd: 6, bereik: [0, 22], wind: 1.15, r: 3.2, n: 1, f: 1.2, ...o });
const golf = (o = {}) => ({ t: 'golf', cd: 9, bereik: [0, 14], wind: 0.9, max: 15, f: 1.2, ...o });
const kegel = (o = {}) => ({ t: 'kegel', cd: 8, bereik: [0, 13], wind: 1.0, lang: 13, hoek: 0.5, duur: 1.4, f: 0.5, ...o });
const roep = (o = {}) => ({ t: 'roep', cd: 18, bereik: [0, 30], wind: 1, n: 2, ...o });
export const VIJAND = {
  // De Groene Marken
  wolf: {
    naam: 'Grijze wolf',
    hp: 0.85,
    dmg: 0.9,
    snel: 5.6,
    r: 0.8,
    hoog: 1.5,
    aanval: [mep({ cd: 1.6, wind: 0.45 }), sprong({ cd: 7 })],
    buit: 'dier',
  },
  everzwijn: {
    naam: 'Everzwijn',
    hp: 1.15,
    dmg: 1,
    snel: 4.6,
    r: 0.9,
    hoog: 1.5,
    aanval: [mep(), storm({ cd: 6 })],
    buit: 'dier',
  },
  goblin: {
    naam: 'Goblin-rover',
    hp: 0.8,
    dmg: 0.9,
    snel: 5,
    r: 0.6,
    hoog: 1.5,
    aanval: [mep({ cd: 1.4, wind: 0.4, r: 2 })],
    buit: 'goblin',
  },
  goblinboog: {
    naam: 'Goblin-schutter',
    hp: 0.7,
    dmg: 0.9,
    snel: 4.4,
    r: 0.6,
    hoog: 1.5,
    afstand: 13,
    aanval: [schot()],
    buit: 'goblin',
  },
  bandiet: {
    naam: 'Struikrover',
    hp: 1.1,
    dmg: 1.05,
    snel: 4.8,
    r: 0.7,
    hoog: 2.1,
    aanval: [mep(), bom({ cd: 8, naam: 'rookbom' })],
    buit: 'mens',
  },
  goblinbaas: {
    naam: 'Snagga Scheeftand',
    baas: true,
    hp: 7.5,
    dmg: 1.1,
    snel: 4.4,
    r: 1.6,
    hoog: 3.8,
    aanval: [
      mep({ r: 4, wind: 0.75, f: 1.3 }),
      golf({ cd: 10 }),
      roep({ wat: 'goblin', n: 2, cd: 26 }),
      sprong({ r: 4.5, cd: 9, f: 1.5 }),
    ],
    buit: 'baas',
  },
  // Het Schemerwoud
  spin: {
    naam: 'Woudspin',
    hp: 1,
    dmg: 1,
    snel: 5.2,
    r: 0.9,
    hoog: 1.5,
    aanval: [mep({ cd: 1.7 }), schot({ cd: 7, soort: 'web', f: 0.3, snel: 15, bereik: [6, 18] })],
    buit: 'spin',
  },
  gifspin: {
    naam: 'Gifspinnetje',
    hp: 0.5,
    dmg: 0.8,
    snel: 6.2,
    r: 0.55,
    hoog: 1,
    aanval: [mep({ cd: 1.3, wind: 0.35, r: 1.9, gif: true })],
    buit: 'spin',
  },
  schemerwolf: {
    naam: 'Schemerwolf',
    hp: 1.1,
    dmg: 1.1,
    snel: 6,
    r: 0.9,
    hoog: 1.7,
    aanval: [mep({ cd: 1.6, wind: 0.45 }), sprong({ cd: 5.5 })],
    buit: 'dier',
  },
  boomgeest: {
    naam: 'Boosaardige ent',
    hp: 1.8,
    dmg: 1.2,
    snel: 3,
    r: 1.1,
    hoog: 2.7,
    aanval: [mep({ r: 3.2, wind: 0.8, f: 1.3 }), cirkel({ naam: 'wortels', n: 3, cd: 9, vast: 1.5 })],
    buit: 'plant',
  },
  heks: {
    naam: 'Moerasheks',
    hp: 0.9,
    dmg: 1.1,
    snel: 3.8,
    r: 0.7,
    hoog: 2.1,
    afstand: 14,
    aanval: [
      schot({ soort: 'gif', snel: 14 }),
      cirkel({ n: 2, cd: 8, naam: 'gifplas', plas: 4 }),
      roep({ wat: 'gifspin', n: 2, cd: 22 }),
    ],
    buit: 'mens',
  },
  spinnenkoningin: {
    naam: 'Zijdekoningin Yssa',
    baas: true,
    hp: 11,
    dmg: 1.1,
    snel: 4.6,
    r: 2,
    hoog: 3.6,
    aanval: [
      mep({ r: 4.5, wind: 0.7, f: 1.3 }),
      schot({ soort: 'web', n: 5, spreid: 0.25, cd: 7, f: 0.4 }),
      cirkel({ n: 4, cd: 9, naam: 'gifplas', plas: 5 }),
      roep({ wat: 'gifspin', n: 3, cd: 26 }),
      sprong({ r: 5, cd: 11, f: 1.6 }),
    ],
    buit: 'baas',
  },
  // De Donderbergen
  ork: {
    naam: 'Ork-plunderaar',
    hp: 1.25,
    dmg: 1.15,
    snel: 4.8,
    r: 0.9,
    hoog: 2.3,
    aanval: [mep({ r: 2.8, f: 1.1 }), storm({ cd: 8 })],
    buit: 'ork',
  },
  orksjamaan: {
    naam: 'Ork-sjamaan',
    hp: 0.95,
    dmg: 1.1,
    snel: 4,
    r: 0.8,
    hoog: 2.2,
    afstand: 14,
    aanval: [
      schot({ soort: 'bliksem', snel: 20 }),
      cirkel({ n: 2, cd: 7, naam: 'bliksem' }),
      { t: 'genees', cd: 9, bereik: [0, 20], wind: 1, f: 0.25 },
    ],
    buit: 'ork',
  },
  harpij: {
    naam: 'Harpij',
    hp: 0.8,
    dmg: 1,
    snel: 6,
    r: 0.8,
    hoog: 1.8,
    vlieg: 2.2,
    afstand: 11,
    aanval: [schot({ soort: 'veer', n: 3, spreid: 0.18, cd: 3.2 }), sprong({ cd: 8, r: 2.4, naam: 'duik' })],
    buit: 'dier',
  },
  steengolem: {
    naam: 'Steengolem',
    hp: 2.2,
    dmg: 1.35,
    snel: 2.8,
    r: 1.3,
    hoog: 2.8,
    aanval: [mep({ r: 3.4, wind: 0.9, f: 1.4 }), golf({ cd: 8 }), bom({ cd: 7, naam: 'rotsblok', r: 3.4 })],
    buit: 'steen',
  },
  trol: {
    naam: 'Bergtrol',
    elite: true,
    hp: 4.5,
    dmg: 1.5,
    snel: 4,
    r: 1.5,
    hoog: 3.4,
    aanval: [mep({ r: 4, wind: 0.85, f: 1.4 }), bom({ cd: 6, naam: 'rotsblok', r: 3.6 }), golf({ cd: 11 })],
    buit: 'elite',
  },
  orkbaas: {
    naam: 'Gorruk IJzerkaak',
    baas: true,
    hp: 10,
    dmg: 1.15,
    snel: 4.8,
    r: 1.7,
    hoog: 4,
    aanval: [
      mep({ r: 4.6, wind: 0.75, f: 1.3 }),
      storm({ cd: 7, lang: 22, breed: 3.6, f: 1.7 }),
      golf({ cd: 9, n: 2 }),
      roep({ wat: 'ork', n: 2, cd: 32 }),
      kegel({ naam: 'bijlworp', cd: 10, hoek: 0.35, lang: 18 }),
    ],
    buit: 'baas',
  },
  draak: {
    naam: 'Vuurtand de Rode',
    baas: true,
    hp: 14,
    dmg: 1.15,
    snel: 4.2,
    r: 2.6,
    hoog: 5,
    aanval: [
      mep({ r: 5.5, wind: 0.8, f: 1.3, naam: 'staartzwiep' }),
      kegel({ naam: 'vuuradem', cd: 7, lang: 20, hoek: 0.45, duur: 2, f: 0.4 }),
      cirkel({ naam: 'vuurbal', n: 5, cd: 8, r: 3.6, plas: 4 }),
      golf({ cd: 10, n: 2 }),
      sprong({ naam: 'duikvlucht', r: 6.5, cd: 13, f: 1.8, bereik: [8, 40] }),
    ],
    buit: 'baas',
  },
  // De Gloeiende Zanden
  schorpioen: {
    naam: 'Zandschorpioen',
    hp: 1.2,
    dmg: 1.15,
    snel: 5,
    r: 1,
    hoog: 1.6,
    aanval: [mep({ cd: 1.6, gif: true }), sprong({ cd: 7 })],
    buit: 'dier',
  },
  mummie: {
    naam: 'Mummie',
    hp: 1.6,
    dmg: 1.2,
    snel: 3.2,
    r: 0.8,
    hoog: 2.2,
    aanval: [mep({ r: 2.8, wind: 0.7, f: 1.3 }), schot({ soort: 'zwachtel', cd: 6, f: 0.4, vast: 1.2 })],
    buit: 'ondood',
  },
  skelet: {
    naam: 'Skeletkrijger',
    hp: 1,
    dmg: 1.15,
    snel: 5,
    r: 0.7,
    hoog: 2.1,
    aanval: [mep({ cd: 1.5, wind: 0.45 }), storm({ cd: 9, lang: 11 })],
    buit: 'ondood',
  },
  zandworm: {
    naam: 'Zandworm',
    hp: 1.9,
    dmg: 1.35,
    snel: 0,
    r: 1.2,
    hoog: 2.6,
    aanval: [
      { t: 'graaf', cd: 5, bereik: [0, 40], wind: 1.1, r: 3.2, f: 1.4 },
      schot({ soort: 'zand', n: 3, spreid: 0.2, cd: 4 }),
    ],
    buit: 'dier',
  },
  djinn: {
    naam: 'Djinn',
    hp: 1.2,
    dmg: 1.25,
    snel: 4.6,
    r: 0.9,
    hoog: 2.4,
    vlieg: 0.8,
    afstand: 13,
    aanval: [
      schot({ soort: 'vuur', snel: 18 }),
      cirkel({ n: 3, cd: 7, naam: 'zandhoos' }),
      { t: 'teleport', cd: 8, bereik: [0, 30], wind: 0.5 },
    ],
    buit: 'magie',
  },
  farao: {
    naam: 'Farao Khepra',
    baas: true,
    hp: 12,
    dmg: 1.15,
    snel: 4.4,
    r: 1.7,
    hoog: 4.4,
    aanval: [
      mep({ r: 4.6, wind: 0.75, f: 1.3 }),
      schot({ soort: 'vloek', n: 7, spreid: 0.3, cd: 7, snel: 14, f: 0.5 }),
      cirkel({ n: 6, cd: 8, naam: 'zandhoos', r: 3.4 }),
      roep({ wat: 'skelet', n: 2, cd: 30 }),
      kegel({ naam: 'zonnestraal', cd: 11, lang: 24, hoek: 0.22, duur: 2.4, draai: 0.55, f: 0.45 }),
      { t: 'teleport', cd: 12, bereik: [0, 40], wind: 0.5 },
    ],
    buit: 'baas',
  },
  // De Schaduwlanden
  doodsridder: {
    naam: 'Doodsridder',
    hp: 1.6,
    dmg: 1.3,
    snel: 4.6,
    r: 0.9,
    hoog: 2.4,
    aanval: [mep({ r: 3, f: 1.2 }), storm({ cd: 7, lang: 16 }), golf({ cd: 12 })],
    buit: 'ondood',
  },
  schim: {
    naam: 'Schim',
    hp: 0.9,
    dmg: 1.2,
    snel: 5.2,
    r: 0.8,
    hoog: 2.2,
    vlieg: 0.6,
    aanval: [mep({ cd: 1.6, wind: 0.5 }), { t: 'teleport', cd: 6, bereik: [5, 30], wind: 0.45 }],
    buit: 'magie',
  },
  imp: {
    naam: 'Vuurduiveltje',
    hp: 0.55,
    dmg: 1,
    snel: 6,
    r: 0.6,
    hoog: 1.2,
    vlieg: 1.8,
    afstand: 12,
    aanval: [schot({ soort: 'vuur', cd: 2.2, snel: 19 }), bom({ cd: 7, naam: 'vuurbal', plas: 3 })],
    buit: 'magie',
  },
  botmagier: {
    naam: 'Beendermagiër',
    hp: 1,
    dmg: 1.3,
    snel: 3.8,
    r: 0.7,
    hoog: 2.2,
    afstand: 15,
    aanval: [
      schot({ soort: 'schaduw', snel: 17 }),
      cirkel({ n: 3, cd: 6, naam: 'schaduwkolk' }),
      roep({ wat: 'skelet', n: 1, cd: 16 }),
    ],
    buit: 'ondood',
  },
  demon: {
    naam: 'Afgronddemon',
    elite: true,
    hp: 5,
    dmg: 1.55,
    snel: 4.6,
    r: 1.6,
    hoog: 3.4,
    aanval: [
      mep({ r: 4.2, wind: 0.8, f: 1.4 }),
      kegel({ naam: 'hellevuur', cd: 8, lang: 15, hoek: 0.5 }),
      sprong({ r: 5, cd: 9, f: 1.6 }),
      cirkel({ n: 4, cd: 9, naam: 'vuurbal', plas: 4 }),
    ],
    buit: 'elite',
  },
  lich: {
    naam: 'Morvath de Schaduwkoning',
    baas: true,
    hp: 17,
    dmg: 1.2,
    snel: 4.4,
    r: 1.8,
    hoog: 4.8,
    vlieg: 0.3,
    aanval: [
      schot({ soort: 'schaduw', n: 5, spreid: 0.22, cd: 4.5, snel: 15, f: 0.5 }),
      cirkel({ n: 6, cd: 7, naam: 'schaduwkolk', r: 3.6 }),
      kegel({ naam: 'doodsstraal', cd: 10, lang: 26, hoek: 0.2, duur: 3, draai: 0.65, f: 0.45 }),
      golf({ cd: 9, n: 3 }),
      roep({ wat: 'skelet', n: 2, cd: 30 }),
      { t: 'teleport', cd: 9, bereik: [0, 50], wind: 0.5 },
      mep({ r: 5, wind: 0.7, f: 1.4 }),
    ],
    buit: 'baas',
  },
  // kerkers en overig
  rat: {
    naam: 'Reuzenrat',
    hp: 0.5,
    dmg: 0.8,
    snel: 6,
    r: 0.5,
    hoog: 0.9,
    aanval: [mep({ cd: 1.2, wind: 0.35, r: 1.8 })],
    buit: 'dier',
  },
  vleermuis: {
    naam: 'Grotvleermuis',
    hp: 0.5,
    dmg: 0.8,
    snel: 6.5,
    r: 0.6,
    hoog: 1.2,
    vlieg: 1.8,
    aanval: [sprong({ cd: 3.5, r: 2, wind: 0.5, naam: 'duik', bereik: [3, 12] })],
    buit: 'dier',
  },
  slijm: {
    naam: 'Groen slijm',
    hp: 1.1,
    dmg: 0.9,
    snel: 3.4,
    r: 0.8,
    hoog: 1.3,
    aanval: [sprong({ cd: 3, bereik: [2, 9], r: 2.4, plas: 3 })],
    buit: 'slijm',
    splits: 'slijmpje',
  },
  slijmpje: {
    naam: 'Slijmpje',
    hp: 0.4,
    dmg: 0.7,
    snel: 4.4,
    r: 0.5,
    hoog: 0.8,
    plaatje: 'slijm',
    schaal: 0.6,
    aanval: [sprong({ cd: 2.6, bereik: [2, 8], r: 1.8 })],
    buit: 'niets',
  },
  mimic: {
    naam: 'Mimic',
    elite: true,
    hp: 3,
    dmg: 1.4,
    snel: 5,
    r: 0.9,
    hoog: 1.6,
    aanval: [mep({ cd: 1.5, r: 2.8, f: 1.3 }), sprong({ cd: 5 })],
    buit: 'elite',
  },
  oefenpop: { naam: 'Oefenpop', hp: 0.6, dmg: 0, snel: 0, r: 0.8, hoog: 2.1, pop: true, aanval: [], buit: 'niets' },
  kip: { naam: 'Kip', hp: 0.05, dmg: 0, snel: 4, r: 0.4, hoog: 0.8, dier: true, aanval: [], buit: 'niets' },
  varken: { naam: 'Varken', hp: 0.3, dmg: 0, snel: 3, r: 0.6, hoog: 1, dier: true, aanval: [], buit: 'niets' },
  schaap: { naam: 'Schaap', hp: 0.3, dmg: 0, snel: 3.2, r: 0.6, hoog: 1.1, dier: true, aanval: [], buit: 'niets' },
  koe: { naam: 'Koe', hp: 0.6, dmg: 0, snel: 2, r: 0.9, hoog: 1.7, dier: true, aanval: [], buit: 'niets' },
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

// ------------------------------------------------------------------ wat er op het eiland rondloopt (geen monsters: alleen dieren en oefenpoppen) [soort, plek, straal, aantal, level]
export const KAMPEN = [
  ['oefenpop', P.oefenveld, 5, 4, 1],
  ['kip', [-12, 229], 5, 3, 1],
  ['varken', [19, 224], 3.5, 2, 1],
  ['schaap', [23, 227], 3.5, 2, 1],
  ['koe', [21, 223], 3, 1, 1],
];

// ------------------------------------------------------------------ de algemene boom: voor iedereen, ook als je later een klasse kiest (takken 4, 5 en 6)
export const ALGEMEEN_TAKKEN = ['Lenig', 'Taai', 'Handig'];
const ALGEMEEN = [
  t('a_voet', 4, 0, 5, 'Rappe benen', '3% sneller lopen per rang.'),
  t('a_rol', 4, 1, 3, 'Soepele heupen', 'Ontwijken kan 10% eerder opnieuw per rang.'),
  t('a_glij', 4, 1, 2, 'Gladde zolen', 'Je glijdt verder en je lange sprong komt verder.'),
  t('a_sprong', 4, 2, 3, 'Veerkracht', 'Je springt 4% hoger per rang.'),
  t('a_val', 4, 3, 1, 'Kattenrug', 'In een afgrond vallen kost nog maar de helft.'),
  t('a_leven', 5, 0, 5, 'Stevig ontbijt', '5% meer leven per rang.'),
  t('a_wacht', 5, 1, 3, 'Schrap zetten', 'Je verdediging houdt 15% meer klappen tegen per rang.'),
  t('a_tegen', 5, 1, 3, 'Terug naar afzender', 'Je tegenstoot doet 25% meer schade per rang.'),
  t('a_fles', 5, 2, 2, 'Extra veldfles', 'Een geneesdrankje erbij op elke expeditie.'),
  t('a_tweede', 5, 3, 1, 'Nog niet', 'Eén keer per expeditie sta je vanzelf weer op met 30% leven.'),
  t('a_stof', 6, 0, 5, 'Diepe zakken', '8% meer grondstoffen per rang.'),
  t('a_goud', 6, 1, 3, 'Neus voor goud', '10% meer goud per rang.'),
  t('a_meester', 5, 4, 999, 'Meesterschap', 'Voor wie alles al kan: 1% meer leven en schade per rang, zonder einde.'),
  t('a_xp', 6, 1, 3, 'Snelle leerling', '5% meer ervaring per rang.'),
  t('a_zegen', 6, 2, 1, 'Gezegend', 'Je begint elke expeditie met een zegen.'),
  t('a_geluk', 6, 3, 2, 'Geluksvogel', 'Kisten geven vaker iets zeldzaams.'),
];
BOOM.avonturier = [...BOTTO_TAK];
for (const k in BOOM) BOOM[k].push(...ALGEMEEN);
NAAM.avonturier = NAAM.krijger;

// ------------------------------------------------------------------ sets, gewicht en vloeken: uitrusting die je speelstijl verandert
// per wereld een set. Draag 2, 4 of 6 stukken voor de bonussen
export const SETS = {
  marken: ['Houthakkers', ['8% meer leven', '10% sneller lopen', 'Ontwijken kan 30% eerder opnieuw']],
  woud: ['Spinnenzijde', ['8% meer kans op kritiek', 'Je treffers vergiftigen', 'Je kunt drie keer springen']],
  berg: ['Orkenijzer', ['15% meer pantser', 'Wie je van dichtbij raakt krijgt een deel terug', '20% meer schade']],
  zand: ['Faraogoud', ['15% meer goud', 'Elke vijfde treffer slaat over', 'Je valt 15% sneller aan']],
  schaduw: ['Schaduwstaal', ['8% meer schade', 'Je geneest een beetje bij elke treffer', '25% meer schade']],
};
export const GEWICHT = {
  licht: ['Licht', 'minder pantser, je loopt sneller'],
  zwaar: ['Zwaar', 'meer pantser en verdediging, je loopt trager'],
};
export const VLOEK = {
  broos: 'Vervloekt: je krijgt 15% meer schade.',
  dorst: 'Vervloekt: een geneesdrankje minder op expeditie.',
  traag: 'Vervloekt: je loopt 6% trager.',
};
// een gevonden stuk bijzonder maken: het hoort bij de set van de wereld, is licht of zwaar, en heel soms vervloekt
const klein = n => (n.startsWith('IJ') ? 'ij' + n.slice(2) : n.charAt(0).toLowerCase() + n.slice(1));
export function verrijk(it, wereldId, o = {}) {
  if (!it || !it.slot) return it;
  const r = Math.random;
  if (it.slot !== 'wapen' && it.slot !== 'ring' && r() < 0.5) {
    it.gewicht = r() < 0.5 ? 'licht' : 'zwaar';
    if (it.st.pantser) it.st.pantser = Math.max(1, Math.round(it.st.pantser * (it.gewicht === 'licht' ? 0.7 : 1.35)));
    it.naam = (it.gewicht === 'licht' ? 'Lichte ' : 'Zware ') + klein(it.naam);
  }
  if (SETS[wereldId] && it.slot !== 'ring' && r() < (o.setKans ?? 0.55)) {
    it.set = wereldId;
    const L = SETLOOK[wereldId];
    it.kl = L[0];
    it.kl2 = L[1];
    if (it.slot === 'hoofd') it.stijl = L[2];
    if (it.slot === 'schouders') it.stijl = L[3];
  } // de set staat in de uitleg van het stuk, niet in de naam
  if (o.vloek && r() < o.vloek) {
    it.vloek = ['broos', 'dorst', 'traag'][Math.floor(r() * 3)];
    for (const k in it.st) it.st[k] = Math.round(it.st[k] * 1.5);
    it.naam = 'Vervloekte ' + klein(it.naam);
    it.tekst = VLOEK[it.vloek] + ' Daar staat tegenover dat het de helft sterker is.';
  }
  return it;
}
// het stuk dat de baas van een wereld laat vallen
export const BAASBUIT = ['snaggaboog', 'zijdemantel', 'gorrukhelm', 'faraomasker', null];

// hoe een set eruitziet: [kleur, tweede kleur, soort helm, soort schouders]
export const SETLOOK = {
  marken: ['#38c789', '#fff069', 'veer', 'rand'],
  woud: ['#f9b3d5', '#fffefb', 'kap', 'rand'],
  berg: ['#8d93a6', '#ff5757', 'hoorn', 'stekel'],
  zand: ['#fff069', '#0061e0', 'kroon', 'rand'],
  schaduw: ['#3a3550', '#ff5757', 'vleugel', 'stekel'],
};
// ------------------------------------------------------------------ mantels en amuletten: stukken die een regel van het spel veranderen
// [plek, naam, kleur, wat het doet, effect]
export const RELIKWIE = {
  zweef: ['mantel', 'Zweefmantel', '#9fd8ff', 'Houd springen ingedrukt in de lucht en je zweeft langzaam omlaag.'],
  wind: ['mantel', 'Windmantel', '#38c789', 'Je kunt twee keer sprinten in de lucht.'],
  schim: ['mantel', 'Schimmenmantel', '#3a3550', 'Na ontwijken ben je een hele tel langer onkwetsbaar.'],
  veren: ['mantel', 'Verenmantel', '#fffefb', 'Je dubbele sprong gaat een kwart hoger en vallen in een afgrond doet geen pijn.'],
  stekel: ['mantel', 'Stekelmantel', '#ff5757', 'Wie jou van dichtbij raakt, krijgt een flink deel terug.', 'doorn'],
  koning: ['mantel', 'Koningsmantel', '#f2c14e', 'Vijanden laten de helft meer goud en grondstoffen vallen.'],
  reus: ['amulet', 'Reuzenkiezel', '#ff8a5c', 'Je bent een kop groter en hebt 25% meer leven, maar loopt iets trager.'],
  krimp: ['amulet', 'Krimpsteen', '#f9b3d5', 'Je bent een stuk kleiner en loopt 12% sneller. Schoten vliegen over je heen.'],
  spiegel: ['amulet', 'Spiegelamulet', '#c9d2e3', 'Een tegenstoot verdooft alle vijanden om je heen.'],
  komeet: ['amulet', 'Komeetsteen', '#ff5757', 'Je grondstamp is de helft groter en laat een brandende plek achter.'],
  bloed: ['amulet', 'Bloedsteen', '#c2452e', 'Je geneest bij elke treffer, maar hebt 10% minder leven.', 'roof'],
  storm: ['amulet', 'Stormoog', '#fff069', 'Elke vijfde treffer slaat over op vijanden in de buurt.', 'licht'],
  hanger: ['amulet', 'Hanger van Botto', '#0061e0', 'Botto schiet 40% harder en staat twee keer zo snel weer op.'],
  klaver: ['amulet', 'Klavertje Vijf', '#38c789', 'Kisten geven vaker iets zeldzaams en je vindt een kwart meer goud.'],
};
export function maakRelikwie(id, ilvl) {
  const r = RELIKWIE[id];
  return {
    id: itemNr++,
    slot: r[0],
    ilvl,
    z: 3,
    tier: 4,
    relikwie: id,
    naam: r[1],
    kl: r[2],
    kl2: '#fff069',
    st: { leven: Math.round(4 * ilvl + 6) },
    effect: r[4] || 'r_' + id,
    tekst: r[3],
    prijs: 60 + ilvl * 12,
  };
}
export const willekeurigRelikwie = ilvl => {
  const l = Object.keys(RELIKWIE);
  return maakRelikwie(l[Math.floor(Math.random() * l.length)], ilvl);
};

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
// meubels voor je huis: [naam, wat het doet, vanaf huisniveau, prijs]
export const MEUBELS = {
  bed: ['Hemelbed', '4% meer ervaring.', 1, { goud: 120, hout: 15, zijde: 6 }],
  kachel: ['Kachel', '3% meer leven.', 1, { goud: 150, steen: 20, ijzer: 6 }],
  kast: ['Kleedkast', 'Opent de kleedkamer: draag wat sterk is, zie eruit zoals je wilt.', 2, { goud: 200, hout: 25 }],
  plant: ['Kamerplant', '5% meer grondstoffen.', 2, { goud: 180, hout: 10, glas: 6 }],
  tapijt: ['Tapijt van Spinnenzijde', '2% sneller lopen.', 3, { goud: 320, zijde: 30 }],
  plank: ['Trofeeënplank', 'Elke baas die je hebt verslagen geeft 3% meer schade.', 3, { goud: 400, hout: 30, ijzer: 15 }],
  kroonluchter: ['Kroonluchter', 'Je begint elke expeditie met een geneesdrankje extra.', 4, { goud: 700, glas: 30, kristal: 4 }],
  standbeeld: ['Standbeeld van Jezelf', 'Doet niets. Staat wel heel goed.', 5, { goud: 1500, steen: 80, kristal: 8 }],
};
