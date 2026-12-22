// De missiedoelen. Eén blok per doel:
//   naam, tekst(m)      op het missiebord
//   kans                hoe vaak het doel op het bord komt, vergeleken met de andere (weglaten: het bord kiest het zelf, zoals de baas)
//   dag                 true: kan ook het doel zijn van de Kerker van de Dag
//   maak(m, o)          mag: vult de missie aan (aantal m.n, soort monster). o = { rk, zwak }: een willekeurige keuze en de gewone monsters van het thema
//   verhaal()           mag: de missie is belangrijk; geeft de regel voor op het bord (of niets als het nu geen verhaalmissie is)
//   goud                mag: zoveel keer de gewone beloning
//   arena(W)            mag: de laatste kamer is de arena van dit monster (BAASARENA in baasarenas.js). W is de wereld
//   rij                 mag: precies deze kamers in deze volgorde, in plaats van een gewone kerker
//   thema               mag: eigen kleuren in plaats van die van een wereld (zelfde velden als een thema in werelden.js; spul: de lijst uit luchten.js)
//   vuur                true: het kampvuur staat vlak voor de laatste kamer
//   verstop(m, plan, c) mag: in welke kamers (nummers) een kristal ligt
//   bouw(k, o)          richt de laatste kamer in. o = { c, m, W, w, h, mid, ci, helpers, lf, arena }: helpers is hoeveel vijanden je er los bij zet
//                       en lf hoe taai de grote is (allebei zachter in je eerste expedities), ci de tegel achterin
//   eigenUitgang        true: bouw() zet zelf het portaal neer
//   stand()             de regel onder het doel tijdens de missie
//   gedood(soort, v)    mag: bij elk verslagen monster
//   eindDood()          mag: alle bewakers (eind: true) van de laatste kamer zijn verslagen
//   magOpen()           mag: pas als dit waar is telt de laatste kamer als schoon
//   schoon(k)           mag: de laatste kamer is net schoon
//   beloon(m, uit)      mag: extra beloning als je de missie haalt
// Het doel is gehaald zodra iets klaarDoel() aanroept: hier, of in een voorwerp (het slot, het laatste zegel, de lift).
import { scene } from '../render.js';
import { stuur } from '../basis.js';
import { G, S, krijgItem } from '../staat.js';
import { maakUniek, willekeurigRelikwie } from './uitrusting.js';
import { E, klaarDoel } from '../expeditie/stand.js';
import { BEWONERS, volgendeBewoner } from './bewoners.js';
import { MONSTERS } from './monsters/index.js';
import { WERELDEN } from './werelden.js';

const baasVan = m => MONSTERS[WERELDEN[m.wereld].baas];
const handlangerVan = m => MONSTERS[WERELDEN[m.wereld].handlanger];
const tellen = () => Math.max(0, Math.ceil(E.lift.tot - E.lift.t));
// zet n losse vijanden in de kamer; wie(a) kiest de soort
function losse(k, { c, w, h }, n, wie, o = { eind: true }, i1 = w - 4, j0 = 3) {
  for (let a = n; a > 0; a--) k.vijand(wie(a), c.ri(4, i1), c.ri(j0, h - 4), o);
}
const vaten = (k, h) => {
  k.pot(5, 2, true);
  k.pot(5, h - 3, true);
};

// de handlanger van Koning Brombeer in deze wereld is verslagen
export const handlangerWeg = wereld => !!S.vlaggen['handlanger_' + wereld];

// de vijf schildplaten zijn binnen, maar het echte laatste gevecht nog niet
export const slotOpen = () => !!S.vlaggen.baasweg_4 && S.scherven >= 5 && !S.vlaggen.einde;

export const DOELEN = {
  // het einde van het verhaal: één keer, op de rug van Dobber
  slot: {
    naam: 'De laatste vrijdag',
    tekst: () =>
      'Koning Brombeer staat op de rug van Dobber en wil de hele zee stil maken. Iedereen die je hebt gered vecht mee. Maak zoveel mogelijk lawaai.',
    verhaal: () => 'Het laatste gevecht. Hierna is het verhaal uit. Bijna dan.',
    goud: 4,
    arena: () => 'brombeerWakker',
    rij: ['start', 'rust', 'eind'],
    thema: {
      naam: 'Rug van Dobber',
      buiten: true,
      spul: 'zee',
      decor: [
        ['groen_struik', 2.2, 0, 0x4fae5a],
        ['groen_bloem', 1.4, 0, 0xf9b3d5],
        ['decor_fakkel', 2.2, 0],
      ],
      platstijl: 'stam',
      mech: [],
      patroon: 'ruit',
      lucht: 0x3d6fd1,
      vloer: [0x9c7d54, 0x8a6f4d],
      muur: 0x2f7a58,
      rand: 0xb8935f,
      plat: 0xb8935f,
      beweeg: 0xf2c14e,
    },
    bouw(k, { c, m, w, h, mid, ci, arena }) {
      k.vijand('brombeerWakker', ci - 1, mid, { eind: true, hpF: 1 + 0.05 * Math.min(8, m.gevaar), baasLvl: 2 });
      arena.bouw(k, c, w, h, mid);
    },
    stand: () => 'Maak lawaai en versla Koning Brombeer',
    eindDood: klaarDoel,
    beloon(m, uit) {
      S.vlaggen.einde = true;
      uit.vrij = 'De fanfare speelt weer. Bottopia is helemaal terug';
    },
  },
  kristal: {
    naam: 'Zoek de kristallen',
    tekst: m => `Er liggen ${m.n} kristallen verstopt, meestal op vervelende plekken. Vind ze allemaal en ga naar de uitgang.`,
    kans: 4,
    dag: true,
    maak(m) {
      m.n = m.dag ? 4 : 3 + Math.min(2, Math.floor(m.gevaar / 2));
    },
    verstop(m, plan, c) {
      const kan = plan.map((s, i) => i).filter(i => ['eilanden', 'klim', 'tunnel', 'schacht', 'arena'].includes(plan[i].soort)),
        kamers = new Set();
      while (kamers.size < Math.min(m.n, kan.length)) kamers.add(c.rk(kan));
      m.n = kamers.size;
      return kamers;
    },
    bouw(k, o) {
      k.vijand(o.W.elite, o.ci, o.mid, { eind: true, naam: 'Kristalwachter', hpF: 1.2 * o.lf });
      losse(k, o, 1 + o.helpers, () => o.c.rk(o.W.zwak));
    },
    stand: () => `Kristallen ${E.kristal} van ${E.m.n}`,
    eindDood() {
      if (E.kristal >= E.m.n) klaarDoel();
    },
    schoon(k) {
      if (E.kristal >= E.m.n) return klaarDoel();
      // nog kristallen gemist? Dan liggen de laatste hier, zodat je nooit vastloopt zonder portaal
      const mist = E.m.n - E.kristal,
        { pos } = G.speler;
      for (const r of E.rapers) if (r.wat === 'kristal') scene.remove(r.mesh);
      E.rapers = E.rapers.filter(r => r.wat !== 'kristal');
      for (let i = 0; i < mist; i++)
        k.raapW('kristal', pos.x + Math.sin(i * 2.1) * 3, pos.z + Math.cos(i * 2.1) * 3, pos.y + 0.1);
      stuur('bottoZegt', 'Kijk nou. De kristallen die we misten liggen gewoon hier. Pak ze, dan gaat het portaal open.');
      stuur('banier', 'NOG ' + mist + (mist === 1 ? ' KRISTAL' : ' KRISTALLEN'), 'Ze liggen hier in de laatste kamer.', 3.5);
    },
  },
  jacht: {
    naam: 'Grote schoonmaak',
    tekst: m => `Versla ${m.n} keer een ${MONSTERS[m.soort].naam.toLowerCase()} en daarna hun aanvoerder.`,
    kans: 3,
    dag: true,
    maak(m, { rk, zwak }) {
      m.soort = rk(zwak);
      m.n = m.dag ? 8 + m.gevaar : 5 + m.gevaar * 2;
    },
    bouw(k, o) {
      const { c, m } = o;
      k.vijand(m.soort, o.ci, o.mid, {
        eind: true,
        schaal: 1.7,
        hpF: 5 * o.lf,
        kampioen: true,
        naam:
          c.rk(['Opperhoofd', 'Aanvoerder', 'Baasje', 'Voorzitter']) + ' ' + c.rk(['Knak', 'Snotter', 'Wiebel', 'Grijp', 'Plof']),
      });
      losse(k, o, 2 + o.helpers, () => m.soort, {});
    },
    stand: () => (E.jacht < E.m.n ? `${MONSTERS[E.m.soort].naam} ${E.jacht} van ${E.m.n}` : 'Versla de aanvoerder'),
    gedood(soort, v) {
      if (soort !== E.m.soort || v.kampioen || v.hulpje) return;
      E.jacht = Math.min(E.m.n, E.jacht + 1);
      stuur('missieTel');
    },
    // de aanvoerder verslagen telt altijd
    eindDood() {
      E.jacht = E.m.n;
      klaarDoel();
    },
  },
  zegel: {
    naam: 'Breek de zegels',
    tekst: () => 'In de laatste kamer staan drie zegels. Elk zegel dat je breekt roept bewakers op.',
    kans: 1,
    dag: true,
    bouw(k, { ci, mid, h }) {
      k.zegel(ci, 3);
      k.zegel(ci, h - 4);
      k.zegel(ci + 1, mid);
    },
    stand: () => `Zegels ${E.zegels} van 3`,
    magOpen: () => E.zegels >= 3,
  },
  red: {
    naam: 'Bevrijd een bewoner',
    tekst: () => 'Iemand zit opgesloten in de laatste kamer. Versla de bewakers en maak de kooi open.',
    kans: 2,
    verhaal() {
      const b = BEWONERS[volgendeBewoner()];
      return b && `Je bevrijdt ${b.naam}. ${b.vrij}`;
    },
    bouw(k, o) {
      const { c, W } = o;
      k.vijand(W.elite, o.ci - 1, o.mid, {
        eind: true,
        naam: 'Cipier ' + c.rk(['Bonk', 'Grom', 'Snauw', 'Knars', 'Mopper']),
        hpF: 1.4 * o.lf,
      });
      losse(k, o, 3 + o.helpers, () => c.rk([...W.zwak, ...W.schut]));
      k.kooi(o.w - 2.5, o.mid);
    },
    stand: () => 'Bevrijd de gevangene',
  },
  sleutel: {
    naam: 'De zware sleutel',
    tekst: () =>
      'In de laatste kamer ligt een sleutel zo groot als jijzelf. Sjouw hem naar het slot. Met je handen vol kun je niet slaan, wel gooien.',
    kans: 1,
    bouw(k, o) {
      const { c, W, w, h, mid, ci } = o;
      k.sleutel(w - 2.5, mid);
      k.slot(2.5, mid > 3 ? mid - 2.5 : mid + 2.5);
      k.zuil(ci, 3);
      k.zuil(ci, h - 4);
      losse(k, o, 3 + o.helpers, a => c.rk(a % 3 === 0 ? W.schut : W.zwak));
    },
    stand: () => (E.sleutelVast ? 'Breng de sleutel naar het slot' : 'Haal de zware sleutel in de laatste kamer'),
  },
  lift: {
    naam: 'Houd stand',
    tekst: () =>
      'In de laatste kamer hangt een oude lift. Roep hem en houd stand tot hij er is. Je hoeft niet alles te verslaan, alleen te blijven staan.',
    kans: 1,
    bouw(k, { ci, mid, w, h }) {
      k.lift(ci, mid);
      for (const i of [3, w - 4]) for (const j of [3, h - 4]) k.zuil(i, j);
      vaten(k, h);
    },
    stand: () => (E.lift ? `Houd stand: nog ${tellen()} tellen` : 'Roep de lift in de laatste kamer'),
    magOpen: () => E.lift?.klaar,
  },
  bewaak: {
    naam: 'Bewaak Botto',
    tekst: () =>
      'In de laatste kamer zit een kluis op slot. Botto kan hem kraken, maar dat duurt even. Houd de monsters bij hem weg. Ligt Botto neer, dan staat de klok stil.',
    kans: 1,
    bouw(k, { ci, mid, h }) {
      k.kluis(ci + 2, mid);
      k.zuil(3, 3);
      k.zuil(3, h - 4);
      vaten(k, h);
    },
    stand() {
      if (!E.lift) return 'Laat Botto de kluis kraken in de laatste kamer';
      return G.botto?.neer ? 'Botto ligt neer. Help hem overeind' : `Bewaak Botto: nog ${tellen()} tellen`;
    },
    magOpen: () => E.lift?.klaar,
  },
  ontsnap: {
    naam: 'Grijp en ren',
    tekst: () =>
      'In de laatste kamer staat een gouden beeld. Zodra je het pakt loopt de kamer vol lava. Klim naar het portaal bovenin voor je voeten warm worden.',
    kans: 1,
    eigenUitgang: true,
    bouw(k, o) {
      const { c, W, w, h, mid } = o;
      k.idool(w - 3, mid);
      for (const [i, j, hh] of [
        [w - 5, 2, 1.7],
        [w - 7, 3.5, 3.4],
        [2.5, mid + 1.5, 5.1],
        [4.5, h - 3, 6.8],
      ])
        k.plat(i, j, hh, 1.5, 1.5, { rand: true });
      k.lava(6.2, true);
      losse(k, o, 2 + o.helpers, a => c.rk(a % 2 && c.gevaar >= 2 ? W.schut : W.zwak), { eind: true }, w - 5, mid);
      k.uitgang(4.5, h - 3, 6.85);
    },
    stand: () => (E.gegrepen ? 'Klim naar het portaal' : 'Grijp het gouden beeld in de laatste kamer'),
  },
  // halverwege elke wereld: een handlanger met een plan. Dwarsboom je dat, dan gaat er meteen een hoger gevaar open
  handlanger: {
    naam: 'Dwarsboom het plan',
    tekst: m => `${WERELDEN[m.wereld].plan} Versla ${handlangerVan(m).naam}.`,
    verhaal: () =>
      'Een handlanger van Koning Brombeer. Er gaat meteen een hoger gevaar open en de baas van deze wereld wordt zwakker.',
    goud: 1.6,
    arena: W => W.handlanger,
    vuur: true,
    bouw(k, { c, m, W, w, h, mid, ci, lf, arena }) {
      k.vijand(W.handlanger, ci, mid, { eind: true, hpF: lf * (0.95 + 0.06 * Math.min(8, m.gevaar)), baasLvl: 2 });
      arena.bouw(k, c, w, h, mid);
    },
    stand: () => 'Versla ' + handlangerVan(E.m).naam,
    eindDood: klaarDoel,
    beloon(m, uit) {
      const eerst = !handlangerWeg(m.wereld);
      S.vlaggen['handlanger_' + m.wereld] = true;
      const relikwie = willekeurigRelikwie(m.lvl + 1);
      if (krijgItem(relikwie)) uit.relikwie = relikwie;
      if (!eerst) return;
      if (m.gevaar >= S.vrij[m.wereld]) S.vrij[m.wereld] = m.gevaar + 1;
      uit.vrij = `Zijn plan is mislukt. Gevaar ${S.vrij[m.wereld]} in ${WERELDEN[m.wereld].naam} is open, en Jaimy kan een beeld van hem maken`;
    },
  },
  baas: {
    naam: 'Versla de baas',
    tekst: m => `Aan het eind zit ${baasVan(m).naam}. Die moet weg.`,
    verhaal: () =>
      'Versla de baas en breng een schildplaat van Dobber terug. Het eiland groeit en er gaat een nieuwe wereld open.',
    goud: 2,
    arena: W => W.baas,
    vuur: true,
    bouw(k, { c, m, W, w, h, mid, ci, arena }) {
      // heb je zijn handlanger al verslagen, dan staat hij er minder sterk voor
      const alleen = handlangerWeg(m.wereld) ? 0.85 : 1;
      k.vijand(W.baas, ci, mid, { eind: true, hpF: alleen * (1 + 0.08 * Math.min(8, m.gevaar)), baasLvl: 3 });
      arena.bouw(k, c, w, h, mid);
    },
    stand: () => 'Versla ' + baasVan(E.m).naam,
    eindDood() {
      S.vlaggen['baasweg_' + E.m.wereld] = true;
      klaarDoel();
    },
    // het voorwerp van deze baas, een relikwie en een schildplaat van Dobber. De eerste keer gaat de volgende wereld open
    beloon(m, uit) {
      const { baasbuit } = WERELDEN[m.wereld],
        volgende = m.wereld + 1;
      if (baasbuit) {
        const u = maakUniek(baasbuit, S.klasse);
        u.ilvl = m.lvl + 3;
        for (const st in u.st) u.st[st] = Math.round(((u.st[st] * (m.lvl + 3)) / Math.max(1, u.ilvl0 || 5)) * 0.6 + u.st[st]);
        if (krijgItem(u)) uit.baasItem = u;
      }
      const relikwie = willekeurigRelikwie(m.lvl + 2);
      if (krijgItem(relikwie)) uit.relikwie = relikwie;
      S.scherven = Math.max(S.scherven, volgende);
      if (WERELDEN[volgende] && !S.vrij[volgende]) {
        S.vrij[volgende] = 1;
        uit.vrij = `Een schildplaat van Dobber! Hij zwemt door naar ${WERELDEN[volgende].naam}`;
        stuur('scherf', volgende);
      }
    },
  },
};
