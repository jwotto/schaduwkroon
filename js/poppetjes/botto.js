// ------------------------------------------------------------------ Botto: een robotje met zijn eigen gezicht en het wapen van zijn klasse
// Ontwerpmaat 320 x 320, voeten op y = 287.
// s: { loop (0..1 of -1), adem, rug, kijk (-1..1), tover (0..1), pijn, neer, dans, blij, praat, lucht, lw, hoed, wapen: klasse van Botto of niets }
import { HEX, TAU, klem } from '../basis.js';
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
  g.restore();
}
