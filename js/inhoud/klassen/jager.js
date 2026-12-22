// De boogschutter. Uitleg van alle velden staat in index.js.

import { HEX, stuur } from '../../basis.js';
import { sfx } from '../../geluid.js';
import { JAN } from '../uiterlijk/kleuren.js';

export const JAGER = {
  naam: 'Boogschutter',
  kort: 'Span je boog, richt zelf en schiet van ver. Kopschoten doen extra pijn.',
  wapen: 'boog',
  koker: true, // pijlen op de rug
  bron: 'Focus',
  bronKleur: HEX.ZON,
  bronHerstel: 13, // per tel
  levenF: 1,
  pantserF: 1,
  basis: 'schot',
  tweede: 'snelschot',
  speciaal: 'verdedig',
  v: ['splijtpijl', 'pijlenregen', 'explosiefpijl', 'vriespijl'],
  ult: 'stormsalvo',
  takken: ['Scherpschutter', 'Stormschutter', 'Woudloper'],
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
  talenten: [
    {
      id: 'j_geladen',
      tak: 0,
      rij: 0,
      max: 3,
      naam: 'Vaste hand',
      tekst: 'Een volledig gespannen schot verdooft de vijand. 0,3 seconde per rang.',
      icoon: 'boog',
      klap({ v, o }, n) {
        if (o.geladen && !v.def.baas) v.verdoofd = Math.max(v.verdoofd || 0, 0.3 * n);
      },
    },
    {
      id: 'j_krit',
      tak: 0,
      rij: 0,
      max: 3,
      naam: 'Arendsoog',
      tekst: 'Elke zesde treffer is zeker kritiek. Per rang één treffer eerder.',
      icoon: 'oog',
      per: { zekerKrit: 1 },
    },
    {
      id: 'j_kop',
      tak: 0,
      rij: 1,
      max: 2,
      naam: 'Koppensneller',
      tekst: 'Kopschoten doen 20% extra schade per rang.',
      icoon: 'oog',
      klap(k, n) {
        if (k.o.kop) k.d *= 1 + 0.2 * n;
      },
    },
    {
      id: 'j_door',
      tak: 0,
      rij: 2,
      max: 1,
      naam: 'Doorboren',
      tekst: 'Volledig gespannen pijlen vliegen door vijanden heen en raken ook wie erachter staat.',
      icoon: 'pijl',
      in: 'krachten.js',
    },
    {
      id: 'j_zoom',
      tak: 0,
      rij: 3,
      max: 2,
      naam: 'Sluipschutter',
      tekst: 'Tijdens richten span je je boog 20% sneller per rang.',
      icoon: 'oog',
      in: 'wapenstijlen.js',
    },
    {
      id: 'j_kaats',
      tak: 0,
      rij: 5,
      max: 1,
      naam: 'Kaatspijl',
      tekst: 'Een volledig gespannen pijl springt na de treffer door naar een tweede vijand.',
      icoon: 'schild',
      in: 'krachten.js',
    },
    {
      id: 'j_executie',
      tak: 0,
      rij: 4,
      max: 1,
      naam: 'Genadeschot',
      tekst: 'Een volledig gespannen schot op een vijand met minder dan een kwart leven doet dubbele schade.',
      icoon: 'pijl',
      klap(k) {
        if (k.o.geladen && k.v.hp < k.v.maxHp * 0.25) k.d *= k.v.def.baas ? 1.4 : 2;
      },
    },
    {
      id: 'j_snel',
      tak: 1,
      rij: 0,
      max: 3,
      naam: 'Snelle vingers',
      tekst: 'Je spant je boog 7% sneller per rang.',
      icoon: 'flits',
      in: 'wapenstijlen.js',
    },
    {
      id: 'j_dubbel',
      tak: 1,
      rij: 0,
      max: 3,
      naam: 'Dubbel geluk',
      tekst: '8% kans per rang dat een schot een tweede pijl gratis meestuurt.',
      icoon: 'waaier',
      in: 'krachten.js',
    },
    {
      id: 'j_waaier',
      tak: 1,
      rij: 1,
      max: 1,
      naam: 'Brede waaier',
      tekst: 'Splijtpijl schiet vijf pijlen in plaats van drie.',
      icoon: 'waaier',
      in: 'krachten.js',
    },
    {
      id: 'j_wolk',
      tak: 1,
      rij: 2,
      max: 2,
      naam: 'Zwarte wolk',
      tekst: 'Pijlenregen is 20% groter en duurt een seconde langer per rang.',
      icoon: 'regen',
      in: 'krachten.js',
    },
    {
      id: 'j_brand',
      tak: 1,
      rij: 3,
      max: 1,
      naam: 'Brandpijl',
      tekst: 'Explosieve pijl laat 4 seconden brandende grond achter.',
      icoon: 'vuur',
      in: 'krachten.js',
    },
    {
      id: 'j_groet',
      tak: 1,
      rij: 5,
      max: 1,
      naam: 'Afscheidsgroet',
      tekst: 'Na elke koprol schiet je vanzelf drie pijlen in een waaier.',
      alleenKlasse: true,
      ontweken({ soort, pijl, kan }) {
        if (soort !== 'rol') return;
        setTimeout(() => {
          if (!kan()) return;
          for (const s of [-0.2, 0, 0.2]) pijl(0.5, { snel: 70, spreidH: s });
          sfx('pijl', { vol: 0.6, toon: 4 });
        }, 430);
      },
    },
    {
      id: 'j_salvo',
      tak: 1,
      rij: 4,
      max: 1,
      naam: 'Eindeloos salvo',
      tekst: 'Stormsalvo duurt 2 seconden langer en elke treffer geeft Focus terug.',
      icoon: 'storm',
      in: 'krachten.js',
    },
    {
      id: 'j_leven',
      tak: 2,
      rij: 0,
      max: 3,
      naam: 'Taai leer',
      tekst: '5% meer leven per rang.',
      icoon: 'hart',
      per: { leven: 0.05 },
    },
    {
      id: 'j_voet',
      tak: 2,
      rij: 0,
      max: 3,
      naam: 'Lichtvoetig',
      tekst: 'Je loopt 3% sneller per rang.',
      icoon: 'voeten',
      per: { snelheid: 0.03 },
    },
    {
      id: 'j_rol',
      tak: 2,
      rij: 1,
      max: 2,
      naam: 'Rolmeester',
      tekst: 'Je kunt 0,3 seconden eerder opnieuw rollen per rang.',
      icoon: 'rolI',
      ontwijk(k, n) {
        if (k.soort === 'rol') k.cd -= 0.2 * n;
      },
    },
    {
      id: 'j_klem',
      tak: 2,
      rij: 2,
      max: 1,
      naam: 'Valstrik',
      tekst: 'Je koprol laat een klem achter. De eerste vijand die erin stapt zit 3 seconden vast.',
      icoon: 'rommel',
      ontweken({ sp }) {
        stuur('klem', sp.pos.clone());
      },
    },
    {
      id: 'j_adem',
      tak: 2,
      rij: 3,
      max: 2,
      naam: 'Tweede adem',
      tekst: 'Een vijand verslaan geneest je voor 3% van je leven per rang.',
      icoon: 'hart',
      dood({ st, genees }, n) {
        genees(st.maxLeven * 0.03 * n, 'stil');
      },
    },
    {
      id: 'j_koorts',
      tak: 2,
      rij: 5,
      max: 1,
      naam: 'Jachtkoorts',
      tekst: 'Elke vijand die je verslaat laat je 4 seconden een kwart sneller rennen en je boog spannen.',
      alleenKlasse: true,
      dood({ sp }) {
        sp.koortsT = 4;
      },
    },
    {
      id: 'j_schaduw',
      tak: 2,
      rij: 4,
      max: 1,
      naam: 'Schaduwsprong',
      tekst: 'Na een koprol is je eerstvolgende schot altijd kritiek.',
      icoon: 'rolI',
      ontweken({ sp }) {
        sp.kritNu = true;
      },
    },
  ],
};
