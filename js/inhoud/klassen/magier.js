// De magiër. Uitleg van alle velden staat in index.js.

import { K, stuur } from '../../basis.js';
import { JAN } from '../uiterlijk/kleuren.js';
import { sfx } from '../../geluid.js';

export const MAGIER = {
  naam: 'Magiër',
  kort: 'Vuurballen, ijs en bliksem. Breekbaar, maar met de grootste knallen.',
  wapen: 'staf',
  bron: 'Mana',
  bronKleur: '#6aa8ff',
  bronHerstel: 11, // per tel
  levenF: 0.94,
  pantserF: 0.8,
  basis: 'vuurbal',
  tweede: 'ijsstraal',
  speciaal: 'verdedig',
  v: ['flits', 'vorstnova', 'kettingbliksem', 'meteoor'],
  ult: 'arcanestorm',
  stijl: 'staf',
  verhaal: 'een toverstaf die',
  helm: () => 'punthoed',
  look: {
    ...JAN,
    wapen: 'staf',
    helm: 'punthoed',
    helmKleur: '#5b3797',
    shirt: '#5b3797',
    shirt2: '#f9b3d5',
    broek: '#5b3797',
    cape: '#7a4fc4',
    wapenGloed: '#f9b3d5',
  },
  kleding: {
    hoofd: 'Punthoed',
    schouders: 'Mantelkraag',
    borst: 'Gewaad',
    handen: 'Handschoenen',
    benen: 'Rok',
    voeten: 'Sloffen',
  },
  takken: [
    {
      naam: 'Vuur',
      kort: 'Alles in brand',
      kl: '#ff9a3c',
      look: {
        shirt: '#ff5757',
        shirt2: '#ff9a3c',
        cape: '#ff9a3c',
        capeRand: '#fff069',
        helmKleur: '#ff5757',
        helmKleur2: '#fff069',
      },
    },
    {
      naam: 'Vorst',
      kort: 'Stilzetten en breken',
      kl: '#9fd8ff',
      look: {
        shirt: '#9fd8ff',
        shirt2: '#fffefb',
        cape: '#fffefb',
        capeRand: '#7ab4ff',
        helmKleur: '#7ab4ff',
        helmKleur2: '#fffefb',
      },
    },
    {
      naam: 'Arcaan',
      kort: 'Overal tegelijk',
      kl: '#d9b8ff',
      look: {
        shirt: '#7a4fc4',
        shirt2: '#fff069',
        cape: '#5b3797',
        capeRand: '#fff069',
        helmKleur: '#5b3797',
        helmKleur2: '#f9b3d5',
      },
    },
  ],
  talenten: [
    {
      id: 'm_vuur',
      tak: 0,
      rij: 0,
      naam: 'Heter vuur',
      icoon: 'vuur',
      tekst: 'Elke vijfde vuurbal is een reuzenvuurbal.',
      meester: 'De reuzenvuurbal laat een brandende plek achter.',
      in: 'wapenstijlen.js',
    },
    {
      id: 'm_brand',
      tak: 0,
      rij: 1,
      naam: 'Nabranden',
      icoon: 'storm',
      tekst: 'Vuurballen zetten vijanden in brand.',
      meester: 'Wie brandt raakt in paniek en rent even weg.',
      raak({ v, o, st, tijd }, n) {
        if (!o.vuur) return;
        v.brand = { t: 3, dps: (st.aanval * 0.36) / 3 };
        if (n < 2 || v.def.baas || v.def.pop || v.paniekNa > tijd || v.staat !== 'jaag') return;
        v.paniekNa = tijd + 9;
        v.vluchtte = true;
        v.staat = 'vlucht';
        v.t = 1.6;
      },
    },
    {
      id: 'm_groot',
      tak: 0,
      rij: 2,
      naam: 'Grote knal',
      icoon: 'bom',
      tekst: 'Vuurballen ontploffen twee keer zo groot, en Meteoor brengt een kleintje mee.',
      meester: 'De knal gooit vijanden omver.',
      in: 'wapenstijlen.js',
    },
    {
      id: 'm_fenix',
      tak: 0,
      rij: 3,
      naam: 'Fenixvuur',
      icoon: 'hart',
      tekst: 'Je hebt 8% meer kans op kritiek. Een kritieke vuurbal maakt de volgende gratis en dubbel zo sterk.',
      meester: 'Ga je neer, dan sta je één keer per expeditie op uit het vuur.',
      per: { krit: () => 8 },
      raak({ o, krit, sp }) {
        if (o.vuur && krit) sp.fenix = true;
      },
      neer({ sp, st, eenKeer, ontplof }, n) {
        if (n < 2 || !eenKeer('fenix')) return false;
        sp.hp = Math.round(st.maxLeven * 0.4);
        sp.onkwetsbaar = 2;
        ontplof(sp, { f: 2, kleur: 0xff9a3c, brand: true });
        stuur('melding', 'Uit het vuur herrezen');
        return true;
      },
    },
    {
      id: 'm_ketting',
      tak: 0,
      rij: 4,
      naam: 'Kettingbrand',
      icoon: 'bliksem',
      tekst: 'Een brandende vijand die sneuvelt ontploft en steekt zijn buren aan.',
      meester: 'Bij drie op een rij valt er een meteoor.',
      dood({ v, o, sp, tijd, ontplof }, n) {
        if (o.keten || !(v.brand?.t > 0)) return;
        sp.kettingN = sp.kettingT > tijd ? sp.kettingN + 1 : 1;
        ontplof(v, { f: 0.6, kleur: 0xff9a3c, brand: true, geluid: 'kettingbrand', toon: sp.kettingN * 3 });
        sp.kettingT = tijd + 5;
        if (n > 1 && sp.kettingN >= 3) {
          sp.kettingN = 0;
          stuur('meteoor', v.pos);
        }
      },
    },
    {
      id: 'm_vries',
      tak: 1,
      rij: 0,
      naam: 'Diepvries',
      icoon: 'ijs',
      tekst: 'Je hebt 12% meer leven, en Vorstnova is groter en bevriest langer.',
      meester: 'De vloer blijft glad, vijanden glijden erover uit.',
      per: { leven: () => 0.12 },
      in: 'krachten.js',
    },
    {
      id: 'm_breek',
      tak: 1,
      rij: 1,
      naam: 'Versplinteren',
      icoon: 'bliksem',
      tekst: 'Bevroren vijanden krijgen 25% meer schade, en breken in één klap als ze bijna neer zijn.',
      meester: 'Uit de scherven komt Mana.',
      klap(k) {
        if (k.v.bevroren > 0) k.d *= 1.25;
        if (k.v.bevroren > 0 && !k.v.def.baas && k.v.hp < k.v.maxHp * 0.4) k.d = Math.max(k.d, k.v.hp * 1.1);
      },
      dood({ v, sp }, n) {
        if (n > 1 && v.bevroren > 0) sp.bron = Math.min(100, sp.bron + 15);
      },
    },
    {
      id: 'm_spoor',
      tak: 1,
      rij: 2,
      naam: 'IJsspoor',
      icoon: 'flits',
      tekst: 'Flits laat een ijsexplosie achter waar je vertrok.',
      meester: 'En nog een waar je aankomt.',
      in: 'krachten.js',
    },
    {
      id: 'm_blok',
      tak: 1,
      rij: 3,
      naam: 'IJsblok',
      icoon: 'schild',
      tekst: 'Ben je bijna neer, dan bevriest alles om je heen. Eén keer per minuut.',
      meester: 'Zolang ze vastzitten geneest het ijs je.',
      pijn({ sp, bijnaDood, nova, buff }, n) {
        if (!bijnaDood || sp.cd.ijsblok > 0) return;
        sp.cd.ijsblok = 60;
        nova(sp.pos, 7, 0.6, 3.5);
        if (n > 1) buff('ijsgenees', 3.5);
      },
      elk({ sp, st, dt, heeftBuff }) {
        if (heeftBuff('ijsgenees')) sp.hp = Math.min(st.maxLeven, sp.hp + st.maxLeven * 0.09 * dt);
      },
    },
    {
      id: 'm_scherf',
      tak: 1,
      rij: 4,
      naam: 'IJsscherven',
      icoon: 'waaier',
      tekst: 'Raak je een bevroren vijand, dan vliegen er scherven rond.',
      meester: 'Een scherf kan een nieuwe vijand bevriezen.',
      raak({ v, d, o, vijanden, schadeVijand, stoot, streep }, rang) {
        if (o.keten || o.dot || !(v.bevroren > 0)) return;
        let n = 0;
        for (const w of vijanden)
          if (w !== v && !w.dood && !w.weg && n < 4 && w.pos.distanceTo(v.pos) < 6) {
            n++;
            schadeVijand(w, d * 0.45, { vast: true, dot: true, keten: 1 });
            w.traag = Math.max(w.traag || 0, 2);
            if (rang > 1 && !w.def.baas && Math.random() < 0.3) w.bevroren = 1.5;
            const hoog = x => x.pos.clone().setY(x.pos.y + 1);
            stoot(hoog(w), 5, [0x9fd8ff, K.CREAM], 4, 3);
            streep(hoog(v), hoog(w), 0.3, 0x9fd8ff, 0.3);
          }
        if (n) sfx('scherven', { vol: 0.5 });
      },
    },
    {
      id: 'm_bron',
      tak: 2,
      rij: 0,
      naam: 'Diepe bron',
      icoon: 'fles',
      tekst: 'Elke vijand die je verslaat geeft Mana terug.',
      meester: 'Met volle Mana is je volgende kracht gratis.',
      dood({ sp }) {
        sp.bron = Math.min(100, sp.bron + 12);
      },
      kracht(k, n) {
        if (n > 1 && k.sp.bron >= 99) k.kost = 0;
      },
    },
    {
      id: 'm_geleid',
      tak: 2,
      rij: 1,
      naam: 'Geleiding',
      icoon: 'bliksem',
      tekst: 'Kettingbliksem springt twee keer vaker en doet 20% meer schade.',
      meester: 'Aan het eind springt hij via jou weer helemaal opnieuw.',
      in: 'krachten.js',
    },
    {
      id: 'm_flits',
      tak: 2,
      rij: 2,
      naam: 'Dubbele flits',
      icoon: 'flits',
      tekst: 'Je loopt 6% sneller en kunt twee keer achter elkaar flitsen.',
      meester: 'Een derde keer als je er iemand mee raakt.',
      per: { snelheid: () => 0.06 },
      in: 'krachten.js',
    },
    {
      id: 'm_storm',
      tak: 2,
      rij: 3,
      naam: 'Oog van de storm',
      icoon: 'storm',
      tekst: 'Arcane storm duurt langer en geneest je.',
      meester: 'De storm trekt vijanden naar je toe.',
      in: 'krachten.js',
    },
    {
      id: 'm_spoorflits',
      tak: 2,
      rij: 4,
      naam: 'Bliksemspoor',
      icoon: 'staf',
      tekst: 'Flits slaat in op alles tussen vertrek en aankomst.',
      meester: 'Het spoor blijft staan, wie erdoor loopt krijgt een schok.',
      in: 'krachten.js',
    },
  ],
};
