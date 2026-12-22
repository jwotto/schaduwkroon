// Poppetjes: mensen (Jantje Willie met zijn uitrusting, dorpelingen) en Botto, getekend op een canvas.
// Stijl uit Botto werkt zich omhoog (tekenDanser, tekenBotto): inktrand, effen vlakken, grote koppen.
import { HEX, TAU, klem, tintHex } from './basis.js';

export const HUID = {
  jan: '#f2c3a4',
  jaimy: '#b77a5c',
  licht: '#f6d2b8',
  tint: '#d9a077',
  donker: '#8f5a3c',
  groen: '#8fbf6a',
  grijs: '#c9c4d4',
};
const HAAR = {
  jan: '#8c6644',
  zwart: '#2b1d18',
  rood: '#c4562e',
  blond: '#e8c66a',
  grijs: '#b9b6c4',
  wit: '#f3f1ea',
  bruin: '#6b4a32',
};

// Ontwerpmaat 256 x 320, voeten op y = 300. o = uiterlijk, p = houding.
// o: { huid, haar, haarStijl: 'buzz'|'kort'|'lang'|'bob'|'knot'|'staart'|'vlechten'|'krullen'|'kuif'|'stekels'|'hanenkam'|'kaal', snor, baard, baardKleur, ogen: 'gewoon'|'lach'|'boos',
//      shirt, shirt2 (bies), broek, schoen, hand, cape, schouder, schouderStijl, helm, helmKleur, helmKleur2, schort, riem,
//      wapen: 'boog'|'zwaard'|'staf'|null, wapenKleur, wapenKleur2, wapenGloed, koker, schild, breed (dikte van het lijf 0.8..1.3), lang (0.85..1.15) }
// p: { loop (0..1 of -1), adem (0..1), rug, kijk (-1..1 opzij), spring (0..1), span (0..1 boog gespannen), zwaai (0..1 zwaardslag of stafworp),
//      pijn, blok, zit, praat, lw }
export function tekenMens(g, o, p) {
  const lw = p.lw ?? 5,
    rug = !!p.rug,
    kijk = klem(p.kijk || 0, -1, 1) * (rug ? -1 : 1);
  const loopt = p.loop >= 0,
    f = loopt ? p.loop * TAU : 0,
    adem = Math.sin((p.adem || 0) * TAU);
  const breed = o.breed || 1,
    lang = o.lang || 1;
  g.save();
  g.lineCap = g.lineJoin = 'round';
  if (lang !== 1) {
    g.translate(128, 300);
    g.scale(1, lang);
    g.translate(-128, -300);
  }
  const zak = p.zak || 0,
    bob = (loopt ? -6 * Math.abs(Math.sin(f)) * (1 - zak * 0.6) : adem * 1.5) + zak * 46,
    spr = p.spring || 0; // zak: door de knieën (bukken, landen, grondstamp)
  const lean = kijk * 5 + (loopt ? Math.sin(f) * 2.5 : 0);
  const romp = [128 + lean, 192 + bob - spr * 8 + (p.pijn ? 4 : 0)],
    kop = [128 + lean * 1.6 + kijk * 5, 110 + bob * 1.2 - spr * 8 + (p.pijn ? 7 : 0)];
  const lijn = (a, c, b, kl, dik) => {
    for (const [k, w] of [
      [HEX.INK, dik + 2 * lw],
      [kl, dik],
    ]) {
      g.strokeStyle = k;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(...a);
      g.quadraticCurveTo(...c, ...b);
      g.stroke();
    }
  };
  const vul = (pad, kl, dik = lw) => {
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
  const ovaal =
    (x, y, rx, ry, rot = 0) =>
    () =>
      g.ellipse(x, y, rx, ry, rot, 0, TAU);
  const shirt = o.shirt || '#1f3570',
    shirt2 = o.shirt2 || tintHex(shirt, 0.72),
    broek = o.broek || '#22222c',
    huid = o.huid || HUID.jan;
  const hand = o.hand || huid,
    schoen = o.schoen || HEX.CREAM;

  // cape achter het lijf (van voren zie je alleen de randen)
  if (o.cape && !rug)
    vul(() => {
      g.moveTo(romp[0] - 40 * breed, romp[1] - 46);
      g.lineTo(romp[0] - 54 * breed - kijk * 6, romp[1] + 70 + (loopt ? 6 * Math.sin(f * 2) : 0));
      g.lineTo(romp[0] + 54 * breed - kijk * 6, romp[1] + 70 - (loopt ? 6 * Math.sin(f * 2) : 0));
      g.lineTo(romp[0] + 40 * breed, romp[1] - 46);
      g.closePath();
    }, o.cape);
  if (o.cape && o.capeRand && !rug) {
    g.strokeStyle = o.capeRand;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(romp[0] - 50 * breed - kijk * 6, romp[1] + 62);
    g.lineTo(romp[0] + 50 * breed - kijk * 6, romp[1] + 62);
    g.stroke();
  }
  // wapen op de rug, van voren gezien: steekt boven de schouder uit
  if (!rug && o.koker) {
    vul(() => g.roundRect(romp[0] + 22, romp[1] - 78, 16, 44, 5), o.koker);
    for (let i = 0; i < 3; i++) {
      g.strokeStyle = HEX.INK;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(romp[0] + 26 + i * 4, romp[1] - 78);
      g.lineTo(romp[0] + 25 + i * 5, romp[1] - 92);
      g.stroke();
    }
  }

  // benen
  const voeten = [];
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1,
      til = loopt ? Math.max(0, Math.sin(f + i * Math.PI)) : 0;
    let v = [
      128 + s * 22 * breed + lean * 0.3 + (loopt ? kijk * Math.cos(f + i * Math.PI) * 16 : 0),
      300 - til * 22 - spr * (24 + i * 8),
    ];
    voeten.push(v);
    const heup = [romp[0] + s * 17 * breed, romp[1] + 40];
    lijn(
      heup,
      [(heup[0] + v[0]) / 2 + s * (4 + til * 8 + spr * 12 + zak * 30), (heup[1] + v[1]) / 2 - 4],
      [v[0], v[1] - 8],
      broek,
      24 * breed,
    );
    vul(() => g.roundRect(v[0] - 17 + s * 3 + kijk * 4, v[1] - 12, 34, 18, 7), schoen);
  }
  // romp
  const rb = 42 * breed;
  vul(() => g.roundRect(romp[0] - rb, romp[1] - 52, rb * 2, 100, 26), shirt);
  if (o.riem !== null) {
    g.save();
    g.beginPath();
    g.roundRect(romp[0] - rb, romp[1] - 52, rb * 2, 100, 26);
    g.clip();
    g.fillStyle = o.riem || shirt2;
    g.fillRect(romp[0] - rb, romp[1] + 22, rb * 2, 12);
    g.fillStyle = HEX.INK;
    g.fillRect(romp[0] - rb, romp[1] + 20, rb * 2, 2.5);
    g.fillRect(romp[0] - rb, romp[1] + 34, rb * 2, 2.5);
    if (!rug && o.shirt2) {
      g.fillStyle = shirt2;
      g.fillRect(romp[0] - 5 + kijk * 6, romp[1] - 52, 10, 74);
    }
    if (!rug && o.embleem) {
      g.fillStyle = o.embleem;
      g.beginPath();
      g.arc(romp[0] + kijk * 6, romp[1] - 14, 11, 0, TAU);
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = HEX.INK;
      g.stroke();
    }
    g.restore();
    if (!rug) vul(() => g.roundRect(romp[0] - 7 + kijk * 6, romp[1] + 20, 14, 16, 3), HEX.ZON, 3);
  }
  if (o.schort && !rug) vul(() => g.roundRect(romp[0] - 26, romp[1] - 16, 52, 68, 8), o.schort);
  // van achteren: cape, koker, schild of zwaard op de rug
  if (rug) {
    if (o.cape)
      vul(() => {
        g.moveTo(romp[0] - 38 * breed, romp[1] - 50);
        g.quadraticCurveTo(
          romp[0] - 52 * breed,
          romp[1] + 30,
          romp[0] - 46 * breed + kijk * 8,
          romp[1] + 74 + (loopt ? 7 * Math.sin(f * 2) : adem * 2),
        );
        g.lineTo(romp[0] + 46 * breed + kijk * 8, romp[1] + 74 - (loopt ? 7 * Math.sin(f * 2) : adem * 2));
        g.quadraticCurveTo(romp[0] + 52 * breed, romp[1] + 30, romp[0] + 38 * breed, romp[1] - 50);
        g.closePath();
      }, o.cape);
    if (o.cape && o.capeRand) {
      g.strokeStyle = o.capeRand;
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(romp[0] - 42 * breed + kijk * 8, romp[1] + 64);
      g.lineTo(romp[0] + 42 * breed + kijk * 8, romp[1] + 64);
      g.stroke();
      if (o.capeLang) {
        g.fillStyle = o.capeRand;
        for (const s of [-1, 0, 1]) {
          g.beginPath();
          g.arc(romp[0] + s * 24 * breed + kijk * 4, romp[1] + 26 + Math.abs(s) * 6, 5, 0, TAU);
          g.fill();
        }
      }
    }
    if (o.koker) {
      g.save();
      g.translate(romp[0] + 4, romp[1] - 4);
      g.rotate(0.5);
      vul(() => g.roundRect(-10, -52, 20, 78, 6), o.koker);
      for (let i = 0; i < 3; i++) {
        g.strokeStyle = HEX.INK;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(-5 + i * 5, -52);
        g.lineTo(-7 + i * 7, -72);
        g.stroke();
        vul(
          () => {
            g.moveTo(-7 + i * 7, -80);
            g.lineTo(-12 + i * 7, -68);
            g.lineTo(-2 + i * 7, -68);
            g.closePath();
          },
          HEX.KORAAL,
          2.5,
        );
      }
      g.restore();
    }
    if (o.schild && p.blok) {
      vul(ovaal(romp[0] - 50 * breed, romp[1] - 14, 15, 42), o.schild);
      vul(ovaal(romp[0] - 50 * breed, romp[1] - 14, 6, 20), o.schild2 || HEX.ZON, 3);
    } else if (o.schild) vul(ovaal(romp[0], romp[1] - 4, 34, 40), o.schild);
    if (o.wapen === 'boog' && !(p.span > 0 || p.boogKlaar)) {
      g.save();
      g.translate(romp[0] - 30, romp[1] - 6);
      g.rotate(-0.45);
      tekenBoog(g, 0, 0, 50, 0, o, lw, false);
      g.restore();
    } // boog op de rug
    if (o.wapen === 'zwaard' && !(p.zwaai > 0)) {
      g.save();
      g.translate(romp[0], romp[1]);
      g.rotate(-0.6);
      vul(() => g.roundRect(-5, -78, 10, 96, 3), o.wapenKleur || '#c9d2e3');
      vul(() => g.roundRect(-16, 14, 32, 8, 3), o.wapenKleur2 || HEX.ZON, 3);
      g.restore();
    }
  }
  // schouders en armen
  const sch = [
    [romp[0] - 36 * breed, romp[1] - 34],
    [romp[0] + 36 * breed, romp[1] - 34],
  ];
  let handen = [
    [sch[0][0] - 10, sch[0][1] + 62 + (loopt ? Math.sin(f + Math.PI) * 12 : adem)],
    [sch[1][0] + 10, sch[1][1] + 62 + (loopt ? Math.sin(f) * 12 : adem)],
  ];
  if (spr)
    handen = [
      [sch[0][0] - 30, sch[0][1] + 20 - spr * 40],
      [sch[1][0] + 30, sch[1][1] + 20 - spr * 40],
    ];
  let naTekenen = null;
  const span = p.span || 0,
    zwaai = p.zwaai || 0;
  if (o.wapen === 'boog' && (span > 0 || p.boogKlaar)) {
    // boog links (van het figuur gezien ver naar voren gehouden), rechterhand trekt de pees naar het oor
    if (rug) {
      // van achteren: je schiet het beeld in. Je kijkt dan tegen de zijkant van de boog aan: een rechte lat links naast je hoofd. Je linkerarm houdt hem vast, je rechterelleboog steekt naar buiten met de hand bij je wang
      const bx = romp[0] - 50 * breed,
        by = romp[1] - 58,
        trek = span * 12;
      handen = [
        [bx + 2, by + 6],
        [romp[0] + 30 + trek, romp[1] - 62 + trek * 0.3],
      ];
      naTekenen = () => {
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
          const h = handen[1];
          g.fillStyle = HEX.KORAAL;
          g.beginPath();
          g.moveTo(h[0] + 16, h[1] - 8);
          g.lineTo(h[0] + 2, h[1] - 14);
          g.lineTo(h[0] + 4, h[1] + 2);
          g.closePath();
          g.fill();
          g.lineWidth = 3;
          g.strokeStyle = HEX.INK;
          g.stroke();
        }
      };
    } else {
      const bx = romp[0] - 58,
        by = romp[1] - 44,
        trek = span * 44;
      handen = [
        [bx, by],
        [bx + 14 + trek, by - 2],
      ];
      naTekenen = () => tekenBoog(g, bx - 4, by, 62, trek, o, lw, span > 0);
    }
  } else if (o.wapen === 'boog' && !rug) {
    naTekenen = () => {
      g.save();
      g.translate(handen[0][0] - 4, handen[0][1] - 10);
      g.rotate(0.25);
      tekenBoog(g, 0, 0, 46, 0, o, lw, false);
      g.restore();
    };
  } else if (o.wapen === 'zwaard' && (zwaai > 0 || !rug)) {
    const a = zwaai > 0 ? -2.3 + zwaai * 3.4 : -0.5; // zwaai van rechtsboven naar linksonder
    const hx = sch[1][0] + 26 * Math.cos(a * 0.6 - 0.3) + (zwaai > 0 ? 10 : 6),
      hy = sch[1][1] + 30 + 34 * Math.sin(a * 0.7);
    handen[1] = [hx, hy];
    naTekenen = () => {
      if (rug && zwaai > 0) {
        const u = zwaai,
          w = 6 + 16 * Math.sin(u * Math.PI); // van achteren: een veeg in de lucht voor je, waar de klap terechtkomt
        for (const [k, d] of [
          [HEX.INK, w + 2 * lw],
          [HEX.CREAM, w],
        ]) {
          g.strokeStyle = k;
          g.lineWidth = d;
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
      tekenKling(g, vul, ovaal, o, L);
      g.restore();
    };
    if (o.schild && !rug) handen[0] = [sch[0][0] - 16, sch[0][1] + 34 - (p.blok ? 26 : 0)];
  } else if (o.wapen === 'staf') {
    const hx = sch[1][0] + 22,
      hy = sch[1][1] + 30 - zwaai * 30 * (zwaai < 0.5 ? 2 * zwaai : 2 - 2 * zwaai) - (zwaai > 0 ? 24 : 0);
    handen[1] = [hx, hy];
    naTekenen = () => {
      g.save();
      g.translate(hx, hy);
      g.rotate(0.12 - (zwaai > 0 ? 0.5 * Math.sin(zwaai * Math.PI) : 0));
      vul(() => g.roundRect(-4, -92, 8, 150, 3), o.wapenKleur || '#8a5a3c');
      if (o.wapenGloed || zwaai > 0) {
        g.fillStyle = o.wapenGloed || HEX.ZON;
        g.beginPath();
        g.arc(0, -100, 20 + (zwaai > 0 ? 8 * Math.sin(zwaai * Math.PI) : 0), 0, TAU);
        g.fill();
      }
      tekenStafkop(g, vul, ovaal, o);
      g.restore();
    };
  }
  if (p.blok && o.schild && !rug) handen[0] = [sch[0][0] + 20, sch[0][1] + 20];
  if (p.wijs) handen[1] = [sch[1][0] + 52, sch[1][1] - 26];
  if (p.juich)
    handen = [
      [sch[0][0] - 34, sch[0][1] - 62 + 8 * Math.sin((p.adem || 0) * TAU * 3)],
      [sch[1][0] + 34, sch[1][1] - 62 - 8 * Math.sin((p.adem || 0) * TAU * 3)],
    ];
  if (p.pose === 'hang' || p.pose === 'duik')
    handen = [
      [sch[0][0] - 4, sch[0][1] - 74],
      [sch[1][0] + 4, sch[1][1] - 74],
    ]; // armen recht omhoog: aan een rand hangen, of gestrekt door de lucht
  if (p.pose === 'muur') {
    const i = p.reik > 0 ? 1 : 0;
    handen[i] = [sch[i][0] + (i ? 44 : -44), sch[i][1] - 34];
  } // één hand tegen de muur
  if (p.pose === 'stamp')
    handen = [
      [sch[0][0] - 30, sch[0][1] - 50],
      [sch[1][0] + 30, sch[1][1] - 50],
    ];
  if (p.pose === 'buk')
    handen = [
      [sch[0][0] - 8, sch[0][1] + 34],
      [sch[1][0] + 8, sch[1][1] + 34],
    ];
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1,
      h = handen[i];
    lijn(sch[i], [(sch[i][0] + h[0]) / 2 + s * 10, (sch[i][1] + h[1]) / 2 + 6], h, shirt, 16 * Math.min(1.15, breed));
    vul(ovaal(h[0], h[1], 11, 11), hand);
    if (o.schouder) {
      vul(ovaal(sch[i][0] + s * 3, sch[i][1] - 8, 20, 15, s * 0.3), o.schouder);
      if (o.schouderStijl === 'groot') {
        vul(ovaal(sch[i][0] + s * 6, sch[i][1] - 12, 25, 18, s * 0.3), o.schouder);
        for (const [dx, hh] of [
          [-4, 40],
          [12, 58],
        ])
          vul(
            () => {
              g.moveTo(sch[i][0] + s * dx - 8, sch[i][1] - 20);
              g.lineTo(sch[i][0] + s * (dx + 12), sch[i][1] - hh);
              g.lineTo(sch[i][0] + s * dx + 10, sch[i][1] - 20);
              g.closePath();
            },
            o.schouder2 || HEX.CREAM,
            3.5,
          );
      } else if (o.schouderStijl === 'stekel')
        vul(
          () => {
            g.moveTo(sch[i][0] + s * 2 - 7, sch[i][1] - 18);
            g.lineTo(sch[i][0] + s * 12, sch[i][1] - 42);
            g.lineTo(sch[i][0] + s * 2 + 9, sch[i][1] - 18);
            g.closePath();
          },
          o.schouder2 || HEX.CREAM,
          3.5,
        );
      else if (o.schouderStijl === 'rand') {
        g.strokeStyle = o.schouder2 || HEX.ZON;
        g.lineWidth = 3.5;
        g.beginPath();
        g.ellipse(sch[i][0] + s * 3, sch[i][1] - 8, 13, 9, s * 0.3, 0, TAU);
        g.stroke();
      }
    }
  }
  if (o.schild && !rug)
    (vul(ovaal(handen[0][0] - 6, handen[0][1], 26, 32), o.schild),
      ((g.fillStyle = o.schild2 || HEX.ZON),
      g.beginPath(),
      g.arc(handen[0][0] - 6, handen[0][1], 8, 0, TAU),
      g.fill(),
      (g.lineWidth = 3),
      g.stroke()));
  if (naTekenen) naTekenen();

  // hoofd
  const [kx, ky] = kop,
    helm = o.helm,
    hk = o.helmKleur || '#8d93a6',
    hk2 = o.helmKleur2 || HEX.ZON;
  if (helm === 'kap' && !rug) vul(ovaal(kx, ky - 2, 52, 57), hk); // kap achter het gezicht
  vul(ovaal(kx - 44, ky + 4, 9, 12), huid);
  vul(ovaal(kx + 44, ky + 4, 9, 12), huid); // oren
  if (o.oren === 'punt')
    for (const s of [-1, 1])
      vul(() => {
        g.moveTo(kx + s * 40, ky - 6);
        g.lineTo(kx + s * 66, ky - 22);
        g.lineTo(kx + s * 44, ky + 12);
        g.closePath();
      }, huid);
  vul(ovaal(kx, ky, 44, 50), huid);
  const haar = o.haar || HAAR.jan,
    stijl = o.haarStijl || 'buzz';
  // wat boven of achter de kop uitsteekt komt eerst, de haardos zelf valt er daarna overheen
  if (stijl === 'krullen')
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
      const a = Math.PI * (1.06 + i * 0.11),
        r = i % 2 ? 19 : 22;
      vul(ovaal(kx + Math.cos(a) * 46, ky - 6 + Math.sin(a) * 50, r, r), haar);
    }
  if (stijl === 'stekels')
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
  if (stijl === 'hanenkam')
    vul(() => {
      g.moveTo(kx - 13, ky - 40);
      for (let i = 0; i < 4; i++) {
        g.lineTo(kx - 10 + i * 7, ky - 86 + Math.abs(i - 1.5) * 8);
        g.lineTo(kx - 6 + i * 7, ky - 62);
      }
      g.lineTo(kx + 13, ky - 40);
      g.closePath();
    }, haar);
  g.save();
  g.beginPath();
  g.ellipse(kx, ky, 42, 48, 0, 0, TAU);
  g.clip();
  if (stijl === 'buzz') {
    // gemillimeterd: stippeltjes
    g.fillStyle = haar;
    for (let yy = -50; yy < (rug ? 44 : 0); yy += 5.5)
      for (let xx = -44; xx <= 44; xx += 5.5) {
        if (!rug && yy > -6 - 22 * Math.cos(((xx / 44) * Math.PI) / 2)) continue;
        if (rug && yy > 26 - 6 * Math.cos(((xx / 44) * Math.PI) / 2)) continue;
        g.beginPath();
        g.arc(kx + xx + (Math.round(yy / 5.5) % 2 ? 2.7 : 0), ky + yy, 2.3, 0, TAU);
        g.fill();
      }
  } else if (stijl === 'hanenkam') {
    g.fillStyle = haar;
    g.fillRect(kx - 11, ky - 56, 22, rug ? 96 : 28);
  } // een streep haar over het midden
  else if (stijl !== 'kaal') {
    g.fillStyle = haar;
    if (rug) g.fillRect(kx - 50, ky - 56, 100, stijl === 'lang' ? 120 : stijl === 'bob' ? 106 : 92);
    else {
      g.beginPath();
      g.moveTo(kx - 46, ky - 2);
      g.quadraticCurveTo(kx - 50, ky - 58, kx, ky - 56);
      g.quadraticCurveTo(kx + 50, ky - 58, kx + 46, ky - 2);
      g.quadraticCurveTo(kx + 30 + kijk * 6, ky - 30, kx + kijk * 8, ky - 30);
      g.quadraticCurveTo(kx - 30 + kijk * 6, ky - 30, kx - 46, ky - 2);
      g.fill();
    }
  }
  g.restore();
  if (!['kaal', 'buzz', 'hanenkam', 'krullen', 'stekels'].includes(stijl)) {
    g.lineWidth = lw;
    g.strokeStyle = HEX.INK;
    g.beginPath();
    g.ellipse(kx, ky, 44, 50, 0, Math.PI, TAU);
    g.stroke();
  }
  if (stijl === 'knot') vul(ovaal(kx + 2, ky - 60, 17, 15), haar);
  if (stijl === 'lang')
    for (const s of [-1, 1])
      vul(() => {
        g.moveTo(kx + s * 40, ky - 20);
        g.quadraticCurveTo(kx + s * 58, ky + 30, kx + s * 44, ky + 62);
        g.quadraticCurveTo(kx + s * 30, ky + 40, kx + s * 38, ky + 6);
        g.closePath();
      }, haar);
  if (stijl === 'bob')
    for (const s of [-1, 1])
      vul(() => {
        g.moveTo(kx + s * 40, ky - 22);
        g.quadraticCurveTo(kx + s * 62, ky + 10, kx + s * 50, ky + 38);
        g.quadraticCurveTo(kx + s * 34, ky + 40, kx + s * 38, ky + 4);
        g.closePath();
      }, haar);
  if (stijl === 'vlechten')
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) vul(ovaal(kx + s * (48 + i * 2), ky + 22 + i * 21, 10 - i, 13), haar);
      vul(ovaal(kx + s * 53, ky + 82, 6, 6), HEX.KORAAL);
    }
  if (stijl === 'kuif' && !rug)
    vul(() => {
      g.moveTo(kx - 26, ky - 40);
      g.quadraticCurveTo(kx - 20, ky - 82, kx + 22 + kijk * 6, ky - 74);
      g.quadraticCurveTo(kx + 46 + kijk * 6, ky - 66, kx + 30, ky - 40);
      g.quadraticCurveTo(kx, ky - 52, kx - 26, ky - 40);
      g.closePath();
    }, haar);
  if (stijl === 'staart' && rug)
    vul(() => {
      g.moveTo(kx - 8, ky + 30);
      g.quadraticCurveTo(kx - 20, ky + 80, kx + 4, ky + 96);
      g.quadraticCurveTo(kx + 18, ky + 70, kx + 8, ky + 30);
      g.closePath();
    }, haar);
  if (!rug) {
    const ox = kijk * 9;
    g.strokeStyle = HEX.INK;
    g.fillStyle = HEX.INK;
    g.lineWidth = 5;
    if (p.pijn) {
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(kx + s * 16 + ox - 6, ky - 10);
        g.lineTo(kx + s * 16 + ox + 6, ky - 2);
        g.moveTo(kx + s * 16 + ox + 6, ky - 10);
        g.lineTo(kx + s * 16 + ox - 6, ky - 2);
        g.stroke();
      }
    } else if (o.ogen === 'lach')
      for (const s of [-16, 16]) {
        g.beginPath();
        g.arc(kx + s + ox, ky - 2, 8, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
      }
    else
      for (const s of [-16, 16]) {
        g.beginPath();
        if ((p.adem || 0) > 0.96) g.fillRect(kx + s + ox - 6, ky - 6, 12, 3);
        else g.ellipse(kx + s + ox, ky - 6, 4.5, 5.5, 0, 0, TAU);
        g.fill();
        if (o.ogen === 'boos') {
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(kx + s + ox - Math.sign(s) * 9, ky - 20);
          g.lineTo(kx + s + ox + Math.sign(s) * 7, ky - 14);
          g.stroke();
        }
      }
    // mond
    const open = p.praat ? 4 + 5 * Math.abs(Math.sin((p.adem || 0) * TAU * 6)) : 0;
    g.beginPath();
    g.moveTo(kx - 18 + ox, ky + 20);
    g.quadraticCurveTo(kx + ox, ky + 36 + open + (o.ogen === 'boos' ? -22 : 0), kx + 18 + ox, ky + 20);
    g.closePath();
    g.fillStyle = HEX.CREAM;
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = HEX.INK;
    g.stroke();
    if (o.baard)
      vul(() => {
        g.moveTo(kx - 38, ky + 10);
        g.quadraticCurveTo(kx - 36, ky + 64, kx + ox, ky + (o.baard === 'lang' ? 96 : 66));
        g.quadraticCurveTo(kx + 36, ky + 64, kx + 38, ky + 10);
        g.quadraticCurveTo(kx + 20 + ox, ky + 30, kx + ox, ky + 16);
        g.quadraticCurveTo(kx - 20 + ox, ky + 30, kx - 38, ky + 10);
      }, o.baardKleur || haar);
    if (o.snor)
      vul(() => {
        g.moveTo(kx + ox, ky + 12);
        g.quadraticCurveTo(kx - 18 + ox, ky + 4, kx - 28 + ox, ky + 20);
        g.quadraticCurveTo(kx - 14 + ox, ky + 16, kx + ox, ky + 18);
        g.quadraticCurveTo(kx + 14 + ox, ky + 16, kx + 28 + ox, ky + 20);
        g.quadraticCurveTo(kx + 18 + ox, ky + 4, kx + ox, ky + 12);
      }, o.snorKleur || '#d9ae6c');
  }
  // hoofddeksels
  if (helm === 'kap') {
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
  } else if (helm === 'veer') {
    // jagershoed met veer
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
  } else if (helm === 'leer' || helm === 'helm' || helm === 'hoorn' || helm === 'vleugel') {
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
    if (helm === 'hoorn')
      for (const s of [-1, 1])
        vul(() => {
          g.moveTo(kx + s * 40, ky - 38);
          g.quadraticCurveTo(kx + s * 72, ky - 44, kx + s * 66, ky - 82);
          g.quadraticCurveTo(kx + s * 52, ky - 56, kx + s * 34, ky - 50);
          g.closePath();
        }, HEX.CREAM);
    if (helm === 'vleugel')
      for (const s of [-1, 1])
        vul(() => {
          g.moveTo(kx + s * 42, ky - 30);
          g.lineTo(kx + s * 78, ky - 70);
          g.lineTo(kx + s * 66, ky - 40);
          g.lineTo(kx + s * 80, ky - 34);
          g.lineTo(kx + s * 46, ky - 14);
          g.closePath();
        }, HEX.CREAM);
    if (helm === 'helm')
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
  } else if (helm === 'kroon') {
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
  } else if (helm === 'punthoed') {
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
  } else if (helm === 'emmer') {
    // een emmer op zijn kop, met het hengsel onder de kin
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
  } else if (helm === 'pan') {
    // een steelpan, de steel steekt opzij
    vul(() => g.roundRect(kx + 40, ky - 52, 56, 12, 5), '#3a3f4b');
    vul(() => {
      g.moveTo(kx - 50, ky - 20);
      g.quadraticCurveTo(kx - 52, ky - 70, kx - 34, ky - 70);
      g.lineTo(kx + 34, ky - 70);
      g.quadraticCurveTo(kx + 52, ky - 70, kx + 50, ky - 20);
      g.closePath();
    }, hk);
  } else if (helm === 'theemuts') {
    // gebreid, met strepen en een pompon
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
  } else if (helm === 'vergiet') {
    // een vergiet met gaatjes en twee oren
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
  } else if (helm === 'band') {
    g.strokeStyle = HEX.INK;
    g.lineWidth = 12 + lw;
    g.beginPath();
    g.arc(kx, ky, 45, Math.PI * 1.12, Math.PI * 1.88);
    g.stroke();
    g.strokeStyle = hk;
    g.lineWidth = 11;
    g.stroke();
  }
  if (helm && helm !== 'band') {
    // pracht: juweel voorop, pluim bovenop
    if (o.helmPluim && helm !== 'punthoed' && helm !== 'veer')
      vul(
        () => {
          g.moveTo(kx - 6, ky - 58);
          g.quadraticCurveTo(kx - 26, ky - 118, kx + 20, ky - 122);
          g.quadraticCurveTo(kx + 52, ky - 112, kx + 46, ky - 78);
          g.quadraticCurveTo(kx + 26, ky - 100, kx + 10, ky - 58);
          g.closePath();
        },
        o.helmPluim,
        4,
      );
    if (o.helmJuweel && !rug) {
      const jy = helm === 'punthoed' ? ky - 70 : ky - 46,
        jx = kx + kijk * 6;
      vul(
        () => {
          g.moveTo(jx, jy - 11);
          g.lineTo(jx + 9, jy);
          g.lineTo(jx, jy + 11);
          g.lineTo(jx - 9, jy);
          g.closePath();
        },
        o.helmJuweel,
        3,
      );
    }
    if (o.helmJuweel && helm === 'punthoed') {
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
    }
  }
  if (o.fonkel) {
    g.fillStyle = HEX.ZON;
    const ft = (p.adem || 0) * TAU;
    for (let i = 0; i < 4; i++) {
      const fx_ = 128 + [-88, 92, -70, 78][i],
        fy = [120, 90, 250, 220][i],
        gr = 5 + 4 * Math.sin(ft + i * 1.7);
      if (gr < 3) continue;
      g.beginPath();
      g.moveTo(fx_, fy - gr * 2);
      g.lineTo(fx_ + gr * 0.6, fy - gr * 0.6);
      g.lineTo(fx_ + gr * 2, fy);
      g.lineTo(fx_ + gr * 0.6, fy + gr * 0.6);
      g.lineTo(fx_, fy + gr * 2);
      g.lineTo(fx_ - gr * 0.6, fy + gr * 0.6);
      g.lineTo(fx_ - gr * 2, fy);
      g.lineTo(fx_ - gr * 0.6, fy - gr * 0.6);
      g.closePath();
      g.fill();
    }
  }
  if (p.uitroep) {
    g.font = '700 64px Fredoka, sans-serif';
    g.textAlign = 'center';
    g.lineWidth = 10;
    g.strokeStyle = HEX.INK;
    g.fillStyle = p.uitroep === '?' ? HEX.ZON : HEX.ZON;
    g.strokeText(p.uitroep, 128, 44);
    g.fillText(p.uitroep, 128, 44);
  }
  // ---- eigen trekjes, zodat dorpelingen er echt verschillend uitzien: buik, neus, bril, hoed en wat ze bij zich hebben
  if (o.buik && !rug) {
    vul(ovaal(romp[0], romp[1] + 14, 44 * breed * o.buik, 34), shirt);
  }
  if (!rug) {
    if (o.neus) vul(ovaal(kx + kijk * 9, ky + 4, 9 * o.neus, 11 * o.neus), o.neusKleur || tintHex(huid, 0.88), 3.5);
    if (o.wangen) {
      g.fillStyle = 'rgba(255,87,87,0.45)';
      for (const sx of [-26, 26]) {
        g.beginPath();
        g.arc(kx + sx + kijk * 6, ky + 12, 9, 0, TAU);
        g.fill();
      }
    }
    if (o.bril) {
      g.strokeStyle = HEX.INK;
      g.lineWidth = 4.5;
      for (const sx of [-17, 17]) {
        g.beginPath();
        g.arc(kx + sx + kijk * 8, ky - 6, 13, 0, TAU);
        g.fillStyle = 'rgba(255,254,251,0.55)';
        g.fill();
        g.stroke();
      }
      g.beginPath();
      g.moveTo(kx - 4 + kijk * 8, ky - 6);
      g.lineTo(kx + 4 + kijk * 8, ky - 6);
      g.stroke();
    }
  }
  if (o.hoed === 'koksmuts') {
    vul(() => g.roundRect(kx - 34, ky - 62, 68, 24, 6), HEX.CREAM);
    vul(ovaal(kx - 22, ky - 74, 22, 20), HEX.CREAM);
    vul(ovaal(kx + 22, ky - 74, 22, 20), HEX.CREAM);
    vul(ovaal(kx, ky - 84, 24, 22), HEX.CREAM);
  } else if (o.hoed === 'strohoed') {
    vul(ovaal(kx, ky - 40, 76, 16), '#f2c14e');
    vul(() => {
      g.moveTo(kx - 38, ky - 42);
      g.quadraticCurveTo(kx - 34, ky - 84, kx, ky - 84);
      g.quadraticCurveTo(kx + 34, ky - 84, kx + 38, ky - 42);
      g.closePath();
    }, '#f2c14e');
    vul(() => g.rect(kx - 37, ky - 52, 74, 9), HEX.KORAAL, 3);
  } else if (o.hoed === 'tulband') {
    vul(ovaal(kx, ky - 44, 54, 30), o.hoedKleur || HEX.CREAM);
    vul(ovaal(kx, ky - 60, 34, 20), o.hoedKleur || HEX.CREAM, 4);
    vul(ovaal(kx, ky - 46, 9, 11), HEX.ZON, 3);
  } else if (o.hoed === 'muts') {
    vul(() => {
      g.moveTo(kx - 48, ky - 26);
      g.quadraticCurveTo(kx - 46, ky - 86, kx, ky - 86);
      g.quadraticCurveTo(kx + 46, ky - 86, kx + 48, ky - 26);
      g.closePath();
    }, o.hoedKleur || HEX.KORAAL);
    vul(() => g.roundRect(kx - 52, ky - 36, 104, 16, 7), HEX.CREAM);
    vul(ovaal(kx, ky - 90, 13, 13), HEX.CREAM);
  } else if (o.hoed === 'hoge') {
    vul(ovaal(kx, ky - 44, 62, 12), HEX.INK, 0);
    vul(() => g.roundRect(kx - 36, ky - 104, 72, 62, 6), HEX.INK, 0);
    vul(() => g.rect(kx - 36, ky - 60, 72, 10), o.hoedKleur || HEX.KORAAL, 0);
  } else if (o.hoed === 'emmer') {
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
  } else if (o.hoed === 'bloem') {
    for (let a = 0; a < 5; a++)
      vul(ovaal(kx + 34 + Math.cos(a * 1.257) * 11, ky - 44 + Math.sin(a * 1.257) * 11, 8, 8), o.hoedKleur || HEX.BUBBLEGUM, 3);
    vul(ovaal(kx + 34, ky - 44, 6, 6), HEX.ZON, 3);
  }
  if (o.ding) {
    const hx = romp[0] + 54 * breed,
      hy = romp[1] + 34;
    g.save();
    g.translate(hx, hy);
    const steel = (lang, kl = '#8a5a3c', rot = 0.15) => {
      g.rotate(rot);
      vul(() => g.roundRect(-4, -lang, 8, lang + 26, 3), kl);
    };
    if (o.ding === 'hamer') {
      steel(64);
      vul(() => g.roundRect(-24, -82, 48, 26, 5), '#8d93a6');
    } else if (o.ding === 'houweel') {
      steel(84);
      vul(() => {
        g.moveTo(-40, -70);
        g.quadraticCurveTo(0, -104, 40, -70);
        g.quadraticCurveTo(0, -88, -40, -70);
      }, '#c9d2e3');
    } else if (o.ding === 'hooivork') {
      steel(96, '#8a5a3c', 0.05);
      for (const a of [-14, 0, 14]) vul(() => g.roundRect(a - 3, -128, 6, 36, 2), '#c9d2e3', 3);
      vul(() => g.roundRect(-18, -98, 36, 6, 2), '#c9d2e3', 3);
    } else if (o.ding === 'pollepel') {
      steel(56, '#b8935f', 0.3);
      vul(ovaal(0, -64, 14, 18), '#b8935f');
    } else if (o.ding === 'bezem') {
      steel(92, '#b8935f', -0.1);
      vul(() => {
        g.moveTo(-18, 26);
        g.lineTo(18, 26);
        g.lineTo(12, -2);
        g.lineTo(-12, -2);
        g.closePath();
      }, HEX.ZON);
    } else if (o.ding === 'hengel') {
      g.rotate(0.5);
      vul(() => g.roundRect(-3, -130, 6, 150, 3), '#8a5a3c');
      g.strokeStyle = HEX.INK;
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(0, -130);
      g.lineTo(26, -70);
      g.stroke();
      vul(ovaal(26, -64, 6, 8), HEX.KORAAL, 3);
    } else if (o.ding === 'boek') {
      g.rotate(-0.15);
      vul(() => g.roundRect(-20, -22, 40, 50, 4), o.dingKleur || HEX.BLAUW);
      vul(() => g.rect(-14, -14, 28, 6), HEX.CREAM, 0);
    } else if (o.ding === 'mand') {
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
    } else if (o.ding === 'luit') {
      g.rotate(-0.6);
      vul(ovaal(0, 14, 22, 28), '#b8935f');
      vul(() => g.roundRect(-5, -60, 10, 60, 3), '#8a5a3c');
      vul(ovaal(0, 12, 7, 7), HEX.INK, 0);
    } else if (o.ding === 'kip') {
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
    } else if (o.ding === 'houtzwaard') {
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
    } else if (o.ding === 'kijker') {
      g.rotate(-1.1);
      vul(() => g.roundRect(-9, -62, 18, 40, 4), '#8a5a3c');
      vul(() => g.roundRect(-12, -24, 24, 34, 4), '#b8935f');
      vul(() => g.roundRect(-13, -70, 26, 10, 3), HEX.ZON, 4);
    } else if (o.ding === 'kroes') {
      vul(() => g.roundRect(-18, -22, 36, 44, 5), '#b8935f');
      vul(() => g.roundRect(-20, -34, 40, 16, 7), HEX.CREAM, 4);
      g.strokeStyle = HEX.INK;
      g.lineWidth = lw;
      g.beginPath();
      g.arc(20, 0, 13, -1.2, 1.2);
      g.stroke();
    } else if (o.ding === 'vlag') {
      steel(110, '#8a5a3c', 0);
      vul(() => {
        g.moveTo(4, -110);
        g.lineTo(56, -96);
        g.lineTo(4, -80);
        g.closePath();
      }, o.dingKleur || HEX.KORAAL);
    } else if (o.ding === 'zak') {
      vul(ovaal(0, 14, 26, 28), '#d9cfae');
      vul(() => g.roundRect(-10, -22, 20, 12, 4), '#d9cfae');
      g.fillStyle = HEX.INK;
      g.font = '700 26px sans-serif';
      g.textAlign = 'center';
      g.fillText('?', 0, 24);
    }
    g.restore();
  }
  g.restore();
}
// de kling van een zwaard, in het stelsel van de hand (de punt wijst omhoog, L = lengte). o.wapenVorm kiest de vorm
function tekenKling(g, vul, ovaal, o, L) {
  const kl = o.wapenKleur || '#c9d2e3',
    kl2 = o.wapenKleur2 || HEX.ZON,
    vorm = o.wapenVorm,
    greep = () => vul(() => g.roundRect(-4, -4, 8, 18, 3), '#6b4a32', 3),
    stang = () => vul(() => g.roundRect(-18, -12, 36, 9, 3), kl2, 3);
  if (vorm === 'stokbrood') {
    vul(() => g.roundRect(-10, -L - 4, 20, L + 14, 10), '#e0b06a');
    g.strokeStyle = '#a8763a';
    g.lineWidth = 3;
    for (let y = -L + 14; y < -6; y += 16) {
      g.beginPath();
      g.moveTo(-6, y + 6);
      g.lineTo(6, y - 4);
      g.stroke();
    }
    return;
  }
  if (vorm === 'makreel') {
    vul(() => {
      g.moveTo(0, -10);
      g.lineTo(-13, 8);
      g.lineTo(13, 8);
      g.closePath();
    }, '#7f95ad');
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
    return;
  }
  if (vorm === 'koekenpan') {
    vul(() => g.roundRect(-4, -L + 40, 8, L - 26, 3), '#3a3f4b');
    vul(ovaal(0, -L + 22, 24, 24), '#3a3f4b');
    vul(ovaal(0, -L + 22, 15, 15), '#5a606e', 3);
    return;
  }
  if (vorm === 'pollepel') {
    vul(() => g.roundRect(-4, -L + 26, 8, L - 12, 3), '#b98a55');
    vul(ovaal(0, -L + 12, 13, 17), '#b98a55');
    vul(ovaal(0, -L + 12, 7, 10), '#8a6238', 3);
    return;
  }
  if (vorm === 'breed')
    vul(() => {
      g.moveTo(-11, -8);
      g.lineTo(-12, -L + 8);
      g.lineTo(-6, -L);
      g.lineTo(6, -L);
      g.lineTo(12, -L + 8);
      g.lineTo(11, -8);
      g.closePath();
    }, kl);
  else if (vorm === 'krom')
    vul(() => {
      g.moveTo(-6, -8);
      g.quadraticCurveTo(-10, -L * 0.6, 12, -L);
      g.quadraticCurveTo(16, -L * 0.5, 8, -8);
      g.closePath();
    }, kl);
  else if (vorm === 'zaag')
    vul(() => {
      g.moveTo(-7, -8);
      g.lineTo(-7, -L + 12);
      g.lineTo(0, -L);
      for (let y = -L + 12; y < -14; y += 12) {
        g.lineTo(11, y);
        g.lineTo(5, y + 7);
      }
      g.lineTo(7, -8);
      g.closePath();
    }, kl);
  else
    vul(() => {
      g.moveTo(-7, -8);
      g.lineTo(-7, -L + 12);
      g.lineTo(0, -L);
      g.lineTo(7, -L + 12);
      g.lineTo(7, -8);
      g.closePath();
    }, kl);
  stang();
  greep();
}
// de kop van een staf, op (0, -100) boven de hand
function tekenStafkop(g, vul, ovaal, o) {
  const kl2 = o.wapenKleur2 || HEX.BLAUW,
    vorm = o.wapenVorm,
    y = -100;
  if (vorm === 'ster')
    vul(
      () => {
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 7 : 17,
            a = (i / 10) * TAU - Math.PI / 2;
          g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, y + Math.sin(a) * r);
        }
        g.closePath();
      },
      kl2,
      4,
    );
  else if (vorm === 'maan')
    vul(
      () => {
        g.arc(0, y, 16, Math.PI * 0.3, Math.PI * 1.7);
        g.quadraticCurveTo(-4, y, 9.4, y + 12.9);
        g.closePath();
      },
      kl2,
      4,
    );
  else if (vorm === 'kristal')
    vul(
      () => {
        g.moveTo(0, y - 22);
        g.lineTo(11, y - 4);
        g.lineTo(0, y + 14);
        g.lineTo(-11, y - 4);
        g.closePath();
      },
      kl2,
      4,
    );
  else if (vorm === 'bezem') {
    vul(() => {
      g.moveTo(-7, y + 14);
      g.lineTo(-20, y - 26);
      g.lineTo(20, y - 26);
      g.lineTo(7, y + 14);
      g.closePath();
    }, '#e8c15a');
    g.strokeStyle = HEX.INK;
    g.lineWidth = 2.5;
    for (const x of [-8, 0, 8]) {
      g.beginPath();
      g.moveTo(x * 0.5, y + 8);
      g.lineTo(x * 1.3, y - 22);
      g.stroke();
    }
    vul(() => g.roundRect(-9, y + 8, 18, 8, 3), HEX.KORAAL, 3);
  } else if (vorm === 'ontstopper')
    vul(() => {
      g.moveTo(-20, y + 6);
      g.quadraticCurveTo(-18, y - 22, 0, y - 22);
      g.quadraticCurveTo(18, y - 22, 20, y + 6);
      g.closePath();
    }, '#d94b3a');
  else if (vorm === 'lolly') {
    vul(ovaal(0, y, 20, 20), HEX.CREAM);
    g.strokeStyle = HEX.BUBBLEGUM || '#ff8ac4';
    g.lineWidth = 5;
    g.beginPath();
    for (let a = 0; a < 14; a += 0.25) {
      const r = a * 1.25;
      g[a ? 'lineTo' : 'moveTo'](Math.cos(a) * r, y + Math.sin(a) * r);
    }
    g.stroke();
  } else if (vorm === 'vork') {
    for (const x of [-12, 0, 12]) vul(() => g.roundRect(x - 3, y - 26, 6, 34, 2), '#c9d2e3', 3);
    vul(() => g.roundRect(-16, y + 4, 32, 7, 3), '#c9d2e3', 3);
  } else vul(ovaal(0, y, 12, 12), kl2);
}
function tekenBoog(g, x, y, r, trek, o, lw, pijl) {
  const vorm = o.wapenVorm,
    kl = vorm === 'banaan' ? '#ffd84a' : vorm === 'kleerhanger' ? '#c9d2e3' : o.wapenKleur || '#8a5a3c',
    dik = vorm === 'banaan' ? 17 : vorm === 'kleerhanger' ? 5 : vorm === 'lang' ? 7 : 9;
  if (vorm === 'lang') r *= 1.18;
  if (o.wapenGloed) {
    g.strokeStyle = o.wapenGloed;
    g.lineWidth = 20;
    g.beginPath();
    g.arc(x + r * 0.55, y, r, Math.PI * 0.68, Math.PI * 1.32);
    g.stroke();
  }
  for (const [k, w] of [
    [HEX.INK, dik + 2 * lw * 0.8],
    [kl, dik],
  ]) {
    g.strokeStyle = k;
    g.lineWidth = w;
    g.beginPath();
    if (vorm === 'kleerhanger') {
      const tx = x + r * 0.55 + r * Math.cos(Math.PI * 0.68),
        ty = r * Math.sin(Math.PI * 0.68);
      g.moveTo(tx, y + ty);
      g.lineTo(x - r * 0.42, y);
      g.lineTo(tx, y - ty);
      g.moveTo(x - r * 0.42, y);
      g.arc(x - r * 0.42 - 9, y, 9, 0, Math.PI * 1.4, true);
    } else {
      g.arc(x + r * 0.55, y, r, Math.PI * 0.68, Math.PI * 1.32);
      if (vorm === 'recurve')
        for (const s of [-1, 1]) {
          const tx = x + r * 0.55 + r * Math.cos(Math.PI * 0.68),
            ty = y + s * r * Math.sin(Math.PI * 0.68);
          g.moveTo(tx, ty);
          g.quadraticCurveTo(tx + 4, ty + s * 12, tx - 12, ty + s * 16);
        }
    }
    g.stroke();
  }
  if (vorm === 'banaan') {
    g.fillStyle = '#5a4632';
    for (const s of [-1, 1]) {
      g.beginPath();
      g.arc(x + r * 0.55 + r * Math.cos(Math.PI * 0.68), y + s * r * Math.sin(Math.PI * 0.68), 5, 0, TAU);
      g.fill();
    }
  }
  if (vorm === 'harp') {
    g.strokeStyle = o.wapenKleur2 || HEX.CREAM;
    g.lineWidth = 2;
    for (const d of [-0.5, -0.25, 0.25, 0.5]) {
      g.beginPath();
      g.moveTo(x + r * 0.55 + r * Math.cos(Math.PI * 0.68), y + d * r);
      g.lineTo(x - r * 0.4 + Math.abs(d) * r * 0.25, y + d * r);
      g.stroke();
    }
  }
  const top = [x + r * 0.55 + r * Math.cos(Math.PI * 0.68), y + r * Math.sin(Math.PI * 0.68)],
    bot = [top[0], y - r * Math.sin(Math.PI * 0.68)];
  g.strokeStyle = o.wapenKleur2 || HEX.CREAM;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(top[0], top[1]);
  g.lineTo(x + 16 + trek, y);
  g.lineTo(bot[0], bot[1]);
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
    g.moveTo(x - 44, y);
    g.lineTo(x - 28, y - 8);
    g.lineTo(x - 28, y + 8);
    g.closePath();
    g.fill();
    g.lineWidth = 3;
    g.stroke();
  }
}

// ------------------------------------------------------------------ Botto: een robotje met zijn eigen gezicht en het wapen van zijn klasse
// Ontwerpmaat 320 x 320, voeten op y = 287.
// s: { loop (0..1 of -1), adem, rug, kijk (-1..1), tover (0..1), pijn, neer, dans, blij, praat, lucht, lw, hoed, wapen: klasse van Botto of niets }
export function tekenBotto(g, s) {
  const lw = s.lw ?? 5,
    loopt = s.loop >= 0,
    f = loopt ? s.loop * TAU : 0,
    adem = Math.sin((s.adem || 0) * TAU),
    rug = !!s.rug;
  const kijk = klem(s.kijk || 0, -1, 1) * (rug ? -1 : 1),
    tv = s.tover || 0,
    dans = s.dans ? (s.adem || 0) * TAU * 4 : 0;
  g.save();
  g.lineCap = g.lineJoin = 'round';
  if (s.neer) {
    g.translate(160, 287);
    g.rotate(1.5);
    g.translate(-190, -262);
  }
  const bob =
    (loopt ? -5 * Math.abs(Math.sin(f)) : adem * 2) -
    (s.dans ? 10 * Math.abs(Math.sin(dans)) : 0) -
    tv * 6 * Math.sin(tv * Math.PI);
  const cx = 160 + kijk * 4 + (s.dans ? Math.sin(dans) * 8 : 0),
    ly = 206 + bob,
    ky = 112 + bob * 1.2 + (s.pijn ? 6 : 0);
  const vul = (pad, kl, dik = lw) => {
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
  const lid = (pts, kl = HEX.KORAAL, dik = 11) => {
    for (const [k, w] of [
      [HEX.INK, dik + 2 * lw],
      [kl, dik],
    ]) {
      g.strokeStyle = k;
      g.lineWidth = w;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    }
  };
  if (tv > 0) {
    g.strokeStyle = HEX.ZON;
    g.lineWidth = 9;
    g.beginPath();
    g.ellipse(cx, ky - 78, 46, 12, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = HEX.INK;
    g.lineWidth = 2.5;
    g.beginPath();
    g.ellipse(cx, ky - 78, 51, 16, 0, 0, TAU);
    g.stroke();
  }
  // benen en voeten
  for (let i = 0; i < 2; i++) {
    const k = i ? 1 : -1,
      til = loopt
        ? Math.max(0, Math.sin(f + i * Math.PI)) * 16
        : s.dans
          ? Math.max(0, Math.sin(dans + i * Math.PI)) * 18
          : s.lucht
            ? 12 + i * 6
            : 0;
    const v = [cx + k * 22, 278 - til];
    lid([[cx + k * 16, ly + 30], [cx + k * 20, (ly + 30 + v[1]) / 2 + 2], v]);
    vul(() => g.roundRect(v[0] - 14 + k * 3, v[1] - 9, 28, 18, 6), HEX.CREAM);
  }
  // armen (de rechter houdt het wapen van zijn klasse vast; zonder klasse heeft hij niets)
  const sch = [
    [cx - 38, ly - 22],
    [cx + 38, ly - 22],
  ];
  let handen = [
    [sch[0][0] - 20, sch[0][1] + 44 + (loopt ? Math.sin(f) * 10 : adem * 2)],
    [sch[1][0] + 24, sch[1][1] + 30],
  ];
  if (tv > 0)
    handen = [
      [sch[0][0] - 30, sch[0][1] - 40 * Math.sin(tv * Math.PI)],
      [sch[1][0] + 26, sch[1][1] - 10 - 34 * Math.sin(tv * Math.PI)],
    ];
  if (s.dans)
    handen = [
      [sch[0][0] - 34, sch[0][1] - 30 + 30 * Math.sin(dans)],
      [sch[1][0] + 34, sch[1][1] - 30 - 30 * Math.sin(dans)],
    ];
  if (s.wijs) handen[0] = [sch[0][0] - 50, sch[0][1] - 20];
  const staf = () => {
    const [hx, hy] = handen[1];
    for (const [k, w] of [
      [HEX.INK, 8 + 2 * lw * 0.8],
      ['#8a5a3c', 8],
    ]) {
      g.strokeStyle = k;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(hx + 3, hy + 64);
      g.lineTo(hx - 3, hy - 96);
      g.stroke();
    }
    const gx = hx - 4,
      gy = hy - 108;
    if (tv > 0) {
      g.fillStyle = HEX.ZON;
      g.beginPath();
      g.arc(gx, gy, 24 + 12 * Math.sin(tv * Math.PI), 0, TAU);
      g.fill();
    }
    vul(
      () => {
        for (let i = 0; i < 8; i++) {
          const a = (i * TAU) / 8,
            r = i % 2 ? 11 : 19;
          i ? g.lineTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r) : g.moveTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r);
        }
        g.closePath();
      },
      tv > 0 ? HEX.CREAM : HEX.ZON,
      4,
    );
  };
  const schild = () => {
    const [hx, hy] = handen[1]; // wachter: een rond schild
    vul(() => g.arc(hx + 8, hy + 2, 40, 0, TAU), HEX.BLAUW);
    vul(() => g.arc(hx + 8, hy + 2, 26, 0, TAU), HEX.CREAM, 4);
    vul(() => g.arc(hx + 8, hy + 2, 10, 0, TAU), tv > 0 ? HEX.CREAM : HEX.ZON, 4);
  };
  const kanon = () => {
    const [hx, hy] = handen[1]; // kanonnier: een dikke loop om zijn arm
    vul(() => g.roundRect(hx - 20, hy - 50, 46, 70, 12), '#5d6b7a');
    vul(() => g.roundRect(hx - 24, hy - 62, 54, 18, 7), '#8d93a6', 4);
    vul(() => g.roundRect(hx - 20, hy - 8, 46, 12, 4), HEX.KORAAL, 3);
    if (tv > 0) {
      g.fillStyle = HEX.ZON;
      g.beginPath();
      g.arc(hx + 3, hy - 70, 12 + 14 * Math.sin(tv * Math.PI), 0, TAU);
      g.fill();
    }
  };
  const sleutel = () => {
    const [hx, hy] = handen[1]; // knutselaar: een grote moersleutel
    for (const [k, w] of [
      [HEX.INK, 12 + 2 * lw * 0.8],
      ['#8d93a6', 12],
    ]) {
      g.strokeStyle = k;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(hx + 2, hy + 30);
      g.lineTo(hx - 2, hy - 62);
      g.stroke();
    }
    vul(
      () => {
        g.arc(hx - 3, hy - 78, 22, Math.PI * 1.75, Math.PI * 1.25);
        g.lineTo(hx - 3, hy - 76);
        g.closePath();
      },
      tv > 0 ? HEX.ZON : '#8d93a6',
    );
  };
  const wapen = () => {
    if (s.neer) return;
    ({ priester: staf, wachter: schild, kanonnier: kanon, knutselaar: sleutel })[s.wapen]?.();
  };
  if (rug) wapen();
  lid([sch[0], [(sch[0][0] + handen[0][0]) / 2 - 6, (sch[0][1] + handen[0][1]) / 2 + 4], handen[0]]);
  vul(() => g.roundRect(handen[0][0] - 12, handen[0][1] - 12, 24, 24, 6), HEX.CREAM);
  // lijf
  vul(() => g.roundRect(cx - 38, ly - 40, 76, 76, 20), HEX.CREAM);
  if (rug) {
    vul(() => g.roundRect(cx - 20, ly - 26, 40, 46, 8), HEX.KORAAL, 4);
    g.strokeStyle = HEX.INK;
    g.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(cx - 11, ly - 14 + i * 11);
      g.lineTo(cx + 11, ly - 14 + i * 11);
      g.stroke();
    }
  } else if (s.wapen !== 'priester')
    vul(() => g.arc(cx + kijk * 5, ly - 4, 11, 0, TAU), s.wapen ? HEX.ZON : HEX.BLAUW, 3); // een lampje op zijn borst
  else {
    // priesterstola met een zonnetje
    g.save();
    g.beginPath();
    g.roundRect(cx - 38, ly - 40, 76, 76, 20);
    g.clip();
    g.fillStyle = HEX.BLAUW;
    g.fillRect(cx - 15 + kijk * 5, ly - 40, 30, 76);
    g.restore();
    g.lineWidth = 3;
    g.strokeStyle = HEX.INK;
    g.beginPath();
    g.moveTo(cx - 15 + kijk * 5, ly - 38);
    g.lineTo(cx - 15 + kijk * 5, ly + 34);
    g.moveTo(cx + 15 + kijk * 5, ly - 38);
    g.lineTo(cx + 15 + kijk * 5, ly + 34);
    g.stroke();
    vul(() => g.arc(cx + kijk * 5, ly - 4, 9, 0, TAU), HEX.ZON, 3);
  }
  lid([sch[1], [(sch[1][0] + handen[1][0]) / 2 + 6, (sch[1][1] + handen[1][1]) / 2 + 4], handen[1]]);
  if (!rug) wapen();
  vul(() => g.roundRect(handen[1][0] - 12, handen[1][1] - 12, 24, 24, 6), HEX.CREAM);
  // hoofd: antenne, boutjes, scherm met zijn gezicht
  const hx = cx + kijk * 6,
    knik = s.pijn ? 0.12 : s.dans ? Math.sin(dans) * 0.12 : kijk * 0.04;
  g.save();
  g.translate(hx, ky);
  g.rotate(knik);
  g.strokeStyle = HEX.INK;
  g.lineWidth = 6 + lw;
  g.beginPath();
  g.moveTo(0, -56);
  g.lineTo(4, -78);
  g.stroke();
  g.strokeStyle = HEX.CREAM;
  g.lineWidth = 5;
  g.stroke();
  vul(() => g.arc(5, -84, 9 + (tv > 0 ? 4 : 0), 0, TAU), tv > 0 ? HEX.CREAM : HEX.ZON, 4);
  for (const k of [-1, 1]) vul(() => g.roundRect(k * 62 - 9, -14, 18, 30, 6), HEX.BLAUW, 4);
  vul(() => g.roundRect(-60, -56, 120, 106, 30), HEX.CREAM);
  if (rug) {
    g.strokeStyle = HEX.INK;
    g.lineWidth = 3.5;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(-26, -22 + i * 16);
      g.lineTo(26, -22 + i * 16);
      g.stroke();
    }
    vul(() => g.arc(34, 30, 6, 0, TAU), HEX.KORAAL, 3);
  } else {
    const ox = kijk * 7;
    vul(() => g.roundRect(-50 + ox * 0.4, -46, 100, 86, 22), HEX.KORAAL, 3.5);
    g.strokeStyle = g.fillStyle = HEX.CREAM;
    g.lineWidth = 4;
    g.lineJoin = 'round';
    for (const k of [-1, 1]) {
      const ex = k * 22 + ox,
        ey = -18;
      if (s.pijn || s.neer) {
        g.beginPath();
        g.moveTo(ex - 9, ey - 9);
        g.lineTo(ex + 9, ey + 9);
        g.moveTo(ex + 9, ey - 9);
        g.lineTo(ex - 9, ey + 9);
        g.stroke();
        continue;
      }
      if ((s.adem || 0) > 0.95) {
        g.fillRect(ex - 13, ey - 2, 26, 4);
        continue;
      }
      g.strokeRect(ex - 13, ey - 13, 26, 26);
      if (s.blij || tv > 0 || s.dans) {
        g.beginPath();
        g.moveTo(ex - 7, ey + 3);
        g.lineTo(ex, ey - 5);
        g.lineTo(ex + 7, ey + 3);
        g.stroke();
      } else g.fillRect(ex - 4.5 + kijk * 4, ey - 4.5, 9, 9);
    }
    // mond: een blokgolf
    g.lineWidth = 4;
    g.beginPath();
    const open = s.praat ? 5 + 5 * Math.sin((s.adem || 0) * TAU * 7) : 0,
      y0 = 14,
      y1 = 28 + open,
      mx = [-32, -19, -19, -6, -6, 7, 7, 20, 20, 33];
    if (s.blij || tv > 0 || s.dans) {
      g.moveTo(-28 + ox, 12);
      g.lineTo(-16 + ox, 26);
      g.lineTo(16 + ox, 26);
      g.lineTo(28 + ox, 12);
    } else
      mx.forEach((x, i) => {
        const y = [y0, y0, y1, y1][i % 4];
        i ? g.lineTo(x + ox, y) : g.moveTo(x + ox, y);
      });
    g.stroke();
  }
  g.restore();
  if (s.hoed) {
    /* (hoedjes komen later) */
  }
  g.restore();
}
export const bottoHouding = s => s;

// ------------------------------------------------------------------ vaste uiterlijken
export const JAN = { huid: HUID.jan, haar: HAAR.jan, haarStijl: 'buzz', snor: true, shirt: '#1f3570', broek: '#22222c' };
export const JAIMY = {
  huid: HUID.jaimy,
  haar: HAAR.zwart,
  haarStijl: 'knot',
  ogen: 'lach',
  baard: 'kort',
  baardKleur: HAAR.zwart,
  shirt: '#7a4fc4',
  broek: HEX.INK,
};
export { HAAR };
