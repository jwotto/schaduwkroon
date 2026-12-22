// Kapsels. Eén blok per haarstijl (haarStijl in het uiterlijk van een bewoner of van jouw poppetje):
//   achter(d)   wat achter de kop uitsteekt, wordt als eerste getekend
//   haardos(d)  eigen haar op de kop zelf, in plaats van de gewone bos haar (of false voor geen haar)
//   voor(d)     wat er als laatste overheen valt: een knot, vlechten, een kuif
//   omlijnd     false = geen inktlijn om de bovenkant van de kop
//   rugLang     hoe ver het haar van achteren gezien zakt (gewoon 92)
// d is het tekenblad van poppetjes/mens.js: kx, ky (midden van de kop), haar (kleur), vul, ovaal, g, rug, kijk ...
import { HEX, TAU } from '../../basis.js';

export const HAARSTIJLEN = {
  kort: {
    // de gewone bos haar
  },
  kaal: {
    omlijnd: false,
    haardos: false,
  },
  buzz: {
    // gemillimeterd: stippeltjes
    omlijnd: false,
    haardos(d) {
      const { g, rug, kx, ky, haar } = d;
      g.fillStyle = haar;
      for (let yy = -50; yy < (rug ? 44 : 0); yy += 5.5)
        for (let xx = -44; xx <= 44; xx += 5.5) {
          if (!rug && yy > -6 - 22 * Math.cos(((xx / 44) * Math.PI) / 2)) continue;
          if (rug && yy > 26 - 6 * Math.cos(((xx / 44) * Math.PI) / 2)) continue;
          g.beginPath();
          g.arc(kx + xx + (Math.round(yy / 5.5) % 2 ? 2.7 : 0), ky + yy, 2.3, 0, TAU);
          g.fill();
        }
    },
  },
  lang: {
    rugLang: 120,
    voor(d) {
      const { g, vul, kx, ky, haar } = d;
      for (const s of [-1, 1])
        vul(() => {
          g.moveTo(kx + s * 40, ky - 20);
          g.quadraticCurveTo(kx + s * 58, ky + 30, kx + s * 44, ky + 62);
          g.quadraticCurveTo(kx + s * 30, ky + 40, kx + s * 38, ky + 6);
          g.closePath();
        }, haar);
    },
  },
  bob: {
    rugLang: 106,
    voor(d) {
      const { g, vul, kx, ky, haar } = d;
      for (const s of [-1, 1])
        vul(() => {
          g.moveTo(kx + s * 40, ky - 22);
          g.quadraticCurveTo(kx + s * 62, ky + 10, kx + s * 50, ky + 38);
          g.quadraticCurveTo(kx + s * 34, ky + 40, kx + s * 38, ky + 4);
          g.closePath();
        }, haar);
    },
  },
  knot: {
    voor(d) {
      const { vul, ovaal, kx, ky, haar } = d;
      vul(ovaal(kx + 2, ky - 60, 17, 15), haar);
    },
  },
  staart: {
    voor(d) {
      const { g, vul, rug, kx, ky, haar } = d;
      if (!rug) return;
      vul(() => {
        g.moveTo(kx - 8, ky + 30);
        g.quadraticCurveTo(kx - 20, ky + 80, kx + 4, ky + 96);
        g.quadraticCurveTo(kx + 18, ky + 70, kx + 8, ky + 30);
        g.closePath();
      }, haar);
    },
  },
  vlechten: {
    voor(d) {
      const { vul, ovaal, kx, ky, haar } = d;
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) vul(ovaal(kx + s * (48 + i * 2), ky + 22 + i * 21, 10 - i, 13), haar);
        vul(ovaal(kx + s * 53, ky + 82, 6, 6), HEX.KORAAL);
      }
    },
  },
  kuif: {
    voor(d) {
      const { g, vul, rug, kijk, kx, ky, haar } = d;
      if (rug) return;
      vul(() => {
        g.moveTo(kx - 26, ky - 40);
        g.quadraticCurveTo(kx - 20, ky - 82, kx + 22 + kijk * 6, ky - 74);
        g.quadraticCurveTo(kx + 46 + kijk * 6, ky - 66, kx + 30, ky - 40);
        g.quadraticCurveTo(kx, ky - 52, kx - 26, ky - 40);
        g.closePath();
      }, haar);
    },
  },
  krullen: {
    omlijnd: false,
    achter(d) {
      const { vul, ovaal, kx, ky, haar } = d;
      for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
        const a = Math.PI * (1.06 + i * 0.11),
          r = i % 2 ? 19 : 22;
        vul(ovaal(kx + Math.cos(a) * 46, ky - 6 + Math.sin(a) * 50, r, r), haar);
      }
    },
  },
  stekels: {
    omlijnd: false,
    achter(d) {
      const { g, vul, kx, ky, haar } = d;
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (1.12 + i * 0.19),
          c = Math.cos(a),
          sn = Math.sin(a);
        vul(() => {
          g.moveTo(kx + c * 40 - sn * 15, ky + sn * 44 + c * 15);
          g.lineTo(kx + c * 74, ky + sn * 80);
          g.lineTo(kx + c * 40 + sn * 15, ky + sn * 44 - c * 15);
          g.closePath();
        }, haar);
      }
    },
  },
  hanenkam: {
    omlijnd: false,
    achter(d) {
      const { g, vul, kx, ky, haar } = d;
      vul(() => {
        g.moveTo(kx - 13, ky - 40);
        for (let i = 0; i < 4; i++) {
          g.lineTo(kx - 10 + i * 7, ky - 86 + Math.abs(i - 1.5) * 8);
          g.lineTo(kx - 6 + i * 7, ky - 62);
        }
        g.lineTo(kx + 13, ky - 40);
        g.closePath();
      }, haar);
    },
    haardos(d) {
      const { g, rug, kx, ky, haar } = d;
      g.fillStyle = haar;
      g.fillRect(kx - 11, ky - 56, 22, rug ? 96 : 28); // een streep haar over het midden
    },
  },
};
