// Wat iemand op zijn hoofd heeft. d is het tekenblad van poppetjes/mens.js: kx, ky (midden van de kop), vul, ovaal, g, rug, kijk ...
import { HEX, TAU } from '../../basis.js';
import { HELM_MOTIEF } from '../vormen/met-motief.js';

// een kap van leer of staal met een neusstuk; helm, hoorn en vleugel bouwen erop verder
function leerHelm(d) {
  const { g, vul, rug, kijk, kx, ky, hk, hk2 } = d;
  vul(() => {
    g.moveTo(kx - 48, ky - 4);
    g.quadraticCurveTo(kx - 52, ky - 62, kx, ky - 60);
    g.quadraticCurveTo(kx + 52, ky - 62, kx + 48, ky - 4);
    if (rug) {
      g.quadraticCurveTo(kx + 44, ky + 34, kx, ky + 36);
      g.quadraticCurveTo(kx - 44, ky + 34, kx - 48, ky - 4);
    } else {
      g.lineTo(kx + 34, ky - 14);
      g.lineTo(kx + 8 + kijk * 6, ky - 18);
      g.lineTo(kx + 6 + kijk * 6, ky + 6);
      g.lineTo(kx - 6 + kijk * 6, ky + 6);
      g.lineTo(kx - 8 + kijk * 6, ky - 18);
      g.lineTo(kx - 34, ky - 14);
    }
    g.closePath();
  }, hk);
  g.strokeStyle = hk2;
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(kx, ky - 58);
  g.lineTo(kx, ky - (rug ? -30 : 22));
  g.stroke();
}

// Helmen uit je uitrusting (helm in het uiterlijk, stijl bij een voorwerp). Kleuren: hk en hk2. Eén blok per helm:
//   teken(d)     de helm zelf
//   achter(d)    wat achter de kop hoort
//   versierd     false = nooit een pluim of juweel erop; pluim: false = alleen geen pluim
//   juweelHoog   hoe hoog het juweel boven het midden van de kop zit (gewoon 46)
//   sterren(d)   extra versiering bij een helm met een juweel
//   naam, grap   met een naam kan hij als buit vallen, met grap: true hoort hij bij de grappen (zie ../vormen/index.js)
export const HELMEN = {
  kap: {
    achter(d) {
      const { vul, ovaal, rug, kx, ky, hk } = d;
      if (!rug) vul(ovaal(kx, ky - 2, 52, 57), hk); // kap achter het gezicht
    },
    teken(d) {
      const { g, vul, ovaal, rug, kijk, kx, ky, hk } = d;
      if (rug) vul(ovaal(kx, ky - 2, 50, 55), hk);
      else {
        vul(() => {
          g.moveTo(kx - 50, ky + 16);
          g.quadraticCurveTo(kx - 58, ky - 62, kx, ky - 60);
          g.quadraticCurveTo(kx + 58, ky - 62, kx + 50, ky + 16);
          g.quadraticCurveTo(kx + 40, ky - 34, kx + kijk * 6, ky - 38);
          g.quadraticCurveTo(kx - 40, ky - 34, kx - 50, ky + 16);
        }, hk);
      }
      vul(() => {
        g.moveTo(kx - 10, ky - 58);
        g.quadraticCurveTo(kx + 6, ky - 74, kx + 22, ky - 56);
        g.closePath();
      }, hk);
    },
  },
  veer: {
    // jagershoed met veer
    pluim: false,
    teken(d) {
      const { g, vul, kx, ky, hk, hk2 } = d;
      vul(() => {
        g.moveTo(kx - 54, ky - 22);
        g.quadraticCurveTo(kx - 20, ky - 84, kx + 30, ky - 56);
        g.lineTo(kx + 62, ky - 26);
        g.quadraticCurveTo(kx, ky - 40, kx - 54, ky - 22);
      }, hk);
      vul(
        () => {
          g.moveTo(kx + 14, ky - 54);
          g.quadraticCurveTo(kx + 44, ky - 110, kx + 64, ky - 92);
          g.quadraticCurveTo(kx + 46, ky - 78, kx + 30, ky - 50);
          g.closePath();
        },
        hk2,
        4,
      );
    },
  },
  leer: {
    teken: leerHelm,
  },
  helm: {
    teken(d) {
      const { g, vul, kx, ky, hk2 } = d;
      leerHelm(d);
      vul(
        () => {
          g.moveTo(kx - 8, ky - 60);
          g.quadraticCurveTo(kx, ky - 92, kx + 26, ky - 78);
          g.quadraticCurveTo(kx + 8, ky - 70, kx + 8, ky - 60);
          g.closePath();
        },
        hk2,
        4,
      );
    },
  },
  hoorn: {
    teken(d) {
      const { g, vul, kx, ky } = d;
      leerHelm(d);
      for (const s of [-1, 1])
        vul(() => {
          g.moveTo(kx + s * 40, ky - 38);
          g.quadraticCurveTo(kx + s * 72, ky - 44, kx + s * 66, ky - 82);
          g.quadraticCurveTo(kx + s * 52, ky - 56, kx + s * 34, ky - 50);
          g.closePath();
        }, HEX.CREAM);
    },
  },
  vleugel: {
    teken(d) {
      const { g, vul, kx, ky } = d;
      leerHelm(d);
      for (const s of [-1, 1])
        vul(() => {
          g.moveTo(kx + s * 42, ky - 30);
          g.lineTo(kx + s * 78, ky - 70);
          g.lineTo(kx + s * 66, ky - 40);
          g.lineTo(kx + s * 80, ky - 34);
          g.lineTo(kx + s * 46, ky - 14);
          g.closePath();
        }, HEX.CREAM);
    },
  },
  kroon: {
    teken(d) {
      const { g, vul, ovaal, kx, ky, hk, hk2 } = d;
      vul(() => {
        g.moveTo(kx - 38, ky - 36);
        g.lineTo(kx - 42, ky - 78);
        g.lineTo(kx - 20, ky - 58);
        g.lineTo(kx, ky - 86);
        g.lineTo(kx + 20, ky - 58);
        g.lineTo(kx + 42, ky - 78);
        g.lineTo(kx + 38, ky - 36);
        g.closePath();
      }, hk);
      vul(ovaal(kx, ky - 50, 6, 6), hk2, 3);
    },
  },
  punthoed: {
    pluim: false,
    juweelHoog: 70,
    teken(d) {
      const { g, vul, ovaal, kijk, kx, ky, hk, hk2 } = d;
      vul(() => {
        g.moveTo(kx - 40, ky - 34);
        g.quadraticCurveTo(kx - 6, ky - 120, kx + 30 + kijk * 10, ky - 128);
        g.quadraticCurveTo(kx + 16, ky - 90, kx + 40, ky - 34);
        g.closePath();
      }, hk);
      vul(ovaal(kx, ky - 32, 62, 13), hk);
      g.strokeStyle = hk2;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(kx - 36, ky - 44);
      g.lineTo(kx + 36, ky - 44);
      g.stroke();
    },
    sterren(d) {
      const { g, kx, ky, hk2 } = d;
      g.fillStyle = hk2;
      for (const [sx, sy] of [
        [-14, -62],
        [14, -84],
        [2, -104],
      ]) {
        g.beginPath();
        g.arc(kx + sx, ky + sy, 4, 0, TAU);
        g.fill();
      }
    },
  },
  emmer: {
    naam: 'Emmer',
    grap: true,
    // een emmer op zijn kop, met het hengsel onder de kin
    teken(d) {
      const { g, vul, rug, kx, ky, hk, hk2 } = d;
      vul(() => {
        g.moveTo(kx - 50, ky - 14);
        g.lineTo(kx - 38, ky - 76);
        g.lineTo(kx + 38, ky - 76);
        g.lineTo(kx + 50, ky - 14);
        g.closePath();
      }, hk);
      g.strokeStyle = hk2;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(kx - 46, ky - 30);
      g.lineTo(kx + 46, ky - 30);
      g.stroke();
      if (!rug) {
        g.strokeStyle = HEX.INK;
        g.lineWidth = 4;
        g.beginPath();
        g.arc(kx, ky - 6, 52, 0.25, Math.PI - 0.25);
        g.stroke();
      }
    },
  },
  pan: {
    naam: 'Steelpan',
    grap: true,
    // een steelpan, de steel steekt opzij
    teken(d) {
      const { g, vul, kx, ky, hk } = d;
      vul(() => g.roundRect(kx + 40, ky - 52, 56, 12, 5), '#3a3f4b');
      vul(() => {
        g.moveTo(kx - 50, ky - 20);
        g.quadraticCurveTo(kx - 52, ky - 70, kx - 34, ky - 70);
        g.lineTo(kx + 34, ky - 70);
        g.quadraticCurveTo(kx + 52, ky - 70, kx + 50, ky - 20);
        g.closePath();
      }, hk);
    },
  },
  theemuts: {
    naam: 'Theemuts',
    grap: true,
    // gebreid, met strepen en een pompon
    teken(d) {
      const { g, vul, ovaal, kx, ky, hk, hk2 } = d;
      vul(() => {
        g.moveTo(kx - 52, ky - 10);
        g.quadraticCurveTo(kx - 56, ky - 84, kx, ky - 84);
        g.quadraticCurveTo(kx + 56, ky - 84, kx + 52, ky - 10);
        g.closePath();
      }, hk);
      g.strokeStyle = hk2;
      g.lineWidth = 6;
      for (const yy of [-28, -48, -66]) {
        g.beginPath();
        g.moveTo(kx - 50 + (yy < -60 ? 12 : 0), ky + yy);
        g.lineTo(kx + 50 - (yy < -60 ? 12 : 0), ky + yy);
        g.stroke();
      }
      vul(ovaal(kx, ky - 92, 13, 13), hk2, 4);
    },
  },
  vergiet: {
    naam: 'Vergiet',
    grap: true,
    // een vergiet met gaatjes en twee oren
    teken(d) {
      const { g, vul, ovaal, kx, ky, hk, hk2 } = d;
      for (const s of [-1, 1]) vul(ovaal(kx + s * 52, ky - 36, 10, 7), hk2, 4);
      vul(() => {
        g.moveTo(kx - 50, ky - 22);
        g.quadraticCurveTo(kx - 50, ky - 78, kx, ky - 78);
        g.quadraticCurveTo(kx + 50, ky - 78, kx + 50, ky - 22);
        g.closePath();
      }, hk);
      g.fillStyle = HEX.INK;
      for (const [dx, dy] of [
        [-28, -38],
        [-10, -34],
        [10, -34],
        [28, -38],
        [-18, -54],
        [0, -52],
        [18, -54],
        [-8, -68],
        [8, -68],
      ]) {
        g.beginPath();
        g.arc(kx + dx, ky + dy, 3, 0, TAU);
        g.fill();
      }
    },
  },
  band: {
    versierd: false,
    teken(d) {
      const { g, lw, kx, ky, hk } = d;
      g.strokeStyle = HEX.INK;
      g.lineWidth = 12 + lw;
      g.beginPath();
      g.arc(kx, ky, 45, Math.PI * 1.12, Math.PI * 1.88);
      g.stroke();
      g.strokeStyle = hk;
      g.lineWidth = 11;
      g.stroke();
    },
  },
  // ------ vormen die je kunt vinden: met een naam, en grap: true voor de rare
  ridder: {
    naam: 'Riddershelm',
    juweelHoog: 56,
    teken(d) {
      const { g, vul, rug, kijk, kx, ky, hk, hk2 } = d;
      vul(() => {
        g.moveTo(kx - 48, ky + 26);
        g.quadraticCurveTo(kx - 54, ky - 62, kx, ky - 64);
        g.quadraticCurveTo(kx + 54, ky - 62, kx + 48, ky + 26);
        g.quadraticCurveTo(kx, ky + 46, kx - 48, ky + 26);
        g.closePath();
      }, hk);
      if (rug) return;
      vul(() => g.roundRect(kx - 38 + kijk * 6, ky - 16, 76, 15, 6), HEX.INK, 0);
      g.fillStyle = HEX.CREAM;
      for (const s of [-16, 16]) {
        g.beginPath();
        g.arc(kx + s + kijk * 10, ky - 9, 4, 0, TAU);
        g.fill();
      }
      g.fillStyle = HEX.INK;
      for (const s of [-1, 1])
        for (const y of [10, 20]) {
          g.beginPath();
          g.arc(kx + s * 14 + kijk * 6, ky + y, 2.8, 0, TAU);
          g.fill();
        }
      vul(() => g.roundRect(kx - 5 + kijk * 6, ky - 60, 10, 42, 3), hk2, 3);
    },
  },
  samoerai: {
    naam: 'Waaierhelm',
    pluim: false,
    achter: ({ g, vul, kx, ky, hk }) =>
      vul(() => {
        g.moveTo(kx - 42, ky - 26);
        g.lineTo(kx - 66, ky + 26);
        g.lineTo(kx + 66, ky + 26);
        g.lineTo(kx + 42, ky - 26);
        g.closePath();
      }, hk),
    teken(d) {
      const { g, vul, ovaal, kx, ky, hk, hk2 } = d;
      vul(() => {
        g.moveTo(kx - 50, ky - 22);
        g.quadraticCurveTo(kx - 46, ky - 70, kx, ky - 70);
        g.quadraticCurveTo(kx + 46, ky - 70, kx + 50, ky - 22);
        g.quadraticCurveTo(kx, ky - 38, kx - 50, ky - 22);
        g.closePath();
      }, hk);
      for (const s of [-1, 1])
        vul(() => {
          g.moveTo(kx + s * 5, ky - 40);
          g.quadraticCurveTo(kx + s * 28, ky - 70, kx + s * 40, ky - 112);
          g.quadraticCurveTo(kx + s * 42, ky - 62, kx + s * 14, ky - 34);
          g.closePath();
        }, hk2);
      vul(ovaal(kx, ky - 42, 9, 9), hk2, 4);
    },
  },
  piraat: {
    naam: 'Piratensteek',
    pluim: false,
    teken(d) {
      const { g, vul, ovaal, rug, kx, ky, hk, hk2 } = d;
      vul(() => {
        g.moveTo(kx - 70, ky - 40);
        g.quadraticCurveTo(kx - 40, ky - 48, kx - 26, ky - 78);
        g.quadraticCurveTo(kx, ky - 104, kx + 26, ky - 78);
        g.quadraticCurveTo(kx + 40, ky - 48, kx + 70, ky - 40);
        g.quadraticCurveTo(kx, ky - 14, kx - 70, ky - 40);
        g.closePath();
      }, hk);
      g.strokeStyle = hk2;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(kx - 60, ky - 38);
      g.quadraticCurveTo(kx, ky - 18, kx + 60, ky - 38);
      g.stroke();
      if (rug) return;
      vul(ovaal(kx, ky - 62, 12, 11), HEX.CREAM, 4);
      for (const s of [-4.5, 4.5]) vul(ovaal(kx + s, ky - 63, 3, 3.4), HEX.INK, 0);
    },
  },
  draak: {
    naam: 'Drakenkop',
    juweelHoog: 30,
    teken(d) {
      const { g, vul, ovaal, rug, kx, ky, hk, hk2 } = d;
      vul(() => {
        g.moveTo(kx - 50, ky - 10);
        g.quadraticCurveTo(kx - 52, ky - 68, kx, ky - 72);
        g.quadraticCurveTo(kx + 52, ky - 68, kx + 50, ky - 10);
        g.quadraticCurveTo(kx, ky - 34, kx - 50, ky - 10);
        g.closePath();
      }, hk);
      for (const [dx, h] of [
        [-24, 20],
        [0, 30],
        [24, 20],
      ])
        vul(
          () => {
            g.moveTo(kx + dx - 9, ky - 64 + Math.abs(dx) * 0.2);
            g.lineTo(kx + dx, ky - 68 - h);
            g.lineTo(kx + dx + 9, ky - 64 + Math.abs(dx) * 0.2);
            g.closePath();
          },
          hk2,
          4,
        );
      if (rug) return;
      for (const s of [-1, 1]) {
        vul(ovaal(kx + s * 24, ky - 46, 9, 8), HEX.ZON, 4);
        vul(ovaal(kx + s * 24, ky - 46, 2.5, 7), HEX.INK, 0);
      }
      g.fillStyle = HEX.CREAM;
      g.strokeStyle = HEX.INK;
      g.lineWidth = 3;
      for (const dx of [-32, -16, 16, 32]) {
        g.beginPath();
        g.moveTo(kx + dx - 6, ky - 25 + Math.abs(dx) * 0.22);
        g.lineTo(kx + dx, ky - 10 + Math.abs(dx) * 0.22);
        g.lineTo(kx + dx + 6, ky - 25 + Math.abs(dx) * 0.22);
        g.fill();
        g.stroke();
      }
    },
  },
  vos: {
    naam: 'Vossenkap',
    teken(d) {
      const { g, vul, ovaal, kx, ky, hk, hk2 } = d;
      for (const s of [-1, 1]) {
        vul(() => {
          g.moveTo(kx + s * 14, ky - 54);
          g.lineTo(kx + s * 38, ky - 100);
          g.lineTo(kx + s * 50, ky - 36);
          g.closePath();
        }, hk);
        vul(
          () => {
            g.moveTo(kx + s * 26, ky - 60);
            g.lineTo(kx + s * 37, ky - 84);
            g.lineTo(kx + s * 43, ky - 50);
            g.closePath();
          },
          hk2,
          0,
        );
      }
      vul(() => {
        g.moveTo(kx - 50, ky + 2);
        g.quadraticCurveTo(kx - 54, ky - 62, kx, ky - 62);
        g.quadraticCurveTo(kx + 54, ky - 62, kx + 50, ky + 2);
        g.quadraticCurveTo(kx + 36, ky - 32, kx, ky - 30);
        g.quadraticCurveTo(kx - 36, ky - 32, kx - 50, ky + 2);
        g.closePath();
      }, hk);
      vul(ovaal(kx, ky - 34, 5, 4), HEX.INK, 0);
    },
  },
  lauwer: {
    naam: 'Lauwerkrans',
    versierd: false,
    teken({ vul, ovaal, kx, ky, hk }) {
      for (const s of [-1, 1])
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + s * (0.18 + i * 0.3);
          vul(ovaal(kx + Math.cos(a) * 49, ky + Math.sin(a) * 53, 13, 7, a + s * 0.9), hk, 4);
        }
    },
  },
  duiker: {
    naam: 'Duikershelm',
    grap: true,
    pluim: false,
    teken(d) {
      const { g, vul, ovaal, rug, kx, ky, hk, hk2 } = d;
      if (rug) return vul(ovaal(kx, ky - 6, 58, 60), hk);
      g.globalAlpha = 0.3;
      vul(ovaal(kx, ky - 4, 42, 40), '#9fd8ff', 0);
      g.globalAlpha = 1;
      for (const [k, w] of [
        [HEX.INK, 24],
        [hk, 14],
      ]) {
        g.strokeStyle = k;
        g.lineWidth = w;
        g.beginPath();
        g.ellipse(kx, ky - 4, 51, 51, 0, 0, TAU);
        g.stroke();
      }
      for (let i = 0; i < 6; i++) vul(ovaal(kx + Math.cos(i * 1.047) * 51, ky - 4 + Math.sin(i * 1.047) * 51, 4, 4), hk2, 2.5);
      vul(() => g.roundRect(kx - 9, ky - 74, 18, 14, 4), hk2, 4);
    },
  },
  propeller: {
    naam: 'Propellerpetje',
    grap: true,
    versierd: false,
    teken({ g, vul, ovaal, kijk, p, kx, ky, hk, hk2 }) {
      vul(() => {
        g.moveTo(kx - 45, ky - 26);
        g.quadraticCurveTo(kx - 42, ky - 72, kx, ky - 72);
        g.quadraticCurveTo(kx + 42, ky - 72, kx + 45, ky - 26);
        g.closePath();
      }, hk);
      vul(() => {
        g.moveTo(kx - 15, ky - 70);
        g.quadraticCurveTo(kx - 18, ky - 40, kx - 14, ky - 26);
        g.lineTo(kx + 14, ky - 26);
        g.quadraticCurveTo(kx + 18, ky - 40, kx + 15, ky - 70);
        g.closePath();
      }, hk2);
      vul(ovaal(kx + 16 + kijk * 20, ky - 25, 36, 8), hk, 4);
      const w = 34 * Math.abs(Math.cos((p.adem || 0) * TAU * 2)) + 8;
      vul(() => g.rect(kx - 2.5, ky - 90, 5, 18), HEX.INK, 0);
      vul(ovaal(kx - w / 2, ky - 92, w / 2, 5), HEX.KORAAL, 3.5);
      vul(ovaal(kx + w / 2, ky - 92, w / 2, 5), HEX.ZON, 3.5);
    },
  },
  taart: {
    naam: 'Verjaardagstaart',
    grap: true,
    versierd: false,
    teken({ g, vul, kx, ky, hk, hk2 }) {
      vul(() => g.roundRect(kx - 46, ky - 62, 92, 34, 6), hk2);
      vul(() => {
        g.moveTo(kx - 48, ky - 64);
        g.lineTo(kx + 48, ky - 64);
        g.lineTo(kx + 48, ky - 50);
        for (let i = 3; i >= -3; i--) g.quadraticCurveTo(kx + i * 14 + 7, ky - (i % 2 ? 36 : 46), kx + i * 14 - 6, ky - 52);
        g.closePath();
      }, HEX.CREAM);
      for (const x of [-26, 0, 26]) {
        vul(() => g.roundRect(kx + x - 4, ky - 84, 8, 22, 2), hk, 3.5);
        vul(
          () => {
            g.moveTo(kx + x - 5, ky - 86);
            g.quadraticCurveTo(kx + x, ky - 106, kx + x + 5, ky - 86);
            g.closePath();
          },
          HEX.ZON,
          3,
        );
      }
    },
  },
  vogelnest: {
    naam: 'Bewoond vogelnest',
    grap: true,
    versierd: false,
    teken({ g, vul, ovaal, kx, ky }) {
      vul(ovaal(kx + 12, ky - 72, 15, 14), HEX.ZON);
      vul(
        () => {
          g.moveTo(kx + 24, ky - 76);
          g.lineTo(kx + 38, ky - 71);
          g.lineTo(kx + 24, ky - 66);
          g.closePath();
        },
        '#ff9a3c',
        3.5,
      );
      vul(ovaal(kx + 16, ky - 76, 2.6, 2.6), HEX.INK, 0);
      for (const x of [-22, -8]) vul(ovaal(kx + x, ky - 62, 9, 12), '#dff4ff', 4);
      vul(ovaal(kx, ky - 46, 50, 17), '#8a5a3c');
      g.strokeStyle = '#5e3d2a';
      g.lineWidth = 3;
      for (const x of [-36, -20, -4, 12, 28]) {
        g.beginPath();
        g.moveTo(kx + x - 9, ky - 40);
        g.lineTo(kx + x + 9, ky - 53);
        g.stroke();
      }
    },
  },
  lampenkap: {
    naam: 'Lampenkap van een feestje',
    grap: true,
    pluim: false,
    teken({ g, vul, kx, ky, hk, hk2 }) {
      vul(() => {
        g.moveTo(kx - 62, ky - 16);
        g.lineTo(kx - 30, ky - 82);
        g.lineTo(kx + 30, ky - 82);
        g.lineTo(kx + 62, ky - 16);
        g.closePath();
      }, hk);
      g.strokeStyle = hk2;
      g.lineWidth = 5;
      for (let i = -5; i <= 5; i++) {
        g.beginPath();
        g.moveTo(kx + i * 11, ky - 14);
        g.lineTo(kx + i * 11, ky - 4);
        g.stroke();
      }
    },
  },
  haai: {
    naam: 'Haaienmuts',
    grap: true,
    versierd: false,
    teken({ g, vul, ovaal, rug, kx, ky, hk }) {
      vul(() => {
        g.moveTo(kx - 4, ky - 58);
        g.quadraticCurveTo(kx + 10, ky - 100, kx + 38, ky - 102);
        g.quadraticCurveTo(kx + 24, ky - 78, kx + 30, ky - 54);
        g.closePath();
      }, hk);
      vul(() => {
        g.moveTo(kx - 54, ky - 8);
        g.quadraticCurveTo(kx - 54, ky - 70, kx, ky - 68);
        g.quadraticCurveTo(kx + 54, ky - 70, kx + 54, ky - 8);
        g.quadraticCurveTo(kx, ky - 36, kx - 54, ky - 8);
        g.closePath();
      }, hk);
      if (rug) return;
      for (const s of [-1, 1]) vul(ovaal(kx + s * 34, ky - 42, 5, 6), HEX.INK, 0);
      for (let i = -3; i <= 3; i++)
        vul(
          () => {
            const y = ky - 30 + Math.abs(i) * 6;
            g.moveTo(kx + i * 14 - 7, y);
            g.lineTo(kx + i * 14, y + 14);
            g.lineTo(kx + i * 14 + 7, y);
            g.closePath();
          },
          HEX.CREAM,
          3,
        );
    },
  },
  watermeloen: {
    naam: 'Halve watermeloen',
    grap: true,
    versierd: false,
    teken({ g, vul, kx, ky }) {
      vul(() => {
        g.moveTo(kx - 52, ky - 18);
        g.quadraticCurveTo(kx - 52, ky - 78, kx, ky - 78);
        g.quadraticCurveTo(kx + 52, ky - 78, kx + 52, ky - 18);
        g.closePath();
      }, '#4fae5a');
      g.strokeStyle = '#2f6b4f';
      g.lineWidth = 7;
      for (const x of [-30, 0, 30]) {
        g.beginPath();
        g.moveTo(kx + x, ky - 22);
        g.quadraticCurveTo(kx + x * 1.1, ky - 52, kx + x * 0.5, ky - 72);
        g.stroke();
      }
      vul(() => g.roundRect(kx - 54, ky - 27, 108, 12, 5), HEX.KORAAL, 4);
    },
  },
  ...HELM_MOTIEF,
};

// Hoeden van dorpelingen (hoed in het uiterlijk van een bewoner). Eén tekening per hoed; o.hoedKleur is de eigen kleur.
export const HOEDEN = {
  koksmuts(d) {
    const { g, vul, ovaal, kx, ky } = d;
    vul(() => g.roundRect(kx - 34, ky - 62, 68, 24, 6), HEX.CREAM);
    vul(ovaal(kx - 22, ky - 74, 22, 20), HEX.CREAM);
    vul(ovaal(kx + 22, ky - 74, 22, 20), HEX.CREAM);
    vul(ovaal(kx, ky - 84, 24, 22), HEX.CREAM);
  },
  strohoed(d) {
    const { g, vul, ovaal, kx, ky } = d;
    vul(ovaal(kx, ky - 40, 76, 16), '#f2c14e');
    vul(() => {
      g.moveTo(kx - 38, ky - 42);
      g.quadraticCurveTo(kx - 34, ky - 84, kx, ky - 84);
      g.quadraticCurveTo(kx + 34, ky - 84, kx + 38, ky - 42);
      g.closePath();
    }, '#f2c14e');
    vul(() => g.rect(kx - 37, ky - 52, 74, 9), HEX.KORAAL, 3);
  },
  tulband(d) {
    const { o, vul, ovaal, kx, ky } = d;
    vul(ovaal(kx, ky - 44, 54, 30), o.hoedKleur || HEX.CREAM);
    vul(ovaal(kx, ky - 60, 34, 20), o.hoedKleur || HEX.CREAM, 4);
    vul(ovaal(kx, ky - 46, 9, 11), HEX.ZON, 3);
  },
  muts(d) {
    const { g, o, vul, ovaal, kx, ky } = d;
    vul(() => {
      g.moveTo(kx - 48, ky - 26);
      g.quadraticCurveTo(kx - 46, ky - 86, kx, ky - 86);
      g.quadraticCurveTo(kx + 46, ky - 86, kx + 48, ky - 26);
      g.closePath();
    }, o.hoedKleur || HEX.KORAAL);
    vul(() => g.roundRect(kx - 52, ky - 36, 104, 16, 7), HEX.CREAM);
    vul(ovaal(kx, ky - 90, 13, 13), HEX.CREAM);
  },
  hoge(d) {
    const { g, o, vul, ovaal, kx, ky } = d;
    vul(ovaal(kx, ky - 44, 62, 12), HEX.INK, 0);
    vul(() => g.roundRect(kx - 36, ky - 104, 72, 62, 6), HEX.INK, 0);
    vul(() => g.rect(kx - 36, ky - 60, 72, 10), o.hoedKleur || HEX.KORAAL, 0);
  },
  emmer(d) {
    const { g, vul, kx, ky } = d;
    vul(() => {
      g.moveTo(kx - 40, ky - 30);
      g.lineTo(kx - 32, ky - 84);
      g.lineTo(kx + 32, ky - 84);
      g.lineTo(kx + 40, ky - 30);
      g.closePath();
    }, '#c9d2e3');
    vul(() => g.roundRect(kx - 44, ky - 36, 88, 10, 4), '#8d93a6', 4);
    g.strokeStyle = HEX.INK;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(kx, ky - 84, 30, Math.PI, TAU);
    g.stroke();
  },
  bloem(d) {
    const { o, vul, ovaal, kx, ky } = d;
    for (let a = 0; a < 5; a++)
      vul(ovaal(kx + 34 + Math.cos(a * 1.257) * 11, ky - 44 + Math.sin(a * 1.257) * 11, 8, 8), o.hoedKleur || HEX.BUBBLEGUM, 3);
    vul(ovaal(kx + 34, ky - 44, 6, 6), HEX.ZON, 3);
  },
};
