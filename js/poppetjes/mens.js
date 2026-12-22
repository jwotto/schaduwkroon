// Een mens tekenen: de speler, dorpelingen en portretten. Van achter naar voren, stap voor stap.
// Kapsels, helmen, hoeden, wat iemand vasthoudt en schouderstukken staan los in js/inhoud/uiterlijk/, wapens in js/inhoud/wapens.js.
import { WAPENS } from '../inhoud/wapens.js';
import { HAARSTIJLEN } from '../inhoud/uiterlijk/haar.js';
import { HELMEN, HOEDEN } from '../inhoud/uiterlijk/hoofddeksels.js';
import { DINGEN } from '../inhoud/uiterlijk/dingen.js';
import { BORST, HANDEN, BENEN, VOETEN, SCHILDEN } from '../inhoud/vormen/kleding.js';
import { SCHOUDERS } from '../inhoud/uiterlijk/schouders.js';
import { HAAR, HUID } from '../inhoud/uiterlijk/kleuren.js';
import { HEX, TAU, klem, tintHex } from '../basis.js';

function capeVoor(d) {
  const { g, o, vul, rug, kijk, loopt, f, breed, romp } = d;
  // cape achter het lijf (van voren zie je alleen de randen)
  if (o.cape)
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
}
function kokerVoor(d) {
  const { g, o, vul, rug, romp } = d;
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
}
function benen(d) {
  const { g, o, vul, lijn, kijk, loopt, f, breed, lean, spr, zak, romp, broek, schoen } = d;
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1,
      til = loopt ? Math.max(0, Math.sin(f + i * Math.PI)) : 0;
    const v = [
      128 + s * 22 * breed + lean * 0.3 + (loopt ? kijk * Math.cos(f + i * Math.PI) * 16 : 0),
      300 - til * 22 - spr * (24 + i * 8),
    ];
    const heup = [romp[0] + s * 17 * breed, romp[1] + 40];
    lijn(
      heup,
      [(heup[0] + v[0]) / 2 + s * (4 + til * 8 + spr * 12 + zak * 30), (heup[1] + v[1]) / 2 - 4],
      [v[0], v[1] - 8],
      broek,
      24 * breed,
    );
    BENEN[o.broekVorm]?.teken(d, v[0], v[1], s, broek, o.broek2 || HEX.CREAM);
    const voet = VOETEN[o.schoenVorm];
    if (voet) voet.teken(d, v[0] + s * 3 + kijk * 4, v[1], s, schoen, o.schoen2 || HEX.ZON);
    else vul(() => g.roundRect(v[0] - 17 + s * 3 + kijk * 4, v[1] - 12, 34, 18, 7), schoen);
  }
}
function lijf(d) {
  const { g, o, vul, rug, kijk, breed, romp, shirt, shirt2 } = d;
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
  BORST[o.shirtVorm]?.teken(d, shirt, shirt2);
  if (o.schort && !rug) vul(() => g.roundRect(romp[0] - 26, romp[1] - 16, 52, 68, 8), o.schort);
}
// van achteren: cape, koker, schild of zwaard op de rug
function rugkant(d) {
  const { g, o, p, vul, ovaal, kijk, loopt, f, adem, breed, romp } = d;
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
  WAPENS[o.wapen]?.opRug?.(d);
}
// waar de handen hangen als je niets doet
function handenRust(d) {
  const { loopt, f, adem, breed, spr, romp } = d;
  const sch = (d.sch = [
    [romp[0] - 36 * breed, romp[1] - 34],
    [romp[0] + 36 * breed, romp[1] - 34],
  ]);
  d.handen = [
    [sch[0][0] - 10, sch[0][1] + 62 + (loopt ? Math.sin(f + Math.PI) * 12 : adem)],
    [sch[1][0] + 10, sch[1][1] + 62 + (loopt ? Math.sin(f) * 12 : adem)],
  ];
  if (spr)
    d.handen = [
      [sch[0][0] - 30, sch[0][1] + 20 - spr * 40],
      [sch[1][0] + 30, sch[1][1] + 20 - spr * 40],
    ];
}
// de houding gaat voor: verdedigen, wijzen, juichen, hangen
function handenHouding(d) {
  const { o, p, rug, sch } = d;
  if (p.blok && o.schild && !rug) d.handen[0] = [sch[0][0] + 20, sch[0][1] + 20];
  if (p.wijs) d.handen[1] = [sch[1][0] + 52, sch[1][1] - 26];
  if (p.juich)
    d.handen = [
      [sch[0][0] - 34, sch[0][1] - 62 + 8 * Math.sin((p.adem || 0) * TAU * 3)],
      [sch[1][0] + 34, sch[1][1] - 62 - 8 * Math.sin((p.adem || 0) * TAU * 3)],
    ];
  if (p.pose === 'hang' || p.pose === 'duik')
    d.handen = [
      [sch[0][0] - 4, sch[0][1] - 74],
      [sch[1][0] + 4, sch[1][1] - 74],
    ]; // armen recht omhoog: aan een rand hangen, of gestrekt door de lucht
  if (p.pose === 'muur') {
    const i = p.reik > 0 ? 1 : 0;
    d.handen[i] = [sch[i][0] + (i ? 44 : -44), sch[i][1] - 34];
  } // één hand tegen de muur
  if (p.pose === 'stamp')
    d.handen = [
      [sch[0][0] - 30, sch[0][1] - 50],
      [sch[1][0] + 30, sch[1][1] - 50],
    ];
  if (p.pose === 'buk')
    d.handen = [
      [sch[0][0] - 8, sch[0][1] + 34],
      [sch[1][0] + 8, sch[1][1] + 34],
    ];
}
function armen(d) {
  const { o, vul, ovaal, lijn, breed, shirt, hand, sch, handen } = d;
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1,
      h = handen[i];
    lijn(sch[i], [(sch[i][0] + h[0]) / 2 + s * 10, (sch[i][1] + h[1]) / 2 + 6], h, shirt, 16 * Math.min(1.15, breed));
    vul(ovaal(h[0], h[1], 11, 11), hand);
    HANDEN[o.handVorm]?.teken(d, h[0], h[1], s, hand, o.hand2 || HEX.CREAM);
    if (o.schouder) {
      vul(ovaal(sch[i][0] + s * 3, sch[i][1] - 8, 20, 15, s * 0.3), o.schouder);
      SCHOUDERS[o.schouderStijl]?.teken(d, sch[i][0], sch[i][1], s);
    }
  }
}
function schildVoor(d) {
  const { g, o, vul, ovaal, rug, handen } = d;
  if (!o.schild || rug) return;
  const [x, y] = handen[0];
  if (SCHILDEN[o.schildVorm]?.teken) return SCHILDEN[o.schildVorm].teken(d, x - 6, y, o.schild, o.schild2 || HEX.ZON);
  vul(ovaal(x - 6, y, 26, 32), o.schild);
  g.fillStyle = o.schild2 || HEX.ZON;
  g.beginPath();
  g.arc(x - 6, y, 8, 0, TAU);
  g.fill();
  g.lineWidth = 3;
  g.stroke();
}
// oren en kop
function kaleKop(d) {
  const { g, o, vul, ovaal, huid, kx, ky } = d;
  HELMEN[o.helm]?.achter?.(d);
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
}
function haardos(d) {
  const { g, o, lw, rug, kijk, kx, ky, haar } = d;
  const stijl = HAARSTIJLEN[o.haarStijl || 'buzz'] || HAARSTIJLEN.kort;
  stijl.achter?.(d);
  g.save();
  g.beginPath();
  g.ellipse(kx, ky, 42, 48, 0, 0, TAU);
  g.clip();
  if (stijl.haardos) stijl.haardos(d);
  else if (stijl.haardos !== false) {
    g.fillStyle = haar;
    if (rug) g.fillRect(kx - 50, ky - 56, 100, stijl.rugLang || 92);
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
  if (stijl.omlijnd !== false) {
    g.lineWidth = lw;
    g.strokeStyle = HEX.INK;
    g.beginPath();
    g.ellipse(kx, ky, 44, 50, 0, Math.PI, TAU);
    g.stroke();
  }
  stijl.voor?.(d);
}
function ogen(d) {
  const { g, o, p, kijk, kx, ky } = d;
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
}
function mond(d) {
  const { g, o, p, kijk, kx, ky } = d;
  const ox = kijk * 9;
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
}
function baardEnSnor(d) {
  const { g, o, vul, kijk, kx, ky, haar } = d;
  const ox = kijk * 9;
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
function helmOp(d) {
  const { g, o, vul, rug, kijk, kx, ky } = d;
  const helm = HELMEN[o.helm];
  if (!helm) return;
  helm.teken(d);
  if (helm.versierd === false) return;
  // pracht: juweel voorop, pluim bovenop
  if (o.helmPluim && helm.pluim !== false)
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
    const jy = ky - (helm.juweelHoog || 46),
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
  if (o.helmJuweel) helm.sterren?.(d);
}
function fonkel(d) {
  const { g, p } = d;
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
function uitroep(d) {
  const { g, p } = d;
  g.font = '700 64px Fredoka, sans-serif';
  g.textAlign = 'center';
  g.lineWidth = 10;
  g.strokeStyle = HEX.INK;
  g.fillStyle = HEX.ZON;
  g.strokeText(p.uitroep, 128, 44);
  g.fillText(p.uitroep, 128, 44);
}
// eigen trekjes: buik, neus, wangen en bril
function trekjes(d) {
  const { g, o, vul, ovaal, rug, kijk, breed, romp, shirt, huid, kx, ky } = d;
  if (rug) return;
  if (o.buik) vul(ovaal(romp[0], romp[1] + 14, 44 * breed * o.buik, 34), shirt);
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
function dingInHand(d) {
  const { g, o, romp, breed } = d;
  g.save();
  g.translate(romp[0] + 54 * breed, romp[1] + 34);
  DINGEN[o.ding]?.(d);
  g.restore();
}

// Ontwerpmaat 256 x 320, enkels op y = 300 en de zolen op ZOOL: die lijn komt op de vloer te staan.
export const ZOOL = 310;
// o = uiterlijk, p = houding.
// o: { huid, haar, haarStijl: 'buzz'|'kort'|'lang'|'bob'|'knot'|'staart'|'vlechten'|'krullen'|'kuif'|'stekels'|'hanenkam'|'kaal', snor, baard, baardKleur, ogen: 'gewoon'|'lach'|'boos',
//      shirt, shirt2 (bies), broek, schoen, hand, cape, schouder, schouderStijl, helm, helmKleur, helmKleur2, schort, riem,
//      shirtVorm, broekVorm, schoenVorm, handVorm, schildVorm (js/inhoud/vormen/kleding.js) met broek2, schoen2 en hand2 als tweede kleur,
//      wapen: een naam uit WAPENS (js/inhoud/wapens.js) of niets, wapenVorm, wapenKleur, wapenKleur2, wapenGloed, koker, schild, breed (dikte van het lijf 0.8..1.3), lang (0.85..1.15) }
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
  // het tekenblad: alles wat de losse stappen, kapsels, hoeden en wapens nodig hebben
  const d = {
    g,
    o,
    p,
    lw,
    rug,
    kijk,
    loopt,
    f,
    adem,
    breed,
    lean,
    spr,
    zak,
    romp,
    kop,
    vul,
    ovaal,
    lijn,
    shirt,
    shirt2,
    broek,
    huid,
    hand,
    schoen,
    kx: kop[0],
    ky: kop[1],
    haar: o.haar || HAAR.jan,
    hk: o.helmKleur || '#8d93a6',
    hk2: o.helmKleur2 || HEX.ZON,
    span: p.span || 0,
    zwaai: p.zwaai || 0,
  };
  if (!rug) {
    if (o.cape) capeVoor(d);
    if (o.koker) kokerVoor(d);
  }
  benen(d);
  lijf(d);
  if (rug) rugkant(d);
  handenRust(d);
  const naTekenen = WAPENS[o.wapen]?.vast?.(d); // het wapen zet zelf de handen goed en wordt pas getekend als het lijf er staat
  handenHouding(d);
  armen(d);
  schildVoor(d);
  naTekenen?.();
  kaleKop(d);
  haardos(d);
  if (!rug) {
    ogen(d);
    mond(d);
    baardEnSnor(d);
  }
  helmOp(d);
  if (o.fonkel) fonkel(d);
  if (p.uitroep) uitroep(d);
  trekjes(d);
  HOEDEN[o.hoed]?.(d);
  if (o.ding) dingInHand(d);
  g.restore();
}
