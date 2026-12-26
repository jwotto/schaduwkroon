// De zwaardvechter. Uitleg van alle velden staat in index.js.

import { HEX, K, stuur } from '../../basis.js';
import { JAN } from '../uiterlijk/kleuren.js';
import { sfx } from '../../geluid.js';

const bijna = v => v.hp < v.maxHp * 0.25; // bijna neer

export const KRIJGER = {
  naam: 'Zwaardvechter',
  kort: 'Midden in het gevecht. Blok op het laatste moment, dan sla je keihard terug.',
  wapen: 'zwaard',
  schild: true,
  bron: 'Woede',
  bronKleur: HEX.KORAAL,
  bronHerstel: 0, // per tel
  levenF: 1.12,
  pantserF: 0.95,
  basis: 'houw',
  tweede: 'zwareklap',
  speciaal: 'verdedig',
  v: ['stormloop', 'wervelwind', 'grondklap', 'strijdkreet'],
  ult: 'titanenwoede',
  stijl: 'zwaard',
  verhaal: 'een zwaard dat',
  bronBegin: 0, // woede bouw je op in het gevecht
  bronRaak: 5,
  bronPijn: 3,
  bronTegen: 30, // op tijd blokken is de snelste weg naar volle Woede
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
  takken: [
    {
      naam: 'Wapenmeester',
      kort: 'Steeds hardere klappen',
      kl: '#fff069',
      look: {
        shirt: '#e8b84a',
        shirt2: '#fffefb',
        cape: '#fffefb',
        capeRand: '#e8b84a',
        helmKleur: '#e8b84a',
        helmKleur2: '#fff069',
      },
    },
    {
      naam: 'Schildwacht',
      kort: 'Laat ze maar komen',
      kl: '#7ab4ff',
      look: {
        shirt: '#0061e0',
        shirt2: '#c9d2e3',
        cape: '#1f3570',
        capeRand: '#fff069',
        helmKleur: '#0061e0',
        helmKleur2: '#fff069',
      },
    },
    {
      naam: 'Berserker',
      kort: 'Hoe bozer, hoe beter',
      kl: '#ff5757',
      look: {
        shirt: '#c2452e',
        shirt2: '#1a1a2e',
        cape: '#1a1a2e',
        capeRand: '#ff5757',
        helmKleur: '#ff5757',
        helmKleur2: '#ff9a3c',
      },
    },
  ],
  talenten: [
    {
      id: 'k_staal',
      tak: 0,
      rij: 0,
      naam: 'Scherp staal',
      icoon: 'zwaard',
      tekst: 'Elke rake klap maakt de volgende 3% sterker, tot vijf keer.',
      meester: 'Bij vijf gaat je zwaard gloeien en reikt het verder.',
      klap(k, n) {
        const { sp, o, tijd, getal } = k;
        if (o.dot) return;
        const reeks = sp.staal && sp.staal.t > tijd ? sp.staal.n : 0;
        k.d *= 1 + 0.03 * reeks;
        if (reeks === 4) getal(sp.pos, 'scherp!', 'krit');
        if (n > 1 && reeks >= 4) sp.gloeit = tijd + 2.5; // het zwaard gloeit en reikt verder (wapenstijlen.js)
        sp.staal = { n: Math.min(5, reeks + 1), t: tijd + 2.5 };
      },
    },
    {
      id: 'k_slag',
      tak: 0,
      rij: 1,
      naam: 'Zware slag',
      icoon: 'bom',
      tekst: 'Je derde klap doet 25% meer schade en slaat vijanden omver.',
      meester: 'Vliegt er een tegen een muur, dan blijft hij versuft liggen.',
      klap(k) {
        if (k.o.zwaar) k.d *= 1.25;
      },
      raak({ v, o, sp, tijd, duw }) {
        if (!o.zwaar || v.def.baas) return;
        duw(v, sp.pos, 3);
        v.verdoofd = Math.max(v.verdoofd || 0, v.def.elite || v.kampioen ? 0 : 0.15);
        v.slagT = tijd + 1.2;
      },
      bonk({ v, tijd }, n) {
        if (n > 1 && v.slagT > tijd && !v.def.baas) v.verdoofd = 1.9;
      },
    },
    {
      id: 'k_bloed',
      tak: 0,
      rij: 2,
      naam: 'Diepe wonden',
      icoon: 'drank',
      tekst: 'Je zwaard reikt 12% verder, en je zware slag laat vijanden bloeden.',
      meester: 'Vijanden die bloeden laten hartjes vallen.',
      per: { reik: () => 0.12 },
      raak({ v, o, st }) {
        if (o.zwaar) v.gif = { t: 4, dps: (st.aanval * 0.6) / 4, bloed: true };
      },
      gifTik({ v, e }, n) {
        if (n > 1 && e.bloed && Math.random() < 0.12) stuur('hart', v.pos);
      },
    },
    {
      id: 'k_genade',
      tak: 0,
      rij: 3,
      naam: 'Genadeslag',
      icoon: 'kroon',
      tekst: 'Je hebt 6% meer kans op kritiek, en doet anderhalf keer zoveel schade op een vijand die bijna neer is.',
      meester: 'Sneuvelt hij, dan kun je meteen doorslaan en is je zware slag dichterbij.',
      per: { krit: () => 6 },
      klap(k) {
        if (bijna(k.v) && !k.o.dot) k.d *= k.v.def.baas ? 1.25 : 1.5;
      },
      dood({ o, sp }, n) {
        if (n < 2 || o.dot || o.makker) return;
        sp.combo = Math.max(sp.combo, 1);
        sp.vuurCd = Math.min(sp.vuurCd, 0.12);
      },
    },
    {
      id: 'k_nagalm',
      tak: 0,
      rij: 4,
      naam: 'Nagalm',
      icoon: 'roep',
      tekst: 'Je zware slag stuurt een schokgolf door iedereen heen.',
      meester: 'De schokgolf komt ook weer terug.',
      in: 'wapenstijlen.js',
    },
    {
      id: 'k_blok',
      tak: 1,
      rij: 0,
      naam: 'Schildmeester',
      icoon: 'schild',
      tekst: 'Je hebt 15% meer pantser, en elke klap die je blokt geeft je Woede.',
      meester: 'Je kunt rennen terwijl je blokt.',
      per: { pantser: () => 0.15, blokLoop: (S, n) => (n > 1 ? 0.95 : 0) },
      blok(k) {
        k.kost *= 0.7;
        k.sp.bron = Math.min(100, k.sp.bron + 8);
      },
    },
    {
      id: 'k_kaats',
      tak: 1,
      rij: 1,
      naam: 'Terugkaatsen',
      icoon: 'draai',
      tekst: 'Schoten die je blokt vliegen terug naar de schutter.',
      meester: 'Ze komen terug als drie schoten tegelijk.',
      kogel({ p, schadeVijand, kopie }, n) {
        p.van = 'speler';
        p.v.multiplyScalar(-1.3);
        p.schade = (p.schade || 10) * 2;
        p.raak = (pp, v) => schadeVijand(v, pp.schade, { vast: true });
        if (n > 1) for (const hoek of [-0.25, 0.25]) kopie(p, hoek);
        sfx('blok');
        return true;
      },
    },
    {
      id: 'k_doorn',
      tak: 1,
      rij: 2,
      naam: 'Doornen',
      icoon: 'ijs',
      tekst: 'Wie jou van dichtbij raakt, krijgt zelf ook een klap.',
      meester: 'En hij vliegt een stuk achteruit.',
      pijn({ d, o, sp, st, schadeVijand, duw }, n) {
        if (!o.van || o.ver) return;
        schadeVijand(o.van, d * 0.25 + st.aanval * 0.2, { vast: true, dot: true });
        if (n > 1 && !o.van.def.baas) duw(o.van, sp.pos, 3);
      },
    },
    {
      id: 'k_laatste',
      tak: 1,
      rij: 3,
      naam: 'Laatste verzet',
      icoon: 'hart',
      tekst: 'Je hebt 12% meer leven. Ben je bijna neer, dan houd je zes tellen veel meer uit.',
      meester: 'Zolang het duurt kun je niet neergaan.',
      per: { leven: () => 0.12 },
      pijn({ sp, bijnaDood, buff, getal }) {
        if (!bijnaDood || sp.cd.laatste > 0) return;
        sp.cd.laatste = 60;
        buff('laatste', 6);
        getal(sp.pos, 'Laatste verzet!', 'krit');
      },
      neer({ heeftBuff }, n) {
        return n > 1 && heeftBuff('laatste') > 0;
      },
    },
    {
      id: 'k_muur',
      tak: 1,
      rij: 4,
      naam: 'Levende muur',
      icoon: 'kroon',
      tekst: 'Een tegenstoot smijt iedereen weg en geeft je een schild.',
      meester: 'Het schild is de helft sterker.',
      tegenstoot({ sp, st, makker, ring, koepel, getal, duw, alleVijandenBij }, n) {
        alleVijandenBij(sp.pos.x, sp.pos.z, 6.5, w => {
          if (!w.def.baas) duw(w, sp.pos, 3);
        });
        sp.schild = Math.max(sp.schild || 0, Math.round(st.maxLeven * (n > 1 && !makker ? 0.3 : 0.2)));
        if (n > 1) stuur('makkerSchild', st.maxLeven * 0.2);
        ring(sp.pos, 6.5, K.BLAUW, 0.45);
        koepel(sp.pos, 6, K.BLAUW, 0.55);
        sfx('levendeMuur', { vol: 0.7 });
        getal(sp.pos, 'schild', 'genees');
      },
    },
    {
      id: 'k_woede',
      tak: 2,
      rij: 0,
      naam: 'Opgekropte woede',
      icoon: 'vuur',
      tekst: 'Elke klap die je krijgt geeft extra Woede.',
      meester: 'Met een volle balk sla je een stuk sneller.',
      geslagen({ sp }) {
        sp.bron = Math.min(100, sp.bron + 10);
      },
      raak({ o, sp, buff }, n) {
        if (n > 1 && !o.dot && sp.bron >= 99) buff('haast', 1.5, 0.2);
      },
    },
    {
      id: 'k_storm',
      tak: 2,
      rij: 1,
      naam: 'Doorstormen',
      icoon: 'flits',
      tekst: 'Je loopt 6% sneller. Versla je iemand met Stormloop, dan mag je meteen weer.',
      meester: 'Elke vijand die je raakt maakt je Stormloop langer.',
      per: { snelheid: () => 0.06 },
      in: 'krachten.js',
    },
    {
      id: 'k_roof',
      tak: 2,
      rij: 2,
      naam: 'Bloeddorst',
      icoon: 'drank',
      tekst: 'Je klappen genezen je een beetje, en na een tegenstoot een stuk meer.',
      meester: 'Ben je al helemaal fit, dan wordt het een schild.',
      raak({ d, o, sp, st, genees, tijd }, n) {
        if (o.dot || o.makker) return;
        const f = sp.wraakT > tijd ? 0.02 : 0.007,
          over = sp.hp + d * f - st.maxLeven;
        genees(d * f, 'stil');
        if (n > 1 && over > 0) sp.schild = Math.min(st.maxLeven * 0.25, (sp.schild || 0) + over);
      },
    },
    {
      id: 'k_titaan',
      tak: 2,
      rij: 3,
      naam: 'Onstuitbaar',
      icoon: 'kroon',
      tekst: 'Titanenwoede duurt vijf tellen langer, en Wervelwind is een kwart groter.',
      meester: 'Elke vijand die je verslaat houdt hem langer aan.',
      // hoe lang hij duurt staat bij de kracht, in krachten.js: T('k_titaan')
      dood({ sp, heeftBuff }, n) {
        if (n > 1 && heeftBuff('woede')) sp.buffs.woede.t += 1.5;
      },
    },
    {
      id: 'k_bloedbad',
      tak: 2,
      rij: 4,
      naam: 'Bloedbad',
      icoon: 'bom',
      tekst: 'Wie je verslaat ontploft tussen zijn vrienden.',
      meester: 'Elke ontploffing kan een nieuwe starten.',
      dood({ v, o, ontplof }, n) {
        const keten = (o.keten || 0) + 1;
        if (keten <= (n > 1 ? 2 : 1)) ontplof(v, { f: 0.32, kleur: K.KORAAL, keten, geluid: 'bloedbad', toon: keten * 2 });
      },
    },
  ],
};
