// Alle wapens. Een nieuwe vorm is één blok bij `vormen`, een heel nieuw soort wapen is één blok in WAPENS.
// Wie het draagt: een klasse (klassen/, veld wapen) of een bewoner (look.wapen in bewoners.js).
//   icoon    plaatje in de tas (ICOON in js/ui/iconen.js)
//   staal    true: de kleur is staal, false: de kleur van het materiaal
//   namen    vijf namen, van het eerste tot het laatste gebied
//   vormen   { teken, naam, grap }. Zonder naam heet het wapen gewoon naar zijn soort, met grap: true is het een grap die minder vaak valt.
//            De eerste paar staan hier, de rest in js/inhoud/vormen/
//   opRug    tekent het wapen op de rug (alleen van achteren te zien, als het niet gebruikt wordt)
//   vast     zet de handen goed (d.handen) en geeft een functie terug die het wapen tekent, nadat het lijf er staat
// d = { g, o (uiterlijk), p (houding), vul, ovaal, lw, rug, romp, sch (schouders), breed, handen, span (boog gespannen), zwaai (slag) }
import { HEX, TAU } from '../basis.js';
import { ZWAARDEN } from './vormen/zwaarden.js';
import { MEER_ZWAARDEN } from './vormen/zwaarden-meer.js';
import { BOGEN } from './vormen/bogen.js';
import { MEER_BOGEN } from './vormen/bogen-meer.js';
import { STAVEN } from './vormen/staven.js';
import { MEER_STAVEN } from './vormen/staven-meer.js';

const vormVan = (wapen, o) => wapen.vormen[o.wapenVorm] || Object.values(wapen.vormen)[0];

// ------------------------------------------------------------------ zwaard: in het stelsel van de hand, de punt wijst omhoog, L = lengte
const kling =
  pad =>
  ({ g, vul, o }, L) => {
    vul(() => pad(g, L), o.wapenKleur || '#c9d2e3');
    vul(() => g.roundRect(-18, -12, 36, 9, 3), o.wapenKleur2 || HEX.ZON, 3); // de stootplaat
    vul(() => g.roundRect(-4, -4, 8, 18, 3), '#6b4a32', 3); // de greep
  };
const veelhoek = (g, ...punten) => {
  punten.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
const zwaard = {
  icoon: 'zwaard',
  staal: true,
  namen: ['Kortzwaard', 'Slagzwaard', 'Strijdzwaard', 'Zonnekling', 'Schaduwkling'],
  vormen: {
    recht: { teken: kling((g, L) => veelhoek(g, [-7, -8], [-7, -L + 12], [0, -L], [7, -L + 12], [7, -8])) },
    breed: { teken: kling((g, L) => veelhoek(g, [-11, -8], [-12, -L + 8], [-6, -L], [6, -L], [12, -L + 8], [11, -8])) },
    krom: {
      teken: kling((g, L) => {
        g.moveTo(-6, -8);
        g.quadraticCurveTo(-10, -L * 0.6, 12, -L);
        g.quadraticCurveTo(16, -L * 0.5, 8, -8);
        g.closePath();
      }),
    },
    zaag: {
      teken: kling((g, L) => {
        g.moveTo(-7, -8);
        g.lineTo(-7, -L + 12);
        g.lineTo(0, -L);
        for (let y = -L + 12; y < -14; y += 12) {
          g.lineTo(11, y);
          g.lineTo(5, y + 7);
        }
        g.lineTo(7, -8);
        g.closePath();
      }),
    },
    stokbrood: {
      naam: 'Stokbrood van gisteren',
      grap: true,
      teken({ g, vul }, L) {
        vul(() => g.roundRect(-10, -L - 4, 20, L + 14, 10), '#e0b06a');
        g.strokeStyle = '#a8763a';
        g.lineWidth = 3;
        for (let y = -L + 14; y < -6; y += 16) {
          g.beginPath();
          g.moveTo(-6, y + 6);
          g.lineTo(6, y - 4);
          g.stroke();
        }
      },
    },
    makreel: {
      naam: 'Bevroren makreel',
      grap: true,
      teken({ g, vul, ovaal }, L) {
        vul(() => veelhoek(g, [0, -10], [-13, 8], [13, 8]), '#7f95ad');
        vul(() => {
          g.moveTo(0, -8);
          g.quadraticCurveTo(-17, -L * 0.5, 0, -L - 2);
          g.quadraticCurveTo(17, -L * 0.5, 0, -8);
        }, '#9fb6cc');
        vul(ovaal(-4, -L + 16, 3.5, 3.5), HEX.CREAM, 2);
        g.strokeStyle = HEX.INK;
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(-9, -L + 30);
        g.quadraticCurveTo(0, -L + 36, 9, -L + 30);
        g.stroke();
      },
    },
    koekenpan: {
      naam: 'Koekenpan van oma',
      grap: true,
      teken({ g, vul, ovaal }, L) {
        vul(() => g.roundRect(-4, -L + 40, 8, L - 26, 3), '#3a3f4b');
        vul(ovaal(0, -L + 22, 24, 24), '#3a3f4b');
        vul(ovaal(0, -L + 22, 15, 15), '#5a606e', 3);
      },
    },
    pollepel: {
      naam: 'Pollepel',
      grap: true,
      teken({ g, vul, ovaal }, L) {
        vul(() => g.roundRect(-4, -L + 26, 8, L - 12, 3), '#b98a55');
        vul(ovaal(0, -L + 12, 13, 17), '#b98a55');
        vul(ovaal(0, -L + 12, 7, 10), '#8a6238', 3);
      },
    },
    ...ZWAARDEN,
    ...MEER_ZWAARDEN,
  },
  opRug({ g, o, vul, romp, zwaai }) {
    if (zwaai > 0) return;
    g.save();
    g.translate(romp[0], romp[1]);
    g.rotate(-0.6);
    vul(() => g.roundRect(-5, -78, 10, 96, 3), o.wapenKleur || '#c9d2e3');
    vul(() => g.roundRect(-16, 14, 32, 8, 3), o.wapenKleur2 || HEX.ZON, 3);
    g.restore();
  },
  vast(d) {
    const { g, o, p, lw, rug, romp, sch, zwaai } = d;
    if (rug && !(zwaai > 0)) return null;
    const a = zwaai > 0 ? -2.3 + zwaai * 3.4 : 0.42; // zwaai van rechtsboven naar linksonder; in rust wijst hij naar buiten, zodat je de vorm ziet
    const hx = sch[1][0] + 26 * Math.cos(a * 0.6 - 0.3) + (zwaai > 0 ? 10 : 6),
      hy = sch[1][1] + 30 + 34 * Math.sin(a * 0.7);
    d.handen[1] = [hx, hy];
    if (o.schild && !rug) d.handen[0] = [sch[0][0] - 16, sch[0][1] + 34 - (p.blok ? 26 : 0)];
    return () => {
      if (rug && zwaai > 0) {
        const u = zwaai,
          w = 6 + 16 * Math.sin(u * Math.PI); // van achteren: een veeg in de lucht voor je, waar de klap terechtkomt
        for (const [k, dik] of [
          [HEX.INK, w + 2 * lw],
          [HEX.CREAM, w],
        ]) {
          g.strokeStyle = k;
          g.lineWidth = dik;
          g.beginPath();
          g.ellipse(
            romp[0],
            romp[1] - 44,
            104,
            50,
            0,
            Math.PI * (1.9 - u * 0.95),
            Math.PI * (1.9 - Math.max(0, u - 0.35) * 0.95),
            false,
          );
          g.stroke();
        }
      }
      g.save();
      g.translate(hx, hy);
      g.rotate(a);
      if (rug) g.scale(1, zwaai > 0 ? 0.78 : 1);
      const L = o.wapenLang || 84;
      if (o.wapenGloed) {
        g.strokeStyle = o.wapenGloed;
        g.lineWidth = 22;
        g.beginPath();
        g.moveTo(0, -12);
        g.lineTo(0, -L);
        g.stroke();
      }
      vormVan(zwaard, o).teken(d, L);
      g.restore();
    };
  },
};

// ------------------------------------------------------------------ staf: de kop, op (0, KOP) boven de hand
const KOP = -100;
const kop2 = o => o.wapenKleur2 || HEX.BLAUW;
const staf = {
  icoon: 'staf',
  staal: false,
  namen: ['Wandelstaf', 'Eikenstaf', 'Runenstaf', 'Zonnestaf', 'Schaduwstaf'],
  vormen: {
    bol: { teken: ({ vul, ovaal, o }) => vul(ovaal(0, KOP, 12, 12), kop2(o)) },
    ster: {
      teken({ g, vul, o }) {
        const punt = i => {
          const r = i % 2 ? 7 : 17,
            a = (i / 10) * TAU - Math.PI / 2;
          return [Math.cos(a) * r, KOP + Math.sin(a) * r];
        };
        vul(() => veelhoek(g, ...Array.from({ length: 10 }, (_, i) => punt(i))), kop2(o), 4);
      },
    },
    maan: {
      teken({ g, vul, o }) {
        const maan = () => {
          g.arc(0, KOP, 16, Math.PI * 0.3, Math.PI * 1.7);
          g.quadraticCurveTo(-4, KOP, 9.4, KOP + 12.9);
          g.closePath();
        };
        vul(maan, kop2(o), 4);
      },
    },
    kristal: {
      teken: ({ g, vul, o }) => vul(() => veelhoek(g, [0, KOP - 22], [11, KOP - 4], [0, KOP + 14], [-11, KOP - 4]), kop2(o), 4),
    },
    bezem: {
      naam: 'Bezem',
      grap: true,
      teken({ g, vul }) {
        vul(() => veelhoek(g, [-7, KOP + 14], [-20, KOP - 26], [20, KOP - 26], [7, KOP + 14]), '#e8c15a');
        g.strokeStyle = HEX.INK;
        g.lineWidth = 2.5;
        for (const x of [-8, 0, 8]) {
          g.beginPath();
          g.moveTo(x * 0.5, KOP + 8);
          g.lineTo(x * 1.3, KOP - 22);
          g.stroke();
        }
        vul(() => g.roundRect(-9, KOP + 8, 18, 8, 3), HEX.KORAAL, 3);
      },
    },
    ontstopper: {
      naam: 'Ontstopper',
      grap: true,
      teken({ g, vul }) {
        vul(() => {
          g.moveTo(-20, KOP + 6);
          g.quadraticCurveTo(-18, KOP - 22, 0, KOP - 22);
          g.quadraticCurveTo(18, KOP - 22, 20, KOP + 6);
          g.closePath();
        }, '#d94b3a');
      },
    },
    lolly: {
      naam: 'Reuzenlolly',
      grap: true,
      teken({ g, vul, ovaal }) {
        vul(ovaal(0, KOP, 20, 20), HEX.CREAM);
        g.strokeStyle = HEX.BUBBLEGUM;
        g.lineWidth = 5;
        g.beginPath();
        for (let a = 0; a < 14; a += 0.25) {
          const r = a * 1.25;
          g[a ? 'lineTo' : 'moveTo'](Math.cos(a) * r, KOP + Math.sin(a) * r);
        }
        g.stroke();
      },
    },
    vork: {
      naam: 'Hooivork',
      grap: true,
      teken({ g, vul }) {
        for (const x of [-12, 0, 12]) vul(() => g.roundRect(x - 3, KOP - 26, 6, 34, 2), '#c9d2e3', 3);
        vul(() => g.roundRect(-16, KOP + 4, 32, 7, 3), '#c9d2e3', 3);
      },
    },
    ...STAVEN,
    ...MEER_STAVEN,
  },
  vast(d) {
    const { g, o, vul, sch, zwaai } = d,
      hx = sch[1][0] + 22,
      hy = sch[1][1] + 30 - zwaai * 30 * (zwaai < 0.5 ? 2 * zwaai : 2 - 2 * zwaai) - (zwaai > 0 ? 24 : 0);
    d.handen[1] = [hx, hy];
    return () => {
      g.save();
      g.translate(hx, hy);
      g.rotate(0.12 - (zwaai > 0 ? 0.5 * Math.sin(zwaai * Math.PI) : 0));
      vul(() => g.roundRect(-4, -92, 8, 150, 3), o.wapenKleur || '#8a5a3c');
      if (o.wapenGloed || zwaai > 0) {
        g.fillStyle = o.wapenGloed || HEX.ZON;
        g.beginPath();
        g.arc(0, KOP, 20 + (zwaai > 0 ? 8 * Math.sin(zwaai * Math.PI) : 0), 0, TAU);
        g.fill();
      }
      vormVan(staf, o).teken(d);
      g.restore();
    };
  },
};

// ------------------------------------------------------------------ boog: een kromme lat om (x, y) met straal r
// Bij de vormen: kleur, dik en groot (keer de straal) passen de gewone lat aan, lijf tekent een eigen lat, teken tekent er iets bij
const BOOG0 = Math.PI * 0.68,
  BOOG1 = Math.PI * 1.32;
const uiteinde = (x, y, r, s = 1) => [x + r * 0.55 + r * Math.cos(BOOG0), y + s * r * Math.sin(BOOG0)];
const lat = (g, x, y, r) => g.arc(x + r * 0.55, y, r, BOOG0, BOOG1);
const boog = {
  icoon: 'boog',
  staal: false,
  namen: ['Jachtboog', 'Langboog', 'Hoornboog', 'Zonneboog', 'Schaduwboog'],
  vormen: {
    gewoon: {},
    recurve: {
      lijf(g, x, y, r) {
        lat(g, x, y, r);
        for (const s of [-1, 1]) {
          const [tx, ty] = uiteinde(x, y, r, s);
          g.moveTo(tx, ty);
          g.quadraticCurveTo(tx + 4, ty + s * 12, tx - 12, ty + s * 16);
        }
      },
    },
    lang: { dik: 7, groot: 1.18 },
    kleerhanger: {
      naam: 'Kleerhanger met elastiek',
      grap: true,
      kleur: '#c9d2e3',
      dik: 5,
      lijf(g, x, y, r) {
        g.moveTo(...uiteinde(x, y, r));
        g.lineTo(x - r * 0.42, y);
        g.lineTo(...uiteinde(x, y, r, -1));
        g.moveTo(x - r * 0.42, y);
        g.arc(x - r * 0.42 - 9, y, 9, 0, Math.PI * 1.4, true);
      },
    },
    banaan: {
      naam: 'Banaan met een touwtje',
      grap: true,
      kleur: '#ffd84a',
      dik: 17,
      teken(g, x, y, r) {
        g.fillStyle = '#5a4632';
        for (const s of [-1, 1]) {
          g.beginPath();
          g.arc(...uiteinde(x, y, r, s), 5, 0, TAU);
          g.fill();
        }
      },
    },
    harp: {
      naam: 'Valse harp',
      grap: true,
      teken(g, x, y, r, o) {
        g.strokeStyle = o.wapenKleur2 || HEX.CREAM;
        g.lineWidth = 2;
        for (const deel of [-0.5, -0.25, 0.25, 0.5]) {
          g.beginPath();
          g.moveTo(uiteinde(x, y, r)[0], y + deel * r);
          g.lineTo(x - r * 0.4 + Math.abs(deel) * r * 0.25, y + deel * r);
          g.stroke();
        }
      },
    },
    ...BOGEN,
    ...MEER_BOGEN,
  },
  opRug({ g, o, p, romp, lw }) {
    if (p.span > 0 || p.boogKlaar) return;
    g.save();
    g.translate(romp[0] - 30, romp[1] - 6);
    g.rotate(-0.45);
    tekenBoog(g, 0, 0, 50, 0, o, lw, false);
    g.restore();
  },
  vast(d) {
    const { g, o, p, vul, lw, rug, romp, breed, span } = d;
    if (!(span > 0 || p.boogKlaar)) {
      if (rug) return null;
      return () => {
        g.save();
        g.translate(d.handen[0][0] - 4, d.handen[0][1] - 10);
        g.rotate(0.25);
        tekenBoog(g, 0, 0, 46, 0, o, lw, false);
        g.restore();
      };
    }
    // boog links (van het figuur gezien ver naar voren gehouden), rechterhand trekt de pees naar het oor
    if (!rug) {
      const bx = romp[0] - 58,
        by = romp[1] - 44,
        trek = span * 44;
      d.handen = [
        [bx, by],
        [bx + 14 + trek, by - 2],
      ];
      return () => tekenBoog(g, bx - 4, by, 62, trek, o, lw, span > 0);
    }
    // van achteren: je schiet het beeld in. Je kijkt dan tegen de zijkant van de boog aan: een rechte lat links naast je hoofd. Je linkerarm houdt hem vast, je rechterelleboog steekt naar buiten met de hand bij je wang
    const bx = romp[0] - 50 * breed,
      by = romp[1] - 58,
      trek = span * 12;
    d.handen = [
      [bx + 2, by + 6],
      [romp[0] + 30 + trek, romp[1] - 62 + trek * 0.3],
    ];
    return () => {
      g.save();
      g.translate(bx, by);
      g.rotate(-0.1);
      if (o.wapenGloed) {
        g.strokeStyle = o.wapenGloed;
        g.lineWidth = 20;
        g.beginPath();
        g.moveTo(0, -70);
        g.lineTo(0, 70);
        g.stroke();
      }
      for (const [k, w] of [
        [HEX.INK, 9 + 2 * lw * 0.8],
        [o.wapenKleur || '#8a5a3c', 9],
      ]) {
        g.strokeStyle = k;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(-3, -74);
        g.quadraticCurveTo(3, 0, -3, 74);
        g.stroke();
      }
      vul(() => g.roundRect(-7, -12, 14, 24, 5), o.wapenKleur2 || HEX.CREAM, 3);
      if (span > 0) {
        g.fillStyle = span >= 0.98 ? HEX.ZON : HEX.CREAM;
        g.beginPath();
        g.arc(0, -2, 5 + span * 5, 0, TAU);
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = HEX.INK;
        g.stroke();
      }
      g.restore();
      if (span > 0) {
        const h = d.handen[1];
        g.fillStyle = HEX.KORAAL;
        g.beginPath();
        veelhoek(g, [h[0] + 16, h[1] - 8], [h[0] + 2, h[1] - 14], [h[0] + 4, h[1] + 2]);
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = HEX.INK;
        g.stroke();
      }
    };
  },
};
function tekenBoog(g, x, y, r, trek, o, lw, pijl) {
  const vorm = vormVan(boog, o),
    kl = vorm.kleur || o.wapenKleur || '#8a5a3c',
    dik = vorm.dik || 9;
  r *= vorm.groot || 1;
  if (o.wapenGloed) {
    g.strokeStyle = o.wapenGloed;
    g.lineWidth = 20;
    g.beginPath();
    lat(g, x, y, r);
    g.stroke();
  }
  for (const [k, w] of [
    [HEX.INK, dik + 2 * lw * 0.8],
    [kl, dik],
  ]) {
    g.strokeStyle = k;
    g.lineWidth = w;
    g.beginPath();
    (vorm.lijf || lat)(g, x, y, r);
    g.stroke();
  }
  vorm.teken?.(g, x, y, r, o);
  // de pees, en de pijl die erop ligt
  g.strokeStyle = o.wapenKleur2 || HEX.CREAM;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(...uiteinde(x, y, r));
  g.lineTo(x + 16 + trek, y);
  g.lineTo(...uiteinde(x, y, r, -1));
  g.stroke();
  if (pijl) {
    g.strokeStyle = HEX.INK;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(x + 16 + trek, y);
    g.lineTo(x - 30, y);
    g.stroke();
    g.fillStyle = HEX.KORAAL;
    g.beginPath();
    veelhoek(g, [x - 44, y], [x - 28, y - 8], [x - 28, y + 8]);
    g.fill();
    g.lineWidth = 3;
    g.stroke();
  }
}

export const WAPENS = { zwaard, boog, staf };
