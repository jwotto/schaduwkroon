// Tekenhulpjes voor alle monsters: kleuren, lijven, wapens en de functie maak() die van een tekenfunctie een tekening maakt.
//   tekenX(p, m): p = { loop, adem, aanval, pijn (alle 0..1), rug, lw (lijndikte), fase (0, 1, 2; alleen bazen) }, m = de beweging van dit beeldje
//   maak(b, h, tekenX, schaal): b en h zijn de grootte van het hele plaatje in de wereld (meters). Het doek is 256 x 256, voeten op y = 240, midden op x = 128
// Stijl: dikke inktomlijning, effen vlakken, geen verlopen, geen doorzichtigheid, hooguit één schaduwkant in een tweede effen kleur.
// Alles kijkt recht naar voren of driekwart naar rechts, het spel spiegelt zelf.

import { TAU } from '../../basis.js';
// De Schaduwkroon: alle vijanden en dieren als platte canvas-2D-tekeningen (ES-module, geen afhankelijkheden).
//
// Gebruik:   MONSTERS.goblin.teken(g, p)
//   g  = 2D-context van 256×256, al leeggemaakt. Voeten op y = 240, midden op x = 128.
//   p  = { loop, adem, aanval, pijn (alle 0..1), rug (boolean), lw (lijndikte), fase (0, 1, 2; alleen bazen) }
//   b, h = grootte van het hele plaatje in de wereld (meters).
// Stijl (zoals Botto en de dansers in banaan-klimt): dikke ink-omlijning, effen vlakken, geen verlopen,
// geen doorzichtigheid, hooguit één schaduwkant in een tweede effen kleur. Middeleeuwse fantasy: woest en stoer.
// De game spiegelt zelf voor links/rechts: alles kijkt recht naar voren of driekwart naar rechts.

// ------------------------------------------------------------------ kleuren
export const KLEUR = {
  KORAAL: '#ff5757',
  BLAUW: '#0061e0',
  MINT: '#38c789',
  ZON: '#fff069',
  BUBBLEGUM: '#f9b3d5',
  INK: '#1a1a2e',
  CREAM: '#fffefb',
};
export const { KORAAL, BLAUW, ZON, BUBBLEGUM, INK, CREAM } = KLEUR;
// schaduwkanten van de huisstijlkleuren
export const KORAAL_D = '#d93f4a',
  BLAUW_D = '#0049ad',
  MINT_D = '#279c68',
  ZON_D = '#ffc85e',
  ROZE_D = '#e58fbd';
// fantasy-palet (alles effen)
export const ORK = '#6fa84f',
  ORK_D = '#4f7f3a',
  GOBLIN = '#a5c843',
  GOBLIN_D = '#7d9c2e',
  GIF = '#a8ee3a',
  GIF_D = '#74bd22'; // groen
export const BOT = '#f1ead6',
  BOT_D = '#cfc6a8'; // botwit
export const GRIJS = '#a3a8bd',
  GRIJS_D = '#73788f',
  GRIJS_L = '#cfd3e0',
  ZWART = '#3a3750',
  ZWART_D = '#2a2740'; // staal, steen, zwart harnas
export const BRUIN = '#9a6a45',
  BRUIN_D = '#724a2e',
  HUID = '#f0c2a0',
  HUID_D = '#d79f7c'; // leer, hout, mensenhuid
export const PAARS = '#7a4fc4',
  PAARS_D = '#5b3797',
  NACHT = '#453a70',
  NACHT_D = '#2f2750'; // magie, schaduw
export const ZAND = '#f2c46d',
  ZAND_D = '#d69a45',
  ORANJE = '#ff9a3c',
  ROOD_D = '#b02f3d'; // woestijn, vuur, draak

// ------------------------------------------------------------------ gedeelde hulpjes
export let g = null,
  LW = 6,
  LIJN = INK; // context, lijndikte en omlijnkleur van het monster dat nu getekend wordt (gezet in maak())

const zacht = t => t * t * (3 - 2 * t);
export const dun = () => Math.max(2, LW * 0.6); // lijntjes voor details (mond, ogen, naden)
export const fijn = () => Math.max(1.5, LW * 0.38); // nog dunner (tanden, plooien)

// paden (geven een functie terug die het pad op g zet)
export const ovaal =
  (x, y, rx, ry, hoek = 0) =>
  () =>
    g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), hoek, 0, TAU);
export const rond = (x, y, r) => () => g.arc(x, y, Math.max(0.5, r), 0, TAU);
export const rechthoek =
  (x, y, b, h, r = 4) =>
  () =>
    g.roundRect(x, y, b, h, r);
export const veelhoek = pts => () => {
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
// gesloten ronde vorm: de punten zijn stuurpunten, de lijn loopt langs de middens (alle hoeken worden rond)
export const kromme = pts => () => {
  const n = pts.length,
    mid = i => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2];
  g.moveTo(...mid(n - 1));
  for (let i = 0; i < n; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(i));
  g.closePath();
};
// open lijn door punten; krom = vloeiend (3 punten: één bocht, meer: langs de middens)
export const open =
  (pts, krom = true) =>
  () => {
    const n = pts.length;
    g.moveTo(pts[0][0], pts[0][1]);
    if (!krom || n < 3) {
      for (let i = 1; i < n; i++) g.lineTo(pts[i][0], pts[i][1]);
      return;
    }
    for (let i = 1; i < n - 2; i++)
      g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    g.quadraticCurveTo(pts[n - 2][0], pts[n - 2][1], pts[n - 1][0], pts[n - 1][1]);
  };
export const ster =
  (cx, cy, r1, r2, n, draai = 0) =>
  () => {
    // gekartelde ster (klap, harige bol)
    for (let i = 0; i < n * 2; i++) {
      const a = draai + (i * Math.PI) / n,
        r = i % 2 ? r1 : r2;
      i ? g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    g.closePath();
  };

// vullen en omlijnen
export function vlak(kl, pad) {
  g.beginPath();
  pad();
  g.fillStyle = kl;
  g.fill();
} // alleen vulling
export function rand(pad, dik = LW, kl = LIJN) {
  g.beginPath();
  pad();
  g.strokeStyle = kl;
  g.lineWidth = dik;
  g.stroke();
} // alleen lijn
export function vul(kl, pad, dik = LW) {
  vlak(kl, pad);
  if (dik > 0) rand(pad, dik);
} // omlijnde vorm
export function binnen(pad, fn) {
  g.save();
  g.beginPath();
  pad();
  g.clip();
  fn();
  g.restore();
} // teken alleen binnen een vorm
// omlijnde vorm met een schaduwkant (kl2) rechtsonder
export function vul2(kl, kl2, pad, dx = -7, dy = -7, dik = LW) {
  vlak(kl2, pad);
  g.save();
  g.beginPath();
  pad();
  g.clip();
  g.translate(dx, dy);
  vlak(kl, pad);
  g.restore();
  if (dik > 0) rand(pad, dik);
}
// omlijnde sliert (arm, poot, stok): eerst ink, dan kleur
export function lijn(pts, kl, dik, krom = true) {
  const pad = open(pts, krom);
  rand(pad, dik + 2 * LW);
  rand(pad, dik, kl);
}
// los ink-lijntje (mond, naad, wenkbrauw)
export function streep(pts, dik = dun(), kl = INK, krom = true) {
  rand(open(pts, krom), dik, kl);
}
// teken iets gedraaid/geschaald rond een punt (coördinaten blijven gewoon canvas-coördinaten)
export function om(x, y, hoek, sx, sy, fn) {
  g.save();
  g.translate(x, y);
  if (hoek) g.rotate(hoek);
  g.scale(sx, sy);
  g.translate(-x, -y);
  fn();
  g.restore();
}
// teken iets met (x, y) als nulpunt, gedraaid en geschaald (voor losse onderdelen: wapens, vleugels, bladeren)
export function op(x, y, hoek, s, fn, spiegel = 1) {
  g.save();
  g.translate(x, y);
  g.scale(spiegel * s, s);
  if (hoek) g.rotate(hoek);
  fn();
  g.restore();
}

// de beweging uit p, voor elk monster hetzelfde uitgerekend
function beweeg(p) {
  const a = p.aanval,
    bezig = a > 0 && a < 1;
  const terug = !bezig ? 0 : a < 0.4 ? zacht(a / 0.4) : a < 0.5 ? 1 - (a - 0.4) / 0.1 : 0; // uithalen (naar achteren)
  const slag = !bezig || a < 0.4 ? 0 : a < 0.5 ? zacht((a - 0.4) / 0.1) : 1 - zacht((a - 0.5) / 0.5); // de klap (naar voren)
  const s = Math.sin(p.loop * TAU);
  return {
    s,
    c: Math.cos(p.loop * TAU),
    hup: Math.abs(s), // stap links/rechts en hupje
    ad: Math.sin(p.adem * TAU), // ademen
    vl: Math.sin((p.loop + p.adem * 2) * TAU), // vleugelslag (vliegers slaan ook bij stilstaan)
    terug,
    slag,
    pijn: p.pijn,
    au: p.pijn > 0.3,
    dicht: p.pijn > 0.3 || p.adem > 0.95, // ogen dichtknijpen / knipperen
    fase: p.fase || 0,
  };
}
// het hele lijf rond de voeten: indeuken bij pijn, ademen, hupje, uithalen en toeslaan
// o: hup (px omhoog per stap), wieg (rad heen en weer per stap), duik (px naar voren bij de klap), kantel (rad bij de klap),
//    groei (groter bij de klap, voor wie recht naar voren aanvalt), y0 (draaipunt), zweef (px op en neer met de adem)
export function lijf(m, o, fn) {
  const y0 = o.y0 ?? 240;
  g.save();
  g.translate(128 + (o.duik || 0) * (m.slag - 0.45 * m.terug), y0 - (o.hup || 0) * m.hup + (o.zweef || 0) * m.ad);
  g.rotate((o.kantel || 0) * (m.slag - 0.5 * m.terug) + (o.wieg || 0) * m.s);
  const gr = 1 + (o.groei || 0) * m.slag;
  g.scale(
    gr * (1 + 0.07 * m.pijn + 0.04 * m.terug - 0.03 * m.slag),
    gr * (1 - 0.15 * m.pijn - 0.07 * m.terug + 0.04 * m.slag + 0.012 * m.ad),
  );
  g.translate(-128, -y0);
  fn();
  g.restore();
}

// oog: wit rondje met pupil. o: dicht, au (pijn: > <), kant (-1 links, 1 rechts), kx/ky (kijkrichting), wit, pupil, lijn, plat, p
export function oog(x, y, r, o = {}) {
  if (o.au) {
    const k = o.kant || 1;
    streep(
      [
        [x + k * r * 0.8, y - r * 0.7],
        [x - k * r * 0.6, y],
        [x + k * r * 0.8, y + r * 0.7],
      ],
      dun(),
      o.lijn || INK,
      false,
    );
    return;
  }
  if (o.dicht) {
    streep(
      [
        [x - r, y - r * 0.1],
        [x, y + r * 0.55],
        [x + r, y - r * 0.1],
      ],
      dun(),
      o.lijn || INK,
    );
    return;
  }
  vul(o.wit || CREAM, ovaal(x, y, r, r * (o.plat || 1)), dun());
  vlak(o.pupil || INK, rond(x + (o.kx || 0) * r * 0.4, y + (o.ky || 0) * r * 0.4, r * (o.p || 0.45)));
}
// wenkbrauw boven een oog: boos > 0 = fronsen (binnenkant omlaag)
export function frons(x, y, r, kant, boos = 1, dik = LW * 0.8, kl = INK) {
  streep(
    [
      [x + kant * r * 1.15, y - r * (1.05 + 0.45 * boos)],
      [x - kant * r * 0.95, y - r * (1.05 - 0.5 * boos)],
    ],
    dik,
    kl,
    false,
  );
}
// twee ogen naast elkaar; o.boos tekent er wenkbrauwen bij
export function ogen(cx, y, afst, r, m, o = {}) {
  for (const k of [-1, 1]) {
    oog(cx + k * afst, y, r, { ...o, kant: k, dicht: m.dicht, au: m.au });
    if (o.boos !== undefined && !m.au) frons(cx + k * afst, y, r, k, o.boos, o.fronsDik, o.lijn);
  }
}
// fel, schuin oog dat gloeit: amandel met (als je wilt) een spleetpupil; kant = -1 links, 1 rechts
export function felOog(x, y, r, kant, m, kl = ZON, pupil = true) {
  if (m.au || m.dicht) {
    const l = [
      [x - kant * r, y + r * 0.4],
      [x + kant * r, y - r * 0.4],
    ];
    streep(l, dun() + 3, INK, false);
    streep(l, Math.max(1.5, dun() - 1), kl, false);
    return;
  }
  vul(
    kl,
    veelhoek([
      [x - kant * r, y + r * 0.45],
      [x + kant * r * 1.05, y - r * 0.8],
      [x + kant * r * 0.95, y + r * 0.3],
      [x, y + r * 0.8],
    ]),
    dun(),
  );
  if (pupil)
    streep(
      [
        [x + kant * r * 0.25, y - r * 0.2],
        [x + kant * r * 0.2, y + r * 0.4],
      ],
      Math.max(1.5, r * 0.3),
      INK,
      false,
    );
}
export function felleOgen(cx, y, afst, r, m, kl = ZON, pupil = true) {
  for (const k of [-1, 1]) felOog(cx + k * afst, y, r, k, m, kl, pupil);
}
// rij tanden van x0 tot x1; h > 0 wijst omlaag, h < 0 omhoog
export function tanden(x0, x1, y, h, n, kl = CREAM) {
  const b = (x1 - x0) / n;
  for (let i = 0; i < n; i++)
    vul(
      kl,
      veelhoek([
        [x0 + i * b, y],
        [x0 + (i + 0.5) * b, y + h],
        [x0 + (i + 1) * b, y],
      ]),
      fijn(),
    );
}
// slagtand vanaf (x, y), lengte L, kant = naar welke kant hij krult
export function slagtand(x, y, kant, L, b = 5, kl = BOT) {
  vul(
    kl,
    veelhoek([
      [x - b, y],
      [x + b, y],
      [x + kant * L * 0.3, y - L],
    ]),
    dun(),
  );
}
// open bek: donker gat met tong
export function mondOpen(x, y, rx, ry, tong = true) {
  vul(INK, ovaal(x, y, rx, ry), dun());
  if (tong) binnen(ovaal(x, y, rx, ry), () => vlak(KORAAL, ovaal(x, y + ry * 0.75, rx * 0.7, ry * 0.6)));
}
// vlam met de punt omhoog; flikker 0..1 laat de punt zwiepen
export function vlam(x, y, s = 1, hoek = 0, buiten = ORANJE, kern = ZON, flikker = 0) {
  const f = Math.sin(flikker * TAU) * 3;
  op(x, y, hoek, s, () => {
    vul(
      buiten,
      kromme([
        [0, 9],
        [-12, 3],
        [-8, -9],
        [-11 + f, -19],
        [-2, -14],
        [2 + f, -31],
        [8, -12],
        [12, 1],
      ]),
      dun() / s,
    );
    vlak(
      kern,
      kromme([
        [0, 6],
        [-6, 2],
        [-3, -7],
        [1 + f * 0.5, -16],
        [5, -3],
      ]),
    );
  });
}
// puntig blad of veer vanaf (x, y) in richting hoek
export function blad(x, y, hoek, s = 1, kl = MINT_D) {
  op(x, y, hoek, s, () => {
    vul(
      kl,
      kromme([
        [0, 0],
        [9, -10],
        [0, -28],
        [-9, -10],
      ]),
      dun() / s,
    );
    streep(
      [
        [0, -3],
        [0, -18],
      ],
      fijn() / s,
      INK,
      false,
    );
  });
}

// wapens: getekend met de hand op (0, 0) en de punt langs +x (figuur() draait ze)
export function zwaard(L, kling = GRIJS_L, stang = ZON) {
  vul(
    kling,
    veelhoek([
      [8, -5.5],
      [L - 9, -4.5],
      [L, 0],
      [L - 9, 4.5],
      [8, 5.5],
    ]),
  );
  streep(
    [
      [12, 0],
      [L - 12, 0],
    ],
    fijn(),
    GRIJS_D,
    false,
  );
  vul(stang, rechthoek(4, -13, 7, 26, 3));
  lijn(
    [
      [-10, 0],
      [3, 0],
    ],
    BRUIN_D,
    4,
    false,
  );
  vul(stang, rond(-12, 0, 4.5), dun());
}
export function knots(L, kl = BRUIN, kl2 = BRUIN_D, stekels = true) {
  if (stekels)
    for (const [x, y, h] of [
      [L - 22, -11, -1],
      [L - 6, -12, -0.4],
      [L - 20, 11, 1],
      [L - 4, 12, 0.4],
      [L + 5, 0, 0],
    ])
      vul(
        BOT,
        veelhoek([
          [x - 5, y],
          [x + 5, y],
          [x + (h === 0 ? 12 : 0), y + (h === 0 ? 0 : Math.sign(h) * 11)],
          ...(h === 0
            ? [
                [x, y + 5],
                [x, y - 5],
              ]
            : []),
        ]),
        dun(),
      );
  vul2(
    kl,
    kl2,
    kromme([
      [-12, -4],
      [L - 24, -11],
      [L, -14],
      [L + 7, 0],
      [L, 14],
      [L - 24, 11],
      [-12, 4],
    ]),
    -3,
    -4,
  );
}
export function staf(L, kl = BRUIN, onder = 34) {
  lijn(
    [
      [-onder, 0],
      [L, 0],
    ],
    kl,
    5,
    false,
  );
}

// Wat hierbinnen getekend wordt is de kop: daar telt een schot als kopschot (js/vijanden/raakbeeld.js luistert mee).
// De bouwpakketten doen dit vanzelf met d.kop. Teken je een monster helemaal zelf, zet dan kopDeel(() => ...) om zijn kop heen,
// of wijs hem aan met kopRond(x, y, rx, ry): een ovaal om het gezicht. Doe je niets, dan is het bovenste deel van zijn lijf de kop
let kopMeter = null;
export const zetKopMeter = m => {
  kopMeter = m;
};
export function kopDeel(teken) {
  kopMeter?.voor();
  teken();
  kopMeter?.na();
}
export const kopRond = (x, y, rx, ry) => kopMeter?.rond(g, x, y, rx, ry);

// ------------------------------------------------------------------ bouwpakket 1: figuur op twee benen, recht van voren
// o: maten (cx, kopR, kopY, schY, schB, heupY, heupB, armL, armDik, beenDik), kleuren (huid, romp, romp2, mouw, broek, schoen),
//    gewaad (kleur: lang gewaad in plaats van benen), zoom (halve breedte onderaan), rafel, zweef (geen voeten),
//    arm/armTerug/armSlag (hoek van de wapenarm: rust, uithalen, klap), wapen/wapenTerug/wapenSlag (hoek van het wapen), armLinks
// d: achter(P) (cape, vleugels), romp(P) (riem, pantser), kop(P), wapen(P) (in de rechterhand, punt langs +x), links(P, hand) (schild)
// Van achteren (rug) wordt het hele figuur gespiegeld, zodat het wapen aan de goede kant zit; kop() laat dan het gezicht weg.
export function figuur(p, m, o, d) {
  const cx = o.cx ?? 122,
    kopR = o.kopR ?? 28,
    kopY = o.kopY ?? 88,
    schY = o.schY ?? 128,
    schB = o.schB ?? 32,
    heupY = o.heupY ?? 190,
    heupB = o.heupB ?? 20;
  const armL = o.armL ?? 48,
    armDik = o.armDik ?? 11,
    beenDik = o.beenDik ?? 12,
    grond = o.grond ?? 235;
  const a0 = o.arm ?? 1.2,
    a = a0 + ((o.armTerug ?? -1.1) - a0) * m.terug + ((o.armSlag ?? 0.3) - a0) * m.slag - 0.15 * m.s + 0.03 * m.ad;
  const w0 = o.wapen ?? -1.3,
    w = w0 + ((o.wapenTerug ?? -2.2) - w0) * m.terug + ((o.wapenSlag ?? 0.85) - w0) * m.slag;
  const aL = (o.armLinks ?? 1.3) + 0.15 * m.s + (o.armLinksTerug ?? -0.25) * m.terug + 0.03 * m.ad;
  lijf(
    m,
    {
      hup: o.hup ?? 5,
      wieg: o.wieg ?? 0.04,
      duik: o.duik ?? 8,
      kantel: o.kantel ?? 0.1,
      groei: o.groei,
      zweef: o.zweefPx,
      y0: o.y0,
    },
    () => {
      if (p.rug) {
        g.translate(256, 0);
        g.scale(-1, 1);
      }
      const sch = [
        [cx - schB, schY + 5],
        [cx + schB, schY + 5],
      ];
      const P = {
        cx,
        kopR,
        schY,
        schB,
        heupY,
        heupB,
        sch,
        w,
        rug: p.rug,
        kop: [cx + (o.kopX || 0), kopY + 1.5 * m.ad + 5 * m.pijn],
        hand: [
          [sch[0][0] - armL * Math.cos(aL), sch[0][1] + armL * Math.sin(aL)],
          [sch[1][0] + armL * Math.cos(a), sch[1][1] + armL * Math.sin(a)],
        ],
        voet: [-1, 1].map(k => [cx + k * (heupB + 3), grond - Math.max(0, k * m.s) * (o.til ?? 12)]),
      };
      P.romp = kromme([
        [cx - schB, schY - 4],
        [cx, schY - 9],
        [cx + schB, schY - 4],
        [cx + schB + 3, schY + 22],
        [cx + heupB + 4, heupY + 6],
        [cx, heupY + 11],
        [cx - heupB - 4, heupY + 6],
        [cx - schB - 3, schY + 22],
      ]);
      if (!p.rug && d.achter) d.achter(P);
      if (o.gewaad) {
        // lang gewaad tot op de grond (of zwevend, met een gerafelde zoom)
        const hb = o.zoom ?? heupB + 22,
          zw = 5 * m.s,
          y1 = o.zweef ? 232 : 238;
        if (!o.zweef) P.voet.forEach(([vx, vy]) => vul(o.schoen || o.gewaad2 || o.gewaad, ovaal(vx + 3, vy + 1, 12, 6.5)));
        const zoomPts = o.rafel
          ? [
              [cx + hb + zw, y1 - 6],
              [cx + hb * 0.6 + zw, y1 + 4],
              [cx + hb * 0.3 + zw, y1 - 8],
              [cx + zw, y1 + 5],
              [cx - hb * 0.35 + zw, y1 - 7],
              [cx - hb * 0.65 + zw, y1 + 4],
              [cx - hb + zw, y1 - 6],
            ]
          : [
              [cx + hb + zw, y1 - 3],
              [cx + zw, y1],
              [cx - hb + zw, y1 - 3],
            ];
        P.romp = veelhoek([[cx - schB, schY - 2], [cx, schY - 8], [cx + schB, schY - 2], ...zoomPts]);
        vul2(o.gewaad, o.gewaad2 || o.gewaad, P.romp, -6, -4);
      } else {
        P.voet.forEach(([vx, vy], i) => {
          const k = i ? 1 : -1;
          lijn(
            [
              [cx + k * heupB * 0.55, heupY],
              [vx, vy - 5],
            ],
            o.broek,
            beenDik,
            false,
          );
          vul(o.schoen, ovaal(vx + 3, vy, beenDik * 0.8 + 3, 6.5));
        });
        vul2(o.romp, o.romp2 || o.romp, P.romp, -5, -5);
      }
      if (d.romp) d.romp(P);
      if (p.rug && d.achter) d.achter(P);
      const arm = i => {
        const k = i ? 1 : -1,
          s = sch[i],
          h = P.hand[i];
        lijn([s, [(s[0] + h[0]) / 2 + k * 5, (s[1] + h[1]) / 2 + 4], h], o.mouw || o.huid, armDik);
      };
      arm(0);
      if (d.kop) kopDeel(() => d.kop(P));
      if (d.schouders) d.schouders(P);
      if (d.links) d.links(P, P.hand[0]);
      else vul(o.huid, rond(P.hand[0][0], P.hand[0][1], o.handR ?? armDik * 0.5 + 3));
      arm(1);
      if (d.wapen) {
        g.save();
        g.translate(P.hand[1][0], P.hand[1][1]);
        g.rotate(w);
        d.wapen(P);
        g.restore();
      }
      vul(o.huid, rond(P.hand[1][0], P.hand[1][1], o.handR ?? armDik * 0.5 + 3));
    },
  );
}

// ------------------------------------------------------------------ bouwpakket 2: viervoeter van opzij (kijkt naar rechts)
// o: x0 (achterpoot), x1 (borst), buikY, kl, kl2, pootDik, hoef, stap, til, schaal, dx, duik, hup, kantel, lijf (pad), galop
// d: staart() (achter het lijf), lijf() (over het lijf), kop()
export function viervoeter(p, m, o, d) {
  const stap = o.stap ?? 16,
    grond = 236;
  const poot = (x, voor, ver) => {
    const f = o.galop ? (voor ? 1 : -1) * (ver ? 0.8 : 1) : (voor ? 1 : -1) * (ver ? -1 : 1);
    const dx = stap * m.s * f,
      til = Math.max(0, m.c * Math.sign(f)) * m.hup * 2 * (o.til ?? 10);
    const heup = [x, o.buikY - 8],
      voet = [x + dx, grond - til];
    lijn([heup, [x + dx * 0.4 + (voor ? 3 : -6), (heup[1] + grond) / 2 - til * 0.6], voet], ver ? o.kl2 : o.kl, o.pootDik);
    vul(o.hoef || (ver ? o.kl2 : o.kl), ovaal(voet[0] + 4, voet[1], o.pootDik * 0.7 + 3, 6));
  };
  g.save();
  g.translate(128 + (o.dx || 0) + (o.duik ?? 9) * (m.slag - 0.5 * m.terug), 240 - (o.hup ?? 5) * m.hup);
  g.rotate((o.kantel ?? 0.05) * (m.slag - m.terug) + (o.wip || 0) * m.c * m.hup);
  const s = o.schaal ?? 1;
  g.scale(s * (1 + 0.1 * m.pijn), s * (1 - 0.14 * m.pijn + 0.012 * m.ad));
  g.translate(-128, -240);
  poot(o.x0 + 14, false, true);
  poot(o.x1 - 4, true, true);
  if (d.staart) d.staart();
  vul2(o.kl, o.kl2, o.lijf);
  if (d.lijf) d.lijf();
  poot(o.x0, false, false);
  poot(o.x1 - 22, true, false);
  if (d.kop) kopDeel(d.kop);
  g.restore();
}
// dezelfde dieren van achteren. o: kl, kl2, by (midden van het lijf), bb, bh (halve breedte en hoogte), pootDik, hoef, schaal
// d: kop() (achterhoofd met oren, steekt boven het lijf uit), staart(), lijf()
export function achterDier(p, m, o, d) {
  g.save();
  g.translate(128, 240 - (o.hup ?? 5) * m.hup);
  const s = (o.schaal ?? 1) * (1 + 0.07 * m.slag - 0.04 * m.terug);
  g.scale(s * (1 + 0.1 * m.pijn), s * (1 - 0.14 * m.pijn + 0.012 * m.ad));
  g.translate(-128, -240);
  g.save();
  g.translate(0, 8 * m.slag - 6 * m.terug);
  if (d.kop) kopDeel(d.kop);
  g.restore();
  for (const k of [-1, 1]) {
    const til = Math.max(0, k * m.s) * 10,
      vx = 128 + k * o.bb * 0.62;
    lijn(
      [
        [128 + k * o.bb * 0.55, o.by + o.bh * 0.4],
        [vx, 233 - til],
      ],
      o.kl2,
      o.pootDik,
      false,
    );
    vul(o.hoef || o.kl2, ovaal(vx, 235 - til, o.pootDik * 0.7 + 3, 6));
  }
  vul2(o.kl, o.kl2, ovaal(128, o.by, o.bb, o.bh));
  if (d.lijf) d.lijf();
  if (d.staart) d.staart();
  g.restore();
}

// een monster: b en h in meters, fn(p, m) tekent het; s = alles iets kleiner rond de voeten (zodat uithalen binnen het canvas blijft)
export function maak(b, h, fn, s = 1) {
  return {
    b,
    h,
    teken(ctx, p) {
      const vorigeG = g,
        vorigeLW = LW;
      g = ctx;
      LW = p.lw || 6;
      LIJN = INK;
      g.save();
      g.lineCap = g.lineJoin = 'round';
      if (s !== 1) {
        g.translate(128, 240);
        g.scale(s, s);
        g.translate(-128, -240);
      }
      try {
        fn(p, beweeg(p));
      } finally {
        g.restore();
        g = vorigeG;
        LW = vorigeLW;
      }
    },
  };
}

// goblinkop: puntoren, gele spleetogen, haakneus, brede grijns vol tanden. o: huid, huid2, oog, hoofddeksel(x, y, r), scheef (grote scheve tand)
export function goblinKop(P, m, o = {}) {
  const [x, y] = P.kop,
    r = P.kopR,
    huid = o.huid || GOBLIN,
    huid2 = o.huid2 || GOBLIN_D;
  for (const k of [-1, 1]) {
    vul(
      huid,
      veelhoek([
        [x + k * r * 0.7, y - r * 0.5],
        [x + k * (r + 30), y - r * 0.8 - 3 * m.ad + 16 * m.pijn],
        [x + k * r * 0.85, y + r * 0.25],
      ]),
    );
    if (!P.rug)
      streep(
        [
          [x + k * (r + 3), y - r * 0.2],
          [x + k * (r + 15), y - r * 0.5],
        ],
        dun(),
        huid2,
        false,
      );
  }
  vul2(huid, huid2, ovaal(x, y, r * 1.08, r), -5, -5);
  if (o.hoofddeksel) o.hoofddeksel(x, y, r);
  if (P.rug) return;
  felleOgen(x, y - r * 0.16, r * 0.44, r * 0.3, m, o.oog || ZON);
  if (!m.au)
    for (const k of [-1, 1])
      streep(
        [
          [x + k * r * 0.8, y - r * 0.62],
          [x + k * r * 0.14, y - r * 0.2],
        ],
        LW * 0.9,
        INK,
        false,
      );
  // grijns: hoe verder open, hoe dieper
  const diep = r * (0.3 + 0.5 * m.slag + 0.2 * m.terug + (o.open || 0)),
    my = y + r * 0.36;
  const mond = () => {
    g.moveTo(x - r * 0.68, my);
    g.quadraticCurveTo(x, my + r * 0.14, x + r * 0.68, my);
    g.quadraticCurveTo(x, my + r * 0.14 + diep * 1.5, x - r * 0.68, my);
    g.closePath();
  };
  vul(m.pijn > 0.3 ? INK : ROOD_D, mond, dun());
  binnen(mond, () => {
    tanden(x - r * 0.62, x + r * 0.62, my + r * 0.02, r * 0.22, 6);
  });
  if (o.scheef)
    vul(
      BOT,
      veelhoek([
        [x - r * 0.42, my + r * 0.3],
        [x - r * 0.2, my + r * 0.32],
        [x - r * 0.5, my - r * 0.22],
      ]),
      dun(),
    );
  vul2(
    huid,
    huid2,
    kromme([
      [x - 5, y - r * 0.2],
      [x + 13, y],
      [x + 12, y + r * 0.36],
      [x - 6, y + r * 0.3],
    ]),
    -3,
    -3,
    dun(),
  ); // haakneus
}

// ================================================================== De bazen

// orkkop: brede kaak, slagtanden omhoog, zware wenkbrauw. o: huid, huid2, oog, helm(x, y, r), kaak (kleur van een ijzeren onderkaak), open
export function orkKop(P, m, o = {}) {
  const [x, y] = P.kop,
    r = P.kopR,
    huid = o.huid || ORK,
    huid2 = o.huid2 || ORK_D;
  for (const k of [-1, 1])
    vul(
      huid,
      veelhoek([
        [x + k * r * 0.8, y - r * 0.4],
        [x + k * (r + 15), y - r * 0.6],
        [x + k * r * 0.9, y + r * 0.15],
      ]),
    ); // oren
  vul2(
    huid,
    huid2,
    kromme([
      [x - r, y - r * 0.5],
      [x - r * 0.6, y - r],
      [x + r * 0.6, y - r],
      [x + r, y - r * 0.5],
      [x + r * 1.1, y + r * 0.55],
      [x + r * 0.55, y + r * 1.05],
      [x - r * 0.55, y + r * 1.05],
      [x - r * 1.1, y + r * 0.55],
    ]),
    -5,
    -5,
  );
  if (o.helm) o.helm(x, y, r);
  else if (P.rug)
    vul(
      INK,
      kromme([
        [x - 8, y - r * 0.9],
        [x, y - r * 1.5],
        [x + 12, y - r * 0.9],
        [x + 16, y + r * 0.3],
        [x - 6, y + r * 0.2],
      ]),
      0,
    ); // staartje haar
  if (P.rug) return;
  const open_ = r * (0.45 * m.slag + 0.15 * m.terug + (o.open || 0));
  if (o.kaak) {
    // ijzeren onderkaak met klinknagels
    vul2(
      o.kaak,
      GRIJS_D,
      kromme([
        [x - r * 1.08, y + r * 0.3],
        [x + r * 1.08, y + r * 0.3],
        [x + r * 0.9, y + r * 1.15 + open_],
        [x - r * 0.9, y + r * 1.15 + open_],
      ]),
      -4,
      -4,
    );
    for (const k of [-1, 1]) vlak(INK, rond(x + k * r * 0.72, y + r * 0.5 + open_ * 0.5, 2.5));
  }
  if (open_ > 3) {
    vul(ROOD_D, rechthoek(x - r * 0.52, y + r * 0.38, r * 1.04, 5 + open_, 4), dun());
    tanden(x - r * 0.45, x + r * 0.45, y + r * 0.4, r * 0.18, 4);
  } else
    streep(
      [
        [x - r * 0.55, y + r * 0.5],
        [x + r * 0.55, y + r * 0.5],
      ],
      dun(),
      INK,
      false,
    );
  for (const k of [-1, 1]) slagtand(x + k * r * 0.52, y + r * 0.64 + open_, k * 0.5, r * 0.62, r * 0.17, o.kaak ? GRIJS_L : BOT);
  felleOgen(x, y - r * 0.2, r * 0.44, r * 0.25, m, o.oog || ZON);
  if (!m.au)
    streep(
      [
        [x - r * 0.9, y - r * 0.68],
        [x - r * 0.18, y - r * 0.3],
        [x, y - r * 0.38],
        [x + r * 0.18, y - r * 0.3],
        [x + r * 0.9, y - r * 0.68],
      ],
      LW * 1.1,
      INK,
      false,
    ); // één zware frons
  vlak(INK, rond(x - 4, y + r * 0.1, 2.2));
  vlak(INK, rond(x + 4, y + r * 0.1, 2.2));
}
// stoomwolkje (voor wie razend is)
export function stoom(x, y, s) {
  vul(
    CREAM,
    kromme([
      [x - 9 * s, y + 4 * s],
      [x - 10 * s, y - 6 * s],
      [x, y - 11 * s],
      [x + 10 * s, y - 6 * s],
      [x + 9 * s, y + 4 * s],
      [x, y + 8 * s],
    ]),
    dun(),
  );
}

// ================================================================== Gebied 5: de schaduwlanden

// leren vleugel (vleermuis, imp, demon) met de schouder op (x, y), wijst naar linksboven; spiegel = -1 voor de andere kant
export function leerVleugel(x, y, hoek, s, vlies, bot, spiegel = 1) {
  op(
    x,
    y,
    hoek,
    s,
    () => {
      vul(
        vlies,
        veelhoek([
          [0, 0],
          [-30, -50],
          [-52, -92],
          [-96, -104],
          [-82, -76],
          [-104, -52],
          [-82, -36],
          [-84, -8],
          [-48, -14],
          [-8, 18],
        ]),
        LW / s,
      );
      streep(
        [
          [-52, -92],
          [-104, -52],
        ],
        dun() / s,
      );
      streep(
        [
          [-52, -92],
          [-84, -8],
        ],
        dun() / s,
      );
      rand(
        open(
          [
            [0, 0],
            [-30, -50],
            [-52, -92],
            [-96, -104],
          ],
          false,
        ),
        (5 + 2 * LW) / s,
      );
      rand(
        open(
          [
            [0, 0],
            [-30, -50],
            [-52, -92],
            [-96, -104],
          ],
          false,
        ),
        5 / s,
        bot,
      );
    },
    spiegel,
  );
}
