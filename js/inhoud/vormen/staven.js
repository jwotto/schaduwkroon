// Vormen van staven: alleen de kop, op (0, KOP) boven de hand. Eén blok per vorm: { teken(d), naam, grap }. Uitleg staat in js/inhoud/wapens.js.
import { HEX, TAU } from '../../basis.js';
import { veelhoek } from './penseel.js';

const KOP = -100;
const k1 = o => o.wapenKleur || '#8a5a3c',
  k2 = o => o.wapenKleur2 || HEX.BLAUW;

export const STAVEN = {
  oog: {
    naam: 'Staf van het Oog',
    teken({ vul, ovaal, o }) {
      vul(ovaal(0, KOP, 24, 16), HEX.CREAM);
      vul(ovaal(0, KOP, 10, 11), k2(o), 4);
      vul(ovaal(0, KOP, 4, 5), HEX.INK, 0);
    },
  },
  vleugels: {
    naam: 'Gevleugelde staf',
    teken({ g, vul, ovaal, o }) {
      for (const s of [-1, 1])
        vul(
          () =>
            veelhoek(
              g,
              [s * 6, KOP + 6],
              [s * 36, KOP - 26],
              [s * 30, KOP - 8],
              [s * 38, KOP - 4],
              [s * 26, KOP + 6],
              [s * 28, KOP + 14],
            ),
          HEX.CREAM,
        );
      vul(ovaal(0, KOP, 11, 11), k2(o));
    },
  },
  ring: {
    naam: 'Ringstaf',
    teken({ g, vul, ovaal, o }) {
      for (const [k, w] of [
        [HEX.INK, 17],
        [k1(o), 8],
      ]) {
        g.strokeStyle = k;
        g.lineWidth = w;
        g.beginPath();
        g.arc(0, KOP - 4, 19, 0, TAU);
        g.stroke();
      }
      vul(ovaal(0, KOP - 4, 7, 7), k2(o), 4);
    },
  },
  doorn: {
    naam: 'Doornstaf',
    teken({ g, vul, o }) {
      for (const [a, l] of [
        [-0.7, 30],
        [0, 40],
        [0.7, 30],
      ])
        vul(() => veelhoek(g, [-7, KOP + 12], [Math.sin(a) * l, KOP + 8 - Math.cos(a) * l], [7, KOP + 12]), k2(o), 5);
    },
  },
  zandloper: {
    naam: 'Staf van Bijna Klaar',
    teken({ g, vul, o }) {
      vul(() => veelhoek(g, [-15, KOP - 22], [15, KOP - 22], [3, KOP], [15, KOP + 20], [-15, KOP + 20], [-3, KOP]), '#dff4ff');
      vul(() => veelhoek(g, [-9, KOP - 13], [9, KOP - 13], [0, KOP]), k2(o), 0);
      vul(() => veelhoek(g, [-11, KOP + 18], [11, KOP + 18], [0, KOP + 8]), k2(o), 0);
      for (const y of [-27, 19]) vul(() => g.roundRect(-19, KOP + y, 38, 7, 3), k1(o), 4);
    },
  },
  slang: {
    naam: 'Slangenstaf',
    teken({ g, vul, ovaal, o }) {
      for (const [k, w] of [
        [HEX.INK, 17],
        [k2(o), 9],
      ]) {
        g.strokeStyle = k;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(8, KOP + 40);
        g.quadraticCurveTo(-26, KOP + 26, 0, KOP + 12);
        g.quadraticCurveTo(22, KOP, -4, KOP - 12);
        g.stroke();
      }
      vul(ovaal(-8, KOP - 17, 14, 10, -0.3), k2(o));
      vul(ovaal(-11, KOP - 20, 3, 3), HEX.INK, 0);
    },
  },
  discobal: {
    naam: 'Discobal',
    grap: true,
    teken({ g, vul, ovaal, o }) {
      vul(ovaal(0, KOP - 2, 23, 23), '#c9d2e3');
      g.save();
      g.beginPath();
      g.arc(0, KOP - 2, 21, 0, TAU);
      g.clip();
      for (let x = -3; x < 3; x++)
        for (let y = -3; y < 3; y++) {
          g.fillStyle = [HEX.CREAM, k2(o), '#8d93a6', HEX.BUBBLEGUM][(x * 3 + y * 5 + 40) % 4];
          g.fillRect(x * 8 + 1, KOP - 2 + y * 8 + 1, 6, 6);
        }
      g.restore();
    },
  },
  broccoli: {
    naam: 'Wijze broccoli',
    grap: true,
    teken({ g, vul, ovaal }) {
      vul(() => veelhoek(g, [-6, KOP + 22], [-10, KOP], [10, KOP], [6, KOP + 22]), '#a9c77a');
      for (const [x, y, r] of [
        [-14, -4, 13],
        [14, -4, 13],
        [0, -16, 16],
        [0, 0, 12],
      ])
        vul(ovaal(x, KOP + y, r, r), '#3f8a55');
    },
  },
  dweil: {
    naam: 'Dweil der Wijzen',
    grap: true,
    teken({ g, vul, o }) {
      for (const [x, a] of [
        [-16, -8],
        [-8, -3],
        [0, 0],
        [8, 3],
        [16, 8],
      ])
        vul(() => g.roundRect(x + a - 5, KOP - 14, 10, 40 - Math.abs(x) * 0.4, 5), HEX.CREAM, 4);
      vul(() => g.roundRect(-20, KOP - 24, 40, 14, 5), k2(o));
    },
  },
  eend: {
    naam: 'Badeend op een stok',
    grap: true,
    teken({ g, vul, ovaal }) {
      vul(ovaal(3, KOP + 4, 24, 15), HEX.ZON);
      vul(ovaal(-12, KOP - 14, 14, 14), HEX.ZON);
      vul(() => veelhoek(g, [-24, KOP - 17], [-38, KOP - 11], [-24, KOP - 8]), '#ff9a3c', 4);
      vul(ovaal(-15, KOP - 18, 3, 3.5), HEX.INK, 0);
    },
  },
  lantaarn: {
    naam: 'Lantaarnpaal van de buren',
    grap: true,
    teken({ g, vul, o }) {
      vul(() => veelhoek(g, [-20, KOP - 12], [0, KOP - 32], [20, KOP - 12]), k1(o));
      vul(() => veelhoek(g, [-15, KOP - 12], [15, KOP - 12], [10, KOP + 16], [-10, KOP + 16]), HEX.ZON);
      vul(() => g.roundRect(-13, KOP + 14, 26, 8, 3), k1(o), 4);
    },
  },
  ijsje: {
    naam: 'IJsje dat nooit smelt',
    grap: true,
    teken({ g, vul, ovaal, o }) {
      vul(() => veelhoek(g, [-15, KOP], [15, KOP], [0, KOP + 34]), '#e0b06a');
      vul(ovaal(-9, KOP - 6, 13, 12), HEX.BUBBLEGUM);
      vul(ovaal(9, KOP - 6, 13, 12), HEX.CREAM);
      vul(ovaal(0, KOP - 20, 13, 12), k2(o));
      vul(ovaal(3, KOP - 34, 5, 5), HEX.KORAAL, 3);
    },
  },
  microfoon: {
    naam: 'Microfoon van Bard Bas',
    grap: true,
    teken({ g, vul, ovaal, o }) {
      vul(() => veelhoek(g, [-12, KOP + 4], [12, KOP + 4], [6, KOP + 32], [-6, KOP + 32]), HEX.INK, 0);
      vul(ovaal(0, KOP - 8, 19, 19), '#8d93a6');
      g.strokeStyle = HEX.INK;
      g.lineWidth = 2.5;
      for (const a of [-8, 0, 8]) {
        g.beginPath();
        g.moveTo(-17, KOP - 8 + a);
        g.lineTo(17, KOP - 8 + a);
        g.moveTo(a, KOP - 25);
        g.lineTo(a, KOP + 9);
        g.stroke();
      }
      vul(() => g.roundRect(-17, KOP + 2, 34, 7, 3), k2(o), 4);
    },
  },
};
