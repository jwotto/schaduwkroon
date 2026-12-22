// De zwaardvechter. Uitleg van alle velden staat in index.js.

import { HEX, K } from '../../basis.js';
import { sfx } from '../../geluid.js';
import { JAN } from '../uiterlijk/kleuren.js';

export const KRIJGER = {
  naam: 'Zwaardvechter',
  kort: 'Midden in het gevecht. Hakken, blokken met je schild en door vijanden heen stormen.',
  wapen: 'zwaard',
  schild: true,
  bron: 'Woede',
  bronKleur: HEX.KORAAL,
  bronHerstel: 0, // per tel
  levenF: 1.3,
  pantserF: 1.35,
  basis: 'houw',
  tweede: 'zwareklap',
  speciaal: 'verdedig',
  v: ['stormloop', 'wervelwind', 'grondklap', 'strijdkreet'],
  ult: 'titanenwoede',
  takken: ['Wapenmeester', 'Schildwacht', 'Berserker'],
  stijl: 'zwaard',
  verhaal: 'een zwaard dat',
  bronBegin: 0, // woede bouw je op in het gevecht
  bronRaak: 7,
  bronPijn: 5,
  bronRust: 4,
  blok: { laat: 0.15, kost: 20, terug: 1.8, loop: 0.55, zoomt: false },
  helm: ({ pracht, tier }) => (pracht >= 4 ? 'vleugel' : pracht >= 3 ? 'hoorn' : tier ? 'helm' : 'leer'),
  look: {
    ...JAN,
    wapen: 'zwaard',
    schild: '#0061e0',
    helm: 'hoorn',
    helmKleur: '#8d93a6',
    shirt: '#8d93a6',
    shirt2: '#c9d2e3',
    schouder: '#c9d2e3',
    schouderStijl: 'rand',
    broek: '#4a4f7a',
  },
  kleding: {
    hoofd: 'Helm',
    schouders: 'Schouderplaten',
    borst: 'Kuras',
    handen: 'Handschoenen',
    benen: 'Beenplaten',
    voeten: 'Laarzen',
  },
  talenten: [
    {
      id: 'k_schade',
      tak: 0,
      rij: 0,
      max: 3,
      naam: 'Scherp staal',
      tekst: 'Elke rake klap maakt de volgende sterker, tot vijf keer. Raak je 2 seconden niets, dan ben je het kwijt.',
      icoon: 'zwaard',
      alleenKlasse: true,
      klap(k, n) {
        const { sp, o, tijd, getal } = k;
        if (o.dot) return;
        const reeks = sp.staal && sp.staal.t > tijd ? sp.staal.n : 0;
        k.d *= 1 + 0.02 * n * reeks;
        if (reeks === 4) getal(sp.pos, 'scherp!', 'krit');
        sp.staal = { n: Math.min(5, reeks + 1), t: tijd + 2 };
      },
    },
    {
      id: 'k_krit',
      tak: 0,
      rij: 0,
      max: 3,
      naam: 'Zwakke plek',
      tekst: 'Elke zesde klap is zeker kritiek. Per rang één klap eerder.',
      icoon: 'oog',
      per: { zekerKrit: 1 },
    },
    {
      id: 'k_combo',
      tak: 0,
      rij: 1,
      max: 2,
      naam: 'Zware slag',
      tekst: 'Je derde klap doet 25% extra schade per rang.',
      icoon: 'zwaard',
      in: 'wapenstijlen.js',
    },
    {
      id: 'k_bloed',
      tak: 0,
      rij: 2,
      max: 1,
      naam: 'Diepe wonden',
      tekst: 'Je zware slag laat vijanden 4 seconden bloeden.',
      icoon: 'drank',
      in: 'wapenstijlen.js',
    },
    {
      id: 'k_bereik',
      tak: 0,
      rij: 3,
      max: 2,
      naam: 'Lange armen',
      tekst: 'Je zwaard reikt 12% verder per rang.',
      icoon: 'zwaard',
      in: 'wapenstijlen.js',
    },
    {
      id: 'k_nagalm',
      tak: 0,
      rij: 5,
      max: 1,
      naam: 'Nagalm',
      tekst: 'Je zware slag stuurt een schokgolf vooruit die door alle vijanden heen snijdt.',
      in: 'wapenstijlen.js',
    },
    {
      id: 'k_executie',
      tak: 0,
      rij: 4,
      max: 1,
      naam: 'Genadeslag',
      tekst: 'Dubbele schade op vijanden met minder dan een kwart leven.',
      icoon: 'pijl',
      alleenKlasse: true,
      klap(k) {
        if (k.v.hp < k.v.maxHp * 0.25) k.d *= k.v.def.baas ? 1.4 : 2;
      },
    },
    {
      id: 'k_leven',
      tak: 1,
      rij: 0,
      max: 3,
      naam: 'IJzeren gestel',
      tekst: '6% meer leven per rang.',
      icoon: 'hart',
      per: { leven: 0.06 },
    },
    {
      id: 'k_pantser',
      tak: 1,
      rij: 0,
      max: 3,
      naam: 'Dik pantser',
      tekst: '8% meer pantser per rang.',
      icoon: 'borst',
      per: { pantser: 0.08 },
    },
    {
      id: 'k_blok',
      tak: 1,
      rij: 1,
      max: 2,
      naam: 'Schildmeester',
      tekst: 'Blokken kost 25% minder Woede per rang.',
      icoon: 'schild',
      blok(k, n) {
        k.kost *= 1 - 0.15 * n;
        if (k.eigen) k.laat *= 1 - 0.2 * n;
      },
    },
    {
      id: 'k_kaats',
      tak: 1,
      rij: 2,
      max: 1,
      naam: 'Terugkaatsen',
      tekst: 'Projectielen die je blokt, vliegen terug naar de schutter.',
      icoon: 'schild',
      kogel({ p, sp, schadeVijand }) {
        p.van = 'speler';
        p.v.multiplyScalar(-1.3);
        p.schade = (p.schade || 10) * 2;
        p.raak = (pp, v) => schadeVijand(v, pp.schade, { vast: true });
        sfx('blok');
        return true;
      },
    },
    {
      id: 'k_doorn',
      tak: 1,
      rij: 3,
      max: 2,
      naam: 'Doornen',
      tekst: 'Wie jou van dichtbij raakt, krijgt 15% van die schade terug per rang.',
      icoon: 'schild',
      pijn({ d, o, schadeVijand }, n) {
        if (o.van && !o.ver) schadeVijand(o.van, d * 0.15 * n, { vast: true, dot: true });
      },
    },
    {
      id: 'k_muur',
      tak: 1,
      rij: 5,
      max: 1,
      naam: 'Levende muur',
      tekst: 'Een tegenstoot smijt alle vijanden om je heen weg en geeft je een schild.',
      alleenKlasse: true,
      tegenstoot({ sp, st, ring, getal, duw, alleVijandenBij }) {
        alleVijandenBij(sp.pos.x, sp.pos.z, 6.5, w => {
          if (!w.def.baas) duw(w, sp.pos, 3);
        });
        sp.schild = Math.max(sp.schild || 0, Math.round(st.maxLeven * 0.2));
        ring(sp.pos, 6.5, K.BLAUW, 0.45);
        getal(sp.pos, 'schild', 'genees');
      },
    },
    {
      id: 'k_laatste',
      tak: 1,
      rij: 4,
      max: 1,
      naam: 'Laatste verzet',
      tekst: 'Zakt je leven onder de 30%, dan krijg je 6 seconden lang de helft minder schade. Eén keer per minuut.',
      icoon: 'hart',
      pijn({ sp, bijnaDood, buff, getal }) {
        if (!bijnaDood || sp.cd.laatste > 0) return;
        sp.cd.laatste = 60;
        buff('laatste', 6);
        getal(sp.pos, 'Laatste verzet!', 'krit');
      },
    },
    {
      id: 'k_woede',
      tak: 2,
      rij: 0,
      max: 3,
      naam: 'Opgekropte woede',
      tekst: 'Een klap incasseren maakt je kwaad. Je krijgt er Woede van, meer per rang.',
      icoon: 'vuur',
      alleenKlasse: true,
      geslagen({ sp }, n) {
        sp.bron = Math.min(100, sp.bron + 6 * n);
      },
    },
    {
      id: 'k_voet',
      tak: 2,
      rij: 0,
      max: 3,
      naam: 'Stormpas',
      tekst: 'Je loopt 3% sneller per rang.',
      icoon: 'voeten',
      per: { snelheid: 0.03 },
    },
    {
      id: 'k_storm',
      tak: 2,
      rij: 1,
      max: 1,
      naam: 'Doorstormen',
      tekst: 'Versla je iemand met Stormloop, dan kun je meteen opnieuw.',
      icoon: 'storm',
      in: 'krachten.js',
    },
    {
      id: 'k_wervel',
      tak: 2,
      rij: 2,
      max: 2,
      naam: 'Orkaan',
      tekst: 'Wervelwind is 20% groter en duurt een halve seconde langer per rang.',
      icoon: 'draai',
      in: 'krachten.js',
    },
    {
      id: 'k_roof',
      tak: 2,
      rij: 3,
      max: 2,
      naam: 'Bloeddorst',
      tekst: 'Je klappen genezen je voor 2% van de schade per rang.',
      icoon: 'hart',
      alleenKlasse: true,
      raak({ d, o, genees }, n) {
        if (!o.dot && !o.botto) genees(d * 0.02 * n, 'stil');
      },
    },
    {
      id: 'k_bloedbad',
      tak: 2,
      rij: 5,
      max: 1,
      naam: 'Bloedbad',
      tekst: 'Wie je verslaat ontploft en raakt iedereen die ernaast staat.',
      alleenKlasse: true,
      dood({ v, o, ontplof }) {
        if (!o.keten) ontplof(v, { f: 0.7, kleur: K.KORAAL });
      },
    },
    {
      id: 'k_titaan',
      tak: 2,
      rij: 4,
      max: 1,
      naam: 'Onstuitbaar',
      tekst: 'Titanenwoede duurt 5 seconden langer.',
      icoon: 'kroon',
      in: 'krachten.js',
    },
  ],
};
