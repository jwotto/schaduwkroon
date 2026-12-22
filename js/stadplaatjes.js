// Platte tekeningen voor de stad: huizen, de gebouwen die je bouwt (per niveau), kramen, de put, lantaarns en meubels.
// Zelfde inktstijl als de poppetjes en de buit. Alles staat als plaatje in de wereld en kijkt altijd naar je toe.
import { scene } from './render.js';
import { HEX } from './basis.js';
import { tekenErbij, plaatjeIn } from './buitplaatjes.js';

const TAU = Math.PI * 2,
  INK = HEX.INK,
  HOUT = '#8a5a3c',
  DONKER = '#5e3d2a',
  STEEN = '#8d93a6';
export const hx = n => (typeof n === 'string' ? n : '#' + n.toString(16).padStart(6, '0'));

// een huis: muur, schuin dak, deur, raam met luiken, schoorsteen
function huis({ g, vorm, deel, veel }, muur, dak, o = {}) {
  const x0 = o.x0 ?? 26,
    x1 = o.x1 ?? 102,
    top = o.top ?? 60,
    nok = o.nok ?? 22;
  if (o.schoorsteen !== false) vorm(() => g.roundRect(x1 - 26, nok + 4, 12, 30, 2), '#c98a5a');
  vorm(() => g.roundRect(x0, top, x1 - x0, 112 - top, 3), muur);
  vorm(
    veel([
      [x0 - 10, top + 2],
      [(x0 + x1) / 2 - 16, nok],
      [(x0 + x1) / 2 + 16, nok],
      [x1 + 10, top + 2],
    ]),
    dak,
  );
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.globalAlpha = 0.35;
  for (const y of [top - 10, top - 22]) {
    if (y < nok + 6) continue;
    g.beginPath();
    g.moveTo(x0 + 2, y);
    g.lineTo(x1 - 2, y);
    g.stroke();
  }
  g.globalAlpha = 1;
  const mx = (x0 + x1) / 2;
  deel(
    () => {
      g.moveTo(mx - 11, 112);
      g.lineTo(mx - 11, 86);
      g.quadraticCurveTo(mx, 74, mx + 11, 86);
      g.lineTo(mx + 11, 112);
      g.closePath();
    },
    o.deur || HOUT,
    4,
  );
  deel(() => g.arc(mx + 6, 98, 2, 0, TAU), HEX.ZON, 0);
  for (const wx of [x0 + 8, x1 - 24]) {
    deel(() => g.roundRect(wx, top + 12, 16, 16, 2), o.licht ? HEX.ZON : '#9fd8ff', 4);
    g.strokeStyle = INK;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(wx + 8, top + 12);
    g.lineTo(wx + 8, top + 28);
    g.moveTo(wx, top + 20);
    g.lineTo(wx + 16, top + 20);
    g.stroke();
  }
}
// het uithangbord van elk gebouw: een klein tekeningetje op een rond bord
const EMBLEEM = {
  stadhuis: g => {
    g.arc(0, 0, 7, 0, TAU);
    g.moveTo(0, 0);
    g.lineTo(0, -5);
    g.moveTo(0, 0);
    g.lineTo(4, 2);
  },
  huis: g => {
    g.moveTo(0, 7);
    g.bezierCurveTo(-12, -2, -5, -10, 0, -3);
    g.bezierCurveTo(5, -10, 12, -2, 0, 7);
  },
  werkplaats: g => {
    g.arc(0, 0, 5, 0, TAU);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      g.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
      g.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
    }
  },
  oefenveld: g => {
    g.arc(0, 0, 8, 0, TAU);
    g.moveTo(4, 0);
    g.arc(0, 0, 4, 0, TAU);
  },
  smederij: g => {
    g.moveTo(-8, -4);
    g.lineTo(8, -4);
    g.lineTo(4, 1);
    g.lineTo(4, 6);
    g.lineTo(-4, 6);
    g.lineTo(-4, 1);
    g.closePath();
  },
  kruidentuin: g => {
    g.moveTo(0, 8);
    g.quadraticCurveTo(-10, 0, 0, -8);
    g.quadraticCurveTo(10, 0, 0, 8);
    g.moveTo(0, 8);
    g.lineTo(0, -4);
  },
  boerderij: g => {
    g.moveTo(0, 8);
    g.lineTo(0, -8);
    for (const y of [-5, 0, 5]) {
      g.moveTo(0, y);
      g.lineTo(-5, y - 4);
      g.moveTo(0, y);
      g.lineTo(5, y - 4);
    }
  },
  keuken: g => {
    g.arc(-2, 1, 6, 0, TAU);
    g.moveTo(4, 1);
    g.lineTo(11, 1);
  },
  mijn: g => {
    g.moveTo(-8, -2);
    g.quadraticCurveTo(0, -10, 8, -2);
    g.moveTo(0, -6);
    g.lineTo(0, 9);
  },
  steiger: g => {
    g.moveTo(-8, 0);
    g.quadraticCurveTo(0, -8, 6, 0);
    g.quadraticCurveTo(0, 8, -8, 0);
    g.moveTo(6, 0);
    g.lineTo(10, -5);
    g.lineTo(10, 5);
    g.closePath();
  },
  bibliotheek: g => {
    g.rect(-8, -6, 8, 12);
    g.rect(0, -6, 8, 12);
  },
  markt: g => {
    g.arc(0, 0, 7, 0, TAU);
    g.moveTo(0, -4);
    g.lineTo(0, 4);
  },
};
// een gebouw dat je zelf bouwt: groeit per niveau (vlag, aanbouw, licht in de ramen, gouden top)
function gebouw(t, id, L) {
  const { g, vorm, deel, veel, kl } = t;
  if (!L) {
    // nog niet gebouwd: een bouwbord met het teken erop en een stapel planken
    for (const x of [40, 88]) deel(() => g.roundRect(x - 4, 40, 8, 72, 2), DONKER, 4);
    vorm(() => g.roundRect(20, 24, 88, 52, 6), HEX.CREAM);
    deel(() => g.roundRect(20, 24, 88, 12, 5), kl, 4);
    g.save();
    g.translate(64, 56);
    g.scale(1.5, 1.5);
    g.beginPath();
    EMBLEEM[id](g);
    g.strokeStyle = INK;
    g.lineWidth = 2.6;
    g.stroke();
    g.restore();
    for (const [x, y] of [
      [84, 104],
      [90, 96],
    ])
      deel(() => g.roundRect(x, y, 34, 8, 2), '#d9b98a', 3);
    return;
  }
  const top = 66 - L * 4,
    nok = top - 30;
  if (L >= 3) {
    vorm(() => g.roundRect(92, 84, 28, 28, 3), '#eadfc4');
    vorm(
      veel([
        [88, 86],
        [106, 68],
        [124, 86],
      ]),
      kl,
    );
  }
  if (L >= 2) {
    deel(() => g.roundRect(62, nok - 20, 4, 24, 1), DONKER, 3);
    deel(
      veel([
        [66, nok - 20],
        [84, nok - 14],
        [66, nok - 8],
      ]),
      kl,
      3,
    );
  }
  huis(t, '#f6e7b0', kl, { x0: 22, x1: 96, top, nok, licht: L >= 4, schoorsteen: false });
  if (L >= 5) deel(() => g.arc(64, nok - 22, 6, 0, TAU), HEX.ZON, 3);
  deel(() => g.arc(59, top - 12, 11, 0, TAU), HEX.CREAM, 4);
  g.save();
  g.translate(59, top - 12);
  g.scale(0.9, 0.9);
  g.beginPath();
  EMBLEEM[id](g);
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.stroke();
  g.restore();
}
const T = {
  huis: t => huis(t, t.kl, t.kl2),
  marktkraam: ({ g, vorm, deel, veel, kl }) => {
    for (const x of [20, 102]) deel(() => g.roundRect(x, 34, 6, 78, 2), DONKER, 3);
    vorm(() => g.roundRect(12, 76, 104, 36, 4), HOUT);
    vorm(
      veel([
        [6, 44],
        [18, 14],
        [110, 14],
        [122, 44],
      ]),
      kl,
    );
    for (const x of [34, 64, 94])
      deel(
        veel([
          [x - 10, 44],
          [x - 7, 14],
          [x + 7, 14],
          [x + 10, 44],
        ]),
        HEX.CREAM,
        0,
      );
    for (const [x, k_] of [
      [36, HEX.KORAAL],
      [58, HEX.ZON],
      [80, '#38c789'],
      [98, '#ff9a3c'],
    ])
      deel(() => g.arc(x, 70, 8, 0, TAU), k_, 4);
  },
  put: ({ g, vorm, deel, veel, lijn }) => {
    for (const x of [34, 88]) deel(() => g.roundRect(x, 30, 6, 56, 2), DONKER, 3);
    vorm(
      veel([
        [20, 34],
        [64, 8],
        [108, 34],
      ]),
      HEX.KORAAL,
    );
    lijn(
      () => {
        g.moveTo(64, 34);
        g.lineTo(64, 62);
      },
      '#d9b98a',
      3,
    );
    deel(() => g.roundRect(55, 58, 18, 16, 3), HOUT, 4);
    vorm(() => g.roundRect(22, 78, 84, 34, 8), STEEN);
    deel(() => g.ellipse(64, 80, 36, 8, 0, 0, TAU), '#0061e0', 4);
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.globalAlpha = 0.4;
    for (const [x, y] of [
      [40, 98],
      [64, 104],
      [86, 96],
    ]) {
      g.beginPath();
      g.moveTo(x - 8, y);
      g.lineTo(x + 8, y);
      g.stroke();
    }
    g.globalAlpha = 1;
  },
  lantaarn: ({ g, vorm, deel, veel }) => {
    deel(() => g.roundRect(60, 44, 8, 64, 2), '#3a3f4b', 4);
    deel(() => g.roundRect(50, 104, 28, 8, 3), '#3a3f4b', 4);
    vorm(() => g.roundRect(48, 20, 32, 28, 4), HEX.ZON);
    deel(
      veel([
        [42, 22],
        [64, 6],
        [86, 22],
      ]),
      '#3a3f4b',
      4,
    );
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(64, 22);
    g.lineTo(64, 46);
    g.stroke();
  },
  perk: ({ g, vorm, deel }) => {
    for (const [x, y, k_] of [
      [36, 62, HEX.KORAAL],
      [58, 50, HEX.ZON],
      [82, 56, HEX.BUBBLEGUM],
      [98, 66, HEX.CREAM],
      [48, 70, HEX.BUBBLEGUM],
      [72, 68, HEX.KORAAL],
    ]) {
      g.strokeStyle = '#2f6b4f';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, 88);
      g.stroke();
      deel(() => g.arc(x, y, 9, 0, TAU), k_, 4);
      deel(() => g.arc(x, y, 3, 0, TAU), '#ff9a3c', 0);
    }
    vorm(() => g.roundRect(14, 84, 100, 28, 6), HOUT);
    deel(() => g.roundRect(14, 84, 100, 8, 4), DONKER, 3);
  },
  bank: ({ g, vorm, deel }) => {
    for (const x of [26, 96]) deel(() => g.roundRect(x, 62, 7, 50, 2), DONKER, 4);
    vorm(() => g.roundRect(14, 56, 100, 16, 4), HOUT);
    vorm(() => g.roundRect(12, 82, 104, 12, 4), '#a8703f');
  },
  ton: ({ g, vorm, deel }) => {
    vorm(() => {
      g.moveTo(34, 22);
      g.lineTo(94, 22);
      g.quadraticCurveTo(110, 66, 94, 112);
      g.lineTo(34, 112);
      g.quadraticCurveTo(18, 66, 34, 22);
      g.closePath();
    }, HOUT);
    for (const y of [38, 90]) deel(() => g.roundRect(26, y, 76, 8, 3), STEEN, 3);
    g.strokeStyle = INK;
    g.lineWidth = 2.5;
    g.globalAlpha = 0.4;
    for (const x of [50, 64, 78]) {
      g.beginPath();
      g.moveTo(x, 26);
      g.lineTo(x, 108);
      g.stroke();
    }
    g.globalAlpha = 1;
  },
  hooi: ({ g, vorm, deel }) => {
    vorm(() => g.roundRect(14, 50, 100, 62, 22), '#e8c66a');
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.globalAlpha = 0.45;
    for (const y of [66, 82, 98]) {
      g.beginPath();
      g.moveTo(26, y);
      g.quadraticCurveTo(64, y - 8, 102, y);
      g.stroke();
    }
    g.globalAlpha = 1;
    for (const x of [44, 84]) deel(() => g.roundRect(x, 50, 6, 62, 2), '#b8935f', 2.5);
  },
  trog: ({ g, vorm, deel, veel }) => {
    vorm(
      veel([
        [12, 70],
        [116, 70],
        [106, 106],
        [22, 106],
      ]),
      HOUT,
    );
    deel(() => g.ellipse(64, 72, 46, 7, 0, 0, TAU), '#7ad7ff', 4);
    for (const x of [30, 92]) deel(() => g.roundRect(x, 104, 8, 8, 2), DONKER, 3);
  },
  wijzer: ({ g, vorm, deel, veel }) => {
    deel(() => g.roundRect(60, 30, 8, 82, 2), DONKER, 4);
    vorm(
      veel([
        [30, 22],
        [92, 22],
        [108, 36],
        [92, 50],
        [30, 50],
      ]),
      '#d9b98a',
    );
    vorm(
      veel([
        [98, 58],
        [42, 58],
        [28, 70],
        [42, 82],
        [98, 82],
      ]),
      '#d9b98a',
    );
  },
  kooi: ({ g, vorm, deel }) => {
    vorm(() => g.roundRect(18, 100, 92, 12, 4), '#4a4f7a');
    deel(() => g.arc(64, 86, 12, 0, TAU), HEX.CREAM, 4);
    deel(() => g.roundRect(54, 96, 20, 10, 4), HEX.MINT || '#38c789', 4);
    for (const x of [26, 45, 64, 83, 102]) deel(() => g.roundRect(x - 3, 24, 6, 78, 2), '#8d93a6', 3);
    vorm(() => {
      g.moveTo(18, 28);
      g.quadraticCurveTo(64, -4, 110, 28);
      g.closePath();
    }, '#4a4f7a');
    deel(() => g.arc(64, 8, 5, 0, TAU), HEX.ZON, 3);
  },
};
for (const id of Object.keys(EMBLEEM)) for (let L = 0; L <= 5; L++) T['gebouw_' + id + '_' + L] = t => gebouw(t, id, L);
tekenErbij(T);

// zet een stadsplaatje in de wereld; kleuren mogen getallen of tekst zijn
const alle = [];
export const stadPlaatje = (soort, x, y, z, maat, kl, kl2) => {
  const sp = plaatjeIn(
    scene,
    soort,
    x,
    y,
    z,
    maat,
    4,
    kl !== undefined ? hx(kl) : undefined,
    kl2 !== undefined ? hx(kl2) : undefined,
  );
  alle.push(sp);
  return sp;
};
// een plaatje dat pal voor de camera staat verdwijnt even, zodat je er nooit tegenaan kijkt
export function werkStadPlaatjes(cam) {
  for (const sp of alle)
    if (sp.parent)
      sp.visible = Math.hypot(sp.position.x - cam.position.x, sp.position.z - cam.position.z) > 1.6 + sp.scale.x * 0.28;
}
