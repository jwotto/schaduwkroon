// Wat een dorpeling in zijn hand heeft (ding in het uiterlijk van een bewoner). Eén tekening per ding.
// Het nulpunt is de hand, omhoog is min; o.dingKleur is de eigen kleur. Draai en verplaats gerust: het blad wordt daarna teruggezet.
import { HEX, TAU } from '../../basis.js';

// een steel of stok van deze lengte
const steel = ({ g, vul }, lang, kl = '#8a5a3c', rot = 0.15) => {
  g.rotate(rot);
  vul(() => g.roundRect(-4, -lang, 8, lang + 26, 3), kl);
};
export const DINGEN = {
  hamer(d) {
    const { g, vul } = d;
    steel(d, 64);
    vul(() => g.roundRect(-24, -82, 48, 26, 5), '#8d93a6');
  },
  houweel(d) {
    const { g, vul } = d;
    steel(d, 84);
    vul(() => {
      g.moveTo(-40, -70);
      g.quadraticCurveTo(0, -104, 40, -70);
      g.quadraticCurveTo(0, -88, -40, -70);
    }, '#c9d2e3');
  },
  hooivork(d) {
    const { g, vul } = d;
    steel(d, 96, '#8a5a3c', 0.05);
    for (const a of [-14, 0, 14]) vul(() => g.roundRect(a - 3, -128, 6, 36, 2), '#c9d2e3', 3);
    vul(() => g.roundRect(-18, -98, 36, 6, 2), '#c9d2e3', 3);
  },
  pollepel(d) {
    const { vul, ovaal } = d;
    steel(d, 56, '#b8935f', 0.3);
    vul(ovaal(0, -64, 14, 18), '#b8935f');
  },
  bezem(d) {
    const { g, vul } = d;
    steel(d, 92, '#b8935f', -0.1);
    vul(() => {
      g.moveTo(-18, 26);
      g.lineTo(18, 26);
      g.lineTo(12, -2);
      g.lineTo(-12, -2);
      g.closePath();
    }, HEX.ZON);
  },
  hengel(d) {
    const { g, vul, ovaal } = d;
    g.rotate(0.5);
    vul(() => g.roundRect(-3, -130, 6, 150, 3), '#8a5a3c');
    g.strokeStyle = HEX.INK;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(0, -130);
    g.lineTo(26, -70);
    g.stroke();
    vul(ovaal(26, -64, 6, 8), HEX.KORAAL, 3);
  },
  boek(d) {
    const { g, o, vul } = d;
    g.rotate(-0.15);
    vul(() => g.roundRect(-20, -22, 40, 50, 4), o.dingKleur || HEX.BLAUW);
    vul(() => g.rect(-14, -14, 28, 6), HEX.CREAM, 0);
  },
  mand(d) {
    const { g, vul, ovaal, lw } = d;
    vul(() => {
      g.moveTo(-26, 0);
      g.lineTo(26, 0);
      g.lineTo(20, 34);
      g.lineTo(-20, 34);
      g.closePath();
    }, '#b8935f');
    g.strokeStyle = HEX.INK;
    g.lineWidth = lw;
    g.beginPath();
    g.arc(0, 0, 24, Math.PI, TAU);
    g.stroke();
    for (const a of [-12, 4, 14]) vul(ovaal(a, -4, 8, 8), a === 4 ? HEX.KORAAL : HEX.MINT, 3);
  },
  luit(d) {
    const { g, vul, ovaal } = d;
    g.rotate(-0.6);
    vul(ovaal(0, 14, 22, 28), '#b8935f');
    vul(() => g.roundRect(-5, -60, 10, 60, 3), '#8a5a3c');
    vul(ovaal(0, 12, 7, 7), HEX.INK, 0);
  },
  kip(d) {
    const { g, vul, ovaal } = d;
    vul(ovaal(0, 10, 24, 20), HEX.CREAM);
    vul(ovaal(16, -8, 12, 12), HEX.CREAM);
    vul(
      () => {
        g.moveTo(26, -8);
        g.lineTo(38, -4);
        g.lineTo(26, 0);
        g.closePath();
      },
      HEX.ZON,
      3,
    );
    vul(ovaal(16, -22, 6, 7), HEX.KORAAL, 3);
  },
  houtzwaard(d) {
    const { g, vul } = d;
    g.rotate(0.35);
    vul(() => {
      g.moveTo(-7, -4);
      g.lineTo(-7, -84);
      g.lineTo(0, -98);
      g.lineTo(7, -84);
      g.lineTo(7, -4);
      g.closePath();
    }, '#d9b98a');
    vul(() => g.roundRect(-20, -8, 40, 9, 3), '#8a5a3c');
    vul(() => g.roundRect(-5, 0, 10, 24, 3), '#8a5a3c');
  },
  kijker(d) {
    const { g, vul } = d;
    g.rotate(-1.1);
    vul(() => g.roundRect(-9, -62, 18, 40, 4), '#8a5a3c');
    vul(() => g.roundRect(-12, -24, 24, 34, 4), '#b8935f');
    vul(() => g.roundRect(-13, -70, 26, 10, 3), HEX.ZON, 4);
  },
  kroes(d) {
    const { g, vul, lw } = d;
    vul(() => g.roundRect(-18, -22, 36, 44, 5), '#b8935f');
    vul(() => g.roundRect(-20, -34, 40, 16, 7), HEX.CREAM, 4);
    g.strokeStyle = HEX.INK;
    g.lineWidth = lw;
    g.beginPath();
    g.arc(20, 0, 13, -1.2, 1.2);
    g.stroke();
  },
  vlag(d) {
    const { g, o, vul } = d;
    steel(d, 110, '#8a5a3c', 0);
    vul(() => {
      g.moveTo(4, -110);
      g.lineTo(56, -96);
      g.lineTo(4, -80);
      g.closePath();
    }, o.dingKleur || HEX.KORAAL);
  },
  zak(d) {
    const { g, vul, ovaal } = d;
    vul(ovaal(0, 14, 26, 28), '#d9cfae');
    vul(() => g.roundRect(-10, -22, 20, 12, 4), '#d9cfae');
    g.fillStyle = HEX.INK;
    g.font = '700 26px sans-serif';
    g.textAlign = 'center';
    g.fillText('?', 0, 24);
  },
};
