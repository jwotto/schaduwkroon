// Tekenhulpjes voor de wapenvormen. Alles werkt met g (het canvas); vlakken krijgen een inktrand.
import { HEX, TAU } from '../../basis.js';

export const veelhoek = (g, ...punten) => {
  punten.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
// een vlak met inktrand; dik = 0 is zonder rand
export const vlak = (g, kl, pad, dik = 4) => {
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
export const vorm = (g, kl, punten, dik) => vlak(g, kl, () => veelhoek(g, ...punten), dik);
export const rond = (g, kl, x, y, rx, ry = rx, dik = 4, rot = 0) => vlak(g, kl, () => g.ellipse(x, y, rx, ry, rot, 0, TAU), dik);
export const blok = (g, kl, x, y, b, h, r = 3, dik = 4) => vlak(g, kl, () => g.roundRect(x, y, b, h, r), dik);
// een lijn zonder rand, en een buis: een dikke lijn met inktrand eromheen. pad mag ook een functie zijn
const trek = (g, pad) => {
  g.beginPath();
  if (typeof pad === 'function') pad();
  else pad.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
export const lijn = (g, kl, dik, pad) => {
  g.strokeStyle = kl;
  g.lineWidth = dik;
  trek(g, pad);
};
export const buis = (g, kl, dik, pad, rand = 8) => {
  lijn(g, HEX.INK, dik + rand, pad);
  lijn(g, kl, dik, pad);
};
// punten van een ster of tandwiel om (x, y): n punten, buiten- en binnenstraal
export const sterPunten = (x, y, n, r1, r2, draai = -Math.PI / 2) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = draai + (i * Math.PI) / n,
      r = i % 2 ? r2 : r1;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });
// tekent f alleen binnen het lijf
export const inLijf = ({ g, romp, breed }, f) => {
  const rb = 42 * breed;
  g.save();
  g.beginPath();
  g.roundRect(romp[0] - rb, romp[1] - 52, rb * 2, 100, 26);
  g.clip();
  f(romp[0], romp[1], rb);
  g.restore();
  g.lineWidth = 5;
  g.strokeStyle = HEX.INK;
  g.beginPath();
  g.roundRect(romp[0] - rb, romp[1] - 52, rb * 2, 100, 26);
  g.stroke();
};
