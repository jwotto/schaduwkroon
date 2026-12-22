// Wat iemand op zijn hoofd heeft. d is het tekenblad van poppetjes/mens.js: kx, ky (midden van de kop), vul, ovaal, g, rug, kijk ...
import { HEX, TAU } from '../../basis.js';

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
