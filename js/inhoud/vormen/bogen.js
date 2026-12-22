// Vormen van bogen. Eén blok per vorm: lijf(g, x, y, r) tekent een eigen lat, teken(g, x, y, r, o) tekent er iets bij, en kleur, dik en groot passen de lat aan.
// naam en grap zoals bij de andere wapens. (x, y) is het midden van de boog en r zijn straal. Uitleg staat in js/inhoud/wapens.js.
import { HEX, TAU } from '../../basis.js';
import { veelhoek } from './penseel.js';

const B0 = Math.PI * 0.68;
const eind = (x, y, r, s) => [x + r * 0.55 + r * Math.cos(B0), y + s * r * Math.sin(B0)],
  greep = (x, r) => x - r * 0.45;
const vlak = (g, kl, pad, dik = 3) => {
  g.beginPath();
  pad();
  g.fillStyle = kl;
  g.fill();
  if (dik) {
    g.lineWidth = dik;
    g.strokeStyle = HEX.INK;
    g.stroke();
  }
};
const k2 = o => o.wapenKleur2 || HEX.ZON;

export const BOGEN = {
  stekels: {
    naam: 'Stekelboog',
    teken(g, x, y, r, o) {
      for (const f of [-0.62, -0.32, 0.32, 0.62]) {
        const px = greep(x, r) + Math.abs(f) * r * 0.22,
          py = y + f * r;
        vlak(g, k2(o), () => veelhoek(g, [px + 2, py - 7], [px - 17, py + f * 9], [px + 2, py + 7]));
      }
    },
  },
  vleugel: {
    naam: 'Vleugelboog',
    dik: 8,
    teken(g, x, y, r, o) {
      for (const s of [-1, 1]) {
        const [ex, ey] = eind(x, y, r, s);
        vlak(g, k2(o), () => {
          g.moveTo(ex, ey);
          g.quadraticCurveTo(ex - 30, ey + s * 4, ex - 34, ey - s * 24);
          g.quadraticCurveTo(ex - 20, ey - s * 14, ex - 9, ey - s * 20);
          g.closePath();
        });
      }
    },
  },
  kristal: {
    naam: 'Kristalboog',
    teken(g, x, y, r, o) {
      const px = greep(x, r);
      vlak(g, k2(o), () => veelhoek(g, [px - 14, y], [px, y - 17], [px + 9, y], [px, y + 17]));
      for (const s of [-1, 1]) {
        const [ex, ey] = eind(x, y, r, s);
        vlak(g, k2(o), () => veelhoek(g, [ex - 6, ey], [ex, ey + s * 15], [ex + 6, ey], [ex, ey - s * 6]));
      }
    },
  },
  dubbel: {
    naam: 'Dubbele boog',
    dik: 7,
    lijf(g, x, y, r) {
      g.arc(x + r * 0.55, y, r, B0, Math.PI * 1.32);
      g.moveTo(...eind(x + 9, y, r * 0.78, 1));
      g.arc(x + 9 + r * 0.78 * 0.55, y, r * 0.78, B0, Math.PI * 1.32);
    },
  },
  gewei: {
    naam: 'Geweiboog',
    dik: 8,
    lijf(g, x, y, r) {
      g.arc(x + r * 0.55, y, r, B0, Math.PI * 1.32);
      for (const s of [-1, 1]) {
        const px = greep(x, r) + r * 0.12;
        g.moveTo(px, y + s * r * 0.5);
        g.lineTo(px - 20, y + s * r * 0.62);
        g.moveTo(px + r * 0.12, y + s * r * 0.74);
        g.lineTo(px - 10, y + s * r * 0.95);
      }
    },
  },
  fiets: {
    naam: 'Half fietswiel',
    grap: true,
    kleur: '#3a3f4b',
    dik: 8,
    teken(g, x, y, r, o) {
      const nx = x + r * 0.42;
      g.strokeStyle = '#8d93a6';
      g.lineWidth = 2;
      for (let i = -3; i <= 3; i++) {
        const a = Math.PI + i * 0.29;
        g.beginPath();
        g.moveTo(nx, y);
        g.lineTo(x + r * 0.55 + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95);
        g.stroke();
      }
      vlak(g, k2(o), () => g.arc(nx, y, 6, 0, TAU));
    },
  },
  croissant: {
    naam: 'Croissant met spanning',
    grap: true,
    kleur: '#e0a04e',
    dik: 21,
    teken(g, x, y, r) {
      g.strokeStyle = '#a8763a';
      g.lineWidth = 3;
      for (const f of [-0.6, -0.3, 0, 0.3, 0.6]) {
        const px = greep(x, r) + Math.abs(f) * r * 0.24;
        g.beginPath();
        g.moveTo(px - 9, y + f * r - 6);
        g.quadraticCurveTo(px + 2, y + f * r, px + 9, y + f * r + 5);
        g.stroke();
      }
    },
  },
  stuur: {
    naam: 'Stuur van een step',
    grap: true,
    kleur: '#8d93a6',
    dik: 8,
    lijf(g, x, y, r) {
      const [ex, ey] = eind(x, y, r, 1);
      g.moveTo(ex, ey);
      g.lineTo(greep(x, r), y + r * 0.5);
      g.lineTo(greep(x, r), y - r * 0.5);
      g.lineTo(ex, y * 2 - ey);
    },
    teken(g, x, y, r, o) {
      for (const s of [-1, 1]) {
        const [ex, ey] = eind(x, y, r, s);
        vlak(g, k2(o), () => g.roundRect(ex - 8, ey - 11, 16, 22, 5));
      }
      vlak(g, HEX.ZON, () => g.arc(greep(x, r) - 6, y - r * 0.3, 7, 0, TAU)); // de bel
    },
  },
  regenboog: {
    naam: 'Regenboog',
    grap: true,
    kleur: '#ff5757',
    dik: 18,
    teken(g, x, y, r) {
      [HEX.ZON, '#38c789', '#3f8cf0'].forEach((kl, i) => {
        g.strokeStyle = kl;
        g.lineWidth = 4;
        g.beginPath();
        g.arc(x + r * 0.55, y, r - 1 - i * 4, B0, Math.PI * 1.32);
        g.stroke();
      });
    },
  },
  visgraat: {
    naam: 'Graat van gisteren',
    grap: true,
    kleur: '#f1ead6',
    dik: 6,
    teken(g, x, y, r) {
      g.strokeStyle = HEX.INK;
      for (const [w, kl] of [
        [8, HEX.INK],
        [3.5, '#f1ead6'],
      ])
        for (const f of [-0.6, -0.36, -0.12, 0.12, 0.36, 0.6]) {
          const px = greep(x, r) + Math.abs(f) * r * 0.24;
          g.strokeStyle = kl;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(px, y + f * r);
          g.lineTo(px - 14, y + f * r - 6);
          g.stroke();
        }
    },
  },
};
