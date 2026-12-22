// Het luchtschip: het grote spaardoel van de stad. Je bouwt het bij Jaimy in stappen, en het hangt steeds verder af boven de stad.
// Eén blok per stap, van onder naar boven gebouwd:
//   naam, tekst   op de kaart
//   prijs         { goud, ijzer ... }
//   per           mag: wat het je geeft zodra het er is, dezelfde velden als bij een skill (klassen/index.js)
//   teken(t)      wat er bij het plaatje komt, op 128 bij 128. t = { g, vorm, deel, lijn, veel }. Alle stappen tot en met de jouwe worden getekend
import { HEX, TAU } from '../basis.js';

export const SCHIP = [
  {
    naam: 'De kiel',
    tekst: 'Een heel groot stuk hout in de lucht. Vraag Jaimy niet hoe het blijft hangen.',
    prijs: { goud: 2500, hout: 250 },
    per: { flessen: 1 },
    geeft: 'Eén veldfles extra op expeditie.',
    teken({ vorm, veel }) {
      vorm(
        veel([
          [18, 88],
          [110, 88],
          [94, 112],
          [36, 112],
        ]),
        '#8a5a3c',
      );
    },
  },
  {
    naam: 'De kajuit',
    tekst: 'Met bedden, een fornuis en een kamer waar Botto niet in mag.',
    prijs: { goud: 6000, hout: 350, steen: 150, zijde: 80 },
    per: { leven: 0.05 },
    geeft: '5% meer leven.',
    teken({ g, vorm, deel }) {
      vorm(() => g.roundRect(44, 70, 44, 20, 3), HEX.CREAM);
      for (const x of [52, 66, 80]) deel(() => g.arc(x, 80, 4, 0, TAU), HEX.ZON, 3);
      deel(() => g.roundRect(18, 86, 92, 7, 2), '#b07a48', 4);
    },
  },
  {
    naam: 'De ballon',
    tekst: 'Genaaid van spinnenzijde en één oude onderbroek van Brouwer Brom.',
    prijs: { goud: 14000, zijde: 200, ijzer: 120 },
    per: { stof: 0.15 },
    geeft: '15% meer grondstoffen.',
    teken({ g, vorm, deel }) {
      for (const [a, b] of [
        [34, 26],
        [94, 102],
      ])
        deel(
          () => {
            g.moveTo(a, 56);
            g.lineTo(b, 88);
          },
          HEX.INK,
          3,
        );
      vorm(() => g.ellipse(64, 36, 54, 27, 0, 0, TAU), HEX.KORAAL);
      deel(() => g.ellipse(64, 36, 18, 27, 0, 0, TAU), HEX.CREAM, 4);
    },
  },
  {
    naam: 'De propellers',
    tekst: 'Twee stuks. Ze draaien allebei een andere kant op, maar samen komt het goed.',
    prijs: { goud: 28000, ijzer: 300, glas: 200 },
    per: { snelheid: 0.05 },
    geeft: '5% sneller lopen. De wind zit altijd mee.',
    teken({ g, vorm, deel }) {
      for (const [x, k] of [
        [10, -1],
        [118, 1],
      ]) {
        deel(() => g.rect(Math.min(x, x - k * 12), 95, 12, 5), '#5d6b7a', 3);
        vorm(() => g.ellipse(x, 88, 4, 12, 0, 0, TAU), '#c9d2e3', 5);
        vorm(() => g.ellipse(x, 107, 4, 12, 0, 0, TAU), '#c9d2e3', 5);
      }
    },
  },
  {
    naam: 'Het gouden boegbeeld',
    tekst: 'Een banaan. Er is over gestemd. Botto had drie stemmen.',
    prijs: { goud: 50000, glas: 300, schaduwsteen: 300, kristal: 60 },
    per: { goud: 0.15 },
    geeft: '15% meer goud, en er hangt voortaan een Verre Reis op het missiebord. Heel zwaar, heel veel buit.',
    teken({ g, vorm }) {
      vorm(() => {
        g.moveTo(108, 82);
        g.quadraticCurveTo(130, 78, 126, 56);
        g.quadraticCurveTo(134, 90, 106, 96);
        g.closePath();
      }, HEX.ZON);
      vorm(
        () => {
          g.moveTo(64, 10);
          g.lineTo(64, -6);
          g.lineTo(84, 2);
          g.closePath();
        },
        HEX.MINT,
        5,
      );
    },
  },
];
