// Dingen waar je iets kunt krijgen of ruilen: het vuur, het altaar, de koopman en de gokkist.
import { K, TAU, kies, stuur } from '../../basis.js';
import { G, S } from '../../staat.js';
import { maakItem } from '../uitrusting.js';
import { laatVallen } from '../../vijanden/buit.js';
import { getal, stoot, v3 } from '../../spel/effecten.js';
import { schadeSpeler } from '../../spel/schade.js';
import { sfx } from '../../geluid.js';
import { voegDing } from '../../expeditie/stand.js';
import { HEX } from '../../basis.js';

const INK = HEX.INK;

export const AANBOD = {
  kampvuur: {
    plaatjes: {
      vuur: ({ g, vorm, deel, om }) => {
        om(0.35, () => deel(() => g.roundRect(20, 92, 88, 14, 6), '#8a5a3c', 5));
        om(-0.35, () => deel(() => g.roundRect(20, 92, 88, 14, 6), '#5e3d2a', 5));
        vorm(() => {
          g.moveTo(64, 10);
          g.quadraticCurveTo(100, 50, 92, 82);
          g.quadraticCurveTo(84, 104, 64, 104);
          g.quadraticCurveTo(44, 104, 36, 82);
          g.quadraticCurveTo(30, 60, 48, 44);
          g.quadraticCurveTo(52, 60, 60, 56);
          g.quadraticCurveTo(54, 32, 64, 10);
        }, '#ff9a3c');
        deel(
          () => {
            g.moveTo(64, 50);
            g.quadraticCurveTo(82, 74, 76, 90);
            g.quadraticCurveTo(64, 102, 52, 90);
            g.quadraticCurveTo(48, 74, 64, 50);
          },
          HEX.ZON,
          0,
        );
      },
    },
    zet(k, i, j) {
      const [x, z] = k.p(i, j),
        d = voegDing({
          x,
          z,
          y: k.y,
          plaatje: 'vuur',
          maat: 2.4,
          scherp: 2,
          tekst: 'Rust uit bij het vuur',
          r: 3,
          als: () => !d.op,
          doe: () => stuur('rustKeuze', d),
        });
    },
  },
  // een altaar: een kwart van je leven voor een zegen
  altaar: {
    plaatjes: {
      altaar: ({ g, vorm, deel, veel }) => {
        vorm(() => g.roundRect(30, 66, 68, 46, 4), '#8d93a6');
        vorm(() => g.roundRect(18, 52, 92, 18, 6), '#9a6bff');
        deel(
          veel([
            [64, 10],
            [80, 30],
            [64, 50],
            [48, 30],
          ]),
          HEX.ZON,
          5,
        );
        deel(
          veel([
            [64, 10],
            [80, 30],
            [64, 30],
          ]),
          HEX.CREAM,
          0,
        );
        g.strokeStyle = INK;
        g.lineWidth = 3.5;
        for (const x of [48, 80]) {
          g.beginPath();
          g.moveTo(x, 74);
          g.lineTo(x, 106);
          g.stroke();
        }
      },
    },
    zet(k, i, j) {
      const [x, z] = k.p(i, j),
        d = voegDing({
          x,
          z,
          y: k.y,
          plaatje: 'altaar',
          maat: 2.5,
          scherp: 2,
          tekst: 'Offer een kwart van je leven voor een zegen',
          r: 2.8,
          als: () => !d.op,
          doe: () => {
            const sp = G.speler;
            if (sp.hp <= sp.stats.maxLeven * 0.3) {
              stuur('melding', 'Daar ben je nu te zwak voor');
              sfx('fout');
              return;
            }
            d.op = true;
            sp.hp -= sp.stats.maxLeven * 0.25;
            getal(v3(sp.pos.x, sp.pos.y + 2.2, sp.pos.z), 'offer', 'mis');
            sfx('altaar');
            stoot(v3(d.x, d.y + 1.6, d.z), 24, [0x9a6bff, K.ZON], 5, 7);
            stuur('zegenKeuze');
          },
        });
    },
  },
  // een rondreizende koopman: een geneesdrankje voor goud, twee per kraam, elke keer duurder
  kraam: {
    plaatjes: {
      kraam: ({ g, vorm, deel, veel }) => {
        for (const x of [22, 100]) deel(() => g.roundRect(x, 34, 6, 76, 2), '#5e3d2a', 3);
        vorm(() => g.roundRect(14, 74, 100, 38, 4), '#b8935f');
        vorm(
          veel([
            [8, 40],
            [20, 12],
            [108, 12],
            [120, 40],
          ]),
          HEX.KORAAL,
        );
        for (const x of [36, 64, 92])
          deel(
            veel([
              [x - 9, 40],
              [x - 6, 12],
              [x + 6, 12],
              [x + 9, 40],
            ]),
            HEX.CREAM,
            0,
          );
        for (const [x, k_] of [
          [40, HEX.KORAAL],
          [64, '#38c789'],
          [88, '#0061e0'],
        ]) {
          deel(() => g.roundRect(x - 4, 50, 8, 10, 2), HEX.CREAM, 3);
          deel(() => g.arc(x, 66, 9, 0, TAU), k_, 4);
        }
      },
    },
    zet(k, i, j) {
      const [x, z] = k.p(i, j),
        prijs = () => Math.round((20 + 12 * k.c.m.lvl) * (1 + (d.n || 0))),
        d = voegDing({
          x,
          z,
          y: k.y,
          plaatje: 'kraam',
          maat: 3.6,
          scherp: 2,
          tekst: () => `Koop een geneesdrankje (${prijs()} goud)`,
          r: 3,
          als: () => (d.n || 0) < 2,
          doe: () => {
            if (S.goud < prijs()) {
              stuur('melding', kies(['Zonder goud geen drankje. Zo werkt handel.', 'Je komt goud tekort.']));
              sfx('fout');
              return;
            }
            S.goud -= prijs();
            d.n = (d.n || 0) + 1;
            S.run.drank++;
            sfx('munt');
            getal(v3(G.speler.pos.x, G.speler.pos.y + 2.2, G.speler.pos.z), '+1 drankje', 'genees');
            stuur('melding', kies(['Vers gebrouwen. Gisteren.', 'Niet schudden. Of juist wel.', 'Bedankt. Geen geld terug.']));
          },
        });
    },
  },
  // een gokkist: betaal goud en kijk wat eruit komt. Drie keer per kist
  gokkist: {
    plaatjes: {
      gokkist: ({ g, vorm, deel, om }) => {
        vorm(() => g.roundRect(18, 62, 92, 48, 6), '#9a6bff');
        deel(() => g.roundRect(14, 54, 100, 14, 5), HEX.ZON, 5);
        deel(() => g.roundRect(54, 76, 20, 18, 4), HEX.ZON, 4);
        om(-0.25, () => {
          deel(() => g.roundRect(30, 22, 30, 30, 6), HEX.CREAM, 5);
          for (const [x, y] of [
            [38, 30],
            [52, 44],
            [45, 37],
          ])
            deel(() => g.arc(x, y, 3, 0, TAU), INK, 0);
        });
        om(0.3, () => {
          deel(() => g.roundRect(70, 26, 28, 28, 6), HEX.CREAM, 5);
          for (const [x, y] of [
            [78, 34],
            [90, 46],
          ])
            deel(() => g.arc(x, y, 3, 0, TAU), INK, 0);
        });
      },
    },
    zet(k, i, j) {
      const [x, z] = k.p(i, j),
        prijs = 10 + 15 * k.c.m.lvl,
        d = voegDing({
          x,
          z,
          y: k.y,
          plaatje: 'gokkist',
          maat: 2.3,
          scherp: 2,
          tekst: `Gok ${prijs} goud`,
          r: 2.8,
          als: () => (d.n || 0) < 3,
          doe: () => {
            if (S.goud < prijs) {
              stuur('melding', 'Te weinig goud om te gokken');
              sfx('fout');
              return;
            }
            S.goud -= prijs;
            d.n = (d.n || 0) + 1;
            const r_ = Math.random(),
              p = v3(d.x, d.y + 0.2, d.z + 1.2),
              zeg_ = t => getal(v3(d.x, d.y + 2.4, d.z), t, 'krit');
            sfx('gok');
            stoot(v3(d.x, d.y + 1.2, d.z), 14, [0x9a6bff, K.ZON], 4, 5);
            if (r_ < 0.34) {
              zeg_('PRIJS!');
              laatVallen(p, {
                items: [
                  maakItem(
                    kies(['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'handen', 'voeten']),
                    k.c.m.lvl + 1,
                    r_ < 0.06 ? 3 : r_ < 0.18 ? 2 : 1,
                    S.klasse,
                  ),
                ],
              });
              sfx('kist');
            } else if (r_ < 0.6) {
              zeg_('DUBBEL!');
              laatVallen(p, { goud: Math.round(prijs * 2.5) });
            } else if (r_ < 0.85)
              stuur(
                'melding',
                kies(['Een sok. Eén sok.', 'Lucht. Dure lucht.', 'Een briefje. Volgende keer beter.', 'Een halve boterham.']),
              );
            else {
              zeg_('HAP!');
              schadeSpeler(G.speler.stats.maxLeven * 0.1, { vast: true });
              sfx('bonk');
              laatVallen(p, { goud: prijs * 4 });
              stuur('melding', 'De kist bijt. En spuugt goud.');
            }
          },
        });
    },
  },
};
