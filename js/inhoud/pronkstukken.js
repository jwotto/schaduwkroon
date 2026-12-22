// Pronkstukken voor de stad: puur voor de mooi, betaald met hout en steen. Je koopt ze bij Jaimy (ui/schermen/pronk.js), pronk.js zet ze neer. Eén blok per stuk:
//   naam, tekst         op de kaart bij Jaimy
//   plek                [dx, dz] vanaf het midden van het plein. Houd vier meter vrij, en blijf van de wegen af (WEGEN in js/plekken.js)
//   prijs               { hout, steen, goud ... }
//   maat                hoe groot het plaatje is, in meters
//   beeld               mag: een monster. Dan is het een stenen beeld van hem, je hoeft niets te tekenen
//   teken               de tekening op 128 bij 128, zie stadplaatjes.js (weglaten bij beeld)
//   als(S), eerst       mag: pas te koop als dit waar is. eerst zegt wat je daarvoor moet doen
import { HEX, TAU } from '../basis.js';
import { WERELDEN } from './werelden.js';
import { MONSTERS } from './monsters/index.js';

const HOUT = '#8a5a3c',
  STEEN = '#a3a8bd',
  STEEN_D = '#7b7f99';

const VERSIERING = {
  vlaggenmast: {
    naam: 'Vlaggenmast',
    tekst: 'Zodat Dobber weet van wie hij is. Van zichzelf.',
    plek: [4.5, 17.5],
    prijs: { hout: 40 },
    maat: 6,
    teken({ g, vorm, deel }) {
      vorm(() => g.roundRect(44, 104, 40, 12, 3), STEEN);
      vorm(() => g.roundRect(60, 12, 8, 94, 2), HOUT);
      vorm(() => {
        g.moveTo(68, 18);
        g.quadraticCurveTo(88, 8, 118, 20);
        g.lineTo(112, 54);
        g.quadraticCurveTo(88, 44, 68, 54);
        g.closePath();
      }, HEX.MINT);
      deel(() => g.ellipse(91, 34, 12, 9, 0, 0, TAU), '#2f6b4f', 3); // de schildpad
      deel(() => g.arc(105, 31, 4.5, 0, TAU), '#2f6b4f', 3);
      deel(() => g.arc(64, 9, 6, 0, TAU), HEX.ZON, 4);
    },
  },
  picknick: {
    naam: 'Picknicktafel',
    tekst: 'Plek voor zes. Of voor vier en een Botto.',
    plek: [13, -14],
    prijs: { hout: 70 },
    maat: 3.6,
    teken({ g, vorm, deel }) {
      for (const x of [32, 88]) vorm(() => g.roundRect(x, 74, 8, 38, 2), HOUT);
      vorm(() => g.roundRect(8, 90, 112, 10, 4), '#b07a48');
      vorm(() => g.roundRect(18, 64, 92, 12, 4), '#c98a5a');
      vorm(() => {
        g.moveTo(38, 62);
        g.lineTo(90, 62);
        g.lineTo(96, 82);
        g.lineTo(32, 82);
        g.closePath();
      }, HEX.CREAM);
      for (const x of [44, 60, 76]) deel(() => g.rect(x, 64, 8, 17), HEX.KORAAL, 0);
      vorm(() => g.arc(50, 50, 10, 0, TAU), HEX.ZON, 6);
      vorm(() => g.roundRect(72, 38, 14, 24, 4), '#9fd8ff', 6);
    },
  },
  rozenboog: {
    naam: 'Rozenboog',
    tekst: 'Zilla zegt dat hij vanzelf bloeit. Zilla geeft hem elke nacht water.',
    plek: [8, 20.5],
    prijs: { hout: 110, steen: 30 },
    maat: 5.4,
    teken({ g, vorm, deel }) {
      vorm(() => {
        g.moveTo(16, 114);
        g.lineTo(16, 58);
        g.quadraticCurveTo(16, 12, 64, 12);
        g.quadraticCurveTo(112, 12, 112, 58);
        g.lineTo(112, 114);
        g.lineTo(98, 114);
        g.lineTo(98, 60);
        g.quadraticCurveTo(98, 28, 64, 28);
        g.quadraticCurveTo(30, 28, 30, 60);
        g.lineTo(30, 114);
        g.closePath();
      }, '#4fae5a');
      for (const [x, y, kl] of [
        [22, 96, HEX.KORAAL],
        [20, 70, HEX.BUBBLEGUM],
        [24, 46, HEX.KORAAL],
        [40, 24, HEX.BUBBLEGUM],
        [64, 17, HEX.KORAAL],
        [88, 24, HEX.BUBBLEGUM],
        [104, 46, HEX.KORAAL],
        [108, 70, HEX.BUBBLEGUM],
        [106, 96, HEX.KORAAL],
      ]) {
        deel(() => g.arc(x, y, 8, 0, TAU), kl, 4);
        deel(() => g.arc(x, y, 3, 0, TAU), HEX.CREAM, 0);
      }
    },
  },
  fontein: {
    naam: 'Fontein',
    tekst: 'Het water komt uit de schildpad. Vraag niet waar precies.',
    plek: [22, -0.5],
    prijs: { steen: 140 },
    maat: 5,
    teken({ g, vorm, deel, lijn }) {
      for (const k of [-1, 1])
        lijn(
          () => {
            g.moveTo(64, 26);
            g.quadraticCurveTo(64 + k * 34, 14, 64 + k * 38, 74);
          },
          '#9fd8ff',
          5,
        );
      vorm(() => g.roundRect(56, 46, 16, 46, 3), STEEN_D);
      vorm(() => g.ellipse(64, 50, 28, 9, 0, 0, TAU), STEEN);
      vorm(() => g.arc(64, 28, 9, 0, TAU), HEX.ZON);
      vorm(() => g.roundRect(12, 84, 104, 30, 10), STEEN);
      deel(() => g.ellipse(64, 86, 48, 9, 0, 0, TAU), '#4fb3d9', 4);
    },
  },
  windmolen: {
    naam: 'Windmolentje',
    tekst: 'Maalt niets. Draait ook niet. Wel mooi.',
    plek: [-16, 19],
    prijs: { hout: 160, steen: 80 },
    maat: 7,
    teken({ g, vorm, deel, veel }) {
      vorm(
        veel([
          [42, 114],
          [50, 48],
          [78, 48],
          [86, 114],
        ]),
        HEX.CREAM,
      );
      vorm(
        veel([
          [44, 50],
          [64, 26],
          [84, 50],
        ]),
        HEX.KORAAL,
      );
      deel(() => g.roundRect(56, 92, 16, 22, 6), HOUT, 4);
      for (let i = 0; i < 4; i++) {
        g.save();
        g.translate(64, 46);
        g.rotate(i * (TAU / 4) + 0.5);
        vorm(() => g.roundRect(-3, -42, 6, 42, 2), HOUT, 5);
        vorm(() => g.roundRect(1, -42, 14, 30, 2), '#c9e4ff', 5);
        g.restore();
      }
      deel(() => g.arc(64, 46, 6, 0, TAU), HEX.ZON, 4);
    },
  },
  klokkentoren: {
    naam: 'Klokkentoren',
    tekst: 'Loopt gelijk met de klok van Botto. Die loopt achter.',
    plek: [10.5, -19],
    prijs: { steen: 220, hout: 120 },
    maat: 8,
    teken({ g, vorm, deel, veel }) {
      vorm(() => g.roundRect(42, 44, 44, 70, 3), STEEN);
      for (const [x, y] of [
        [48, 86],
        [68, 94],
        [50, 102],
        [70, 78],
      ])
        deel(() => g.roundRect(x, y, 11, 6, 2), STEEN_D, 0);
      vorm(
        veel([
          [36, 46],
          [64, 8],
          [92, 46],
        ]),
        HEX.BLAUW,
      );
      deel(() => g.arc(64, 62, 14, 0, TAU), HEX.CREAM, 5);
      deel(
        () => {
          g.moveTo(64, 62);
          g.lineTo(64, 52);
          g.moveTo(64, 62);
          g.lineTo(71, 65);
        },
        HEX.CREAM,
        3.5,
      );
      deel(() => g.arc(64, 8, 5, 0, TAU), HEX.ZON, 4);
    },
  },
  banaan: {
    naam: 'De Gouden Banaan',
    tekst: 'Een monument voor Botto. Zijn idee, zijn ontwerp, jouw stenen.',
    plek: [19.5, 11.5],
    prijs: { steen: 300, goud: 1500 },
    maat: 5.6,
    teken({ g, vorm, deel }) {
      vorm(() => g.roundRect(30, 98, 68, 16, 4), STEEN_D);
      vorm(() => g.roundRect(40, 80, 48, 20, 3), STEEN);
      deel(() => g.roundRect(48, 85, 32, 10, 2), HEX.ZON, 3);
      vorm(() => {
        g.moveTo(84, 10);
        g.quadraticCurveTo(112, 72, 44, 82);
        g.quadraticCurveTo(28, 82, 30, 70);
        g.quadraticCurveTo(76, 62, 72, 16);
        g.closePath();
      }, HEX.ZON);
      deel(
        () => {
          g.moveTo(80, 22);
          g.quadraticCurveTo(88, 66, 42, 75);
          g.quadraticCurveTo(84, 60, 80, 22);
        },
        '#f2c14e',
        0,
      );
      deel(() => g.roundRect(71, 5, 14, 12, 3), HOUT, 4);
    },
  },
};

// een beeld voor wie je verslaat: de bazen langs de weg naar het noorden, de handlangers in een rij aan de westkant
const BAASPLEK = [
    [5, -17],
    [-5, -21.5],
    [5, -21.5],
    [-5, -26],
    [5, -26],
  ],
  HANDPLEK = [
    [-22.5, -4.6],
    [-22.5, 0],
    [-22.5, 4.6],
    [-21.9, 9.6],
    [-20.5, 14],
  ];
const beeld = (soort, vlag, plek, prijs, maat, tekst) => ({
  naam: 'Beeld van ' + MONSTERS[soort].naam,
  tekst,
  plek,
  prijs,
  maat,
  beeld: soort,
  als: S => !!S.vlaggen[vlag],
  eerst: `Versla eerst ${MONSTERS[soort].naam}`,
});
const BEELDEN = Object.fromEntries(
  WERELDEN.flatMap(({ baas, handlanger }, i) => [
    [
      'beeld_' + handlanger,
      beeld(
        handlanger,
        'handlanger_' + i,
        HANDPLEK[i],
        { steen: 60 + 30 * i, hout: 20 + 10 * i },
        4.6,
        'Hij kijkt boos. Dat doen beelden nou eenmaal.',
      ),
    ],
    [
      'beeld_' + baas,
      beeld(
        baas,
        'baasweg_' + i,
        BAASPLEK[i],
        { steen: 100 + 50 * i, hout: 40 + 20 * i },
        6,
        'In steen kan hij geen kwaad meer.',
      ),
    ],
  ]),
);
export const PRONKSTUKKEN = { ...VERSIERING, ...BEELDEN };
