// Vormen van zwaarden. Eén blok per vorm: { teken(d, L), naam, grap }. Uitleg staat in js/inhoud/wapens.js.
// De hand zit op (0, 0) en de punt wijst omhoog, L is de lengte. Kleuren: k1(o) voor het blad en k2(o) voor de rest, zodat elke vorm in elke kleur kan.
import { HEX, TAU } from '../../basis.js';
import { veelhoek } from './penseel.js';

const k1 = o => o.wapenKleur || '#c9d2e3',
  k2 = o => o.wapenKleur2 || HEX.ZON,
  HOUT = '#8a5a3c';
const greep = ({ g, vul, o }, breed = 36) => {
  vul(() => g.roundRect(-breed / 2, -12, breed, 9, 3), k2(o), 3);
  vul(() => g.roundRect(-4, -4, 8, 18, 3), '#6b4a32', 3);
};
const steel = ({ g, vul }, L, kl = HOUT) => vul(() => g.roundRect(-4, -L + 10, 8, L + 6, 3), kl, 3);
const lijn = (g, dik, kl, ...punten) => {
  g.strokeStyle = kl;
  g.lineWidth = dik;
  g.beginPath();
  punten.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};

export const ZWAARDEN = {
  vlam: {
    naam: 'Vlamzwaard',
    teken(d, L) {
      const { g, vul, o } = d;
      vul(() => {
        g.moveTo(-8, -8);
        for (let y = -14, s = -1; y > -L + 16; y -= 14, s = -s) g.quadraticCurveTo(-8 + s * 9, y - 5, -7, y - 10);
        g.lineTo(0, -L - 4);
        for (let y = -L + 16, s = 1; y < -14; y += 14, s = -s) g.quadraticCurveTo(8 + s * 9, y + 5, 7, y + 10);
        g.closePath();
      }, k1(o));
      greep(d);
    },
  },
  slager: {
    naam: 'Hakmes',
    teken(d, L) {
      const { g, vul, ovaal, o } = d;
      vul(() => veelhoek(g, [-6, -12], [-8, -L + 6], [22, -L], [24, -L * 0.45], [6, -L * 0.36], [6, -12]), k1(o));
      vul(ovaal(12, -L + 14, 4, 4), HEX.INK, 0);
      greep(d, 22);
    },
  },
  bijl: {
    naam: 'Strijdbijl',
    teken(d, L) {
      const { g, vul, o } = d;
      steel(d, L);
      vul(() => {
        g.moveTo(4, -L + 14);
        g.quadraticCurveTo(26, -L + 6, 32, -L - 8);
        g.quadraticCurveTo(42, -L + 24, 30, -L + 50);
        g.quadraticCurveTo(24, -L + 36, 4, -L + 36);
        g.closePath();
      }, k1(o));
      vul(() => g.roundRect(-9, -L + 12, 16, 26, 4), k2(o), 4);
    },
  },
  dubbelbijl: {
    naam: 'Bijl met twee meningen',
    teken(d, L) {
      const { g, vul, o } = d;
      steel(d, L);
      for (const s of [-1, 1])
        vul(() => {
          g.moveTo(s * 4, -L + 14);
          g.quadraticCurveTo(s * 20, -L + 8, s * 26, -L - 6);
          g.quadraticCurveTo(s * 36, -L + 24, s * 26, -L + 50);
          g.quadraticCurveTo(s * 20, -L + 36, s * 4, -L + 36);
          g.closePath();
        }, k1(o));
      vul(() => veelhoek(g, [-6, -L + 8], [0, -L - 14], [6, -L + 8]), k2(o), 4);
    },
  },
  hamer: {
    naam: 'Voorhamer',
    teken(d, L) {
      const { g, vul, o } = d;
      steel(d, L);
      vul(() => g.roundRect(-28, -L - 8, 56, 32, 6), k1(o));
      for (const x of [-28, 20]) vul(() => g.roundRect(x, -L - 10, 8, 36, 3), k2(o), 3);
    },
  },
  morgenster: {
    naam: 'Morgenster',
    teken(d, L) {
      const { g, vul, ovaal, o } = d;
      steel(d, L);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        vul(
          () =>
            veelhoek(
              g,
              [Math.cos(a - 0.3) * 16, -L + 8 + Math.sin(a - 0.3) * 16],
              [Math.cos(a) * 30, -L + 8 + Math.sin(a) * 30],
              [Math.cos(a + 0.3) * 16, -L + 8 + Math.sin(a + 0.3) * 16],
            ),
          k2(o),
          4,
        );
      }
      vul(ovaal(0, -L + 8, 18, 18), k1(o));
    },
  },
  sleutel: {
    naam: 'Sleutel van niemand weet wat',
    grap: true,
    teken({ g, vul, ovaal, o }, L) {
      vul(() => g.roundRect(-5, -L, 10, L - 8, 2), k1(o));
      for (const y of [0, 16]) vul(() => g.roundRect(2, -L + y, 18, 9, 2), k1(o), 4);
      vul(ovaal(0, 2, 16, 14), k2(o));
      vul(ovaal(0, 2, 6, 5), HEX.CREAM, 3);
    },
  },
  potlood: {
    naam: 'Heel groot potlood',
    grap: true,
    teken({ g, vul, o }, L) {
      vul(() => g.roundRect(-9, 0, 18, 12, 4), HEX.BUBBLEGUM);
      vul(() => g.rect(-9, -10, 18, 11), '#c9d2e3');
      vul(() => g.rect(-9, -L + 18, 18, L - 28), k2(o));
      lijn(g, 3, HEX.INK, [-3, -12], [-3, -L + 18]);
      vul(() => veelhoek(g, [-9, -L + 18], [0, -L - 6], [9, -L + 18]), '#f0d3a8');
      vul(() => veelhoek(g, [-3.4, -L + 3], [0, -L - 6], [3.4, -L + 3]), HEX.INK, 0);
    },
  },
  prei: {
    naam: 'Prei van de markt',
    grap: true,
    teken({ g, vul, ovaal }, L) {
      for (const s of [-1, 1])
        vul(() => {
          g.moveTo(0, -L * 0.45);
          g.quadraticCurveTo(s * 10, -L * 0.8, s * 24, -L - 2);
          g.quadraticCurveTo(s * 2, -L * 0.8, s * -3, -L * 0.45);
          g.closePath();
        }, '#4fae5a');
      vul(() => g.roundRect(-8, -L * 0.62, 16, L * 0.62 + 6, 6), '#dff0b8');
      vul(ovaal(0, 6, 11, 8), HEX.CREAM);
      lijn(g, 2.5, '#a9c77a', [-3, -L * 0.55], [-3, -4], [3, -4], [3, -L * 0.55]);
    },
  },
  paraplu: {
    naam: 'Paraplu, dichtgeklapt',
    grap: true,
    teken({ g, vul, o }, L) {
      lijn(g, 10, HEX.INK, [0, -10], [0, 10]);
      vul(() => veelhoek(g, [-5, -14], [-14, -L * 0.4], [0, -L + 6], [14, -L * 0.4], [5, -14]), k2(o));
      lijn(g, 3, HEX.INK, [0, -14], [0, -L + 8]);
      vul(() => g.rect(-2, -L - 6, 4, 14), k1(o), 3);
      g.strokeStyle = HOUT;
      g.lineWidth = 6;
      g.beginPath();
      g.arc(7, 10, 7, Math.PI, 0, true);
      g.stroke();
    },
  },
  vliegenmepper: {
    naam: 'Vliegenmepper',
    grap: true,
    teken({ g, vul, o }, L) {
      vul(() => g.roundRect(-3, -L + 30, 6, L - 20, 2), k1(o), 3);
      vul(() => g.roundRect(-18, -L - 8, 36, 42, 6), k2(o));
      for (const y of [0, 10, 20]) lijn(g, 2.5, HEX.INK, [-14, -L + y], [14, -L + y]);
      for (const x of [-7, 0, 7]) lijn(g, 2.5, HEX.INK, [x, -L - 4], [x, -L + 30]);
    },
  },
  kapstok: {
    naam: 'Staande kapstok',
    grap: true,
    teken(d, L) {
      const { g, vul, ovaal, o } = d;
      steel(d, L, k1(o));
      g.strokeStyle = HEX.INK;
      for (const [dik, kl] of [
        [10, HEX.INK],
        [5, k2(o)],
      ])
        for (const y of [8, 28])
          for (const s of [-1, 1]) {
            g.strokeStyle = kl;
            g.lineWidth = dik;
            g.beginPath();
            g.moveTo(0, -L + y + 10);
            g.quadraticCurveTo(s * 20, -L + y + 14, s * 20, -L + y - 4);
            g.stroke();
          }
      vul(ovaal(0, -L + 2, 8, 8), k2(o), 4);
    },
  },
  ruggenkrabber: {
    naam: 'Ruggenkrabber van een reus',
    grap: true,
    teken(d, L) {
      const { g, vul, o } = d;
      steel(d, L, k1(o));
      vul(() => g.roundRect(-14, -L + 4, 28, 18, 7), k1(o));
      for (const x of [-11, -4, 4, 11]) vul(() => g.roundRect(x - 3, -L - 14, 6, 22, 3), k2(o), 3);
    },
  },
  laser: {
    naam: 'Zaklamp met ambitie',
    grap: true,
    teken({ g, vul, o }, L) {
      g.globalAlpha = 0.45;
      vul(() => g.roundRect(-13, -L - 4, 26, L - 6, 13), k2(o), 0);
      g.globalAlpha = 1;
      vul(() => g.roundRect(-6, -L, 12, L - 12, 6), HEX.CREAM, 0);
      vul(() => g.roundRect(-8, -14, 16, 30, 4), '#5d6b7a');
      vul(() => g.rect(-3, -6, 6, 6), HEX.KORAAL, 2);
    },
  },
};
