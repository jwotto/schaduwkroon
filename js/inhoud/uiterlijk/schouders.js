// Schouderstukken uit je uitrusting (schouderStijl in het uiterlijk). Eén blok per vorm: { teken(d, x, y, s), naam, grap }. Met een naam kan hij als buit vallen: wat er bovenop de gewone schouderplaat komt. x en y zijn de schouder, s is de kant (-1 of 1).
import { HEX, TAU } from '../../basis.js';
import { SCHOUDER_MOTIEF } from '../vormen/met-motief.js';

export const SCHOUDERS = {
  groot: {
    teken({ g, o, vul, ovaal }, x, y, s) {
      vul(ovaal(x + s * 6, y - 12, 25, 18, s * 0.3), o.schouder);
      for (const [dx, hh] of [
        [-4, 40],
        [12, 58],
      ])
        vul(
          () => {
            g.moveTo(x + s * dx - 8, y - 20);
            g.lineTo(x + s * (dx + 12), y - hh);
            g.lineTo(x + s * dx + 10, y - 20);
            g.closePath();
          },
          o.schouder2 || HEX.CREAM,
          3.5,
        );
    },
  },
  stekel: {
    teken({ g, o, vul }, x, y, s) {
      vul(
        () => {
          g.moveTo(x + s * 2 - 7, y - 18);
          g.lineTo(x + s * 12, y - 42);
          g.lineTo(x + s * 2 + 9, y - 18);
          g.closePath();
        },
        o.schouder2 || HEX.CREAM,
        3.5,
      );
    },
  },
  rand: {
    teken({ g, o }, x, y, s) {
      g.strokeStyle = o.schouder2 || HEX.ZON;
      g.lineWidth = 3.5;
      g.beginPath();
      g.ellipse(x + s * 3, y - 8, 13, 9, s * 0.3, 0, TAU);
      g.stroke();
    },
  },
  // ------ vormen die je kunt vinden
  vacht: {
    naam: 'Vachtkraag',
    teken({ vul, ovaal, o }, x, y, s) {
      for (const [a, b, r] of [
        [-12, -6, 11],
        [14, -4, 11],
        [2, -15, 14],
        [10, 6, 9],
      ])
        vul(ovaal(x + s * a, y + b, r, r * 0.85), b < -10 ? o.schouder : o.schouder2 || HEX.CREAM, 4);
    },
  },
  schedel: {
    naam: 'Schedelschouders',
    teken({ vul, ovaal, o }, x, y, s) {
      x += s * 14; // buiten het hoofd om
      vul(ovaal(x + s * 5, y - 13, 18, 16), HEX.CREAM);
      for (const a of [-6, 6]) vul(ovaal(x + s * 5 + a, y - 14, 4.2, 5), HEX.INK, 0);
      vul(ovaal(x + s * 5, y - 2, 9, 4), o.schouder, 3);
    },
  },
  vleugel: {
    naam: 'Vleugelschouders',
    teken({ g, vul, o }, x, y, s) {
      vul(() => {
        g.moveTo(x - s * 6, y - 4);
        g.lineTo(x + s * 46, y - 44);
        g.lineTo(x + s * 37, y - 24);
        g.lineTo(x + s * 45, y - 18);
        g.lineTo(x + s * 32, y - 7);
        g.lineTo(x + s * 36, y + 2);
        g.lineTo(x + s * 8, y + 6);
        g.closePath();
      }, o.schouder2 || HEX.CREAM);
    },
  },
  kanon: {
    naam: 'Schouderkanonnen',
    grap: true,
    teken({ g, vul, ovaal, o }, x, y, s) {
      x += s * 14; // buiten het hoofd om
      vul(() => g.roundRect(x + s * 5 - 11, y - 38, 22, 28, 5), o.schouder);
      vul(ovaal(x + s * 5, y - 39, 13, 6), HEX.INK, 0);
      vul(ovaal(x + s * 5, y - 41, 9, 4), o.schouder2 || HEX.ZON, 0);
    },
  },
  kussen: {
    naam: 'Sierkussens',
    grap: true,
    teken({ g, vul, ovaal, o }, x, y, s) {
      vul(() => g.roundRect(x + s * 5 - 25, y - 28, 50, 30, 11), o.schouder);
      for (const [a, b] of [
        [-25, -28],
        [25, -28],
        [-25, 2],
        [25, 2],
      ])
        vul(ovaal(x + s * 5 + a, y + b, 5, 5), o.schouder2 || HEX.ZON, 3);
    },
  },
  papegaai: {
    naam: 'Twee papegaaien',
    grap: true,
    teken({ g, vul, ovaal, o }, x, y, s) {
      x += s * 14; // buiten het hoofd om
      vul(ovaal(x + s * 6, y - 26, 12, 18), o.schouder);
      vul(ovaal(x + s * 12, y - 22, 6, 12), o.schouder2 || HEX.ZON, 3.5);
      vul(ovaal(x + s * 4, y - 47, 11, 11), o.schouder);
      vul(
        () => {
          g.moveTo(x + s * 13, y - 51);
          g.quadraticCurveTo(x + s * 26, y - 47, x + s * 16, y - 38);
          g.closePath();
        },
        HEX.ZON,
        3,
      );
      vul(ovaal(x + s * 6, y - 50, 2.6, 2.6), HEX.INK, 0);
    },
  },
  ijs: {
    naam: 'IJshoorns van vroeger',
    grap: true,
    teken({ g, vul, ovaal, o }, x, y, s) {
      x += s * 14; // buiten het hoofd om
      vul(() => {
        g.moveTo(x + s * 5 - 13, y - 18);
        g.lineTo(x + s * 5, y + 9);
        g.lineTo(x + s * 5 + 13, y - 18);
        g.closePath();
      }, '#e0b06a');
      vul(ovaal(x + s * 5, y - 26, 16, 14), o.schouder2 || HEX.BUBBLEGUM);
      vul(ovaal(x + s * 5, y - 41, 4.5, 4.5), HEX.KORAAL, 3);
    },
  },
  ...SCHOUDER_MOTIEF,
};
