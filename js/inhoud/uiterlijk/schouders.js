// Schouderstukken uit je uitrusting (schouderStijl in het uiterlijk): wat er bovenop de gewone schouderplaat komt. x en y zijn de schouder, s is de kant (-1 of 1).
import { HEX, TAU } from '../../basis.js';

export const SCHOUDERS = {
  groot({ g, o, vul, ovaal }, x, y, s) {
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
  stekel({ g, o, vul }, x, y, s) {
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
  rand({ g, o }, x, y, s) {
    g.strokeStyle = o.schouder2 || HEX.ZON;
    g.lineWidth = 3.5;
    g.beginPath();
    g.ellipse(x + s * 3, y - 8, 13, 9, s * 0.3, 0, TAU);
    g.stroke();
  },
};
