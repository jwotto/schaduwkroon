// Portalen en deuren.
import { K, TAU, kies, rnd, stuur } from '../../basis.js';
import { G, S } from '../../staat.js';
import { maakItem, verrijk } from '../uitrusting.js';
import { laatVallen } from '../../vijanden/buit.js';
import { genees } from '../../spel/schade.js';
import { stoot, v3 } from '../../spel/effecten.js';
import { buitPlaatje } from '../../buitplaatjes.js';
import { sfx } from '../../geluid.js';
import { E, geefStof, hexKl, voegDing } from '../../expeditie/stand.js';
import { eindeExpeditie } from '../../expeditie/afloop.js';
import { HEX } from '../../basis.js';

const INK = HEX.INK;
// de deuren van een splitsing: wat erop staat, de kleur, en wat je krijgt als je hem kiest
const DEUREN = {
  schat: {
    tekst: 'Kies de schatkamer: goud en een voorwerp',
    kleur: K.ZON,
    kies(k, i, j, d) {
      const { c } = k,
        { m } = c,
        [bx, bz] = k.p(i, j + (j < k.h / 2 ? 1 : -1)),
        slot = c.rk(['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'ring', 'handen', 'voeten']);
      laatVallen(v3(bx, k.y, bz), {
        goud: Math.round(m.lvl * rnd(14, 22)),
        items: [verrijk(maakItem(slot, m.lvl + 1, m.gevaar >= 3 ? 3 : 2, S.klasse), c.W.id, {})],
      });
      geefStof(c.W.stof, 4 + m.gevaar, d);
    },
  },
  bron: {
    tekst: 'Kies de bron: leven en drankjes helemaal vol',
    kleur: K.MINT,
    kies() {
      genees(G.speler.stats.maxLeven);
      S.run.drank = Math.max(S.run.drank, 3);
      sfx('genees');
      stuur('melding', 'Je leven en je drankjes zijn weer vol');
    },
  },
  zegen: { tekst: 'Kies het heiligdom: een nieuwe zegen', kleur: 0x9a6bff, kies: () => stuur('zegenKeuze') },
};

export const DOORGANGEN = {
  portaal: {
    zet(k, i, j) {
      const [x, z] = k.p(i, j);
      voegDing({
        x,
        z,
        y: k.y,
        plaatje: 'portaal',
        maat: 4.4,
        scherp: 3,
        tekst: () => (E.klaar ? 'Terug naar Bottopia' : 'Veilig terug naar Bottopia (je houdt wat je hebt)'),
        r: 2.8,
        doe: () => stuur('expeditieVraag', E.klaar),
      });
    },
  },
  uitgang: {
    zet(k, i, j, hh = 0) {
      const [x, z] = k.p(i, j),
        d = voegDing({
          x,
          z,
          y: k.y + hh,
          plaatje: 'portaal',
          maat: 4.4,
          scherp: 3,
          tekst: 'Missie geslaagd: terug naar Bottopia',
          r: 3,
          als: () => E.klaar,
          doe: () => eindeExpeditie('klaar'),
        });
      E.uitgang = d;
      d.mesh.visible = false;
    },
  },
  // een splitsing: twee deuren, je kiest er één. De andere gaat op slot
  deur: {
    plaatjes: {
      // ------ de deuren van een splitsing: kl is de kleur van wat erachter zit
      deur: ({ g, vorm, deel, kl }) => {
        vorm(() => {
          g.moveTo(22, 114);
          g.lineTo(22, 50);
          g.quadraticCurveTo(22, 8, 64, 8);
          g.quadraticCurveTo(106, 8, 106, 50);
          g.lineTo(106, 114);
          g.closePath();
        }, '#8d93a6');
        vorm(
          () => {
            g.moveTo(34, 114);
            g.lineTo(34, 52);
            g.quadraticCurveTo(34, 22, 64, 22);
            g.quadraticCurveTo(94, 22, 94, 52);
            g.lineTo(94, 114);
            g.closePath();
          },
          '#8a5a3c',
          5,
        );
        g.strokeStyle = INK;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(64, 22);
        g.lineTo(64, 114);
        g.stroke();
        for (const y of [50, 92]) deel(() => g.roundRect(34, y, 60, 7, 2), '#3a3f4b', 3);
        deel(() => g.arc(64, 70, 13, 0, TAU), kl, 5);
        deel(() => g.arc(64, 70, 4, 0, TAU), INK, 0);
      },
      deurOpen: ({ g, vorm, deel, kl }) => {
        vorm(() => {
          g.moveTo(22, 114);
          g.lineTo(22, 50);
          g.quadraticCurveTo(22, 8, 64, 8);
          g.quadraticCurveTo(106, 8, 106, 50);
          g.lineTo(106, 114);
          g.closePath();
        }, '#8d93a6');
        vorm(
          () => {
            g.moveTo(34, 114);
            g.lineTo(34, 52);
            g.quadraticCurveTo(34, 22, 64, 22);
            g.quadraticCurveTo(94, 22, 94, 52);
            g.lineTo(94, 114);
            g.closePath();
          },
          INK,
          5,
        );
        deel(
          () => {
            g.moveTo(44, 114);
            g.lineTo(52, 60);
            g.quadraticCurveTo(64, 44, 76, 60);
            g.lineTo(84, 114);
            g.closePath();
          },
          kl,
          0,
        );
      },
      deurDicht: ({ g, vorm, deel, om }) => {
        vorm(() => {
          g.moveTo(22, 114);
          g.lineTo(22, 50);
          g.quadraticCurveTo(22, 8, 64, 8);
          g.quadraticCurveTo(106, 8, 106, 50);
          g.lineTo(106, 114);
          g.closePath();
        }, '#8d93a6');
        vorm(
          () => {
            g.moveTo(34, 114);
            g.lineTo(34, 52);
            g.quadraticCurveTo(34, 22, 64, 22);
            g.quadraticCurveTo(94, 22, 94, 52);
            g.lineTo(94, 114);
            g.closePath();
          },
          '#5e3d2a',
          5,
        );
        om(0.5, () => deel(() => g.roundRect(22, 58, 84, 12, 3), '#b8935f', 4));
        om(-0.5, () => deel(() => g.roundRect(22, 58, 84, 12, 3), '#d9b98a', 4));
      },
    },
    zet(k, i, j, wat) {
      const [x, z] = k.p(i, j),
        D = DEUREN[wat],
        d = voegDing({
          x,
          z,
          y: k.y,
          plaatje: 'deur',
          maat: 3.4,
          scherp: 3,
          kl: D.kleur,
          tekst: D.tekst,
          r: 3,
          als: () => !d.op,
          doe: () => {
            for (const o of k.keuzes) {
              o.op = true;
              o.mesh.material = o.mesh.material.clone();
              o.mesh.material.map = buitPlaatje(
                o === d ? 'deurOpen' : 'deurDicht',
                hexKl(DEUREN[o.wat].kleur),
                undefined,
                null,
                3,
              );
            }
            sfx('deur');
            stoot(v3(x, k.y + 1.6, z), 20, [D.kleur, K.CREAM], 5, 6);
            D.kies(k, i, j, d);
            stuur(
              'bottoZeg',
              kies([
                'Goede keus. Denk ik. De andere deur kijkt wel boos.',
                'En wat zat er achter de andere? Dat weten we nu nooit.',
                'Kiezen is verliezen. Maar ook een beetje winnen.',
              ]),
            );
          },
        });
      d.wat = wat;
      (k.keuzes ||= []).push(d);
    },
  },
};
