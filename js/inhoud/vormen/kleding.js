// Vormen van kleding: wat er over het gewone lijf heen getekend wordt (poppetjes/mens.js). Per plek een lijst, één blok per vorm:
//   naam        hoe het stuk heet als het valt; grap: true = het is een grap (valt minder vaak, krijgt er een rare zin bij)
//   teken(d..)  d is het tekenblad van mens.js. Kleuren komen altijd uit het voorwerp zelf (k1 en k2), zodat elke vorm in elke kleur kan.
//               borst: (d, k1, k2), het midden is d.romp en rb is de halve breedte. handen, benen, voeten: (d, x, y, s, k1, k2), één keer per kant (s = -1 of 1).
//               schild: (d, x, y, k1, k2)
import { HEX, TAU } from '../../basis.js';
import { inLijf, veelhoek } from './penseel.js';
import { MEER_BORST } from './borst-meer.js';
import { HAND_MOTIEF, BROEK_MOTIEF, SCHOEN_MOTIEF, SCHILD_MOTIEF } from './met-motief.js';

const streep = (g, dik, kl, ...punten) => {
  g.strokeStyle = kl;
  g.lineWidth = dik;
  g.beginPath();
  punten.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
export const BORST = {
  kuras: {
    naam: 'Borstplaat',
    teken(d, k1, k2) {
      const {
          g,
          vul,
          romp: [x, y],
          breed,
          rug,
        } = d,
        rb = 40 * breed;
      vul(() => {
        g.moveTo(x - rb, y - 40);
        g.quadraticCurveTo(x, y - 54, x + rb, y - 40);
        g.lineTo(x + rb * 0.9, y + 4);
        g.quadraticCurveTo(x, y + 30, x - rb * 0.9, y + 4);
        g.closePath();
      }, k1);
      if (rug) return;
      streep(g, 4, HEX.INK, [x, y - 46], [x, y + 14]);
      for (const s of [-1, 1]) vul(() => g.arc(x + s * rb * 0.62, y - 32, 3.5, 0, TAU), k2, 2.5);
    },
  },
  schubben: {
    naam: 'Schubbenpantser',
    teken: (d, k1, k2) =>
      inLijf(d, (x, y, rb) => {
        const { g } = d;
        for (let r = 5; r >= 0; r--)
          for (let i = -4; i <= 4; i++) {
            g.beginPath();
            g.arc(x + (i + (r % 2) / 2) * 17, y - 46 + r * 14, 11, 0, Math.PI);
            g.fillStyle = (r + i) % 3 ? k1 : k2;
            g.fill();
            g.lineWidth = 2.5;
            g.strokeStyle = HEX.INK;
            g.stroke();
          }
      }),
  },
  ribben: {
    naam: 'Ribbenkast',
    teken: (d, k1, k2) =>
      inLijf(d, (x, y) => {
        const { g, rug } = d;
        for (const [w, kl] of [
          [11, HEX.INK],
          [6, k2],
        ]) {
          for (const dy of [-34, -18, -2])
            for (const s of [-1, 1]) {
              g.strokeStyle = kl;
              g.lineWidth = w;
              g.beginPath();
              g.moveTo(x + s * 4, y + dy);
              g.quadraticCurveTo(x + s * 34, y + dy - 8, x + s * 30, y + dy + 12);
              g.stroke();
            }
          if (!rug || w) streep(g, w, kl, [x, y - 42], [x, y + 12]);
        }
      }),
  },
  gewatteerd: {
    naam: 'Gewatteerd vest',
    teken: (d, k1, k2) =>
      inLijf(d, (x, y, rb) => {
        const { g } = d;
        for (const dy of [-32, -14, 4]) streep(g, 3, HEX.INK, [x - rb, y + dy], [x + rb, y + dy]);
        for (const dy of [-23, -5])
          for (const s of [-1, 0, 1]) {
            g.fillStyle = k2;
            g.beginPath();
            g.arc(x + s * 22, y + dy, 3, 0, TAU);
            g.fill();
          }
      }),
  },
  kruisband: {
    naam: 'Avonturiersvest',
    teken: (d, k1, k2) =>
      inLijf(d, (x, y, rb) => {
        const { g, vul } = d;
        for (const s of [-1, 1]) {
          streep(g, 17, HEX.INK, [x - s * rb, y - 48], [x + s * rb, y + 26]);
          streep(g, 10, k2, [x - s * rb, y - 48], [x + s * rb, y + 26]);
        }
        vul(() => g.arc(x, y - 11, 10, 0, TAU), HEX.ZON, 4);
      }),
  },
  ster: {
    naam: 'Tuniek van de Ster',
    teken({ g, vul, romp: [x, y], kijk }, k1, k2) {
      vul(
        () =>
          veelhoek(
            g,
            ...Array.from({ length: 10 }, (_, i) => {
              const r = i % 2 ? 10 : 24,
                a = (i / 10) * TAU - Math.PI / 2;
              return [x + kijk * 5 + Math.cos(a) * r, y - 12 + Math.sin(a) * r];
            }),
          ),
        k2,
      );
    },
  },
  smoking: {
    naam: 'Smoking',
    grap: true,
    teken(d, k1, k2) {
      const {
        g,
        vul,
        rug,
        romp: [x, y],
      } = d;
      if (rug) return;
      vul(() => veelhoek(g, [x - 17, y - 50], [x + 17, y - 50], [x, y + 14]), HEX.CREAM);
      for (const s of [-1, 1]) vul(() => veelhoek(g, [x + s * 2, y - 40], [x + s * 15, y - 48], [x + s * 15, y - 32]), k2, 3.5);
      for (const dy of [-20, -6]) vul(() => g.arc(x, y + dy, 3, 0, TAU), HEX.INK, 0);
    },
  },
  kersttrui: {
    naam: 'Kersttrui',
    grap: true,
    teken: (d, k1, k2) =>
      inLijf(d, (x, y, rb) => {
        const { g } = d;
        g.fillStyle = k2;
        for (let i = -4; i <= 4; i++) {
          g.beginPath();
          veelhoek(g, [x + i * 12 - 6, y + 10], [x + i * 12, y], [x + i * 12 + 6, y + 10]);
          g.fill();
        }
        g.fillStyle = '#2f6b4f';
        g.beginPath();
        veelhoek(g, [x, y - 44], [x + 20, y - 10], [x - 20, y - 10]);
        g.fill();
        for (const [a, b, kl] of [
          [-7, -18, HEX.KORAAL],
          [6, -22, HEX.ZON],
          [0, -32, HEX.BLAUW],
        ]) {
          g.fillStyle = kl;
          g.beginPath();
          g.arc(x + a, y + b, 3.4, 0, TAU);
          g.fill();
        }
      }),
  },
  regenton: {
    naam: 'Regenton',
    grap: true,
    teken({ g, vul, romp: [x, y], breed }, k1, k2) {
      const rb = 48 * breed;
      for (const s of [-1, 1]) streep(g, 6, HEX.INK, [x + s * 20, y - 52], [x + s * rb * 0.7, y - 28]);
      vul(() => {
        g.moveTo(x - rb * 0.86, y - 32);
        g.quadraticCurveTo(x - rb * 1.15, y + 8, x - rb * 0.86, y + 50);
        g.lineTo(x + rb * 0.86, y + 50);
        g.quadraticCurveTo(x + rb * 1.15, y + 8, x + rb * 0.86, y - 32);
        g.closePath();
      }, k1);
      for (const dy of [-18, 32]) vul(() => g.roundRect(x - rb, y + dy, rb * 2, 9, 3), k2, 3.5);
      for (const dx of [-16, 16]) streep(g, 3, HEX.INK, [x + dx, y - 9], [x + dx, y + 32]);
    },
  },
  badjas: {
    naam: 'Kamerjas',
    grap: true,
    teken({ g, vul, rug, romp: [x, y] }, k1, k2) {
      if (!rug) {
        for (const s of [-1, 1])
          vul(() => veelhoek(g, [x + s * 6, y - 52], [x + s * 24, y - 50], [x + s * 2, y + 22], [x - s * 6, y + 14]), k2, 4);
        vul(() => g.roundRect(x - 44, y + 16, 88, 11, 4), k2, 4);
        vul(() => g.roundRect(x + 4, y + 22, 9, 30, 4), k2, 4);
      } else vul(() => g.roundRect(x - 44, y + 16, 88, 11, 4), k2, 4);
    },
  },
  pizzadoos: {
    naam: 'Pizzadoos met armsgaten',
    grap: true,
    teken({ g, vul, ovaal, rug, romp: [x, y] }, k1, k2) {
      vul(() => g.roundRect(x - 43, y - 44, 86, 80, 4), '#d9b98a');
      if (rug) return;
      vul(ovaal(x, y - 6, 28, 28), HEX.ZON, 4);
      for (const [a, b] of [
        [-12, -14],
        [10, -10],
        [-4, 8],
        [14, 10],
      ])
        vul(ovaal(x + a, y + b, 6, 6), k2, 2.5);
    },
  },
  vlinderdas: {
    naam: 'Net overhemd',
    grap: true,
    teken({ g, vul, rug, romp: [x, y] }, k1, k2) {
      if (rug) return;
      streep(g, 3, HEX.INK, [x, y - 42], [x, y + 20]);
      for (const dy of [-14, 4]) vul(() => g.arc(x + 6, y + dy, 2.6, 0, TAU), HEX.INK, 0);
      for (const s of [-1, 1]) vul(() => veelhoek(g, [x, y - 38], [x + s * 21, y - 50], [x + s * 21, y - 26]), k2);
      vul(() => g.roundRect(x - 5, y - 44, 10, 12, 3), k2, 3.5);
    },
  },
  zwemband: {
    naam: 'Zwemband',
    grap: true,
    teken({ g, vul, ovaal, rug, romp: [x, y], breed }, k1, k2) {
      vul(() => g.roundRect(x - 56 * breed, y + 6, 112 * breed, 32, 16), k2);
      for (const dx of [-40, -14, 14, 40]) streep(g, 9, HEX.CREAM, [x + dx - 3, y + 10], [x + dx + 3, y + 34]);
      if (rug) return;
      vul(ovaal(x + 52 * breed, y - 6, 12, 12), HEX.ZON); // de eend van voren
      vul(() => veelhoek(g, [x + 61 * breed, y - 8], [x + 75 * breed, y - 3], [x + 61 * breed, y + 1]), '#ff9a3c', 3.5);
      vul(ovaal(x + 53 * breed, y - 9, 2.4, 2.4), HEX.INK, 0);
    },
  },
  ...MEER_BORST,
};

export const HANDEN = {
  want: {
    naam: 'Dikke wanten',
    teken: ({ vul, ovaal }, x, y, s, k1, k2) => (vul(ovaal(x, y, 15, 15), k1), vul(ovaal(x, y - 13, 13, 6), k2, 4)),
  },
  klauw: {
    naam: 'Klauwen',
    teken({ g, vul, ovaal }, x, y, s, k1, k2) {
      for (const a of [-7, 0, 7]) vul(() => veelhoek(g, [x + a - 4, y + 5], [x + a, y + 23], [x + a + 4, y + 5]), k2, 3);
      vul(ovaal(x, y, 13, 12), k1);
    },
  },
  boks: {
    naam: 'Bokshandschoenen',
    grap: true,
    teken({ vul, ovaal }, x, y, s, k1, k2) {
      vul(ovaal(x, y + 3, 19, 18), k1);
      vul(ovaal(x - s * 13, y - 4, 8, 9), k1);
      vul(ovaal(x, y - 14, 13, 7), k2, 4);
    },
  },
  oven: {
    naam: 'Ovenwanten',
    grap: true,
    teken({ g, vul, ovaal }, x, y, s, k1, k2) {
      vul(() => g.roundRect(x - 15, y - 16, 30, 36, 13), k1);
      vul(ovaal(x - s * 15, y, 7, 10), k1);
      for (const [a, b] of [
        [-6, -2],
        [6, 6],
      ])
        vul(ovaal(x + a, y + b, 3, 3), k2, 0);
    },
  },
  rubber: {
    naam: 'Afwashandschoenen',
    grap: true,
    teken({ g, vul, ovaal }, x, y, s, k1, k2) {
      vul(() => g.roundRect(x - 11, y - 30, 22, 30, 5), k1);
      vul(() => g.roundRect(x - 14, y - 35, 28, 9, 4), k2, 4);
      vul(ovaal(x, y, 13, 13), k1);
    },
  },
  schuim: {
    naam: 'Schuimvinger',
    grap: true,
    teken({ g, vul }, x, y, s, k1, k2) {
      vul(() => g.roundRect(x - 7, y - 46, 14, 44, 7), k1);
      vul(() => g.roundRect(x - 18, y - 12, 36, 30, 11), k1);
      vul(() => g.arc(x, y + 3, 7, 0, TAU), k2, 3.5);
    },
  },
  ...HAND_MOTIEF,
};

// x, y is de voet, het been loopt van d.romp naar beneden
export const BENEN = {
  platen: {
    naam: 'Beenplaten',
    teken: ({ g, vul }, x, y, s, k1, k2) => (
      vul(() => g.roundRect(x - 14, y - 38, 28, 28, 7), k1),
      vul(() => g.arc(x, y - 38, 9, 0, TAU), k2, 4)
    ),
  },
  gestreept: {
    naam: 'Gestreepte broek',
    teken({ g }, x, y, s, k1, k2) {
      for (const dy of [-22, -33, -44]) streep(g, 5, k2, [x - 11, y + dy], [x + 11, y + dy]);
    },
  },
  pof: {
    naam: 'Pofbroek',
    teken: ({ vul, ovaal, romp, breed }, x, y, s, k1) =>
      vul(ovaal((x + romp[0] + s * 17 * breed) / 2 + s * 3, y - 46, 22, 21), k1),
  },
  kort: {
    naam: 'Zwembroek',
    grap: true,
    teken({ g, vul, ovaal, huid }, x, y, s, k1, k2) {
      vul(() => g.roundRect(x - 10, y - 34, 20, 26, 5), huid);
      vul(() => g.roundRect(x - 16, y - 54, 32, 24, 5), k1);
      vul(ovaal(x + 2, y - 43, 4, 4), k2, 0);
    },
  },
  stippen: {
    naam: 'Pyjamabroek',
    grap: true,
    teken({ vul, ovaal }, x, y, s, k1, k2) {
      for (const [a, b] of [
        [-5, -20],
        [5, -30],
        [-4, -41],
      ])
        vul(ovaal(x + a, y + b, 3.6, 3.6), k2, 0);
    },
  },
  veren: {
    naam: 'Struisvogelbroek',
    grap: true,
    teken({ vul, ovaal }, x, y, s, k1, k2) {
      for (const [a, b] of [
        [-13, -24],
        [12, -26],
        [-11, -39],
        [12, -42],
        [0, -31],
      ])
        vul(ovaal(x + a, y + b, 11, 8, a * 0.04), b % 2 ? k2 : k1, 4);
    },
  },
  ...BROEK_MOTIEF,
};

export const VOETEN = {
  hoog: {
    naam: 'Rijlaarzen',
    teken: ({ g, vul }, x, y, s, k1, k2) => (
      vul(() => g.roundRect(x - 14, y - 40, 28, 38, 6), k1),
      vul(() => g.roundRect(x - 17, y - 43, 34, 10, 4), k2, 4)
    ),
  },
  krul: {
    naam: 'Krulschoenen',
    teken({ g, vul, ovaal }, x, y, s, k1, k2) {
      vul(() => {
        g.moveTo(x - s * 16, y + 6);
        g.lineTo(x - s * 14, y - 10);
        g.lineTo(x + s * 8, y - 10);
        g.quadraticCurveTo(x + s * 24, y - 6, x + s * 28, y - 22);
        g.quadraticCurveTo(x + s * 38, y + 6, x + s * 14, y + 6);
        g.closePath();
      }, k1);
      vul(ovaal(x + s * 28, y - 24, 5, 5), k2, 3);
    },
  },
  spijker: {
    naam: 'Spijkerlaarzen',
    teken({ g, vul }, x, y, s, k1, k2) {
      vul(() => g.roundRect(x - 17, y - 24, 34, 30, 6), k1);
      for (const dy of [-17, -5])
        vul(() => veelhoek(g, [x + s * 15, y + dy - 5], [x + s * 27, y + dy], [x + s * 15, y + dy + 5]), k2, 3);
    },
  },
  vleugels: {
    naam: 'Gevleugelde schoenen',
    teken({ g, vul }, x, y, s, k1, k2) {
      vul(() => g.roundRect(x - 17, y - 14, 34, 20, 7), k1);
      vul(
        () =>
          veelhoek(g, [x + s * 12, y - 6], [x + s * 32, y - 26], [x + s * 27, y - 13], [x + s * 33, y - 9], [x + s * 16, y + 1]),
        k2,
        3.5,
      );
    },
  },
  slipper: {
    naam: 'Badslippers',
    grap: true,
    teken({ g, vul, huid }, x, y, s, k1, k2) {
      vul(() => g.roundRect(x - 15, y - 13, 30, 17, 8), huid);
      vul(() => g.roundRect(x - 18, y, 36, 8, 4), k1, 4);
      vul(() => g.roundRect(x - 13, y - 13, 26, 9, 4), k2, 4);
    },
  },
  klomp: {
    naam: 'Klompen',
    grap: true,
    teken({ g, vul, ovaal }, x, y, s, k1, k2) {
      vul(() => {
        g.moveTo(x - s * 18, y + 7);
        g.lineTo(x - s * 17, y - 12);
        g.quadraticCurveTo(x + s * 8, y - 14, x + s * 27, y - 7);
        g.quadraticCurveTo(x + s * 22, y + 7, x + s * 8, y + 7);
        g.closePath();
      }, HEX.ZON);
      vul(ovaal(x + s * 6, y - 3, 5, 4), k2, 0);
    },
  },
  konijn: {
    naam: 'Konijnensloffen',
    grap: true,
    teken({ vul, ovaal }, x, y, s, k1, k2) {
      for (const a of [-6, 6]) vul(ovaal(x + a, y - 19, 5, 13, a * 0.03), k1, 4);
      vul(ovaal(x, y - 3, 19, 11), k1);
      for (const a of [-6, 6]) vul(ovaal(x + a, y - 5, 2.4, 2.4), HEX.INK, 0);
      vul(ovaal(x, y, 3.4, 2.6), HEX.BUBBLEGUM, 0);
    },
  },
  zwemvlies: {
    naam: 'Zwemvliezen',
    grap: true,
    teken: ({ g, vul }, x, y, s, k1) =>
      vul(
        () => veelhoek(g, [x - 9, y - 14], [x + 9, y - 14], [x + s * 6 + 27, y + 7], [x + s * 6, y + 3], [x + s * 6 - 27, y + 7]),
        k1,
      ),
  },
  rolschaats: {
    naam: 'Rolschaatsen',
    grap: true,
    teken({ g, vul, ovaal }, x, y, s, k1, k2) {
      vul(() => g.roundRect(x - 15, y - 26, 30, 25, 6), k1);
      streep(g, 3, k2, [x - 8, y - 18], [x + 8, y - 18], [x - 8, y - 10], [x + 8, y - 10]);
      for (const a of [-11, 11]) vul(ovaal(x + a, y + 5, 6, 6), k2, 4);
    },
  },
  ...SCHOEN_MOTIEF,
};

export const SCHILDEN = {
  rond: { teken: null }, // het gewone ronde schild
  toren: {
    naam: 'torenschild',
    teken({ g, vul }, x, y, k1, k2) {
      vul(() => g.roundRect(x - 26, y - 40, 50, 80, 9), k1);
      vul(() => g.roundRect(x - 6, y - 32, 10, 64, 3), k2, 3.5);
      vul(() => g.roundRect(x - 19, y - 8, 36, 10, 3), k2, 3.5);
    },
  },
  punt: {
    naam: 'ridderschild',
    teken({ g, vul }, x, y, k1, k2) {
      const schild = f => () => {
        g.moveTo(x - 27 * f, y - 32 * f);
        g.lineTo(x + 25 * f, y - 32 * f);
        g.quadraticCurveTo(x + 27 * f, y + 14 * f, x, y + 38 * f);
        g.quadraticCurveTo(x - 29 * f, y + 14 * f, x - 27 * f, y - 32 * f);
        g.closePath();
      };
      vul(schild(1), k1);
      vul(schild(0.5), k2, 4);
    },
  },
  ster: {
    naam: 'sterrenschild',
    teken({ g, vul, ovaal }, x, y, k1, k2) {
      vul(ovaal(x - 2, y, 29, 33), k1);
      vul(
        () =>
          veelhoek(
            g,
            ...Array.from({ length: 10 }, (_, i) => {
              const r = i % 2 ? 9 : 21,
                a = (i / 10) * TAU - Math.PI / 2;
              return [x - 2 + Math.cos(a) * r, y + Math.sin(a) * r];
            }),
          ),
        k2,
        4,
      );
    },
  },
  deksel: {
    naam: 'deksel van een vuilnisbak',
    grap: true,
    teken({ g, vul, ovaal }, x, y) {
      vul(ovaal(x - 2, y, 30, 33), '#a3a8bd');
      vul(ovaal(x - 2, y, 21, 24), '#8d93a6', 3.5);
      vul(() => g.roundRect(x - 13, y - 5, 22, 10, 5), '#c9d2e3', 4);
    },
  },
  verkeersbord: {
    naam: 'geleend verkeersbord',
    grap: true,
    teken({ g, vul, ovaal }, x, y) {
      vul(ovaal(x - 2, y, 30, 30), HEX.KORAAL);
      vul(() => g.roundRect(x - 21, y - 6, 38, 12, 2), HEX.CREAM, 0);
    },
  },
  wafel: {
    naam: 'wafel',
    grap: true,
    teken({ g, vul }, x, y, k1, k2) {
      vul(() => g.roundRect(x - 29, y - 30, 56, 60, 9), '#e0a04e');
      for (const a of [-18, 0, 18]) {
        streep(g, 4, '#a8763a', [x - 25, y + a], [x + 23, y + a]);
        streep(g, 4, '#a8763a', [x - 1 + a, y - 26], [x - 1 + a, y + 26]);
      }
      vul(() => g.roundRect(x - 8, y - 9, 16, 14, 3), HEX.ZON, 3.5); // een klontje boter
    },
  },
  ...SCHILD_MOTIEF,
};
