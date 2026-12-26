// Wat er in een kerker staat waar je Botto voor nodig hebt: de schakelkamer met zijn drukplaat, en het doel Bewaak Botto met de kluis.
import { HEX, TAU, klem, kies, rnd, stuur } from '../basis.js';
import { G, S } from '../staat.js';
import { E, voegDing } from '../expeditie/stand.js';
import { TG, U } from '../expeditie/tegels.js';
import { v3 } from '../spel/effecten.js';
import { laatVallen } from '../vijanden/buit.js';
import { buitPlaatje } from '../buitplaatjes.js';
import { maakItem, verrijk } from '../inhoud/uitrusting.js';
import { tellen, vaten } from '../inhoud/doelen.js';
import { werkLift } from '../inhoud/voorwerpen/doeldingen.js';
import { sfx } from '../geluid.js';

const INK = HEX.INK;
export const KAMERS_MET_BOTTO = {
  // de schakelkamer: een brug die er alleen ligt zolang er iemand op de drukplaat staat. Botto doet dat voor je
  schakel: {
    kans: 1,
    maak(c) {
      const w = 11,
        h = 7,
        lava = !!c.kl.lava && c.r() < 0.5,
        pj = c.rk([1, 5]);
      return {
        w,
        h,
        rIn: 3,
        rOut: 3,
        uitY: 0,
        soort: 'platform',
        hoek: 0,
        teken: i => (i <= 3 || i >= w - 3 ? '.' : lava ? '^' : ' '),
        bouw(k) {
          const [px, pz] = k.p(2, pj),
            S_ = (k.schakel = { px, pz, aan: 0, vast: false, tot: 0, zei: false }),
            delen = [];
          k.blok(U(2), U(pj), 0.1, 3, 3, c.kl.beweeg, { h: 0.1, punt: false }); // de plaat zelf
          k.post(2, pj, () => {
            if (!S_.zei) {
              S_.zei = true;
              stuur(
                'makkerZeg',
                G.makker?.neer
                  ? 'Ik lig even. Ga zelf op die plaat staan en ren.'
                  : kies([
                      'Ik sta. Ga maar. Ik sta hier prima.',
                      'Plaat ingedrukt. Dit is mijn hele taak nu.',
                      'Loop maar. Ik houd hem vast. Denk ik.',
                    ]),
              );
            }
          });
          const stuk = (TG * (w - 7)) / 5; // vijf stukken die precies tussen de twee oevers passen
          for (let n = 0; n < 5; n++)
            delen.push(
              k.blok(U(4) - 2 + (n + 0.5) * stuk, U(3), 0, stuk, 3.4, c.kl.plat, {
                h: 0.5,
                los: true,
                werk: (b, t) => {
                  if (n === 0) {
                    const sp = G.speler,
                      bo = G.makker,
                      op = (o, r) => o && Math.hypot(o.pos.x - px, o.pos.z - pz) < r && Math.abs(o.pos.y - k.y) < 2.5,
                      [x0, z0] = k.m(0, U(3)),
                      pu = (sp.pos.x - x0) * k.voor[0] + (sp.pos.z - z0) * k.voor[1];
                    if (op(sp, 1.7) || (bo && !bo.neer && op(bo, 2.2))) S_.tot = t + (bo && bo.neer ? 4 : 0.6);
                    if (!S_.vast && pu > U(w - 3) - 1 && Math.abs(sp.pos.y - k.y) < 2.5 && k.binnen(sp.pos.x, sp.pos.z, 0)) {
                      S_.vast = true;
                      if (bo) bo.postPos = null;
                      sfx('questKlaar', { vol: 0.5 });
                    }
                    const wil = S_.vast || t < S_.tot;
                    if (wil && S_.aan === 0) sfx('brugUit');
                    S_.aan = klem(S_.aan + (wil ? 1 : -1) * 0.07, 0, 1);
                  }
                  const zie = S_.aan * 5 > n + 0.5;
                  if (zie !== b.aan) {
                    b.aan = zie;
                    b.mesh.visible = zie;
                  }
                  b.zetLok(0, zie ? 0 : -0.4, 0);
                },
              }),
            );
          for (const b of delen) {
            b.aan = false;
            b.mesh.visible = false;
          }
          if (c.r() < 0.6) k.raap('stof', U(w - 2), U(c.rk([1, 5])), 0.1);
        },
      };
    },
  },
};
export const DOELEN_MET_BOTTO = {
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
      return G.makker?.neer ? 'Botto ligt neer. Help hem overeind' : `Bewaak Botto: nog ${tellen()} tellen`;
    },
    magOpen: () => E.lift?.klaar,
  },
};
function kluisOpen(d, k) {
  const { c } = k;
  if (G.makker) G.makker.postPos = null;
  d.mesh.material = d.mesh.material.clone();
  d.mesh.material.map = buitPlaatje('kluisOpen', undefined, undefined, null, 3);
  laatVallen(v3(d.x - 2.5 * k.voor[0], k.y, d.z - 2.5 * k.voor[1]), {
    goud: Math.round(E.m.lvl * rnd(20, 30)),
    items: [verrijk(maakItem(c.rk(['wapen', 'borst', 'hoofd', 'ring']), E.m.lvl + 1, 3, S.klasse), c.W.id, {})],
  });
  stuur('makkerZeg', 'Open! Het was gewoon 1234. Dat had ik eerder moeten proberen.');
}
export const VOORWERPEN_MET_BOTTO = {
  // een plek waar Botto op wacht gaat staan als je het vraagt (de drukplaat van de schakelkamer)
  post: {
    zet(k, i, j, na) {
      const [x, z] = k.p(i, j);
      voegDing({
        x: x - 2.2 * k.voor[0],
        z: z - 2.2 * k.voor[1],
        y: k.y,
        plaatje: 'bord',
        maat: 2.4,
        scherp: 2,
        tekst: 'Vraag Botto om op de plaat te gaan staan',
        r: 3.2,
        als: () => !G.makker?.postPos && !k.schakel?.vast,
        doe: () => {
          const b = G.makker;
          if (b && !b.neer) b.postPos = v3(x, k.y, z);
          sfx('klik');
          na?.();
        },
      });
    },
  },
  // de kluis: Botto gaat ervoor staan en kraakt het slot terwijl jij hem beschermt (de klok en de golven doet werkLift)
  kluis: {
    plaatjes: {
      kluis: ({ g, vorm, deel }) => {
        vorm(() => g.roundRect(14, 14, 100, 92, 8), '#5d688a');
        for (const x of [26, 94]) deel(() => g.roundRect(x - 5, 104, 14, 10, 2), '#3a3f4b', 4);
        deel(() => g.roundRect(26, 26, 76, 68, 5), '#8d93a6', 4);
        deel(() => g.arc(64, 60, 18, 0, TAU), HEX.CREAM, 5);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * TAU + 0.4;
          g.strokeStyle = INK;
          g.lineWidth = 5;
          g.beginPath();
          g.moveTo(64, 60);
          g.lineTo(64 + Math.cos(a) * 18, 60 + Math.sin(a) * 18);
          g.stroke();
        }
        deel(() => g.arc(64, 60, 5, 0, TAU), HEX.ZON, 3);
        deel(() => g.roundRect(92, 40, 6, 40, 2), HEX.ZON, 3);
      },
      kluisOpen: ({ g, vorm, deel }) => {
        vorm(() => g.roundRect(14, 14, 100, 92, 8), '#5d688a');
        for (const x of [26, 94]) deel(() => g.roundRect(x - 5, 104, 14, 10, 2), '#3a3f4b', 4);
        deel(() => g.roundRect(26, 26, 76, 68, 5), INK, 4);
        for (const [x, y, r] of [
          [48, 84, 9],
          [66, 80, 11],
          [84, 86, 8],
          [58, 70, 7],
        ])
          deel(() => g.arc(x, y, r, 0, TAU), HEX.ZON, 4);
        deel(() => g.roundRect(4, 22, 22, 76, 4), '#8d93a6', 5);
      },
    },
    zet(k, i, j) {
      const [x, z] = k.p(i, j),
        d = voegDing({
          x,
          z,
          y: k.y,
          plaatje: 'kluis',
          maat: 3,
          scherp: 3,
          tekst: 'Laat Botto de kluis kraken',
          r: 3.4,
          als: () => !d.op,
          doe: () => {
            d.op = true;
            const b = G.makker;
            if (b) {
              b.postPos = v3(x - 2 * k.voor[0], k.y, z - 2 * k.voor[1]);
            }
            E.lift = {
              k,
              tot: 28 + 4 * Math.min(6, k.c.m.gevaar),
              t: 0,
              golf: 0,
              x,
              z,
              wacht: () => G.makker?.neer && 'Botto ligt neer. De klok staat stil tot hij weer opstaat',
              nieuw(v) {
                if (Math.random() < 0.6) v.doelMakker = true;
              },
              open: () => kluisOpen(d, k),
            };
            sfx('hendel');
            sfx('alarm');
            stuur('banier', 'BEWAAK BOTTO', 'Hij kraakt het slot. Houd ze bij hem weg.', 3);
            stuur('makkerZeg', 'Even stil. Ik moet me concentreren. Nee, dat lukt nooit met al dat lawaai.');
            stuur('missieTel');
          },
        });
      return d;
    },
    werk: (d, dt) => werkLift(dt),
  },
};
