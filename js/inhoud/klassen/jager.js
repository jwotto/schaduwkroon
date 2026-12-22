// De boogschutter. Uitleg van alle velden staat in index.js.

import { HEX, K, stuur } from '../../basis.js';
import { JAN } from '../uiterlijk/kleuren.js';
import { sfx } from '../../geluid.js';

const bijna = v => v.hp < v.maxHp * 0.25; // bijna neer

// drie pijlen in een waaier, een tel nadat je bent weggedoken
const groet = ({ pijl, kan, sp, ring }, wacht = 430) =>
  setTimeout(() => {
    if (!kan()) return;
    for (const s of [-0.2, 0, 0.2]) pijl(0.5, { snel: 70, spreidH: s, spoor: K.KORAAL });
    ring(sp.pos, 2.6, K.KORAAL, 0.3);
    sfx('groet', { vol: 0.6 });
  }, wacht);
export const JAGER = {
  naam: 'Boogschutter',
  kort: 'Span je boog, richt zelf en schiet van ver. Kopschoten doen extra pijn.',
  wapen: 'boog',
  koker: true, // pijlen op de rug
  bron: 'Focus',
  bronKleur: HEX.ZON,
  bronHerstel: 13, // per tel
  levenF: 1.05,
  pantserF: 1,
  basis: 'schot',
  tweede: 'snelschot',
  speciaal: 'verdedig',
  v: ['splijtpijl', 'pijlenregen', 'explosiefpijl', 'vriespijl'],
  ult: 'stormsalvo',
  stijl: 'boog',
  verhaal: 'een boog die',
  helm: ({ pracht }) => (pracht >= 2 ? 'veer' : 'kap'),
  look: {
    ...JAN,
    wapen: 'boog',
    koker: '#8a5a3c',
    helm: 'kap',
    helmKleur: '#2f6b4f',
    cape: '#2f6b4f',
    shirt: '#3d8a5f',
    shirt2: '#e8c66a',
  },
  kleding: {
    hoofd: 'Kap',
    schouders: 'Schouderlappen',
    borst: 'Wambuis',
    handen: 'Handschoenen',
    benen: 'Broek',
    voeten: 'Laarzen',
  },
  takken: [
    {
      naam: 'Scherpschutter',
      kort: 'Eén perfect schot',
      kl: '#fff069',
      look: {
        shirt: '#1f3570',
        shirt2: '#fff069',
        cape: '#0061e0',
        capeRand: '#fff069',
        helmKleur: '#1f3570',
        helmKleur2: '#fff069',
      },
    },
    {
      naam: 'Stormschutter',
      kort: 'Alles vol pijlen',
      kl: '#ff9a3c',
      look: {
        shirt: '#ff5757',
        shirt2: '#fff069',
        cape: '#ff9a3c',
        capeRand: '#ff5757',
        helmKleur: '#ff5757',
        helmKleur2: '#fff069',
      },
    },
    {
      naam: 'Woudloper',
      kort: 'Nooit stilstaan',
      kl: '#38c789',
      look: {
        shirt: '#6b4a32',
        shirt2: '#38c789',
        cape: '#2f6b4f',
        capeRand: '#38c789',
        helmKleur: '#2f6b4f',
        helmKleur2: '#38c789',
      },
    },
  ],
  talenten: [
    {
      id: 'j_hand',
      tak: 0,
      rij: 0,
      naam: 'Vaste hand',
      icoon: 'boog',
      tekst: 'Je spant je boog 15% sneller en een volledig gespannen schot verdooft de vijand.',
      meester: 'Een schot op een verdoofde vijand is zeker kritiek.',
      per: { span: () => 0.15 },
      klap(k, n) {
        if (n > 1 && k.v.verdoofd > 0 && !k.o.dot) k.krit = true;
        if (k.o.geladen && !k.v.def.baas) k.v.verdoofd = Math.max(k.v.verdoofd || 0, 0.8);
      },
    },
    {
      id: 'j_kop',
      tak: 0,
      rij: 1,
      naam: 'Koppensneller',
      icoon: 'oog',
      tekst: 'Kopschoten doen anderhalf keer zoveel schade en geven je Focus terug.',
      meester: 'Na een kopschot staat je boog meteen weer op spanning. Kan elke drie tellen.',
      klap(k) {
        if (k.o.kop) k.d *= 1.5;
      },
      raak({ o, sp }, n) {
        if (!o.kop || o.dot) return;
        sp.bron = Math.min(100, sp.bron + 12);
        if (n > 1 && !(sp.cd.kop > 0)) {
          sp.cd.kop = 3;
          sp.spanKlaar = true;
        }
      },
    },
    {
      id: 'j_door',
      tak: 0,
      rij: 2,
      naam: 'Doorboren',
      icoon: 'pijl',
      tekst: 'Gespannen pijlen vliegen dwars door vijanden heen.',
      meester: 'Elke vijand die hij doorboort maakt de pijl sterker.',
      in: 'krachten.js',
    },
    {
      id: 'j_genade',
      tak: 0,
      rij: 3,
      naam: 'Genadeschot',
      icoon: 'bom',
      tekst: 'Een gespannen schot doet dubbele schade op een vijand die bijna neer is.',
      meester: 'Sneuvelt hij door een gespannen schot, dan krijg je er een cadeau.',
      klap(k) {
        if (k.o.geladen && bijna(k.v)) k.d *= k.v.def.baas ? 1.4 : 2;
      },
      dood({ o, sp }, n) {
        if (n > 1 && o.geladen) sp.spanKlaar = true;
      },
    },
    {
      id: 'j_kaats',
      tak: 0,
      rij: 4,
      naam: 'Kaatspijl',
      icoon: 'bliksem',
      tekst: 'Je gespannen pijl springt door naar een tweede vijand.',
      meester: 'Hij kaatst door tot hij er vier heeft geraakt.',
      in: 'krachten.js',
    },
    {
      id: 'j_dubbel',
      tak: 1,
      rij: 0,
      naam: 'Dubbel geluk',
      icoon: 'waaier',
      tekst: 'Elk derde schot stuurt gratis een tweede pijl mee.',
      meester: 'Elk derde schot stuurt er drie mee, en je spant je boog nog eens 15% sneller.',
      per: { span: (S, n) => (n > 1 ? 0.15 : 0) },
      in: 'krachten.js',
    },
    {
      id: 'j_waaier',
      tak: 1,
      rij: 1,
      naam: 'Brede waaier',
      icoon: 'regen',
      tekst: 'Splijtpijl schiet vijf pijlen in plaats van drie, en Pijlenregen is een kwart groter.',
      meester: 'Je schiet ook een waaier naar achteren.',
      in: 'krachten.js',
    },
    {
      id: 'j_brand',
      tak: 1,
      rij: 2,
      naam: 'Brandpijl',
      icoon: 'vuur',
      tekst: 'Je Explosieve pijl laat brandende grond achter.',
      meester: 'Vijanden die branden steken hun buren aan.',
      // de brandende grond zelf staat bij de kracht, in krachten.js: T('j_brand')
      brandt({ v, e, alleVijandenBij }, n) {
        if (n < 2 || e.over) return;
        alleVijandenBij(v.pos.x, v.pos.z, 2.6, w => {
          if (w !== v && !(w.brand?.t > 0)) w.brand = { t: 3, dps: e.dps, over: true };
        });
      },
    },
    {
      id: 'j_salvo',
      tak: 1,
      rij: 3,
      naam: 'Eindeloos salvo',
      icoon: 'storm',
      tekst: 'Stormsalvo duurt langer en elke treffer geeft Focus terug.',
      meester: 'Je kunt tijdens het salvo op volle snelheid rennen.',
      in: 'krachten.js',
    },
    {
      id: 'j_groet',
      tak: 1,
      rij: 4,
      naam: 'Afscheidsgroet',
      icoon: 'rolI',
      tekst: 'Na elke koprol schiet je vanzelf drie pijlen.',
      meester: 'Ook na een muursprong en een luchtsprint.',
      ontweken(k, n) {
        if (k.soort === 'rol' || (n > 1 && k.soort === 'sprint')) groet(k);
      },
      muursprong(k, n) {
        if (n > 1) groet(k, 60);
      },
    },
    {
      id: 'j_rol',
      tak: 2,
      rij: 0,
      naam: 'Rolmeester',
      icoon: 'rolI',
      tekst: 'Je loopt 6% sneller en kunt twee keer achter elkaar rollen.',
      meester: 'Rol je tegen een vijand aan, dan gaat hij onderuit.',
      per: { snelheid: () => 0.06 },
      ontwijk(k) {
        if (k.soort !== 'rol') return;
        if (k.sp.rolTwee > k.tijd) k.sp.rolTwee = 0;
        else {
          k.cd = 0.5;
          k.sp.rolTwee = k.tijd + 1.3;
        }
      },
      rolt({ sp, tijd, alleVijandenBij, duw }, n) {
        if (n < 2) return;
        alleVijandenBij(sp.pos.x, sp.pos.z, 1.3, w => {
          if (w.def.baas || w.def.pop || w.rolOm > tijd) return;
          w.rolOm = tijd + 1.5;
          w.verdoofd = Math.max(w.verdoofd || 0, 1.2);
          duw(w, sp.pos, 2.5);
          sfx('bonk', { vol: 0.5 });
        });
      },
    },
    {
      id: 'j_klem',
      tak: 2,
      rij: 1,
      naam: 'Valstrik',
      icoon: 'rommel',
      tekst: 'Je koprol laat een klem achter die een vijand vasthoudt.',
      meester: 'De klem ontploft als er een tweede vijand bij komt.',
      ontweken({ sp }, n) {
        stuur('klem', sp.pos.clone(), n > 1);
      },
    },
    {
      id: 'j_adem',
      tak: 2,
      rij: 2,
      naam: 'Tweede adem',
      icoon: 'hart',
      tekst: 'Je hebt 12% meer leven, en een vijand verslaan geneest je.',
      meester: 'En je kunt meteen weer rollen.',
      per: { leven: () => 0.12 },
      dood({ sp, st, genees }, n) {
        genees(st.maxLeven * 0.05, 'stil');
        if (n > 1) sp.rolCd = 0;
      },
    },
    {
      id: 'j_schaduw',
      tak: 2,
      rij: 3,
      naam: 'Schaduwsprong',
      icoon: 'oog',
      tekst: 'Je hebt 8% meer kans op kritiek, en na een koprol is je volgende schot zeker kritiek.',
      meester: 'Je laat een schaduw achter waar vijanden op afgaan.',
      per: { krit: () => 8 },
      ontweken({ sp, soort }, n) {
        sp.kritNu = true;
        if (n > 1 && soort === 'rol') stuur('lokschaduw', sp.pos.clone());
      },
    },
    {
      id: 'j_koorts',
      tak: 2,
      rij: 4,
      naam: 'Jachtkoorts',
      icoon: 'voeten',
      tekst: 'Na elke vijand ren en schiet je even veel sneller.',
      meester: 'Elke volgende vijand maakt het langer, zonder einde.',
      dood({ sp, zuil, ring }, n) {
        if (!(sp.koortsT > 0)) {
          zuil(sp.pos, 1.5, 4, K.MINT, 0.45);
          ring(sp.pos, 3.5, K.MINT, 0.4);
          sfx('koorts', { vol: 0.6 });
        }
        sp.koortsT = n > 1 ? Math.max(0, sp.koortsT || 0) + 4 : 4;
      },
    },
  ],
};
