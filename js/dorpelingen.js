// Dorpelingen: wie er in Bottopia woont, hoe ze eruitzien en wat ze zeggen. Plus wat Botto over de stand van het spel moet weten.
import { scene, maakPlaatje } from './render.js';
import { rnd, kies, stuur, hoekVerschil } from './basis.js';
import { hoogte, rondToe } from './wereld.js';
import { P } from './plekken.js';
import { G, S } from './staat.js';
import { KLASSEN } from './data.js';
import { tekenMens, JAIMY, HUID, HAAR } from './poppetjes.js';
import { kerkers } from './oefenkamer.js';
import { v3 } from './spel.js';
import { sfx } from './geluid.js';
import { I, ACTIES, knopNaam } from './invoer.js';

const bij = (p, dx = 0, dz = 0) => [p[0] + dx, p[1] + dz];
// ------------------------------------------------------------------ dorpelingen
export const NPCS = {
  jaimy: {
    naam: 'Jaimy',
    titel: 'Bouwmeester',
    p: bij(P.dorp, 6, -9),
    look: { ...JAIMY, schort: '#3a3550' },
    praat: [
      'Welkom in Bottopia. Of wat ervan over is. Breng me hout en steen, dan bouwen we het weer op.',
      'Botto, niet aan de blaasbalg zitten.',
      'Ik bouw alles. Behalve bruggen. Dat is op een schildpad een beetje zinloos.',
    ],
  },
  trainer: {
    naam: 'Meester Do',
    titel: 'Wapenmeester',
    p: bij(P.oefenveld, -5, 4),
    handel: 'trainer',
    look: {
      huid: HUID.tint,
      haar: HAAR.grijs,
      haarStijl: 'staart',
      baard: 'kort',
      shirt: '#7a3b2e',
      broek: '#3a3550',
      helm: 'band',
      helmKleur: '#ff5757',
    },
    praat: [
      'Benen los, hoofd erbij. Wat wil je leren?',
      'Een goede sprong begint in je hoofd. En eindigt hopelijk niet op je hoofd.',
      'Vroeger sprong ik over de hele stad. Toen was de stad ook kleiner.',
    ],
  },
  wachter: {
    naam: 'Wachter Wout',
    titel: 'Wachter van het missiebord',
    p: bij(P.dorp, 4, -38),
    look: {
      huid: HUID.licht,
      haar: HAAR.bruin,
      haarStijl: 'kort',
      snor: true,
      snorKleur: '#6b4a32',
      shirt: '#8d93a6',
      broek: '#4a4f7a',
      helm: 'helm',
      helmKleur: '#8d93a6',
      helmKleur2: '#ff5757',
      wapen: 'zwaard',
      schild: '#0061e0',
    },
    praat: [
      'Het missiebord hangt hier. Ik lees ze niet, ik hang ze alleen op.',
      'Als je neergaat, sleept Botto je terug. Ik help met kijken.',
      'Ik bewaak dit bord al jaren. Niemand heeft het ooit gestolen. Graag gedaan.',
    ],
  },
  burgemeester: {
    naam: 'Berta Bolster',
    titel: 'Burgemeester',
    p: bij(P.dorp, -6, -11),
    look: {
      huid: HUID.licht,
      haar: HAAR.rood,
      haarStijl: 'knot',
      shirt: '#7a4fc4',
      shirt2: '#fff069',
      broek: '#5b3797',
      cape: '#ff5757',
      breed: 1.15,
    },
    praat: [
      'Bottopia was ooit de mooiste stad van de zee. Nu hebben we vooral een put.',
      'Elke bewoner die je terugbrengt is er een. Ik hou de telling bij.',
      'Ik heb een toespraak klaar voor als het schild weer heel is. Hij duurt drie uur.',
    ],
  },
  oma: {
    naam: 'Oma Griet',
    titel: 'Kruidenvrouw',
    p: bij(P.dorp, -10.5, 8.5),
    handel: 'drank',
    look: {
      huid: HUID.licht,
      haar: HAAR.wit,
      haarStijl: 'knot',
      ogen: 'lach',
      shirt: '#f9b3d5',
      schort: '#fffefb',
      broek: '#7a4fc4',
      lang: 0.9,
    },
    praat: [
      'Een drankje op zijn tijd houdt de monsters van het lijf.',
      'Dit kruid is goed tegen alles. Behalve tegen smaak.',
      'Vroeger plukte ik op het hele eiland. Nu pluk ik wat er nog staat. Drie sprietjes.',
    ],
  },
  smid: {
    naam: 'Barend',
    titel: 'Smid',
    p: bij(P.dorp, 9.5, 10.5),
    handel: 'uitrusting',
    look: {
      huid: HUID.tint,
      haarStijl: 'kaal',
      baard: 'lang',
      baardKleur: HAAR.rood,
      shirt: '#8a5a3c',
      schort: '#3a3550',
      breed: 1.25,
    },
    praat: [
      'Alles wat ik verkoop is scherp. Behalve de helmen.',
      'Breng me ijzer en ik maak je zwaard beter. Breng me een banaan en ik eet hem op.',
      'Een goed schild is als Dobber. Dik, oud en overal tegen bestand.',
    ],
  },
  mo1: {
    naam: 'Mo',
    titel: 'Marskramer',
    p: bij(P.dorp, 12.5, -4),
    handel: 'curiosa',
    look: {
      huid: HUID.donker,
      haar: HAAR.zwart,
      haarStijl: 'kort',
      ogen: 'lach',
      shirt: '#e8b84a',
      shirt2: '#ff5757',
      broek: '#0061e0',
      helm: 'veer',
      helmKleur: '#ff5757',
      helmKleur2: '#fff069',
      cape: '#0061e0',
    },
    praat: [
      'Ringen, rollen, bananen voor je robot. Mo heeft alles.',
      'Speciale prijs, alleen voor jou. En voor iedereen die het vraagt.',
      'Ik verkocht ooit zand aan een strand. Mooie tijd.',
    ],
  },
  mees: {
    naam: 'Mees',
    piept: true,
    titel: 'Held in opleiding',
    p: P.dorp,
    look: {
      huid: HUID.tint,
      haar: HAAR.rood,
      haarStijl: 'stekels',
      ogen: 'gewoon',
      shirt: '#38c789',
      shirt2: '#fff069',
      broek: '#5e3d2a',
      lang: 0.7,
    },
    praat: [
      'Ik word later ook held. Ik heb al een helm. Het is een emmer, maar dat ziet niemand.',
      'Mag ik mee op expeditie? Ik kan heel hard wegrennen.',
      'Botto woonde hier vroeger! Hij weet het alleen niet meer. Ik heb het hem al zes keer verteld.',
      'Kun jij al een salto? Ik wel. Bijna. Ik land alleen nog op mijn emmer.',
    ],
  },
  boer: {
    naam: 'Boer Teun',
    titel: 'Boer',
    p: P.dorp,
    look: {
      huid: HUID.tint,
      haar: HAAR.blond,
      haarStijl: 'kort',
      shirt: '#38c789',
      broek: '#8a5a3c',
      helm: 'veer',
      helmKleur: '#e8c66a',
      helmKleur2: '#ff5757',
      breed: 1.1,
    },
    praat: [
      'Kippen. Altijd weer die kippen.',
      'Mijn akkers drijven. Dat scheelt gieten.',
      'De koe heet Bel. De bel heet ook Bel. Dat is weleens verwarrend.',
    ],
  },
  mirte: {
    naam: 'Mirte',
    titel: 'Uitkijk',
    p: P.dorp,
    look: {
      huid: HUID.tint,
      haar: HAAR.rood,
      haarStijl: 'staart',
      shirt: '#2f6b4f',
      shirt2: '#e8c66a',
      broek: '#5e3d2a',
      helm: 'kap',
      helmKleur: '#2f6b4f',
      cape: '#2f6b4f',
      wapen: 'boog',
      koker: '#8a5a3c',
    },
    praat: [
      'Ik kijk waar Dobber heen zwemt. Hij weet het zelf ook niet.',
      'Land in zicht! O nee. Dat is een wolk.',
      'Ik zag gisteren een eiland voorbijkomen. Het zwaaide niet terug.',
    ],
  },
  pimpel: {
    naam: 'Professor Pimpel',
    titel: 'Geleerde',
    p: P.dorp,
    look: {
      huid: HUID.licht,
      haar: HAAR.wit,
      haarStijl: 'kort',
      baard: 'lang',
      baardKleur: HAAR.wit,
      shirt: '#0061e0',
      shirt2: '#fff069',
      broek: '#0061e0',
      helm: 'punthoed',
      helmKleur: '#0061e0',
      helmKleur2: '#fff069',
    },
    praat: [
      'Fascinerend! Gevaarlijk, maar fascinerend.',
      'Volgens mijn berekening is deze schildpad zevenhonderd jaar oud. Of zeven. Ik twijfel over de komma.',
      'Boeken worden hier vochtig. Ik lees ze dus snel.',
    ],
  },
  wilma: {
    naam: 'Waardin Wilma',
    titel: 'Kokkin',
    p: P.dorp,
    handel: 'drank',
    look: {
      huid: HUID.licht,
      haar: HAAR.bruin,
      haarStijl: 'knot',
      ogen: 'lach',
      shirt: '#ff5757',
      schort: '#fffefb',
      broek: '#5e3d2a',
      breed: 1.2,
    },
    praat: [
      'Soep van de dag is paddenstoel. Gisteren ook.',
      'Breng me wat van het vlot en ik kook iets waar je sterker van wordt. Of misselijk. Meestal sterker.',
      'Niemand is ooit ziek geworden van mijn eten. Niemand die het kan navertellen.',
    ],
  },
  finn: {
    naam: 'Finn',
    titel: 'Pijlenmaker',
    p: P.dorp,
    handel: 'uitrusting',
    look: { huid: HUID.licht, haar: HAAR.blond, haarStijl: 'kort', shirt: '#8a5a3c', broek: '#2f6b4f', schort: '#5e3d2a' },
    praat: [
      'Een pijl is zo recht als de boom waar hij vandaan komt.',
      'Ik maak ze sneller dan jij ze kwijtraakt. Net.',
      'Raak je iets, dan is het mijn pijl. Mis je, dan lag het aan de wind.',
    ],
  },
  bard: {
    naam: 'Bard Bas',
    titel: 'Bard',
    p: P.dorp,
    look: {
      huid: HUID.licht,
      haar: HAAR.bruin,
      haarStijl: 'lang',
      ogen: 'lach',
      snor: true,
      shirt: '#ff5757',
      shirt2: '#fff069',
      broek: '#0061e0',
      helm: 'veer',
      helmKleur: '#7a4fc4',
      helmKleur2: '#fff069',
    },
    praat: [
      'Ik schrijf een lied over jullie. Het rijmt nog niet.',
      'Er was eens een held op een schildpad, la la... en dan weet ik het niet meer.',
      'Morvath hield niet van mijn muziek. Ik begin hem een beetje te snappen.',
    ],
  },
  hilde: {
    naam: 'Thane Hilde',
    titel: 'Thane zonder berg',
    p: P.dorp,
    look: {
      huid: HUID.tint,
      haar: HAAR.rood,
      haarStijl: 'lang',
      shirt: '#8d93a6',
      shirt2: '#fff069',
      broek: '#4a4f7a',
      schouder: '#c9d2e3',
      schouderStijl: 'stekel',
      helm: 'vleugel',
      helmKleur: '#c9d2e3',
      cape: '#0061e0',
      lang: 0.85,
      breed: 1.25,
    },
    praat: [
      'Een dwerg vergeet nooit. Vooral niet wie er nog bier van hem krijgt.',
      'Ik vind Bottopia knus. Bij ons heet dat een belediging.',
      'Een stad op een schildpad. Mijn moeder zou flauwvallen. Naar achteren, in haar bier.',
    ],
  },
  brom: {
    naam: 'Brouwer Brom',
    titel: 'Brouwer',
    p: P.dorp,
    handel: 'drank',
    look: {
      huid: HUID.tint,
      haarStijl: 'kaal',
      baard: 'lang',
      baardKleur: HAAR.bruin,
      shirt: '#e8b84a',
      schort: '#fffefb',
      lang: 0.85,
      breed: 1.3,
    },
    praat: [
      'Mijn bier is zo sterk dat het zelf de trap op loopt.',
      'Zeewater erin? Nooit. Nou ja. Eén keer. Niemand merkte het.',
      'Proost! O, jij moet nog op expeditie. Dan drink ik die van jou wel.',
    ],
  },
  borin: {
    naam: 'Borin',
    titel: 'Mijnwerker',
    p: P.dorp,
    handel: 'uitrusting',
    look: {
      huid: HUID.tint,
      haar: HAAR.zwart,
      haarStijl: 'kort',
      baard: 'lang',
      baardKleur: HAAR.zwart,
      shirt: '#4a4f7a',
      schort: '#3a3550',
      lang: 0.85,
      breed: 1.3,
    },
    praat: [
      'Staal moet je slaan tot het luistert.',
      'Ik graaf niet te diep. Daaronder zit schildpad.',
      'De aders zitten na elke expeditie weer vol. Vraag niet hoe. Dwergengeheim.',
    ],
  },
  stina: {
    naam: 'Stina',
    titel: 'Dierenverzorger',
    p: P.dorp,
    look: { huid: HUID.licht, haar: HAAR.blond, haarStijl: 'staart', shirt: '#8a5a3c', broek: '#5e3d2a', lang: 0.88, breed: 1.1 },
    praat: [
      'Een goed dier is het halve werk. De andere helft is het eten geven.',
      'De schapen zijn bang voor de koe. De koe is bang voor de kippen. Ik ben bang voor de varkens.',
      'Niet in het weitje stampen. Dan denken ze dat het etenstijd is.',
    ],
  },
  kai: {
    naam: 'Kai',
    titel: 'Klimmer',
    p: P.dorp,
    look: {
      huid: HUID.donker,
      haar: HAAR.zwart,
      haarStijl: 'kort',
      ogen: 'lach',
      shirt: '#38c789',
      broek: '#0061e0',
      helm: 'band',
      helmKleur: '#fff069',
    },
    praat: [
      'Niet naar beneden kijken. Of juist wel, mooi uitzicht.',
      'Ik ben een keer op Dobbers kop geklommen. Hij niesde. Lang verhaal.',
      'Als je valt, val dan met stijl.',
    ],
  },
  noor: {
    naam: 'Noor',
    titel: 'Stuurvrouw',
    p: P.dorp,
    look: {
      huid: HUID.donker,
      haar: HAAR.zwart,
      haarStijl: 'lang',
      shirt: '#0061e0',
      shirt2: '#fff069',
      broek: '#e8b84a',
      helm: 'kap',
      helmKleur: '#fffefb',
      cape: '#fffefb',
    },
    praat: [
      'Ik stuur de schildpad. Hij luistert niet, maar ik stuur.',
      'Links! Nee, mijn links. Dobber, LINKS. Laat maar.',
      'We liggen op koers. Welke koers weet ik niet, maar we liggen erop.',
    ],
  },
  abel: {
    naam: 'Abel',
    titel: 'Archeoloog',
    p: P.dorp,
    look: {
      huid: HUID.licht,
      haar: HAAR.bruin,
      haarStijl: 'kort',
      snor: true,
      snorKleur: '#6b4a32',
      shirt: '#d9c08a',
      broek: '#8a5a3c',
      helm: 'veer',
      helmKleur: '#b07a48',
      helmKleur2: '#fffefb',
    },
    praat: [
      'Niet aanraken! O, je raakt het al aan.',
      'Ik heb hier iets heel ouds gevonden. Het bleek mijn eigen boterham.',
      'Onder dit gras zit geschiedenis. En daaronder een schildpad die niet van graven houdt.',
    ],
  },
  layla: {
    naam: 'Layla',
    titel: 'Kruidenmenger',
    p: P.dorp,
    handel: 'drank',
    look: {
      huid: HUID.donker,
      haar: HAAR.zwart,
      haarStijl: 'lang',
      ogen: 'lach',
      shirt: '#b98bff',
      shirt2: '#fff069',
      broek: '#7a4fc4',
    },
    praat: [
      'Dit drankje smaakt naar zee. Alles smaakt hier naar zee.',
      'Ik meng tot het bruist. Dan ren ik weg.',
      'Oma Griet en ik zijn het nooit eens. Behalve over Brom zijn bier.',
    ],
  },
  zafira: {
    naam: 'Zafira',
    titel: 'Arenameester',
    p: P.dorp,
    look: {
      huid: HUID.donker,
      haar: HAAR.rood,
      haarStijl: 'staart',
      ogen: 'boos',
      shirt: '#ff5757',
      broek: '#3a3550',
      schouder: '#fff069',
      schouderStijl: 'stekel',
      breed: 1.2,
    },
    praat: [
      'Ooit bouw ik hier een arena. Nu heb ik vier paaltjes en een droom.',
      'Vechten is kunst. Vallen is ook kunst, maar dan lelijker.',
      'Kom terug als je iets groots hebt verslagen. Of iets kleins dat heel boos was.',
    ],
  },
  vera: {
    naam: 'Kapitein Vera',
    titel: 'Kapitein',
    p: P.dorp,
    look: {
      huid: HUID.licht,
      haar: HAAR.wit,
      haarStijl: 'kort',
      shirt: '#0061e0',
      shirt2: '#fff069',
      broek: '#4a4f7a',
      schouder: '#c9d2e3',
      schouderStijl: 'rand',
      cape: '#ff5757',
      wapen: 'zwaard',
      schild: '#fff069',
    },
    praat: [
      'Zolang dit vuur brandt, is Bottopia niet verloren.',
      'Ik heb elke missie op dat bord zelf nagelopen. In gedachten.',
      'Een goed plan begint met terugkomen.',
    ],
  },
  otto: {
    naam: 'Oude Otto',
    titel: 'Monnik',
    p: P.dorp,
    look: {
      huid: HUID.licht,
      haarStijl: 'kaal',
      baard: 'lang',
      baardKleur: HAAR.wit,
      ogen: 'lach',
      shirt: '#b07a48',
      broek: '#8a5a3c',
      helm: 'kap',
      helmKleur: '#8a5a3c',
    },
    praat: [
      'Ik bid voor jullie. En ik duim. Je weet maar nooit.',
      'Stilte is goud. Zeg dat alleen niet tegen Morvath, die neemt het letterlijk.',
      'Ik zit hier al sinds vanochtend na te denken. Ik ben er bijna uit waarover.',
    ],
  },
  daan: {
    naam: 'Daan',
    titel: 'Voormalig doodsridder',
    p: P.dorp,
    look: {
      huid: HUID.grijs,
      haar: HAAR.zwart,
      haarStijl: 'kort',
      ogen: 'boos',
      shirt: '#3a3550',
      shirt2: '#9a6bff',
      broek: '#2a2440',
      schouder: '#5a5470',
      schouderStijl: 'stekel',
      wapen: 'zwaard',
    },
    praat: [
      'Ik heb aan de verkeerde kant gestaan. Het eten was daar ook slechter.',
      'Ik hou de wacht. Mijn harnas piept, dus sluipen kan ik niet.',
      'Vroeger zei ik alleen maar grrr. Nu oefen ik op goedemorgen.',
    ],
  },
};

// ------------------------------------------------------------------ praten met dorpelingen
let praatHaak = null;
export const zetPraatHaak = f => {
  praatHaak = f;
};
export function praatMet(n) {
  // elke dorpeling zijn eigen stemmetje: klank en toonhoogte volgen uit de naam
  const stemNr = [...n.id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7) >>> 0;
  sfx('babbel' + 'ABCD'[stemNr % 4], { toon: ((stemNr >> 3) % 11) - 5, vol: 0.9 });
  if (praatHaak && praatHaak(n)) return;
  const def = n.def,
    opties = [];
  if (def.handel && def.handel !== 'trainer') opties.push({ t: 'Winkel', f: () => stuur('winkel', n), hoofd: true });
  opties.push({ t: 'Tot ziens', f: () => {} });
  stuur('dialoog', { n, tekst: kies(def.praat), opties });
}

// ------------------------------------------------------------------ dorpelingen in de wereld
// marge om het poppetje heen (links en rechts, boven, onder), zodat een hoge hoed, een vlag of een hooivork nooit wordt afgeknipt
const MX = 90,
  MT = 130,
  MO = 24,
  PW = 256 + 2 * MX,
  PH = 320 + MT + MO;
export const NPC_MARGE = { MX, MT, MO };
const NPC_GROOT = 1; // dorpelingen zijn even groot als jij (met eigen lengte per persoon)
export function maakNpcs() {
  for (const [id, def] of Object.entries(NPCS)) {
    const look = def.look,
      pl = maakPlaatje(PW, PH, (2.32 * (look.lang || 1) * NPC_GROOT * PW) / 256, (2.9 * NPC_GROOT * PH) / 320, 300 + MT);
    const [x, z] = def.p,
      n = { id, def, look, pl, x, z, pos: v3(x, def.y ?? hoogte(x, z), z), tekenT: rnd(0.2), richting: 0 };
    pl.sp.position.copy(n.pos);
    scene.add(pl.sp);
    G.npcs.push(n);
    if (!def.als) rondToe(x, z, 0.55, n.pos.y + 2.2);
  }
}
export function werkNpcs(dt) {
  const sp = G.speler;
  let budget = 2;
  for (const n of G.npcs) {
    const d = Math.hypot(n.x - sp.pos.x, n.z - sp.pos.z),
      zicht = d < 120 && (!n.def.als || n.def.als()) && !G.kerker;
    n.pl.sp.visible = zicht;
    n.zichtbaar = zicht;
    if (!zicht) continue;
    // opnieuw tekenen kost tijd: dichtbij vaak (hij ademt en kijkt je aan), verder weg zelden, en hooguit twee dorpelingen per beeldje
    n.tekenT -= dt;
    if ((d > 50 && n.getekend) || (n.tekenT > 0 && !n.vers) || (budget <= 0 && !n.vers)) continue;
    n.tekenT = d < 10 ? 0.14 : d < 22 ? 0.5 : 1.6;
    n.vers = false;
    n.getekend = true;
    budget--;
    // dichtbij wordt een dorpeling twee keer zo scherp getekend, zodat je geen blokjes ziet
    const scherp = d < 9 ? 2 : 1,
      cv = n.pl.cv;
    if (cv.width !== PW * scherp) {
      cv.width = PW * scherp;
      cv.height = PH * scherp;
      n.pl.tex.dispose();
    }
    const g = n.pl.g;
    g.setTransform(scherp, 0, 0, scherp, MX * scherp, MT * scherp);
    g.clearRect(-MX, -MT, PW, PH);
    const naarCam = Math.atan2(G.camPos.x - n.x, G.camPos.z - n.z),
      naarSp = Math.atan2(sp.pos.x - n.x, sp.pos.z - n.z);
    n.richting = d < 9 ? naarSp : n.richting;
    const dh = hoekVerschil(n.richting, naarCam);
    tekenMens(g, n.look, {
      loop: -1,
      adem: (G.tijd * 0.4 + n.x) % 1,
      rug: Math.cos(dh) < -0.2,
      kijk: -Math.sin(dh) * 0.8,
      praat: n.praat > G.tijd,
      juich: G.feest,
      lw: 6,
    });
    n.pl.tex.needsUpdate = true;
  }
}

// ------------------------------------------------------------------ wat Botto (de AI) over de stand van het spel moet weten
export const hint = () =>
  S.run
    ? 'We zitten op expeditie. Doel: ' + S.run.m.doel + '.'
    : 'Het missiebord in Bottopia heeft nieuwe expedities. Of we bouwen iets bij Jaimy.';
export function spelStaat() {
  const sp = G.speler,
    st = sp.stats;
  return {
    besturing: I.soort === 'pad' ? 'Xbox-controller' : I.soort === 'touch' ? 'aanraakscherm' : 'toetsenbord en muis',
    knoppen:
      ACTIES.map(([id, naam]) => [naam, knopNaam(id)])
        .filter(x => x[1])
        .map(x => `${x[0]}: ${x[1]}`)
        .join(', ') +
      (I.soort === 'pad' ? ', Start: pauze met tabbladen Tas Krachten Botto Kaart en de knoppen' : ', Esc: pauze'),
    speler: S.naam || 'Jantje Willie',
    plek: S.run
      ? 'op expeditie: ' + S.run.m.naam
      : G.kerker === 'oefen'
        ? 'de oefenkamer'
        : 'thuis in Bottopia, het eiland op de schildpad',
    klasse: KLASSEN[S.klasse].naam,
    level: S.level,
    leven: Math.round((sp.hp / st.maxLeven) * 100) + '%',
    goud: S.goud,
    schildplaten_terug: S.scherven + ' van 5',
    vaardigheidspunten_over: S.punten,
    geleerde_bewegingen: Object.keys(S.moves || {}),
    grondstoffen: S.voorraad,
    eten: S.eten,
    maaltijd_klaar: S.maaltijd || null,
    gebouwen: S.stad?.gebouwen,
    bewoners_terug: Object.keys(S.stad?.bewoners || {}).map(i => NPCS[i]?.naam),
    expedities_gedaan: S.expedities || 0,
    hoogste_gevaar_per_wereld: S.vrij,
    expeditie: S.run
      ? {
          doel: kerkers.expeditie?.doelTekst?.(),
          gevaar: S.run.m.gevaar,
          drankjes_over: S.run.drank,
          zegens: Object.keys(S.run.zegens),
          gevonden: S.run.buit,
        }
      : null,
    botto_zelf: S.botto
      ? {
          level: S.botto.lvl,
          klasse: S.botto.klasse || 'hulpje (nog geen klasse)',
          band: S.botto.band?.lvl,
          gedrag: S.botto.gedrag,
          geheugenkaarten: S.botto.geheugen + ' van 12',
        }
      : null,
    vijanden_dichtbij: [
      ...new Set(G.vijanden.filter(v => !v.dood && !v.def.dier && v.pos.distanceTo(sp.pos) < 30).map(v => v.naam || v.def.naam)),
    ].slice(0, 6),
    in_gevecht: sp.gevecht > 0,
  };
}
