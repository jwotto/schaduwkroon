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
const { KORAAL, BLAUW, MINT, ZON, BUBBLEGUM, INK, CREAM } = KLEUR;
// schaduwkanten van de huisstijlkleuren
const KORAAL_D = '#d93f4a',
  BLAUW_D = '#0049ad',
  MINT_D = '#279c68',
  ZON_D = '#ffc85e',
  ROZE_D = '#e58fbd';
// fantasy-palet (alles effen)
const ORK = '#6fa84f',
  ORK_D = '#4f7f3a',
  GOBLIN = '#a5c843',
  GOBLIN_D = '#7d9c2e',
  GIF = '#a8ee3a',
  GIF_D = '#74bd22'; // groen
const BOT = '#f1ead6',
  BOT_D = '#cfc6a8'; // botwit
const GRIJS = '#a3a8bd',
  GRIJS_D = '#73788f',
  GRIJS_L = '#cfd3e0',
  ZWART = '#3a3750',
  ZWART_D = '#2a2740'; // staal, steen, zwart harnas
const BRUIN = '#9a6a45',
  BRUIN_D = '#724a2e',
  HUID = '#f0c2a0',
  HUID_D = '#d79f7c'; // leer, hout, mensenhuid
const PAARS = '#7a4fc4',
  PAARS_D = '#5b3797',
  NACHT = '#453a70',
  NACHT_D = '#2f2750'; // magie, schaduw
const ZAND = '#f2c46d',
  ZAND_D = '#d69a45',
  ORANJE = '#ff9a3c',
  ROOD_D = '#b02f3d'; // woestijn, vuur, draak

// ------------------------------------------------------------------ gedeelde hulpjes
const TAU = Math.PI * 2;
let g = null,
  LW = 6,
  LIJN = INK; // context, lijndikte en omlijnkleur van het monster dat nu getekend wordt (gezet in maak())

const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const zacht = t => t * t * (3 - 2 * t);
const dun = () => Math.max(2, LW * 0.6); // lijntjes voor details (mond, ogen, naden)
const fijn = () => Math.max(1.5, LW * 0.38); // nog dunner (tanden, plooien)

// paden (geven een functie terug die het pad op g zet)
const ovaal =
  (x, y, rx, ry, hoek = 0) =>
  () =>
    g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), hoek, 0, TAU);
const rond = (x, y, r) => () => g.arc(x, y, Math.max(0.5, r), 0, TAU);
const rechthoek =
  (x, y, b, h, r = 4) =>
  () =>
    g.roundRect(x, y, b, h, r);
const veelhoek = pts => () => {
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
// gesloten ronde vorm: de punten zijn stuurpunten, de lijn loopt langs de middens (alle hoeken worden rond)
const kromme = pts => () => {
  const n = pts.length,
    mid = i => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2];
  g.moveTo(...mid(n - 1));
  for (let i = 0; i < n; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(i));
  g.closePath();
};
// open lijn door punten; krom = vloeiend (3 punten: één bocht, meer: langs de middens)
const open =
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
const ster =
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
function vlak(kl, pad) {
  g.beginPath();
  pad();
  g.fillStyle = kl;
  g.fill();
} // alleen vulling
function rand(pad, dik = LW, kl = LIJN) {
  g.beginPath();
  pad();
  g.strokeStyle = kl;
  g.lineWidth = dik;
  g.stroke();
} // alleen lijn
function vul(kl, pad, dik = LW) {
  vlak(kl, pad);
  if (dik > 0) rand(pad, dik);
} // omlijnde vorm
function binnen(pad, fn) {
  g.save();
  g.beginPath();
  pad();
  g.clip();
  fn();
  g.restore();
} // teken alleen binnen een vorm
// omlijnde vorm met een schaduwkant (kl2) rechtsonder
function vul2(kl, kl2, pad, dx = -7, dy = -7, dik = LW) {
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
function lijn(pts, kl, dik, krom = true) {
  const pad = open(pts, krom);
  rand(pad, dik + 2 * LW);
  rand(pad, dik, kl);
}
// los ink-lijntje (mond, naad, wenkbrauw)
function streep(pts, dik = dun(), kl = INK, krom = true) {
  rand(open(pts, krom), dik, kl);
}
// teken iets gedraaid/geschaald rond een punt (coördinaten blijven gewoon canvas-coördinaten)
function om(x, y, hoek, sx, sy, fn) {
  g.save();
  g.translate(x, y);
  if (hoek) g.rotate(hoek);
  g.scale(sx, sy);
  g.translate(-x, -y);
  fn();
  g.restore();
}
// teken iets met (x, y) als nulpunt, gedraaid en geschaald (voor losse onderdelen: wapens, vleugels, bladeren)
function op(x, y, hoek, s, fn, spiegel = 1) {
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
function lijf(m, o, fn) {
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
function oog(x, y, r, o = {}) {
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
function frons(x, y, r, kant, boos = 1, dik = LW * 0.8, kl = INK) {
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
function ogen(cx, y, afst, r, m, o = {}) {
  for (const k of [-1, 1]) {
    oog(cx + k * afst, y, r, { ...o, kant: k, dicht: m.dicht, au: m.au });
    if (o.boos !== undefined && !m.au) frons(cx + k * afst, y, r, k, o.boos, o.fronsDik, o.lijn);
  }
}
// fel, schuin oog dat gloeit: amandel met (als je wilt) een spleetpupil; kant = -1 links, 1 rechts
function felOog(x, y, r, kant, m, kl = ZON, pupil = true) {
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
function felleOgen(cx, y, afst, r, m, kl = ZON, pupil = true) {
  for (const k of [-1, 1]) felOog(cx + k * afst, y, r, k, m, kl, pupil);
}
// rij tanden van x0 tot x1; h > 0 wijst omlaag, h < 0 omhoog
function tanden(x0, x1, y, h, n, kl = CREAM) {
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
function slagtand(x, y, kant, L, b = 5, kl = BOT) {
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
function mondOpen(x, y, rx, ry, tong = true) {
  vul(INK, ovaal(x, y, rx, ry), dun());
  if (tong) binnen(ovaal(x, y, rx, ry), () => vlak(KORAAL, ovaal(x, y + ry * 0.75, rx * 0.7, ry * 0.6)));
}
// vlam met de punt omhoog; flikker 0..1 laat de punt zwiepen
function vlam(x, y, s = 1, hoek = 0, buiten = ORANJE, kern = ZON, flikker = 0) {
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
function blad(x, y, hoek, s = 1, kl = MINT_D) {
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
function zwaard(L, kling = GRIJS_L, stang = ZON) {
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
function kromzwaard(L, kling = GRIJS_L) {
  vul(
    kling,
    kromme([
      [6, -4],
      [L * 0.55, -10],
      [L, -20],
      [L - 2, -2],
      [L * 0.55, 6],
      [6, 6],
    ]),
  );
  vul(ZON, rechthoek(2, -11, 6, 22, 3));
  lijn(
    [
      [-10, 1],
      [2, 1],
    ],
    BRUIN_D,
    4,
    false,
  );
}
function dolk(L) {
  vul(
    GRIJS_L,
    veelhoek([
      [6, -4.5],
      [L, 0],
      [6, 4.5],
    ]),
  );
  vul(BRUIN_D, rechthoek(2, -9, 5, 18, 2), dun());
  lijn(
    [
      [-8, 0],
      [2, 0],
    ],
    BRUIN_D,
    3,
    false,
  );
}
function bijl(L, dubbel = false, blad_ = GRIJS_L, steel = BRUIN) {
  lijn(
    [
      [-14, 0],
      [L, 0],
    ],
    steel,
    5,
    false,
  );
  for (const k of dubbel ? [-1, 1] : [-1]) {
    vul(
      blad_,
      kromme([
        [L - 18, k * 2],
        [L - 30, k * 24],
        [L - 12, k * 34],
        [L + 6, k * 26],
        [L - 4, k * 2],
      ]),
    );
    streep(
      [
        [L - 26, k * 22],
        [L - 12, k * 27],
        [L + 2, k * 23],
      ],
      fijn(),
      GRIJS_D,
    );
  }
  vul(GRIJS_D, rechthoek(L - 16, -4.5, 16, 9, 2), dun());
}
function knots(L, kl = BRUIN, kl2 = BRUIN_D, stekels = true) {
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
function staf(L, kl = BRUIN, onder = 34) {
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

// ------------------------------------------------------------------ bouwpakket 1: figuur op twee benen, recht van voren
// o: maten (cx, kopR, kopY, schY, schB, heupY, heupB, armL, armDik, beenDik), kleuren (huid, romp, romp2, mouw, broek, schoen),
//    gewaad (kleur: lang gewaad in plaats van benen), zoom (halve breedte onderaan), rafel, zweef (geen voeten),
//    arm/armTerug/armSlag (hoek van de wapenarm: rust, uithalen, klap), wapen/wapenTerug/wapenSlag (hoek van het wapen), armLinks
// d: achter(P) (cape, vleugels), romp(P) (riem, pantser), kop(P), wapen(P) (in de rechterhand, punt langs +x), links(P, hand) (schild)
// Van achteren (rug) wordt het hele figuur gespiegeld, zodat het wapen aan de goede kant zit; kop() laat dan het gezicht weg.
function figuur(p, m, o, d) {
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
      if (d.kop) d.kop(P);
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
function viervoeter(p, m, o, d) {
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
  if (d.kop) d.kop();
  g.restore();
}
// dezelfde dieren van achteren. o: kl, kl2, by (midden van het lijf), bb, bh (halve breedte en hoogte), pootDik, hoef, schaal
// d: kop() (achterhoofd met oren, steekt boven het lijf uit), staart(), lijf()
function achterDier(p, m, o, d) {
  g.save();
  g.translate(128, 240 - (o.hup ?? 5) * m.hup);
  const s = (o.schaal ?? 1) * (1 + 0.07 * m.slag - 0.04 * m.terug);
  g.scale(s * (1 + 0.1 * m.pijn), s * (1 - 0.14 * m.pijn + 0.012 * m.ad));
  g.translate(-128, -240);
  g.save();
  g.translate(0, 8 * m.slag - 6 * m.terug);
  if (d.kop) d.kop();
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

// ------------------------------------------------------------------ bouwpakket 3: spin, recht van voren
// o: hy (hoogte van de heupen), heup, v0/v1 (voeten: binnenste poot en hoeveel breder tot de buitenste), k0/k1 (knieën), kh0/kh1 (kniehoogte),
//    poot (kleur), gewricht (kleur van de knieën), dik, til, hup
// d: achterlijf(rug), kop(rug)
function spinDier(p, m, o, d) {
  const cx = 128,
    hy = o.hy,
    krimp = 1 - 0.3 * m.pijn;
  const poten = (van, tot) => {
    for (let i = tot; i >= van; i--)
      for (const k of [-1, 1]) {
        const f = i / 3,
          fa = p.loop * TAU + ((i + (k > 0 ? 1 : 0)) % 2) * Math.PI,
          til = Math.max(0, Math.sin(fa)) * (o.til ?? 14),
          schuif = Math.cos(fa) * 5;
        let voet = [cx + k * (o.v0 + f * o.v1) * krimp + schuif, 237 - til];
        let knie = [cx + k * (o.k0 + f * o.k1) * krimp, hy - o.kh0 - f * o.kh1 - til * 0.4 + 12 * m.pijn];
        if (i === 0) {
          // voorpoten: hoog uithalen en toeslaan
          knie = [knie[0] + k * 8 * m.terug, knie[1] - 34 * m.terug - 8 * m.slag];
          voet = [voet[0] + k * 14 * m.terug - k * 16 * m.slag, voet[1] - 86 * m.terug];
        }
        const heup = [cx + k * o.heup, hy - i * 4];
        lijn([heup, knie, voet], o.poot, o.dik, false);
        if (o.gewricht) vul(o.gewricht, rond(knie[0], knie[1], o.dik * 0.5 + 2), dun());
      }
  };
  lijf(m, { hup: o.hup ?? 4, groei: o.groei ?? 0.06 }, () => {
    if (p.rug) {
      poten(0, 3);
      d.kop(true);
      d.achterlijf(true);
    } else {
      poten(1, 3);
      d.achterlijf(false);
      d.kop(false);
      poten(0, 0);
    }
  });
}

// een monster: b en h in meters, fn(p, m) tekent het; s = alles iets kleiner rond de voeten (zodat uithalen binnen het canvas blijft)
function maak(b, h, fn, s = 1) {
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

// ================================================================== Gebied 1: de groene heuvels

// wolf en schemerwolf: grommend, tanden bloot, rugharen overeind. K: vacht, donker, buik, gloei (kleur van gloeiende ogen), manen
function wolfDier(p, m, K) {
  if (p.rug) {
    achterDier(
      p,
      m,
      { kl: K.vacht, kl2: K.donker, by: 180, bb: 40, bh: 38, pootDik: 12 },
      {
        kop: () => {
          for (const k of [-1, 1])
            vul(
              K.vacht,
              veelhoek([
                [128 + k * 8, 106],
                [128 + k * 27, 68],
                [128 + k * 31, 114],
              ]),
            );
          vul(K.manen, ster(128, 126, 30, 39, 9, 0.2));
          vul2(K.vacht, K.donker, rond(128, 124, 29));
        },
        staart: () =>
          om(128, 168, 0.12 * m.ad + 0.3 * m.s, 1, 1, () =>
            vul2(
              K.vacht,
              K.donker,
              kromme([
                [118, 164],
                [110, 200],
                [122, 230],
                [136, 226],
                [144, 198],
                [138, 164],
              ]),
              -4,
              -4,
            ),
          ),
        lijf: () =>
          vul(
            K.manen,
            veelhoek([
              [112, 150],
              [118, 136],
              [124, 148],
              [128, 134],
              [133, 148],
              [139, 136],
              [144, 150],
            ]),
            dun(),
          ),
      },
    );
    return;
  }
  const pad = kromme([
    [58, 172],
    [68, 140],
    [124, 134],
    [178, 132],
    [206, 160],
    [192, 200],
    [130, 206],
    [74, 200],
  ]);
  viervoeter(
    p,
    m,
    { x0: 78, x1: 186, buikY: 200, kl: K.vacht, kl2: K.donker, pootDik: 12, schaal: 0.84, dx: -9, duik: 8, lijf: pad },
    {
      staart: () => {
        om(70, 165, 0.12 * m.ad - 0.12 * m.terug, 1, 1, () =>
          vul2(
            K.vacht,
            K.donker,
            kromme([
              [72, 172],
              [40, 176],
              [16, 152],
              [20, 116],
              [42, 120],
              [54, 144],
              [78, 150],
            ]),
          ),
        );
        vul(
          K.manen,
          veelhoek([
            [84, 146],
            [92, 122],
            [104, 138],
            [114, 116],
            [126, 134],
            [138, 112],
            [148, 132],
            [162, 110],
            [170, 138],
          ]),
        ); // rugharen overeind
      },
      lijf: () => binnen(pad, () => vlak(K.buik, ovaal(140, 213, 54, 14))),
      kop: () =>
        om(182, 150, -0.55 * m.terug + 0.2 * m.slag + 0.15 * m.pijn, 1, 1, () => {
          const bek = 0.14 + 0.5 * m.slag + 0.3 * m.terug;
          vul(
            K.vacht,
            veelhoek([
              [174, 104],
              [166, 62],
              [194, 90],
            ]),
          );
          vul(
            K.vacht,
            veelhoek([
              [194, 96],
              [204, 58],
              [217, 98],
            ]),
          ); // oren
          vul(
            K.vacht,
            veelhoek([
              [170, 122],
              [152, 142],
              [176, 140],
              [166, 160],
              [194, 150],
            ]),
          ); // wangharen
          vul2(K.vacht, K.donker, rond(196, 118, 29), -5, -5);
          vul(
            ROOD_D,
            veelhoek([
              [208, 124],
              [244, 124],
              [240, 130 + bek * 22],
              [210, 134 + bek * 8],
            ]),
            dun(),
          ); // bek van binnen
          om(208, 130, bek, 1, 1, () => {
            vul(
              K.buik,
              kromme([
                [202, 126],
                [246, 130],
                [242, 141],
                [208, 144],
              ]),
            );
            tanden(222, 242, 130, -6, 2);
          }); // onderkaak
          vul(
            K.vacht,
            kromme([
              [204, 100],
              [234, 105],
              [253, 116],
              [248, 129],
              [214, 131],
              [200, 124],
            ]),
          ); // snuit
          tanden(216, 246, 128, 8, 4);
          vul(INK, rond(249, 115, 6), 0);
          streep(
            [
              [220, 106],
              [226, 112],
            ],
            fijn(),
          );
          streep(
            [
              [228, 107],
              [233, 113],
            ],
            fijn(),
          ); // rimpels van het grommen
          if (K.gloei) felOog(205, 107, 9, 1, m, K.gloei, false);
          else {
            oog(205, 109, 7, { dicht: m.dicht, au: m.au, kant: 1, kx: 0.4, wit: ZON });
            if (!m.au) frons(205, 109, 7, 1, 1.3, LW);
          }
        }),
    },
  );
}
const tekenWolf = (p, m) => wolfDier(p, m, { vacht: GRIJS, donker: GRIJS_D, buik: GRIJS_L, manen: GRIJS_D });

// everzwijn: log, borstelige rug, slagtanden, gaat er met de kop omlaag vandoor
function tekenEverzwijn(p, m) {
  if (p.rug) {
    achterDier(
      p,
      m,
      { kl: BRUIN, kl2: BRUIN_D, by: 180, bb: 52, bh: 44, pootDik: 11, hoef: NACHT_D },
      {
        kop: () => {
          for (const k of [-1, 1])
            vul(
              BRUIN,
              veelhoek([
                [128 + k * 14, 128],
                [128 + k * 36, 104],
                [128 + k * 38, 136],
              ]),
            );
          vul(NACHT_D, ster(128, 138, 22, 34, 7, -Math.PI / 2 + Math.PI / 7));
        },
        staart: () =>
          lijn(
            [
              [128, 168],
              [140, 160],
              [136, 148],
              [126, 152],
              [130, 162],
            ],
            BRUIN_D,
            3,
          ),
      },
    );
    return;
  }
  const pad = kromme([
    [50, 178],
    [58, 134],
    [110, 114],
    [168, 120],
    [198, 152],
    [190, 198],
    [130, 212],
    [64, 206],
  ]);
  viervoeter(
    p,
    m,
    {
      x0: 76,
      x1: 176,
      buikY: 206,
      kl: BRUIN,
      kl2: BRUIN_D,
      pootDik: 11,
      hoef: NACHT_D,
      schaal: 0.84,
      dx: -12,
      duik: 11,
      kantel: 0.1,
      stap: 13,
      lijf: pad,
    },
    {
      staart: () => {
        lijn(
          [
            [54, 160],
            [38, 156],
            [36, 140],
            [48, 138],
            [48, 150],
          ],
          BRUIN_D,
          3,
        );
        vul(
          NACHT_D,
          veelhoek([
            [70, 138],
            [78, 110],
            [92, 124],
            [102, 96],
            [116, 114],
            [130, 90],
            [142, 112],
            [158, 94],
            [164, 118],
            [178, 108],
            [180, 130],
          ]),
        ); // borstels
      },
      kop: () =>
        om(180, 160, 0.3 * m.slag - 0.25 * m.terug + 0.1 * m.pijn, 1, 1, () => {
          vul(
            BRUIN,
            veelhoek([
              [176, 140],
              [182, 112],
              [202, 136],
            ]),
          ); // oor
          vul2(BRUIN, BRUIN_D, rond(196, 160, 31), -5, -5);
          slagtand(236, 180, -0.6, 22, 5, BOT_D); // verre slagtand
          vul(
            BRUIN,
            kromme([
              [204, 148],
              [238, 150],
              [250, 164],
              [242, 180],
              [208, 184],
              [198, 168],
            ]),
          ); // snuit
          vul(BUBBLEGUM, ovaal(246, 165, 7, 11.5));
          vlak(INK, rond(246, 161, 1.8));
          vlak(INK, rond(246, 169, 1.8));
          slagtand(222, 184, 0.9, 30, 6); // slagtand
          if (m.slag > 0.3)
            streep(
              [
                [206, 182],
                [226, 186],
              ],
              dun(),
            );
          oog(204, 150, 6, { dicht: m.dicht, au: m.au, kant: 1, kx: 0.4, wit: ZON });
          if (!m.au) frons(204, 150, 6, 1, 1.4, LW);
        }),
    },
  );
}

// goblinkop: puntoren, gele spleetogen, haakneus, brede grijns vol tanden. o: huid, huid2, oog, hoofddeksel(x, y, r), scheef (grote scheve tand)
function goblinKop(P, m, o = {}) {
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
const goblinRomp = P => {
  // leren vest, blote borst, riem met gesp
  if (!P.rug)
    vul(
      GOBLIN,
      veelhoek([
        [P.cx - 8, P.schY - 3],
        [P.cx + 8, P.schY - 3],
        [P.cx, P.schY + 24],
      ]),
      dun(),
    );
  streep(
    [
      [P.cx - P.heupB - 6, P.heupY - 4],
      [P.cx + P.heupB + 6, P.heupY - 4],
    ],
    LW,
    INK,
    false,
  );
  if (!P.rug) vul(ZON, rechthoek(P.cx - 5, P.heupY - 9, 10, 10, 2), dun());
};
const GOBLIN_MAAT = {
  kopR: 30,
  kopY: 118,
  schY: 158,
  schB: 22,
  heupY: 202,
  heupB: 15,
  armL: 36,
  armDik: 9,
  beenDik: 10,
  huid: GOBLIN,
  romp: BRUIN,
  romp2: BRUIN_D,
  broek: GOBLIN_D,
  schoen: BRUIN_D,
  hup: 8,
  wieg: 0.07,
  duik: 15,
  kantel: 0.18,
};

// goblin: met dolk en een valse grijns
function tekenGoblin(p, m) {
  figuur(
    p,
    m,
    { ...GOBLIN_MAAT },
    {
      romp: goblinRomp,
      kop: P =>
        goblinKop(P, m, {
          hoofddeksel: (x, y, r) => {
            vul(
              KORAAL,
              kromme([
                [x - r * 1.02, y - r * 0.3],
                [x - r * 0.8, y - r * 1.05],
                [x + r * 0.8, y - r * 1.05],
                [x + r * 1.02, y - r * 0.3],
                [x, y - r * 0.62],
              ]),
            );
            if (P.rug) {
              vul(KORAAL, ovaal(x, y - r * 0.1, r * 1.06, r * 0.9));
              vul(
                KORAAL,
                veelhoek([
                  [x - 6, y + r * 0.5],
                  [x + 6, y + r * 0.5],
                  [x + 3, y + r * 1.1],
                  [x - 10, y + r * 1.2],
                ]),
                dun(),
              );
            }
          },
        }), // rode hoofddoek
      wapen: () => dolk(30),
    },
  );
}
// goblinboog: goblin met kap, korte boog en een koker op de rug
function tekenGoblinboog(p, m) {
  const span = m.terug;
  figuur(
    p,
    m,
    {
      ...GOBLIN_MAAT,
      romp: MINT_D,
      romp2: '#1d7a50',
      arm: 0.9,
      armTerug: 0.05,
      armSlag: 0.05,
      wapen: -Math.PI / 2,
      wapenTerug: -Math.PI / 2,
      wapenSlag: -Math.PI / 2,
      armLinksTerug: -1.1,
      duik: 4,
      kantel: 0.05,
    },
    {
      achter: P => {
        // pijlkoker
        const kx = P.cx - (P.rug ? 4 : 26),
          ky = P.schY - (P.rug ? 2 : 18);
        om(kx, ky, P.rug ? 0.35 : -0.4, 1, 1, () => {
          for (const dx of [-5, 3]) {
            streep(
              [
                [kx + dx, ky + 4],
                [kx + dx, ky - 14],
              ],
              3,
              BRUIN_D,
              false,
            );
            vul(
              KORAAL,
              veelhoek([
                [kx + dx - 4, ky - 12],
                [kx + dx, ky - 24],
                [kx + dx + 4, ky - 12],
              ]),
              dun(),
            );
          }
          vul(BRUIN, rechthoek(kx - 10, ky, 20, P.rug ? 44 : 30, 5));
        });
      },
      romp: goblinRomp,
      kop: P =>
        goblinKop(P, m, {
          hoofddeksel: (x, y, r) => {
            if (P.rug) {
              vul(
                MINT_D,
                veelhoek([
                  [x - 8, y - r * 0.9],
                  [x + 4, y - r * 1.5],
                  [x + 12, y - r * 0.9],
                ]),
              );
              vul(MINT_D, ovaal(x, y, r * 1.1, r * 1.04));
            } else
              vul(
                MINT_D,
                kromme([
                  [x - r * 1.1, y - r * 0.15],
                  [x - r * 0.95, y - r * 1.15],
                  [x + 6, y - r * 1.5],
                  [x + r * 0.95, y - r * 1.15],
                  [x + r * 1.1, y - r * 0.15],
                  [x, y - r * 0.6],
                ]),
              );
          },
        }),
      wapen: () => {
        // boog: de pees gaat naar achteren bij het spannen, de pijl is weg na het schot
        streep(
          [
            [-30, -6],
            [0, -6 - 20 * span],
            [30, -6],
          ],
          2.5,
          CREAM,
          false,
        );
        rand(
          open([
            [-30, -6],
            [0, 22],
            [30, -6],
          ]),
          5 + 2 * LW,
        );
        rand(
          open([
            [-30, -6],
            [0, 22],
            [30, -6],
          ]),
          5,
          BRUIN,
        );
        if (span > 0.05) {
          streep(
            [
              [0, -6 - 20 * span],
              [0, 30 - 20 * span],
            ],
            3,
            BRUIN_D,
            false,
          );
          vul(
            GRIJS_L,
            veelhoek([
              [-5, 28 - 20 * span],
              [0, 40 - 20 * span],
              [5, 28 - 20 * span],
            ]),
            dun(),
          );
        }
      },
    },
  );
}

// bandiet: kap, sjaal voor de mond, zwaard
function tekenBandiet(p, m) {
  figuur(
    p,
    m,
    {
      cx: 108,
      kopR: 24,
      kopY: 80,
      schY: 116,
      schB: 31,
      heupY: 184,
      heupB: 19,
      armL: 48,
      huid: HUID,
      romp: BRUIN,
      romp2: BRUIN_D,
      mouw: NACHT,
      broek: NACHT_D,
      schoen: BRUIN_D,
      duik: 9,
    },
    {
      achter: P =>
        vul2(
          NACHT,
          NACHT_D,
          veelhoek([
            [P.cx - 34, P.schY - 2],
            [P.cx + 34, P.schY - 2],
            [P.cx + 40 + 4 * m.s, 206],
            [P.cx + 10, 198],
            [P.cx - 20, 208],
            [P.cx - 42 + 4 * m.s, 200],
          ]),
        ), // korte cape
      romp: P => {
        streep(
          [
            [P.cx - P.heupB - 6, P.heupY - 6],
            [P.cx + P.heupB + 6, P.heupY - 6],
          ],
          LW,
          INK,
          false,
        );
        if (!P.rug) {
          vul(ZON, rechthoek(P.cx - 5, P.heupY - 11, 10, 10, 2), dun());
          streep(
            [
              [P.cx - 26, P.schY + 4],
              [P.cx + 18, P.heupY - 10],
            ],
            LW * 0.8,
            BRUIN_D,
            false,
          );
        } // schouderriem
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        vul2(
          NACHT,
          NACHT_D,
          kromme([
            [x - r * 1.35, y + r * 0.9],
            [x - r * 1.3, y - r * 0.9],
            [x + 4, y - r * 1.75],
            [x + r * 1.3, y - r * 0.9],
            [x + r * 1.35, y + r * 0.9],
            [x, y + r * 1.25],
          ]),
          -5,
          -4,
        ); // kap
        if (P.rug) return;
        vul(HUID, ovaal(x, y + 1, r * 0.92, r * 0.86), dun());
        binnen(ovaal(x, y + 1, r * 0.92, r * 0.86), () => {
          vlak(NACHT_D, rechthoek(x - r, y - r, 2 * r, r * 0.62, 0));
          vlak(KORAAL, rechthoek(x - r, y + r * 0.1, 2 * r, r, 0));
        }); // schaduw van de kap, sjaal
        streep(
          [
            [x - r * 0.86, y + r * 0.12],
            [x, y + r * 0.02],
            [x + r * 0.86, y + r * 0.12],
          ],
          dun(),
        );
        rand(ovaal(x, y + 1, r * 0.92, r * 0.86), dun());
        vul(
          KORAAL,
          veelhoek([
            [x - r * 0.9, y + r * 0.5],
            [x - r * 1.6 - 3 * m.ad, y + r * 0.9],
            [x - r * 1.3, y + r * 1.3 + 3 * m.s],
          ]),
          dun(),
        ); // sjaalpunt
        ogen(x, y - r * 0.12, r * 0.4, r * 0.2, m, { boos: 1.5, fronsDik: LW * 0.8, kx: 0.3 });
      },
      wapen: () => zwaard(50),
    },
  );
}

// ================================================================== Gebied 2: het donkere woud

// spin (harig, reuzen) en gifspin (felgroen, glad, druipt van het gif). K: lijf, lijf2, poot, gewricht, oog, harig, gif
function spinSoort(p, m, K) {
  const bol = (x, y, r, n) => (K.harig ? ster(x, y, r - 1, r + 4, Math.round(n * 1.7), 0.1) : rond(x, y, r));
  spinDier(
    p,
    m,
    {
      hy: 198,
      heup: 24,
      v0: 40,
      v1: 52,
      k0: 46,
      k1: 40,
      kh0: 10,
      kh1: 50,
      poot: K.poot,
      gewricht: K.gewricht,
      dik: K.harig ? 8 : 5,
    },
    {
      achterlijf: rug => {
        const y = rug ? 172 : 132 + 3 * m.ad,
          r = rug ? 58 : 54;
        vul2(K.lijf, K.lijf2, bol(128, y, r, 20), -7, -7);
        if (K.harig)
          vul(
            KORAAL,
            veelhoek([
              [116, y - 22],
              [140, y - 22],
              [128, y - 4],
              [140, y + 14],
              [116, y + 14],
              [128, y - 4],
            ]),
            dun(),
          ); // rode zandloper
        else
          binnen(rond(128, y, r - LW / 2), () => {
            for (const dy of [-26, 0, 26])
              rand(
                open([
                  [128 - r, y + dy - 12],
                  [128, y + dy + 10],
                  [128 + r, y + dy - 12],
                ]),
                9,
                PAARS_D,
              );
          });
      },
      kop: rug => {
        if (rug) {
          vul2(K.lijf, K.lijf2, bol(128, 126, 30, 13), -4, -4);
          return;
        }
        const y = 196,
          r = 35;
        for (const k of [-1, 1]) {
          // gifkaken
          vul(
            BOT,
            kromme([
              [128 + k * 6, y + 14],
              [128 + k * 20, y + 20],
              [128 + k * 14 - k * 6 * m.slag, y + 38 + 4 * m.slag],
              [128 + k * 4, y + 28],
            ]),
            dun(),
          );
          if (K.gif)
            vul(
              GIF,
              kromme([
                [128 + k * 24, y + 22],
                [128 + k * 28, y + 30 + 3 * m.ad],
                [128 + k * 24, y + 37 + 3 * m.ad],
                [128 + k * 20, y + 30 + 3 * m.ad],
              ]),
              fijn(),
            );
        }
        vul2(K.lijf, K.lijf2, bol(128, y, r, 15), -5, -5);
        felleOgen(128, y - 2, 15, 11, m, K.oog, false);
        for (const [dx, dy, rr] of [
          [30, -12, 5.5],
          [9, -19, 4.5],
        ])
          for (const k of [-1, 1]) if (!m.au) vul(K.oog, rond(128 + k * dx, y + dy, rr), dun()); // extra oogjes
      },
    },
  );
}
const tekenSpin = (p, m) =>
  spinSoort(p, m, { lijf: '#6b5a80', lijf2: '#4d4063', poot: '#4d4063', gewricht: '#6b5a80', oog: KORAAL, harig: true });
const tekenGifspin = (p, m) => spinSoort(p, m, { lijf: GIF, lijf2: GIF_D, poot: PAARS_D, gewricht: GIF, oog: ZON, gif: true });
const tekenSchemerwolf = (p, m) => wolfDier(p, m, { vacht: NACHT, donker: NACHT_D, buik: PAARS_D, manen: PAARS, gloei: ZON });

// boomgeest: kromme, boosaardige boom met takarmen en wortelvoeten
function tekenBoomgeest(p, m) {
  lijf(m, { hup: 3, wieg: 0.05, duik: 6, kantel: 0.1 }, () => {
    if (p.rug) {
      g.translate(256, 0);
      g.scale(-1, 1);
    }
    g.translate(128, 240);
    g.scale(0.9, 0.9);
    g.translate(-132, -240);
    const klauw = (x, y, hoek) => {
      for (const da of [-0.6, 0, 0.6])
        lijn(
          [
            [x, y],
            [x + 16 * Math.cos(hoek + da), y + 16 * Math.sin(hoek + da)],
          ],
          BRUIN_D,
          3,
          false,
        );
    };
    for (const [k, b] of [
      [-1, 52],
      [1, 54],
      [-1, 24],
      [1, 26],
    ]) {
      // wortels
      const til = b > 30 ? Math.max(0, k * m.s) * 9 : Math.max(0, -k * m.s) * 6;
      lijn(
        [
          [124 + k * 12, 204],
          [124 + k * b * 0.6, 222 - til],
          [124 + k * b, 236 - til],
        ],
        BRUIN_D,
        b > 30 ? 9 : 7,
      );
    }
    // takken op de kruin (dood hout, een paar blaadjes)
    for (const [a, b, c] of [
      [
        [110, 66],
        [96, 38],
        [78, 30],
      ],
      [
        [101, 46],
        [104, 26],
        [100, 14],
      ],
      [
        [138, 62],
        [152, 36],
        [172, 28],
      ],
      [
        [150, 42],
        [150, 24],
        [156, 14],
      ],
      [
        [124, 60],
        [124, 40],
        [130, 28],
      ],
    ])
      lijn([a, b, c], BRUIN_D, 5);
    blad(80, 30, -1.2 + 0.1 * m.ad, 0.8);
    blad(172, 28, 1.0 - 0.1 * m.ad, 0.8);
    blad(131, 28, 0.3, 0.7, GIF_D);
    // linkerarm
    lijn(
      [
        [98, 132],
        [68, 120],
        [50, 152 + 6 * m.s],
      ],
      BRUIN,
      10,
    );
    klauw(50, 152 + 6 * m.s, 1.9);
    // stam, krom gegroeid
    const stam = kromme([
      [96, 238],
      [98, 190],
      [86, 140],
      [96, 84],
      [120, 56],
      [150, 60],
      [168, 96],
      [158, 150],
      [164, 200],
      [160, 238],
      [128, 244],
    ]);
    vul2(BRUIN, BRUIN_D, stam, -8, -4);
    binnen(stam, () => {
      vlak(MINT_D, ovaal(92, 112, 14, 22));
      for (const [x, y] of [
        [146, 176],
        [112, 196],
        [150, 214],
      ])
        streep(
          [
            [x, y],
            [x + 3, y + 16],
          ],
          dun(),
          BRUIN_D,
          false,
        );
    }); // mos en bast
    rand(stam);
    if (!p.rug) {
      // gezicht: holle, schuine ogen met een gifgroene gloed, gekartelde mond
      for (const k of [-1, 1]) {
        vul(
          INK,
          veelhoek([
            [128 + k * 6, 112],
            [128 + k * 30, 94],
            [128 + k * 28, 116],
            [128 + k * 12, 122],
          ]),
          dun(),
        );
        if (!m.dicht) vlak(GIF, rond(128 + k * 20, 110, 4.5));
      }
      const open_ = 8 + 16 * m.slag + 6 * m.terug;
      vul(
        INK,
        veelhoek([
          [104, 142],
          [114, 136],
          [122, 144],
          [130, 136],
          [138, 144],
          [146, 136],
          [154, 142],
          [146, 142 + open_],
          [138, 136 + open_],
          [130, 144 + open_],
          [122, 136 + open_],
          [114, 144 + open_],
        ]),
        dun(),
      );
    } else vul(INK, ovaal(126, 130, 10, 14), dun()); // knoestgat
    // rechterarm: haalt hoog uit en ramt omlaag
    const a = 0.5 - 1.9 * m.terug + 0.25 * m.slag + 0.08 * m.ad,
      L = 62 + 8 * m.slag;
    const el = [156 + 34 * Math.cos(a - 0.5), 130 + 34 * Math.sin(a - 0.5)],
      hand = [156 + L * Math.cos(a), 130 + L * Math.sin(a)];
    lijn([[156, 130], el, hand], BRUIN, 10);
    klauw(hand[0], hand[1], a + 0.3);
    blad(el[0], el[1], a - 1.6, 0.7);
  });
}

// heks: moerasheks met punthoed en staf
function tekenHeks(p, m) {
  const gloed = 1 + 0.15 * m.ad + 0.6 * m.slag;
  figuur(
    p,
    m,
    {
      cx: 118,
      kopR: 25,
      kopY: 100,
      schY: 134,
      schB: 26,
      heupY: 190,
      heupB: 18,
      armL: 42,
      armDik: 9,
      huid: '#b5cf7c',
      gewaad: PAARS_D,
      gewaad2: NACHT,
      zoom: 44,
      rafel: true,
      schoen: NACHT_D,
      mouw: PAARS_D,
      arm: 0.75,
      armTerug: -0.3,
      armSlag: 0.2,
      wapen: -1.5,
      wapenTerug: -1.9,
      wapenSlag: -1.15,
      wieg: 0.03,
      duik: 5,
    },
    {
      romp: P => {
        streep(
          [
            [P.cx - 24, P.heupY - 8],
            [P.cx + 24, P.heupY - 8],
          ],
          LW * 0.8,
          INK,
          false,
        );
        if (!P.rug) vul(GIF, rond(P.cx + 14, P.heupY + 6, 7), dun());
      }, // riem met een flesje gif
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        for (const k of [-1, 1])
          vul(
            GRIJS_L,
            kromme([
              [x + k * r * 0.5, y - r * 0.6],
              [x + k * r * 1.25, y - r * 0.3],
              [x + k * (r * 1.35 + 3 * m.s), y + r * 1.3],
              [x + k * r * 0.7, y + r * 0.9],
            ]),
          ); // grijs haar
        if (P.rug)
          vul(
            GRIJS_L,
            kromme([
              [x - r, y - r * 0.6],
              [x + r, y - r * 0.6],
              [x + r * 1.1, y + r * 1.2],
              [x, y + r * 1.5],
              [x - r * 1.1, y + r * 1.2],
            ]),
          );
        else {
          vul2(
            '#b5cf7c',
            '#8fae58',
            kromme([
              [x - r, y - r * 0.6],
              [x + r, y - r * 0.6],
              [x + r * 0.9, y + r * 0.5],
              [x + 4, y + r * 1.35],
              [x - r * 0.9, y + r * 0.5],
            ]),
            -4,
            -4,
          ); // spitse kin
          felleOgen(x, y - r * 0.1, r * 0.42, r * 0.26, m, ZON);
          if (!m.au)
            for (const k of [-1, 1])
              streep(
                [
                  [x + k * r * 0.75, y - r * 0.5],
                  [x + k * r * 0.15, y - r * 0.22],
                ],
                LW * 0.8,
                INK,
                false,
              );
          if (m.slag > 0.3) mondOpen(x - 2, y + r * 0.62, 8, 7, false);
          else
            streep(
              [
                [x - r * 0.4, y + r * 0.55],
                [x - 2, y + r * 0.72],
                [x + r * 0.3, y + r * 0.5],
              ],
              dun(),
            );
          vul2(
            '#b5cf7c',
            '#8fae58',
            kromme([
              [x - 3, y - r * 0.1],
              [x + 20, y + r * 0.2],
              [x + 16, y + r * 0.42],
              [x - 4, y + r * 0.32],
            ]),
            -2,
            -3,
            dun(),
          );
          vlak(INK, rond(x + 10, y + r * 0.12, 2)); // haakneus met wrat
        }
        // punthoed met geknikte punt en gesp
        vul(
          NACHT,
          veelhoek([
            [x - r * 0.95, y - r * 0.62],
            [x - 4, y - r * 2.2],
            [x + 16 + 4 * m.s, y - r * 2.95],
            [x + 8, y - r * 2.1],
            [x + r * 0.95, y - r * 0.62],
          ]),
        );
        vul2(NACHT, NACHT_D, ovaal(x, y - r * 0.62, r * 1.7, r * 0.34), -3, -3);
        if (!P.rug) vul(ZON, rechthoek(x - 6, y - r * 1.2, 12, 9, 2), dun());
      },
      wapen: () => {
        // kromme staf met een gifgroene bol
        staf(58, BRUIN, 40);
        if (m.slag > 0.1) vul(ZON, ster(64, 0, 11, 12 + 10 * m.slag, 8, p.aanval * 9), dun());
        vul(
          BRUIN,
          kromme([
            [50, -8],
            [66, -14],
            [78, 0],
            [66, 14],
            [50, 8],
            [60, 0],
          ]),
          dun(),
        );
        vul(GIF, rond(64, 0, 8 * gloed), dun());
        vlak(CREAM, rond(61, -3, 2.5));
      },
    },
  );
}

// ================================================================== Kerkers en overig

// oefenpop: stropop op een paal, met een schietschijf op de borst en een oude helm
function tekenOefenpop(p, m) {
  const wiebel = 0.025 * m.ad + 0.22 * m.pijn * Math.sin(m.pijn * 9) + 0.04 * m.s,
    zwaai = 0.35 * m.slag - 0.25 * m.terug;
  vul2(BRUIN, BRUIN_D, ovaal(128, 234, 40, 8), -3, -3);
  om(128, 234, wiebel, 1, 1, () => {
    lijn(
      [
        [128, 232],
        [128, 70],
      ],
      BRUIN,
      9,
      false,
    );
    om(128, 126, zwaai, 1, 1, () => {
      // dwarsbalk met strohanden
      for (const k of [-1, 1]) vul(ZON_D, ster(128 + k * 70, 126, 7, 17, 6, 0.3));
      lijn(
        [
          [62, 126],
          [194, 126],
        ],
        BRUIN,
        8,
        false,
      );
    });
    vul(
      ZON_D,
      veelhoek([
        [98, 196],
        [104, 216],
        [112, 200],
        [120, 220],
        [128, 202],
        [136, 220],
        [144, 200],
        [152, 216],
        [158, 196],
      ]),
    ); // stro onderuit
    vul2(
      ZAND,
      ZAND_D,
      kromme([
        [94, 110],
        [162, 110],
        [168, 160],
        [158, 204],
        [98, 204],
        [88, 160],
      ]),
    ); // jutezak
    streep(
      [
        [96, 190],
        [128, 194],
        [160, 190],
      ],
      dun(),
      BRUIN_D,
    );
    if (p.rug) {
      for (const y of [130, 150, 170])
        streep(
          [
            [122, y],
            [134, y + 8],
          ],
          dun(),
          BRUIN_D,
          false,
        );
      streep(
        [
          [128, 122],
          [128, 186],
        ],
        dun(),
        BRUIN_D,
        false,
      );
    } // naad met steken
    else {
      for (const [r, kl] of [
        [30, CREAM],
        [21, KORAAL],
        [12, CREAM],
        [5, KORAAL],
      ])
        vul(kl, rond(128, 154, r), r === 30 ? LW : fijn());
    } // schietschijf
    vul(
      ZON_D,
      veelhoek([
        [108, 104],
        [112, 116],
        [120, 106],
        [128, 118],
        [136, 106],
        [144, 116],
        [148, 104],
      ]),
    ); // strokraag
    vul2(ZAND, ZAND_D, rond(128, 80, 27), -5, -5);
    if (!p.rug) {
      // genaaid gezicht
      for (const k of [-1, 1]) {
        const ex = 128 + k * 11;
        if (m.au)
          streep(
            [
              [ex - 6, 80],
              [ex + 6, 80],
            ],
            dun(),
            INK,
            false,
          );
        else {
          streep(
            [
              [ex - 5, 75],
              [ex + 5, 85],
            ],
            dun(),
            INK,
            false,
          );
          streep(
            [
              [ex + 5, 75],
              [ex - 5, 85],
            ],
            dun(),
            INK,
            false,
          );
        }
      }
      streep(
        [
          [114, 96],
          [142, 96],
        ],
        dun(),
        INK,
        false,
      );
      for (const x of [120, 128, 136])
        streep(
          [
            [x, 92],
            [x, 100],
          ],
          fijn(),
          INK,
          false,
        );
    }
    om(128, 62, -0.2, 1, 1, () => {
      vul2(
        GRIJS,
        GRIJS_D,
        kromme([
          [100, 68],
          [102, 40],
          [128, 28],
          [154, 40],
          [156, 68],
        ]),
        -4,
        -4,
      );
      vul(GRIJS_D, rechthoek(96, 62, 64, 9, 4), dun());
    }); // deukhelm
  });
}

// ================================================================== De bazen

// orkkop: brede kaak, slagtanden omhoog, zware wenkbrauw. o: huid, huid2, oog, helm(x, y, r), kaak (kleur van een ijzeren onderkaak), open
function orkKop(P, m, o = {}) {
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
// schedel: holle schuine oogkassen met een gloeiend puntje. o: oog (kleur), fel (groter), open, helm(x, y, r)
function schedel(P, m, o = {}) {
  const [x, y] = P.kop,
    r = P.kopR,
    kaak = r * (0.1 + 0.4 * m.slag + (o.open || 0));
  if (!P.rug) {
    vul(BOT_D, rechthoek(x - r * 0.5, y + r * 0.5 + kaak, r, r * 0.52, 5), dun());
    for (let i = 0; i < 4; i++)
      streep(
        [
          [x - r * 0.3 + i * r * 0.2, y + r * 0.55 + kaak],
          [x - r * 0.3 + i * r * 0.2, y + r * 0.8 + kaak],
        ],
        fijn(),
        INK,
        false,
      );
  }
  vul2(
    BOT,
    BOT_D,
    kromme([
      [x - r, y - r * 0.1],
      [x - r * 0.78, y - r],
      [x + r * 0.78, y - r],
      [x + r, y - r * 0.1],
      [x + r * 0.62, y + r * 0.8],
      [x - r * 0.62, y + r * 0.8],
    ]),
    -5,
    -5,
  );
  if (o.helm) o.helm(x, y, r);
  if (P.rug) {
    if (!o.helm)
      streep(
        [
          [x - 4, y - r * 0.7],
          [x + 3, y - r * 0.35],
          [x - 3, y - r * 0.1],
        ],
        fijn(),
        INK,
        false,
      );
    return;
  }
  for (const k of [-1, 1]) {
    vul(
      INK,
      veelhoek([
        [x + k * r * 0.12, y - r * 0.02],
        [x + k * r * 0.74, y - r * 0.42],
        [x + k * r * 0.72, y + r * 0.14],
        [x + k * r * 0.3, y + r * 0.24],
      ]),
      dun(),
    );
    if (!m.dicht) vlak(o.oog || GIF, rond(x + k * r * 0.46, y - r * 0.02, r * (o.fel ? 0.2 : 0.13)));
  }
  vul(
    INK,
    veelhoek([
      [x, y + r * 0.26],
      [x - r * 0.11, y + r * 0.48],
      [x + r * 0.11, y + r * 0.48],
    ]),
    0,
  );
  for (let i = 0; i < 5; i++)
    streep(
      [
        [x - r * 0.36 + i * r * 0.18, y + r * 0.6],
        [x - r * 0.36 + i * r * 0.18, y + r * 0.78],
      ],
      fijn(),
      INK,
      false,
    );
}
// stoomwolkje (voor wie razend is)
function stoom(x, y, s) {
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

// goblinbaas (baas): Snagga Scheeftand, dikke hoofdman met knots en bottenketting; fase 1 = razend
function tekenGoblinbaas(p, m) {
  const woest = p.fase >= 1,
    tril = woest ? 1.5 * Math.sin(p.adem * TAU * 6) : 0;
  g.save();
  g.translate(tril, 0);
  figuur(
    p,
    m,
    {
      cx: 108,
      kopR: 34,
      kopY: 92,
      schY: 134,
      schB: 44,
      heupY: 200,
      heupB: 32,
      armL: 44,
      armDik: 14,
      beenDik: 14,
      huid: GOBLIN,
      romp: GOBLIN,
      romp2: GOBLIN_D,
      broek: GOBLIN_D,
      schoen: BRUIN_D,
      hup: 4,
      wieg: 0.06,
      duik: 5,
      arm: woest ? 0.5 : 1.1,
      armSlag: 0.8,
      wapen: woest ? -1.7 : -1.3,
      wapenSlag: 1.25,
    },
    {
      romp: P => {
        vul2(GOBLIN, GOBLIN_D, ovaal(P.cx, 178, 50, 38), -6, -6); // dikke buik
        if (!P.rug) {
          streep(
            [
              [P.cx - 4, 190],
              [P.cx + 4, 190],
            ],
            dun(),
          );
        }
        vul2(
          BRUIN,
          BRUIN_D,
          veelhoek([
            [P.cx - 44, 198],
            [P.cx + 44, 198],
            [P.cx + 30, 222],
            [P.cx + 8, 214],
            [P.cx - 10, 224],
            [P.cx - 32, 214],
          ]),
          -4,
          -4,
        ); // lendendoek
        streep(
          [
            [P.cx - 46, 198],
            [P.cx + 46, 198],
          ],
          LW * 1.2,
          INK,
          false,
        );
        if (!P.rug) {
          vul(BOT, rond(P.cx, 198, 9), dun());
          vlak(INK, rond(P.cx - 3, 197, 2));
          vlak(INK, rond(P.cx + 3, 197, 2)); // schedelgesp
          for (let i = 0; i < 5; i++) {
            const bx = P.cx - 28 + i * 14,
              by = P.schY + 8 + 10 * Math.sin(((i + 0.5) / 5) * Math.PI);
            lijn(
              [
                [bx, by],
                [bx + (i - 2) * 1.5, by + 13],
              ],
              BOT,
              4,
              false,
            );
          } // bottenketting
        } else
          streep(
            [
              [P.cx - 30, P.schY + 4],
              [P.cx, P.schY + 12],
              [P.cx + 30, P.schY + 4],
            ],
            dun(),
            BOT_D,
          );
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        goblinKop(P, m, {
          scheef: true,
          oog: woest ? KORAAL : ZON,
          open: woest ? 0.35 : 0,
          hoofddeksel: () => {
            for (const k of [-1, 1])
              vul(
                BOT,
                veelhoek([
                  [x + k * r * 0.55, y - r * 0.78],
                  [x + k * r * 1.05, y - r * 1.75],
                  [x + k * r * 0.95, y - r * 0.6],
                ]),
              ); // hoorns
            vul2(
              GRIJS,
              GRIJS_D,
              kromme([
                [x - r * 1.02, y - r * 0.38],
                [x - r * 0.8, y - r * 1.1],
                [x + r * 0.8, y - r * 1.1],
                [x + r * 1.02, y - r * 0.38],
                [x, y - r * 0.6],
              ]),
              -4,
              -4,
            ); // ijzeren kap
            if (P.rug) vul2(GRIJS, GRIJS_D, ovaal(x, y - r * 0.2, r * 1.04, r * 0.82), -4, -4);
          },
        });
        for (const k of [-1, 1]) rand(rond(x + k * (r + 14), y - r * 0.28, 5), 3, ZON_D); // oorringen
        if (woest && !P.rug) {
          stoom(x - r - 20, y - r * 1.2 - 3 * m.ad, 1);
          stoom(x + r + 22, y - r * 1.3 + 3 * m.ad, 0.9);
        }
      },
      wapen: () => knots(50),
    },
  );
  g.restore();
}

// spinnenkoningin (baas): enorme spin met een kroon van stekels en acht ogen; fase 1 = rode ogen, stekels overeind
function tekenSpinnenkoningin(p, m) {
  const woest = p.fase >= 1,
    oogKl = woest ? KORAAL : ZON,
    st = woest ? 1.5 : 1;
  const kroon = (x, y, r) => {
    for (const [dx, h] of [
      [-0.8, 16],
      [-0.42, 24],
      [0, 30],
      [0.42, 24],
      [0.8, 16],
    ])
      vul(
        BOT,
        veelhoek([
          [x + dx * r - 7, y - r * 0.7],
          [x + dx * r * 1.25, y - r * 0.8 - h * st],
          [x + dx * r + 7, y - r * 0.7],
        ]),
      );
  };
  spinDier(
    p,
    m,
    {
      hy: 192,
      heup: 30,
      v0: 42,
      v1: 50,
      k0: 54,
      k1: 34,
      kh0: 14,
      kh1: 62,
      poot: NACHT,
      gewricht: PAARS,
      dik: 8,
      hup: 3,
      groei: 0.04,
    },
    {
      achterlijf: rug => {
        const y = rug ? 170 : 116 + 3 * m.ad,
          r = rug ? 62 : 58;
        for (let i = 0; i < 7; i++) {
          const a = Math.PI * (1.12 + i * 0.127),
            ca = Math.cos(a),
            sa = Math.sin(a),
            L = (i % 2 ? 12 : 18) * st;
          vul(
            BOT,
            veelhoek([
              [128 + ca * (r - 4) - sa * 8, y + sa * (r - 4) + ca * 8],
              [128 + ca * (r + L), y + sa * (r + L)],
              [128 + ca * (r - 4) + sa * 8, y + sa * (r - 4) - ca * 8],
            ]),
          );
        }
        vul2(PAARS_D, NACHT, rond(128, y, r), -8, -8);
        binnen(rond(128, y, r - LW / 2), () => {
          for (const k of [-1, 1]) vlak(BUBBLEGUM, ovaal(128 + k * 30, y - 16, 9, 14, k * 0.5));
          vlak(
            BUBBLEGUM,
            veelhoek([
              [112, y + 6],
              [128, y + 34],
              [144, y + 6],
              [128, y + 16],
            ]),
          );
        }); // doodskop-achtige tekening
      },
      kop: rug => {
        if (rug) {
          kroon(128, 112, 30);
          vul2(PAARS_D, NACHT, rond(128, 112, 30), -4, -4);
          return;
        }
        const y = 190,
          r = 42;
        for (const k of [-1, 1])
          vul(
            BOT,
            kromme([
              [128 + k * 8, y + 20],
              [128 + k * 26, y + 24],
              [128 + k * 16 - k * 8 * m.slag, y + 46 + 2 * st],
              [128 + k * 4, y + 34],
            ]),
            dun(),
          ); // gifkaken
        kroon(128, y, r);
        vul2(PAARS_D, NACHT, rond(128, y, r), -6, -6);
        felleOgen(128, y + 2, 17, 13 + (woest ? 2 : 0), m, oogKl, true);
        if (!m.au) {
          for (const [dx, dy, rr] of [
            [34, -8, 6],
            [24, -24, 5],
            [8, -18, 4],
          ])
            for (const k of [-1, 1]) vul(oogKl, rond(128 + k * dx, y + dy, rr), dun());
        }
        if (woest && !m.au)
          for (const k of [-1, 1])
            streep(
              [
                [128 + k * 34, y - 16],
                [128 + k * 6, y - 2],
              ],
              LW,
              INK,
              false,
            );
      },
    },
  );
}

// orkbaas (baas): Gorruk IJzerkaak, zwaar gepantserd, tweehandige bijl; fase 1 = razend
function tekenOrkbaas(p, m) {
  const woest = p.fase >= 1;
  figuur(
    p,
    m,
    {
      cx: 106,
      kopR: 29,
      kopY: 86,
      schY: 126,
      schB: 44,
      heupY: 192,
      heupB: 27,
      armL: 46,
      armDik: 16,
      beenDik: 16,
      huid: ORK,
      romp: GRIJS,
      romp2: GRIJS_D,
      mouw: ORK,
      broek: ZWART,
      schoen: GRIJS_D,
      hup: 4,
      wieg: 0.05,
      duik: 5,
      arm: woest ? 0.7 : 1.1,
      armSlag: 0.75,
      wapen: woest ? -1.55 : -1.25,
      wapenTerug: -2.3,
      wapenSlag: 1.2,
    },
    {
      achter: P =>
        vul2(
          BRUIN,
          BRUIN_D,
          veelhoek([
            [P.cx - 46, P.schY],
            [P.cx + 46, P.schY],
            [P.cx + 50 + 4 * m.s, 214],
            [P.cx + 30, 204],
            [P.cx + 12, 218],
            [P.cx - 8, 204],
            [P.cx - 28, 218],
            [P.cx - 50 + 4 * m.s, 206],
          ]),
        ), // bontmantel
      romp: P => {
        if (P.rug) return;
        streep(
          [
            [P.cx, P.schY],
            [P.cx, P.heupY - 8],
          ],
          dun(),
          GRIJS_D,
          false,
        );
        streep(
          [
            [P.cx - 30, P.schY + 26],
            [P.cx, P.schY + 34],
            [P.cx + 30, P.schY + 26],
          ],
          dun(),
          GRIJS_D,
        );
        streep(
          [
            [P.cx - P.heupB - 8, P.heupY - 4],
            [P.cx + P.heupB + 8, P.heupY - 4],
          ],
          LW * 1.2,
          INK,
          false,
        );
        vul(BOT, rond(P.cx, P.heupY - 4, 9), dun());
        vlak(INK, rond(P.cx - 3, P.heupY - 5, 2));
        vlak(INK, rond(P.cx + 3, P.heupY - 5, 2));
        for (const k of [-1, 1])
          vul2(
            GRIJS,
            GRIJS_D,
            veelhoek([
              [P.cx + k * 6, P.heupY + 2],
              [P.cx + k * 30, P.heupY + 2],
              [P.cx + k * 26, P.heupY + 26],
              [P.cx + k * 10, P.heupY + 20],
            ]),
            -3,
            -3,
          ); // heupplaten
      },
      schouders: P => {
        for (const k of [-1, 1]) {
          const sx = P.cx + k * (P.schB + 4),
            sy = P.schY + 2;
          vul(
            BOT,
            veelhoek([
              [sx - 7, sy - 8],
              [sx + k * 12, sy - 34],
              [sx + 9, sy - 6],
            ]),
          );
          vul2(GRIJS, GRIJS_D, ovaal(sx, sy, 20, 15), -4, -4);
        }
      },
      kop: P =>
        orkKop(P, m, {
          kaak: GRIJS_L,
          oog: woest ? KORAAL : ZON,
          open: woest ? 0.3 : 0,
          helm: (x, y, r) => {
            for (const k of [-1, 1])
              vul(
                BOT,
                kromme([
                  [x + k * r * 0.7, y - r * 0.6],
                  [x + k * r * 1.7, y - r * 0.9],
                  [x + k * r * 1.5, y - r * 1.9],
                  [x + k * r * 1.2, y - r * 1.0],
                  [x + k * r * 0.8, y - r * 0.95],
                ]),
              ); // hoorns
            vul2(
              GRIJS_D,
              ZWART,
              kromme([
                [x - r * 1.05, y - r * 0.42],
                [x - r * 0.8, y - r * 1.1],
                [x + r * 0.8, y - r * 1.1],
                [x + r * 1.05, y - r * 0.42],
                [x, y - r * 0.62],
              ]),
              -4,
              -4,
            );
            if (P.rug) vul2(GRIJS_D, ZWART, ovaal(x, y - r * 0.1, r * 1.06, r * 0.95), -4, -4);
            else
              vul(
                GRIJS_D,
                veelhoek([
                  [x - 5, y - r * 0.75],
                  [x + 5, y - r * 0.75],
                  [x, y - r * 0.08],
                ]),
                dun(),
              ); // neusstuk
          },
        }),
      wapen: () => bijl(52, true),
    },
  );
  if (woest && !p.rug) {
    stoom(46 + 3 * m.ad, 58, 0.9);
    stoom(160 - 3 * m.ad, 50, 0.8);
  }
}

// farao (baas): ondode farao met gouden masker, kromstaf en zwachtels; fase 1 = gloeiende ogen, zwachtels los
function tekenFarao(p, m) {
  const los = p.fase >= 1,
    wap = Math.sin(p.adem * TAU * 2);
  const sliert = (x, y, k, L) =>
    lijn(
      [
        [x, y],
        [x + k * L * 0.4, y + 10 + 6 * wap],
        [x + k * L * 0.75, y - 4 - 6 * wap],
        [x + k * L, y + 8 + 5 * wap],
      ],
      BOT,
      5,
    );
  figuur(
    p,
    m,
    {
      cx: 110,
      kopR: 26,
      kopY: 86,
      schY: 128,
      schB: 33,
      heupY: 190,
      heupB: 20,
      armL: 44,
      huid: BOT,
      romp: BOT,
      romp2: BOT_D,
      mouw: BOT,
      broek: BOT,
      schoen: ZON_D,
      arm: 0.75,
      armTerug: -0.5,
      armSlag: 0.2,
      wapen: -1.5,
      wapenTerug: -2.0,
      wapenSlag: -1.1,
      wieg: 0.03,
      duik: 5,
      hup: 3,
    },
    {
      achter: P => {
        if (los) {
          sliert(P.cx - 34, 150, -1, 46);
          sliert(P.cx + 20, 200, 1, 52);
          sliert(P.cx - 24, 206, -1, 40);
        }
      },
      romp: P => {
        binnen(P.romp, () => {
          for (let i = 0; i < 6; i++)
            streep(
              [
                [P.cx - 44, P.schY + 6 + i * 13],
                [P.cx + 44, P.schY - 4 + i * 13 + (i % 2 ? 12 : 0)],
              ],
              fijn(),
              BOT_D,
              false,
            );
        }); // zwachtels
        vul2(
          BLAUW,
          BLAUW_D,
          veelhoek([
            [P.cx - 14, P.heupY - 4],
            [P.cx + 14, P.heupY - 4],
            [P.cx + 10, P.heupY + 34],
            [P.cx, P.heupY + 40],
            [P.cx - 10, P.heupY + 34],
          ]),
          -3,
          -3,
        ); // schort
        if (!P.rug)
          streep(
            [
              [P.cx, P.heupY],
              [P.cx, P.heupY + 34],
            ],
            4,
            ZON,
            false,
          );
        vul(ZON, rechthoek(P.cx - 26, P.heupY - 10, 52, 10, 3));
        if (!P.rug) {
          // brede kraag
          const kraag = () => {
            g.moveTo(P.cx - 30, P.schY - 4);
            g.quadraticCurveTo(P.cx, P.schY + 44, P.cx + 30, P.schY - 4);
            g.closePath();
          };
          vul(ZON, kraag);
          binnen(kraag, () => {
            rand(
              open([
                [P.cx - 30, P.schY - 10],
                [P.cx, P.schY + 28],
                [P.cx + 30, P.schY - 10],
              ]),
              5,
              KORAAL,
            );
            rand(
              open([
                [P.cx - 30, P.schY - 22],
                [P.cx, P.schY + 14],
                [P.cx + 30, P.schY - 22],
              ]),
              5,
              BLAUW,
            );
          });
          rand(kraag);
        }
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        const doek = kromme([
          [x - r * 1.55, y + r * 1.5],
          [x - r * 1.5, y - r * 0.5],
          [x - r * 0.7, y - r * 1.4],
          [x + r * 0.7, y - r * 1.4],
          [x + r * 1.5, y - r * 0.5],
          [x + r * 1.55, y + r * 1.5],
          [x + r * 0.8, y + r * 1.3],
          [x + r * 0.7, y + r * 0.2],
          [x - r * 0.7, y + r * 0.2],
          [x - r * 0.8, y + r * 1.3],
        ]);
        const rugDoek = kromme([
          [x - r * 1.5, y + r * 1.4],
          [x - r * 1.5, y - r * 0.5],
          [x - r * 0.7, y - r * 1.4],
          [x + r * 0.7, y - r * 1.4],
          [x + r * 1.5, y - r * 0.5],
          [x + r * 1.5, y + r * 1.4],
          [x, y + r * 1.1],
        ]);
        const vorm = P.rug ? rugDoek : doek;
        vlak(ZON, vorm);
        binnen(vorm, () => {
          for (let i = 0; i < 9; i++) vlak(BLAUW, rechthoek(x - r * 2, y - r * 1.3 + i * r * 0.36, r * 4, r * 0.16, 0));
        });
        rand(vorm); // gestreepte hoofddoek
        if (P.rug) {
          lijn(
            [
              [x, y + r * 0.9],
              [x + 2 * m.s, y + r * 2.1],
            ],
            ZON_D,
            7,
            false,
          );
          return;
        }
        vul(BLAUW, rechthoek(x - 5, y + r * 0.8, 10, r * 0.75, 3), dun());
        for (let i = 0; i < 3; i++)
          streep(
            [
              [x - 5, y + r * (1.0 + i * 0.18)],
              [x + 5, y + r * (1.0 + i * 0.18)],
            ],
            fijn(),
            ZON,
            false,
          ); // valse baard
        vul2(
          ZON,
          ZON_D,
          kromme([
            [x - r * 0.82, y - r * 0.5],
            [x + r * 0.82, y - r * 0.5],
            [x + r * 0.8, y + r * 0.4],
            [x, y + r * 1.15],
            [x - r * 0.8, y + r * 0.4],
          ]),
          -4,
          -4,
        ); // gouden masker
        vul(ZON, rechthoek(x - r * 0.86, y - r * 0.72, r * 1.72, r * 0.3, 3), dun());
        vul(
          KORAAL,
          kromme([
            [x - 4, y - r * 0.6],
            [x - 6, y - r * 1.1],
            [x + 2, y - r * 1.3],
            [x + 8, y - r * 1.05],
            [x + 3, y - r * 0.6],
          ]),
          dun(),
        ); // cobra op het voorhoofd
        for (const k of [-1, 1]) {
          const ex = x + k * r * 0.38,
            ey = y - r * 0.08;
          if (los) felOog(ex, ey, r * 0.26, k, m, GIF, false);
          else {
            vul(INK, ovaal(ex, ey, r * 0.24, r * 0.13), dun());
            if (!m.dicht) vlak(GIF, rond(ex, ey, 2.4));
          }
          streep(
            [
              [ex + k * r * 0.2, ey],
              [ex + k * r * 0.5, ey + r * 0.06],
            ],
            dun(),
            BLAUW,
            false,
          ); // oogstreep
        }
        streep(
          [
            [x - 3, y + r * 0.3],
            [x + 3, y + r * 0.3],
          ],
          fijn(),
          ZON_D,
          false,
        );
        if (m.slag > 0.3 || los) mondOpen(x, y + r * 0.62, 7, 3 + 4 * m.slag + (los ? 2 : 0), false);
        else
          streep(
            [
              [x - 7, y + r * 0.62],
              [x + 7, y + r * 0.62],
            ],
            dun(),
            INK,
            false,
          );
      },
      wapen: () => {
        // kromstaf, blauw-goud gestreept
        staf(52, ZON, 38);
        lijn(
          [
            [50, 0],
            [72, 0],
            [72, -20],
            [54, -18],
          ],
          ZON,
          5,
        );
        for (const x of [-24, -6, 12, 30])
          streep(
            [
              [x, -2.5],
              [x + 6, 2.5],
            ],
            5,
            BLAUW,
            false,
          );
        if (m.slag > 0.1) vul(GIF, ster(66, -9, 7, 8 + 12 * m.slag, 7, p.aanval * 8), dun());
      },
    },
  );
}

// lich (eindbaas): Morvath de Schaduwkoning. fase 1 = zwevend met schaduwvlammen, fase 2 = kroon gloeit, mantel wijd, razend
function tekenLich(p, m) {
  const f = p.fase || 0,
    zweeft = f >= 1,
    razend = f >= 2,
    oogKl = razend ? KORAAL : zweeft ? BUBBLEGUM : GIF;
  g.save();
  if (zweeft) {
    // schaduwvlammen onder de zoom
    for (let i = 0; i < 5; i++)
      vlam(
        72 + i * 24 + (p.rug ? 4 : 0),
        236,
        0.9 + 0.25 * ((i * 7) % 3) + (razend ? 0.25 : 0),
        0,
        NACHT,
        PAARS,
        p.adem * 3 + i * 0.37,
      );
    g.translate(0, -12);
  }
  figuur(
    p,
    m,
    {
      cx: 108,
      kopR: 25,
      kopY: 80,
      schY: 120,
      schB: 34,
      heupY: 190,
      heupB: 22,
      armL: 44,
      armDik: 8,
      huid: BOT,
      gewaad: NACHT,
      gewaad2: NACHT_D,
      zoom: 48,
      rafel: true,
      zweef: zweeft,
      zweefPx: zweeft ? 4 : 0,
      mouw: PAARS_D,
      schoen: NACHT_D,
      arm: 0.75,
      armTerug: -0.45,
      armSlag: 0.15,
      armLinks: razend ? 0.2 : 1.2,
      wapen: -1.52,
      wapenTerug: -1.95,
      wapenSlag: -1.2,
      hup: zweeft ? 0 : 3,
      wieg: zweeft ? 0.015 : 0.03,
      duik: 5,
    },
    {
      achter: P => {
        const w = razend ? 1 : 0,
          fl = 4 * Math.sin(p.adem * TAU * 2);
        const kant = k => [
          [P.cx + k * 30, P.schY - 4],
          [P.cx + k * (56 + 36 * w), 150 - 46 * w + k * fl],
          [P.cx + k * (52 + 24 * w), 172 - 6 * w],
          [P.cx + k * (64 + 26 * w), 204 - 16 * w],
          [P.cx + k * (42 + 22 * w), 198],
          [P.cx + k * (50 + 14 * w), 228],
          [P.cx + k * 22, 216],
        ];
        vul2(PAARS_D, NACHT_D, veelhoek([...kant(1), ...kant(-1).reverse()]), -6, -4); // mantel (wijd bij fase 2)
        if (!P.rug)
          for (const k of [-1, 1])
            vul(
              PAARS,
              veelhoek([
                [P.cx + k * 8, P.schY - 2],
                [P.cx + k * 38, P.schY - 44],
                [P.cx + k * 36, P.schY + 2],
              ]),
            ); // hoge kraag
      },
      romp: P => {
        if (P.rug) return;
        vul(
          INK,
          veelhoek([
            [P.cx - 14, P.schY - 2],
            [P.cx + 14, P.schY - 2],
            [P.cx, P.schY + 44],
          ]),
          dun(),
        ); // open borst met ribben
        for (let i = 0; i < 3; i++)
          streep(
            [
              [P.cx - 9 + i * 3, P.schY + 6 + i * 10],
              [P.cx + 9 - i * 3, P.schY + 6 + i * 10],
            ],
            3,
            BOT,
            false,
          );
        streep(
          [
            [P.cx, P.schY + 50],
            [P.cx + 3 * m.s, 232],
          ],
          dun(),
          PAARS,
          false,
        );
        streep(
          [
            [P.cx - 26, P.heupY - 6],
            [P.cx + 26, P.heupY - 6],
          ],
          LW,
          INK,
          false,
        );
        vul(
          PAARS,
          veelhoek([
            [P.cx, P.heupY - 14],
            [P.cx + 8, P.heupY - 6],
            [P.cx, P.heupY + 2],
            [P.cx - 8, P.heupY - 6],
          ]),
          dun(),
        );
      },
      schouders: P => {
        for (const k of [-1, 1]) {
          const sx = P.cx + k * (P.schB + 2),
            sy = P.schY + 2;
          vul2(
            PAARS_D,
            NACHT_D,
            veelhoek([
              [sx - k * 16, sy - 8],
              [sx + k * 6, sy - 26],
              [sx + k * 8, sy - 10],
              [sx + k * 24, sy - 16],
              [sx + k * 18, sy + 10],
              [sx - k * 14, sy + 10],
            ]),
            -3,
            -3,
          );
        }
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        if (razend && !P.rug) vul(KORAAL, ster(x, y - r * 1.1, 24, 33 + 2 * m.ad, 9, p.adem * 2), dun()); // de kroon gloeit
        schedel(P, m, {
          oog: oogKl,
          fel: zweeft,
          open: razend ? 0.3 : 0,
          helm: () => {
            // de gebroken schaduwkroon: één punt is afgebroken
            vul2(
              razend ? ZON : GRIJS_D,
              razend ? ZON_D : ZWART,
              veelhoek([
                [x - r * 0.95, y - r * 0.5],
                [x - r * 1.05, y - r * 1.6],
                [x - r * 0.55, y - r * 1.05],
                [x - r * 0.15, y - r * 1.8],
                [x + r * 0.22, y - r * 1.05],
                [x + r * 0.4, y - r * 1.3],
                [x + r * 0.5, y - r * 1.12],
                [x + r * 0.66, y - r * 1.24],
                [x + r * 0.95, y - r * 0.5],
              ]),
              -4,
              -3,
            );
            if (!P.rug)
              vul(
                razend ? KORAAL : PAARS,
                veelhoek([
                  [x - r * 0.15, y - r * 1.1],
                  [x - r * 0.15 + 6, y - r * 0.85],
                  [x - r * 0.15, y - r * 0.6],
                  [x - r * 0.15 - 6, y - r * 0.85],
                ]),
                dun(),
              );
          },
        });
      },
      wapen: () => {
        // staf met een schaduwkristal in een klauw
        staf(56, ZWART, 44);
        if (m.slag > 0.1) vul(oogKl, ster(68, 0, 10, 12 + 9 * m.slag, 8, p.aanval * 9), dun());
        for (const k of [-1, 1])
          lijn(
            [
              [52, 0],
              [58, k * 12],
              [72, k * 9],
            ],
            ZWART,
            3,
          );
        vul(
          razend ? KORAAL : PAARS,
          veelhoek([
            [56, 0],
            [66, -8],
            [80, 0],
            [66, 8],
          ]),
          dun(),
        );
        vlak(CREAM, rond(64, -2, 2));
      },
    },
  );
  g.restore();
}

// draak (baas): rode draak met vleugels, hoorns en een lange nek. aanval = vuurspuwen; fase 1 = vleugels wijd, vlammen uit de neusgaten
function tekenDraak(p, m) {
  const woest = p.fase >= 1,
    fl = m.vl * (woest ? 0.16 : 0.1) + 0.12 * m.s;
  // vleugel met de schouder op (0, 0), wijst naar linksboven
  const vleugel = (x, y, hoek, s, vlies, spiegel = 1) =>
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
        );
        streep(
          [
            [-52, -92],
            [-104, -52],
          ],
          dun(),
        );
        streep(
          [
            [-52, -92],
            [-84, -8],
          ],
          dun(),
        );
        lijn(
          [
            [0, 0],
            [-30, -50],
            [-52, -92],
            [-96, -104],
          ],
          KORAAL,
          5,
          false,
        );
        vul(
          BOT,
          veelhoek([
            [-56, -90],
            [-50, -112],
            [-46, -92],
          ]),
          dun(),
        );
      },
      spiegel,
    );
  const stekel = (x, y, hoek, s = 1) =>
    op(x, y, hoek, s, () =>
      vul(
        BOT,
        veelhoek([
          [-7, 2],
          [0, -16],
          [7, 2],
        ]),
        dun(),
      ),
    );
  g.save();
  g.translate(128 + 4 * m.slag - 5 * m.terug, 240 - 4 * m.hup);
  g.scale(0.94 * (1 + 0.06 * m.pijn), 0.94 * (1 - 0.09 * m.pijn + 0.01 * m.ad));
  g.translate(-128, -240);
  if (p.rug) {
    // van achteren: vleugels naar weerszijden, staart naar de kijker, stekels over de rug
    const hy = 76 - 10 * m.slag + 10 * m.pijn;
    for (const k of [-1, 1])
      vleugel(128 - k * 20, 150, (woest ? 0.5 : 0.2) + fl, woest ? 0.92 : 0.84, k > 0 ? ROOD_D : '#992a37', k);
    if (m.slag > 0.1) vul(ORANJE, ster(128, hy - 6, 30, 34 + 16 * m.slag, 10, p.aanval * 7), dun()); // vuurgloed voor de kop
    for (const k of [-1, 1]) {
      const til = Math.max(0, k * m.s) * 8;
      vul2(KORAAL, KORAAL_D, ovaal(128 + k * 40, 208 - til, 22, 28), -4, -4);
      vul(KORAAL, ovaal(128 + k * 46, 234 - til, 20, 8));
    }
    lijn(
      [
        [128, 150],
        [124 + 4 * m.s, 110],
        [128, hy + 10],
      ],
      KORAAL,
      24,
    );
    for (const k of [-1, 1])
      vul(
        BOT,
        kromme([
          [128 + k * 8, hy - 12],
          [128 + k * 34, hy - 30],
          [128 + k * 30, hy - 62],
          [128 + k * 18, hy - 30],
          [128 + k * 4, hy - 18],
        ]),
      );
    vul2(KORAAL, KORAAL_D, ovaal(128, hy, 24, 22), -4, -4);
    vul2(
      KORAAL,
      KORAAL_D,
      kromme([
        [82, 196],
        [88, 150],
        [128, 132],
        [168, 150],
        [174, 196],
        [150, 232],
        [106, 232],
      ]),
      -7,
      -6,
    );
    const zw = 8 * m.s + 4 * m.ad;
    rand(
      open([
        [128, 206],
        [150 + zw, 236],
        [196 + zw, 232],
      ]),
      18 + 2 * LW,
    );
    rand(
      open([
        [196 + zw, 232],
        [222 + zw, 228],
        [226 + zw, 206],
      ]),
      9 + 2 * LW,
    );
    rand(
      open([
        [128, 206],
        [150 + zw, 236],
        [196 + zw, 232],
      ]),
      18,
      KORAAL,
    );
    rand(
      open([
        [196 + zw, 232],
        [222 + zw, 228],
        [226 + zw, 206],
      ]),
      9,
      KORAAL,
    );
    vul(
      ROOD_D,
      veelhoek([
        [216 + zw, 206],
        [226 + zw, 184],
        [238 + zw, 208],
        [227 + zw, 202],
      ]),
    );
    for (const [x, y, s] of [
      [128, hy + 26, 0.8],
      [127, 116, 0.9],
      [128, 142, 1.1],
      [128, 168, 1.2],
      [128, 196, 1.1],
    ])
      stekel(x, y, 0, s);
    g.restore();
    return;
  }
  // kop: plek en richting (uithalen = nek terug, klap = omlaag-naar-voren met de bek wijd open)
  const hx = 176 - 20 * m.terug + 2 * m.slag - 12 * m.pijn,
    hy = 82 - 10 * m.terug + 24 * m.slag + 6 * m.pijn + 2 * m.ad,
    hh = 0.08 - 0.35 * m.terug + 0.66 * m.slag - 0.3 * m.pijn;
  const bek = 0.1 + 0.62 * m.slag + 0.08 * m.terug + (woest ? 0.08 : 0);
  // verre vleugel (bij fase 1 gespiegeld en wijd, achter de kop langs)
  if (woest) vleugel(128, 142, 0.42 + fl, 0.9, '#992a37', -1);
  else vleugel(140, 132, 0.12 + fl, 0.72, '#992a37');
  // staart met een pijlpunt
  const zw = 5 * m.ad + 6 * m.s,
    st1 = open([
      [92, 208],
      [54, 238],
      [28, 208 + zw * 0.4],
    ]),
    st2 = open([
      [28, 208 + zw * 0.4],
      [16, 184 + zw],
      [28, 162 + zw],
    ]);
  rand(st1, 17 + 2 * LW);
  rand(st2, 9 + 2 * LW);
  rand(st1, 17, KORAAL);
  rand(st2, 9, KORAAL);
  vul(
    ROOD_D,
    veelhoek([
      [18, 164 + zw],
      [32, 138 + zw],
      [40, 166 + zw],
      [29, 158 + zw],
    ]),
  );
  for (const [x, y, h] of [
    [70, 156, -0.7],
    [84, 136, -0.45],
    [104, 126, -0.2],
    [46, 226, -2.4],
    [28, 214, -2.0],
  ])
    stekel(x, y, h); // rugstekels
  vleugel(106, 140, (woest ? 0.3 : 0) + fl, woest ? 0.92 : 0.8, ROOD_D); // voorste vleugel
  // achterpoot en lijf
  const til = Math.max(0, m.s) * 9;
  const lijfPad = kromme([
    [60, 198],
    [70, 150],
    [112, 128],
    [152, 140],
    [162, 182],
    [148, 226],
    [96, 238],
    [64, 226],
  ]);
  vul2(KORAAL, KORAAL_D, lijfPad, -7, -6);
  binnen(lijfPad, () => {
    vlak(ZAND, ovaal(160, 196, 28, 52));
    for (let i = 0; i < 5; i++)
      streep(
        [
          [128, 158 + i * 15],
          [170, 152 + i * 15],
        ],
        fijn(),
        ZAND_D,
      );
  }); // buikschubben
  rand(lijfPad);
  vul2(KORAAL, KORAAL_D, ovaal(98, 204 - til * 0.5, 28, 32, -0.2), -5, -5);
  vul(
    KORAAL,
    kromme([
      [92, 226 - til],
      [128, 224 - til],
      [144, 236 - til],
      [92, 240 - til],
    ]),
  );
  tanden(120, 146, 236 - til, 6, 3, BOT);
  // nek
  const nek = open([
    [136, 162],
    [170 + 0.3 * (hx - 176), 146],
    [148 + 0.6 * (hx - 176), 108 + 0.5 * (hy - 82)],
    [hx - 8, hy + 8],
  ]);
  rand(nek, 25 + 2 * LW);
  rand(nek, 25, KORAAL);
  stekel(150 + 0.5 * (hx - 176), 118 + 0.3 * (hy - 82), -1.2, 0.9);
  stekel(160 + 0.8 * (hx - 176), 96 + 0.6 * (hy - 82), -0.9, 0.8);
  // voorpootje met klauwen
  const ay = 8 * m.terug - 6 * m.slag + Math.max(0, -m.s) * 6;
  lijn(
    [
      [146, 178],
      [166, 196 - ay],
      [176, 186 - ay],
    ],
    KORAAL,
    9,
  );
  tanden(170, 186, 184 - ay, -7, 3, BOT);
  // kop (eigen assen: schedel op 0,0, snuit langs +x)
  op(hx, hy, hh, 1, () => {
    vul(
      BOT_D,
      kromme([
        [-2, -16],
        [-22, -40],
        [-34, -64],
        [-8, -40],
        [8, -16],
      ]),
    ); // verre hoorn
    if (m.slag > 0.08) {
      // vuur: drie effen lagen
      const L = 0.3 + 0.55 * m.slag,
        w = Math.sin(p.aanval * 40) * 3;
      op(44, 14, 0.22, 1, () => {
        vul(
          KORAAL,
          kromme([
            [0, -5],
            [30 * L, -22],
            [64 * L, -24 + w],
            [86 * L, -6],
            [72 * L, 2 - w],
            [90 * L, 14],
            [60 * L, 26 + w],
            [28 * L, 20],
            [0, 7],
          ]),
        );
        vlak(
          ORANJE,
          kromme([
            [2, -3],
            [28 * L, -14],
            [58 * L, -14 + w],
            [72 * L, -2],
            [56 * L, 14],
            [26 * L, 13],
            [2, 5],
          ]),
        );
        vlak(
          ZON,
          kromme([
            [4, -2],
            [24 * L, -7],
            [46 * L, -6],
            [52 * L, 2],
            [40 * L, 8],
            [20 * L, 7],
            [4, 3],
          ]),
        );
      });
    }
    vul(
      NACHT_D,
      veelhoek([
        [2, 6],
        [50, 4],
        [46 * Math.cos(bek) + 2, 12 + 46 * Math.sin(bek)],
        [4, 18],
      ]),
      dun(),
    ); // bek van binnen
    op(0, 10, bek, 1, () => {
      vul2(
        KORAAL,
        KORAAL_D,
        kromme([
          [-8, -3],
          [46, 0],
          [52, 8],
          [10, 15],
          [-10, 10],
        ]),
        -3,
        -3,
      );
      tanden(16, 46, 1, -7, 4);
    }); // onderkaak
    vul(
      ZON_D,
      veelhoek([
        [-12, 4],
        [-34, 8 + 3 * m.ad],
        [-16, 22],
      ]),
    ); // kaakvin
    vul2(
      KORAAL,
      KORAAL_D,
      kromme([
        [-22, -4],
        [-12, -22],
        [12, -21],
        [32, -10],
        [54, -9],
        [60, 2],
        [52, 11],
        [8, 13],
        [-16, 15],
      ]),
      -4,
      -4,
    ); // schedel en snuit
    tanden(18, 54, 10, 8, 5);
    vul(
      BOT,
      kromme([
        [-10, -14],
        [-34, -32],
        [-52, -52],
        [-22, -40],
        [2, -18],
      ]),
    ); // hoorn
    vlak(INK, ovaal(52, -3, 3.2, 2.2));
    streep(
      [
        [40, -9],
        [46, -5],
      ],
      fijn(),
    );
    if (woest) {
      vlam(55, -8, 0.62, 0.5, ORANJE, ZON, p.adem * 4);
      vlam(48, -11, 0.5, 0.2, ORANJE, ZON, p.adem * 4 + 0.4);
    } // vlammen uit de neusgaten
    felOog(10, -6, 9, 1, m, woest ? ZON : ZON, true);
    if (!m.au)
      streep(
        [
          [-6, -17],
          [22, -8],
        ],
        LW * 1.1,
        INK,
        false,
      );
  });
  g.restore();
}

// ================================================================== Gebied 3: de bergen

// ork: krijger met bijl, slagtanden en schouderplaten
function tekenOrk(p, m) {
  figuur(
    p,
    m,
    {
      cx: 108,
      kopR: 27,
      kopY: 92,
      schY: 130,
      schB: 40,
      heupY: 194,
      heupB: 24,
      armL: 44,
      armDik: 15,
      beenDik: 14,
      huid: ORK,
      romp: BRUIN,
      romp2: BRUIN_D,
      mouw: ORK,
      broek: BRUIN_D,
      schoen: ZWART,
      duik: 7,
      armSlag: 0.65,
      wapenSlag: 1.15,
    },
    {
      romp: P => {
        streep(
          [
            [P.cx - P.heupB - 8, P.heupY - 4],
            [P.cx + P.heupB + 8, P.heupY - 4],
          ],
          LW * 1.2,
          INK,
          false,
        );
        if (!P.rug) {
          streep(
            [
              [P.cx - 32, P.schY + 4],
              [P.cx + 22, P.heupY - 8],
            ],
            LW,
            ZWART,
            false,
          );
          vul(GRIJS_L, rechthoek(P.cx - 6, P.heupY - 10, 12, 12, 2), dun());
        }
      },
      schouders: P => {
        for (const k of [-1, 1]) {
          const sx = P.cx + k * (P.schB + 3),
            sy = P.schY + 2;
          vul(
            BOT,
            veelhoek([
              [sx - 6, sy - 8],
              [sx + k * 8, sy - 28],
              [sx + 8, sy - 6],
            ]),
          );
          vul2(GRIJS, GRIJS_D, ovaal(sx, sy, 17, 13), -4, -4);
        }
      },
      kop: P =>
        orkKop(P, m, {
          helm: (x, y, r) => {
            vul(
              NACHT_D,
              kromme([
                [x - 9, y - r * 0.85],
                [x - 6, y - r * 1.7],
                [x + 10, y - r * 1.55],
                [x + 10, y - r * 0.85],
              ]),
            );
            if (P.rug)
              vul(
                NACHT_D,
                kromme([
                  [x - 8, y - r * 0.9],
                  [x + 10, y - r * 0.9],
                  [x + 12, y + r * 0.5],
                  [x - 8, y + r * 0.4],
                ]),
              );
          },
        }),
      wapen: () => bijl(48),
    },
  );
}
// orksjamaan: ork met een schedelmasker en een staf met veren
function tekenOrksjamaan(p, m) {
  figuur(
    p,
    m,
    {
      cx: 114,
      kopR: 27,
      kopY: 96,
      schY: 134,
      schB: 34,
      heupY: 194,
      heupB: 22,
      armL: 42,
      armDik: 12,
      huid: ORK,
      gewaad: PAARS_D,
      gewaad2: NACHT,
      zoom: 40,
      rafel: true,
      mouw: ORK,
      schoen: BRUIN_D,
      arm: 0.75,
      armTerug: -0.35,
      armSlag: 0.2,
      wapen: -1.5,
      wapenTerug: -1.9,
      wapenSlag: -1.15,
      duik: 5,
    },
    {
      romp: P => {
        vul(BOT_D, ster(P.cx, P.schY + 4, 22, 34, 9, 0.2), dun()); // bontkraag
        if (!P.rug)
          for (let i = 0; i < 4; i++)
            vul(
              BOT,
              veelhoek([
                [P.cx - 17 + i * 10, P.schY + 22],
                [P.cx - 13 + i * 10, P.schY + 34],
                [P.cx - 9 + i * 10, P.schY + 22],
              ]),
              fijn(),
            ); // tandenketting
        streep(
          [
            [P.cx - 26, P.heupY - 6],
            [P.cx + 26, P.heupY - 6],
          ],
          LW,
          BRUIN_D,
          false,
        );
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        orkKop(P, m, {
          oog: KORAAL,
          helm: () => {
            for (const k of [-1, 1]) {
              vul(
                BOT,
                kromme([
                  [x + k * r * 0.5, y - r * 0.9],
                  [x + k * r * 1.3, y - r * 1.2],
                  [x + k * r * 1.25, y - r * 2.0],
                  [x + k * r * 0.95, y - r * 1.25],
                  [x + k * r * 0.7, y - r * 1.0],
                ]),
              );
              blad(x + k * r * 0.95, y - r * 0.3, k * 2.2 + 0.1 * m.s, 0.8, k > 0 ? KORAAL : BLAUW);
            }
            if (P.rug) vul2(BOT, BOT_D, ovaal(x, y - r * 0.2, r * 1.02, r * 0.9), -4, -4);
            else
              vul2(
                BOT,
                BOT_D,
                kromme([
                  [x - r * 1.02, y - r * 0.15],
                  [x - r * 0.82, y - r * 1.12],
                  [x + r * 0.82, y - r * 1.12],
                  [x + r * 1.02, y - r * 0.15],
                  [x + r * 0.42, y + r * 0.22],
                  [x, y + r * 0.02],
                  [x - r * 0.42, y + r * 0.22],
                ]),
                -4,
                -4,
              ); // schedelmasker
          },
        });
      },
      wapen: () => {
        staf(54, BRUIN, 40);
        blad(44, 3, 2.5 + 0.15 * m.s, 0.8, KORAAL);
        blad(50, 3, 2.9 + 0.15 * m.s, 0.8, BLAUW);
        if (m.slag > 0.1) vul(GIF, ster(60, 0, 11, 12 + 10 * m.slag, 8, p.aanval * 9), dun());
        vul(BOT, rond(60, 0, 9), dun());
        vlak(INK, rond(62, -3.5, 2.2));
        vlak(INK, rond(62, 3.5, 2.2));
      },
    },
  );
}
// harpij: vliegt, krijst, klauwen vooruit
function tekenHarpij(p, m) {
  const veer = kromme([
    [10, 8],
    [-2, -30],
    [-34, -64],
    [-40, -36],
    [-58, -40],
    [-48, -14],
    [-62, -8],
    [-28, 14],
  ]);
  g.save();
  g.translate(0, 5 * m.ad - 4 * m.vl + 12 * m.slag - 8 * m.terug);
  om(128, 140, 0, 1 + 0.08 * m.pijn, 1 - 0.1 * m.pijn, () => {
    for (const k of [-1, 1])
      op(
        128 - k * 22,
        120,
        -0.45 + 0.55 * m.vl + 0.3 * m.terug - 0.25 * m.slag,
        1.3,
        () => vul2(PAARS, PAARS_D, veer, -4, -4, LW / 1.3),
        k,
      );
    vul(
      PAARS_D,
      veelhoek([
        [112, 170],
        [100, 212],
        [118, 200],
        [128, 218],
        [138, 200],
        [156, 212],
        [144, 170],
      ]),
    );
    for (const k of [-1, 1]) {
      // poten met klauwen (slaan toe bij de klap)
      const kx = 128 + k * (16 + 4 * m.slag),
        ky = 196 + 12 * m.slag - 10 * m.terug;
      lijn(
        [
          [128 + k * 12, 172],
          [kx, ky],
        ],
        ZON_D,
        5,
        false,
      );
      for (const da of [-0.6, 0, 0.6])
        lijn(
          [
            [kx, ky],
            [kx + 11 * Math.sin(da), ky + 11 * Math.cos(da)],
          ],
          ZON_D,
          3,
          false,
        );
    }
    vul2(PAARS, PAARS_D, ovaal(128, 146, 30, 36), -5, -5);
    vul(
      BUBBLEGUM,
      veelhoek([
        [104, 122],
        [112, 138],
        [120, 126],
        [128, 142],
        [136, 126],
        [144, 138],
        [152, 122],
        [128, 114],
      ]),
    ); // verenkraag
    vul(KORAAL, ster(128, 90, 25, 38, 8, 0.2 + 0.05 * m.vl)); // wilde haren
    if (p.rug) {
      vul(KORAAL, ster(128, 94, 20, 30, 7, 0.5), dun());
      return;
    }
    vul2(HUID, HUID_D, ovaal(128, 96, 21, 23), -4, -4);
    felleOgen(128, 92, 10, 7, m, ZON);
    if (!m.au)
      for (const k of [-1, 1])
        streep(
          [
            [128 + k * 18, 80],
            [128 + k * 4, 88],
          ],
          LW * 0.8,
          INK,
          false,
        );
    mondOpen(128, 108, 8, 4 + 6 * m.slag + 2 * m.terug, false);
    tanden(123, 133, 105, 5, 2);
  });
  g.restore();
}
// steengolem: gestapelde rotsblokken met gloeiende ogen en een gloeiende scheur
function tekenSteengolem(p, m) {
  figuur(
    p,
    m,
    {
      cx: 120,
      kopR: 22,
      kopY: 94,
      schY: 126,
      schB: 42,
      heupY: 194,
      heupB: 26,
      armL: 46,
      armDik: 19,
      beenDik: 20,
      handR: 16,
      huid: GRIJS,
      romp: GRIJS,
      romp2: GRIJS_D,
      mouw: GRIJS,
      broek: GRIJS_D,
      schoen: GRIJS_D,
      hup: 3,
      wieg: 0.05,
      duik: 7,
      arm: 1.3,
      armSlag: 0.4,
      armTerug: -1.0,
    },
    {
      romp: P => {
        const blok = veelhoek([
          [P.cx - 48, P.schY - 6],
          [P.cx - 18, P.schY - 16],
          [P.cx + 26, P.schY - 13],
          [P.cx + 50, P.schY + 2],
          [P.cx + 44, P.heupY - 12],
          [P.cx + 24, P.heupY + 10],
          [P.cx - 26, P.heupY + 12],
          [P.cx - 46, P.heupY - 8],
        ]);
        vul2(GRIJS, GRIJS_D, blok, -8, -6);
        binnen(blok, () => {
          vlak(MINT_D, ovaal(P.cx - 40, P.schY + 2, 18, 12));
        });
        if (!P.rug) {
          const z = [
            [P.cx - 6, P.schY + 6],
            [P.cx + 6, P.schY + 20],
            [P.cx - 4, P.schY + 32],
            [P.cx + 8, P.schY + 48],
          ];
          streep(z, 8, INK, false);
          streep(z, 3.5, ORANJE, false);
        } // gloeiende scheur
        else
          streep(
            [
              [P.cx - 10, P.schY + 10],
              [P.cx + 4, P.schY + 30],
              [P.cx - 6, P.schY + 50],
            ],
            dun(),
            GRIJS_D,
            false,
          );
        rand(blok);
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        vul2(
          GRIJS,
          GRIJS_D,
          veelhoek([
            [x - r * 1.1, y + r * 0.7],
            [x - r * 1.15, y - r * 0.3],
            [x - r * 0.5, y - r],
            [x + r * 0.6, y - r * 0.95],
            [x + r * 1.15, y - r * 0.2],
            [x + r, y + r * 0.8],
            [x, y + r],
          ]),
          -5,
          -4,
        );
        if (P.rug) return;
        felleOgen(x, y - r * 0.1, r * 0.48, r * 0.3, m, ORANJE, false);
        streep(
          [
            [x - r * 0.5, y + r * 0.55],
            [x - r * 0.15, y + r * 0.42],
            [x + r * 0.15, y + r * 0.6],
            [x + r * 0.5, y + r * 0.45],
          ],
          dun(),
          INK,
          false,
        );
      },
    },
  );
}
// trol: bergtrol met knots en armen tot op de grond
function tekenTrol(p, m) {
  const T = '#7fb5a0',
    TD = '#5b907c';
  figuur(
    p,
    m,
    {
      cx: 108,
      kopR: 27,
      kopY: 100,
      schY: 132,
      schB: 42,
      heupY: 198,
      heupB: 26,
      armL: 62,
      armDik: 15,
      beenDik: 15,
      handR: 12,
      huid: T,
      romp: T,
      romp2: TD,
      broek: TD,
      schoen: TD,
      hup: 4,
      wieg: 0.07,
      duik: 6,
      arm: 1.35,
      armLinks: 1.4,
      armSlag: 0.8,
      wapen: -1.2,
      wapenSlag: 1.25,
    },
    {
      romp: P => {
        vul2(T, TD, ovaal(P.cx, 176, 44, 34), -6, -6);
        vul2(
          BRUIN,
          BRUIN_D,
          veelhoek([
            [P.cx - 38, 196],
            [P.cx + 38, 196],
            [P.cx + 28, 222],
            [P.cx + 6, 212],
            [P.cx - 12, 224],
            [P.cx - 30, 212],
          ]),
          -4,
          -4,
        );
        streep(
          [
            [P.cx - 40, 196],
            [P.cx + 40, 196],
          ],
          LW,
          BRUIN_D,
          false,
        );
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        orkKop(P, m, {
          huid: T,
          huid2: TD,
          helm: () =>
            vul(
              ORANJE,
              kromme([
                [x - 12, y - r * 0.8],
                [x - 16, y - r * 1.5],
                [x - 2, y - r * 1.2],
                [x + 6, y - r * 1.75],
                [x + 14, y - r * 1.15],
                [x + 14, y - r * 0.8],
              ]),
            ),
        });
        if (!P.rug) vul2(T, TD, ovaal(x + 1, y + r * 0.14, 9, 11), -2, -3, dun()); // knolneus
      },
      wapen: () => knots(56, BRUIN, BRUIN_D, false),
    },
  );
}

// ================================================================== Gebied 4: de woestijn

// schorpioen: reuzenschorpioen, scharen omhoog, staart met angel over de kop
function tekenSchorpioen(p, m) {
  const K = '#e0803f',
    KD = '#b85c2c';
  lijf(m, { hup: 3, groei: 0.05 }, () => {
    for (let i = 0; i < 3; i++)
      for (const k of [-1, 1]) {
        // pootjes
        const til = Math.max(0, Math.sin(p.loop * TAU + ((i + (k > 0 ? 1 : 0)) % 2) * Math.PI)) * 9;
        lijn(
          [
            [128 + k * 30, 210],
            [128 + k * (56 + i * 11), 196 - i * 7 - til],
            [128 + k * (62 + i * 13), 237 - til],
          ],
          KD,
          5,
          false,
        );
      }
    const staart = () => {
      // bolletjes omhoog, de angel slaat naar voren-omlaag
      const buig = m.slag,
        zw = 3 * m.ad;
      for (let i = 0; i < 5; i++)
        vul2(K, KD, rond(128 + zw * i * 0.5, 172 - i * 24 + 10 * buig * i - 3 * m.terug * i, 19 - i * 2), -3, -3);
      const ty = 172 - 5 * 24 + 50 * buig - 15 * m.terug + 12,
        tx = 128 + zw * 2.5;
      vul(
        ROOD_D,
        veelhoek([
          [tx - 8, ty + 6],
          [tx + 8, ty + 6],
          [tx + 2, ty + 34 + 10 * buig],
        ]),
      );
      vul2(K, KD, ovaal(tx, ty, 13, 12), -3, -3);
    };
    const schaar = k => {
      // arm en schaar; klapt dicht bij de klap
      const sx = 128 + k * (76 - 12 * m.slag),
        sy = 158 - 22 * m.terug + 26 * m.slag,
        open_ = 12 - 10 * m.slag + 6 * m.terug;
      lijn(
        [
          [128 + k * 40, 204],
          [128 + k * 72, 196],
          [sx, sy + 12],
        ],
        K,
        9,
      );
      op(
        sx,
        sy,
        k * 0.25,
        1,
        () => {
          vul(
            K,
            veelhoek([
              [-13, -6],
              [-9, -40],
              [1, -10],
            ]),
          );
          vul(
            KD,
            veelhoek([
              [2, -10],
              [12 + open_ * 0.5, -36],
              [14, -4],
            ]),
          );
          vul2(K, KD, ovaal(0, 0, 14, 17), -3, -3);
        },
        k,
      );
    };
    if (!p.rug) staart();
    schaar(-1);
    schaar(1);
    const pantser = ovaal(128, 208, 46, 27);
    vul2(K, KD, pantser, -6, -6);
    binnen(pantser, () => {
      for (const dy of [-10, 4, 18])
        rand(
          open([
            [80, 208 + dy - 8],
            [128, 208 + dy],
            [176, 208 + dy - 8],
          ]),
          dun(),
          KD,
        );
    });
    if (p.rug) {
      staart();
      return;
    }
    felleOgen(128, 204, 13, 8, m, ZON);
    for (const k of [-1, 1])
      vul(
        BOT,
        veelhoek([
          [128 + k * 4, 220],
          [128 + k * 14, 220],
          [128 + k * 7, 232],
        ]),
        dun(),
      );
  });
}
// mummie: armen vooruit, één gloeiend oog tussen de zwachtels
function tekenMummie(p, m) {
  const wap = Math.sin(p.adem * TAU * 2);
  figuur(
    p,
    m,
    {
      cx: 118,
      kopR: 26,
      kopY: 88,
      schY: 128,
      schB: 32,
      heupY: 190,
      heupB: 20,
      armL: 46,
      armDik: 12,
      huid: BOT,
      romp: BOT,
      romp2: BOT_D,
      mouw: BOT,
      broek: BOT,
      schoen: BOT_D,
      arm: 0.3,
      armLinks: 0.45,
      armTerug: -0.9,
      armSlag: 0.55,
      hup: 3,
      wieg: 0.08,
      duik: 9,
    },
    {
      achter: P =>
        lijn(
          [
            [P.cx - 30, 150],
            [P.cx - 52, 162 + 5 * wap],
            [P.cx - 64, 152 - 5 * wap],
            [P.cx - 78, 164 + 4 * wap],
          ],
          BOT,
          5,
        ), // losse zwachtel
      romp: P =>
        binnen(P.romp, () => {
          for (let i = 0; i < 6; i++)
            streep(
              [
                [P.cx - 44, P.schY + 4 + i * 13 + (i % 2 ? 0 : 10)],
                [P.cx + 44, P.schY - 2 + i * 13 + (i % 2 ? 12 : 0)],
              ],
              fijn(),
              BOT_D,
              false,
            );
        }),
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR,
          kop = ovaal(x, y, r * 0.95, r);
        vul2(BOT, BOT_D, kop, -5, -5);
        binnen(kop, () => {
          for (let i = 0; i < 5; i++)
            streep(
              [
                [x - r, y - r * 0.9 + i * r * 0.42 + (i % 2 ? 6 : 0)],
                [x + r, y - r * 0.8 + i * r * 0.42 + (i % 2 ? 0 : 6)],
              ],
              fijn(),
              BOT_D,
              false,
            );
          if (!P.rug)
            vlak(
              INK,
              veelhoek([
                [x - r, y - r * 0.32],
                [x + r, y - r * 0.18],
                [x + r, y + r * 0.12],
                [x - r, y + r * 0.18],
              ]),
            ); // donkere spleet
        });
        rand(kop);
        if (P.rug) {
          lijn(
            [
              [x + r * 0.6, y + r * 0.5],
              [x + r * 1.2, y + r * 1.1 + 4 * wap],
            ],
            BOT,
            5,
          );
          return;
        }
        if (!m.dicht) {
          vul(GIF, rond(x - r * 0.36, y - r * 0.06, 5), 0);
          vul(GIF, rond(x + r * 0.4, y - r * 0.02, 3.5), 0);
        }
        vul(
          INK,
          veelhoek([
            [x - 9, y + r * 0.5],
            [x - 3, y + r * 0.44],
            [x + 3, y + r * 0.52],
            [x + 9, y + r * 0.46],
            [x + 6, y + r * (0.66 + 0.3 * m.slag)],
            [x - 6, y + r * (0.7 + 0.3 * m.slag)],
          ]),
          dun(),
        );
      },
    },
  );
}
// skelet: skeletkrijger met kromzwaard en schild
function tekenSkelet(p, m) {
  figuur(
    p,
    m,
    {
      cx: 120,
      kopR: 24,
      kopY: 90,
      schY: 126,
      schB: 27,
      heupY: 186,
      heupB: 15,
      armL: 42,
      armDik: 5,
      beenDik: 6,
      handR: 6,
      huid: BOT,
      romp: ZWART_D,
      romp2: ZWART_D,
      mouw: BOT,
      broek: BOT,
      schoen: BOT_D,
      hup: 6,
      wieg: 0.06,
      duik: 9,
      armLinks: 0.9,
    },
    {
      romp: P => {
        // ribben, ruggengraat, bekken
        streep(
          [
            [P.cx, P.schY],
            [P.cx, P.heupY + 4],
          ],
          5,
          BOT,
          false,
        );
        for (let i = 0; i < 4; i++)
          streep(
            [
              [P.cx - 22 + i * 3, P.schY + 8 + i * 12],
              [P.cx, P.schY + 13 + i * 12],
              [P.cx + 22 - i * 3, P.schY + 8 + i * 12],
            ],
            4,
            BOT,
          );
        vul(
          BOT,
          kromme([
            [P.cx - 20, P.heupY - 4],
            [P.cx + 20, P.heupY - 4],
            [P.cx + 14, P.heupY + 12],
            [P.cx - 14, P.heupY + 12],
          ]),
          dun(),
        );
      },
      kop: P =>
        schedel(P, m, {
          oog: KORAAL,
          helm: (x, y, r) => {
            vul2(
              GRIJS,
              GRIJS_D,
              kromme([
                [x - r * 1.02, y - r * 0.3],
                [x - r * 0.85, y - r * 1.1],
                [x, y - r * 1.45],
                [x + r * 0.85, y - r * 1.1],
                [x + r * 1.02, y - r * 0.3],
                [x, y - r * 0.55],
              ]),
              -4,
              -4,
            );
            if (P.rug) vul2(GRIJS, GRIJS_D, ovaal(x, y - r * 0.25, r * 1.03, r * 0.8), -4, -4);
          },
        }),
      links: (P, h) => {
        // rond schild
        vul2(BRUIN, BRUIN_D, rond(h[0] - 4, h[1] - 6, 25), -4, -4);
        rand(rond(h[0] - 4, h[1] - 6, 19), dun(), BRUIN_D);
        if (P.rug)
          streep(
            [
              [h[0] - 16, h[1] - 6],
              [h[0] + 8, h[1] - 6],
            ],
            LW,
            BRUIN_D,
            false,
          );
        else vul(GRIJS_L, rond(h[0] - 4, h[1] - 6, 7), dun());
      },
      wapen: () => kromzwaard(46),
    },
  );
}
// zandworm: komt met open bek vol tanden uit het zand
function tekenZandworm(p, m) {
  const W = '#d18a58',
    WD = '#a8643c';
  const kr = 9 * m.s + 3 * m.ad;
  const hx = 134 + kr + 24 * m.slag - 10 * m.terug,
    hy = 96 + 44 * m.slag - 16 * m.terug + 16 * m.pijn,
    R = 40 - 4 * m.pijn;
  const b0 = [122, 238],
    b1 = [100 - kr, 176],
    b2 = [hx - 4, hy + 16];
  const romp = open([b0, b1, b2]);
  g.save();
  g.beginPath();
  g.rect(0, 0, 256, 236);
  g.clip(); // het lijf verdwijnt in het zand
  rand(romp, 52 + 2 * LW);
  rand(romp, 52, W);
  for (const t of [0.22, 0.42, 0.62, 0.8]) {
    // ringen om het lijf
    const u = 1 - t,
      x = u * u * b0[0] + 2 * u * t * b1[0] + t * t * b2[0],
      y = u * u * b0[1] + 2 * u * t * b1[1] + t * t * b2[1];
    const dx = 2 * u * (b1[0] - b0[0]) + 2 * t * (b2[0] - b1[0]),
      dy = 2 * u * (b1[1] - b0[1]) + 2 * t * (b2[1] - b1[1]),
      L = Math.hypot(dx, dy) || 1;
    streep(
      [
        [x - (dy / L) * 25, y + (dx / L) * 25],
        [x + (dy / L) * 25, y - (dx / L) * 25],
      ],
      dun(),
      WD,
      false,
    );
  }
  g.restore();
  if (p.rug) {
    vul2(W, WD, rond(hx, hy, R), -6, -6);
    for (let i = 0; i < 3; i++)
      vul(
        BOT,
        veelhoek([
          [hx - 8, hy - 16 + i * 20],
          [hx, hy - 34 + i * 20],
          [hx + 8, hy - 16 + i * 20],
        ]),
        dun(),
      );
  } else {
    const wijd = 6 * m.slag + 4 * m.terug;
    for (const a of [-2.5, -0.65, 0.65, 2.5])
      op(hx + Math.cos(a) * (R - 4), hy + Math.sin(a) * (R - 4), a + Math.PI / 2, 1, () =>
        vul(
          BOT,
          kromme([
            [-7, 4],
            [0, -26 - wijd],
            [7, 4],
          ]),
        ),
      ); // haken om de bek
    vul2(W, WD, rond(hx, hy, R), -6, -6);
    const rr = R - 10 + wijd * 0.5;
    vul(ROOD_D, rond(hx + 1, hy + 1, rr), dun());
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.2,
        c = Math.cos(a),
        s = Math.sin(a);
      vul(
        CREAM,
        veelhoek([
          [hx + 1 + c * rr - s * 5, hy + 1 + s * rr + c * 5],
          [hx + 1 + c * (rr - 12), hy + 1 + s * (rr - 12)],
          [hx + 1 + c * rr + s * 5, hy + 1 + s * rr - c * 5],
        ]),
        fijn(),
      );
    }
    vul(INK, rond(hx + 1, hy + 1, rr * 0.42), 0);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        r2 = rr * 0.42;
      vul(
        CREAM,
        veelhoek([
          [hx + 1 + c * r2 - s * 3, hy + 1 + s * r2 + c * 3],
          [hx + 1 + c * (r2 - 6), hy + 1 + s * (r2 - 6)],
          [hx + 1 + c * r2 + s * 3, hy + 1 + s * r2 - c * 3],
        ]),
        0,
      );
    }
  }
  // zandhoop en opspattend zand
  for (const [x, y, r] of [
    [70 - 6 * m.hup, 214 - 10 * m.hup, 6],
    [180 + 6 * m.hup, 210 - 12 * m.hup, 7],
    [52, 228 - 6 * m.slag, 5],
    [196, 226 - 8 * m.slag, 5],
  ])
    vul(ZAND, rond(x, y, r), dun());
  vul2(
    ZAND,
    ZAND_D,
    kromme([
      [52, 240],
      [70, 222],
      [104, 214 - 3 * m.hup],
      [148, 216],
      [184, 224],
      [202, 240],
      [128, 243],
    ]),
    -5,
    -4,
  );
}
// djinn: zweeft, onderlijf is een rookpluim, armen over elkaar
function tekenDjinn(p, m) {
  const ROOK = '#cfe6ff',
    ROOK_D = '#9cc3ee',
    cx = 122;
  lijf(m, { zweef: 5, duik: 7, kantel: 0.08, wieg: 0.03 }, () => {
    if (p.rug) {
      g.translate(256, 0);
      g.scale(-1, 1);
    }
    const zw = 7 * Math.sin(p.adem * TAU) + 8 * m.s;
    vul2(
      ROOK,
      ROOK_D,
      kromme([
        [cx - 32, 158],
        [cx + 32, 158],
        [cx + 36, 190],
        [cx + 8 + zw, 212],
        [cx + 20 - zw, 232],
        [cx - 2 - zw, 238],
        [cx - 10 + zw, 216],
        [cx - 36, 192],
      ]),
      -6,
      -4,
    ); // rookpluim
    streep(
      [
        [cx - 14, 186],
        [cx + 6 + zw * 0.5, 200],
        [cx - 2, 216],
      ],
      dun(),
      ROOK_D,
    );
    vul2(
      BLAUW,
      BLAUW_D,
      kromme([
        [cx - 42, 114],
        [cx, 104],
        [cx + 42, 114],
        [cx + 38, 150],
        [cx + 26, 170],
        [cx - 26, 170],
        [cx - 38, 150],
      ]),
      -6,
      -5,
    ); // brede borst
    vul(KORAAL, rechthoek(cx - 32, 156, 64, 15, 6));
    if (!p.rug) vul(ZON, rond(cx, 163, 7), dun()); // sjerp
    // hoofd: puntoren met ringen, knot, sik
    const hy = 80 + 1.5 * m.ad + 5 * m.pijn;
    for (const k of [-1, 1]) {
      vul(
        BLAUW,
        veelhoek([
          [cx + k * 18, hy - 10],
          [cx + k * 38, hy - 16],
          [cx + k * 22, hy + 6],
        ]),
      );
      rand(rond(cx + k * 30, hy + 4, 5), 3, ZON_D);
    }
    lijn(
      [
        [cx, hy - 22],
        [cx + 2 + 3 * m.s, hy - 52],
      ],
      NACHT_D,
      7,
      false,
    );
    vul(ZON, rechthoek(cx - 7, hy - 34, 14, 7, 3), dun());
    vul2(BLAUW, BLAUW_D, ovaal(cx, hy, 24, 26), -5, -5);
    if (p.rug) {
      for (const k of [-1, 1]) {
        lijn(
          [
            [cx + k * 42, 120],
            [cx + k * 46, 150],
          ],
          BLAUW,
          14,
        );
        streep(
          [
            [cx + k * 38, 146],
            [cx + k * 54, 146],
          ],
          5,
          ZON,
          false,
        );
      }
      return;
    }
    vul(
      NACHT_D,
      veelhoek([
        [cx - 10, hy + 16],
        [cx + 10, hy + 16],
        [cx, hy + 44],
      ]),
    );
    felleOgen(cx, hy - 4, 10, 7, m, ZON);
    if (!m.au)
      for (const k of [-1, 1])
        streep(
          [
            [cx + k * 19, hy - 16],
            [cx + k * 4, hy - 8],
          ],
          LW * 0.9,
          INK,
          false,
        );
    if (m.slag > 0.3) mondOpen(cx, hy + 13, 7, 5, false);
    else
      streep(
        [
          [cx - 8, hy + 12],
          [cx, hy + 14],
          [cx + 9, hy + 10],
        ],
        dun(),
      );
    // armen over elkaar; bij de aanval schiet de rechterarm uit met een toverflits
    const uit = Math.max(m.slag, 0.7 * m.terug),
      hand = [cx - 16 + 90 * uit, 146 - 22 * uit - 26 * m.terug];
    lijn(
      [
        [cx - 42, 120],
        [cx - 46, 148],
        [cx + 16, 140],
      ],
      BLAUW,
      14,
    );
    streep(
      [
        [cx + 4, 133],
        [cx + 6, 149],
      ],
      5,
      ZON,
      false,
    );
    if (m.slag > 0.1) vul(ZON, ster(hand[0] + 6, hand[1], 10, 12 + 10 * m.slag, 8, p.aanval * 9), dun());
    lijn([[cx + 42, 120], [cx + 46 + 10 * uit, 150 - 10 * uit], hand], BLAUW, 14);
    op(hand[0], hand[1], 0, 1, () => {
      streep(
        [
          [10 - 6 * uit, -8],
          [12 - 6 * uit, 8],
        ],
        5,
        ZON,
        false,
      );
      vul(BLAUW, rond(0, 0, 9));
    });
  });
}

// ================================================================== Gebied 5: de schaduwlanden

// leren vleugel (vleermuis, imp, demon) met de schouder op (x, y), wijst naar linksboven; spiegel = -1 voor de andere kant
function leerVleugel(x, y, hoek, s, vlies, bot, spiegel = 1) {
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
const klauwen = (kl = BOT, L = 15) => {
  for (const da of [-0.55, 0, 0.55])
    lijn(
      [
        [2, 0],
        [2 + L * Math.cos(da), L * Math.sin(da)],
      ],
      kl,
      3,
      false,
    );
};

// doodsridder: zwart harnas, groot zwaard, gloeiende ogen in de helm
function tekenDoodsridder(p, m) {
  const GLOED = '#8fe9ff';
  figuur(
    p,
    m,
    {
      cx: 106,
      kopR: 24,
      kopY: 88,
      schY: 126,
      schB: 40,
      heupY: 192,
      heupB: 24,
      armL: 44,
      armDik: 14,
      beenDik: 15,
      huid: ZWART,
      romp: ZWART,
      romp2: ZWART_D,
      mouw: ZWART,
      broek: ZWART_D,
      schoen: ZWART_D,
      hup: 4,
      duik: 6,
      armSlag: 0.7,
      wapenSlag: 1.15,
    },
    {
      achter: P =>
        vul2(
          ROOD_D,
          '#8a2231',
          veelhoek([
            [P.cx - 40, P.schY],
            [P.cx + 40, P.schY],
            [P.cx + 46 + 4 * m.s, 216],
            [P.cx + 26, 204],
            [P.cx + 10, 220],
            [P.cx - 10, 206],
            [P.cx - 26, 222],
            [P.cx - 46 + 4 * m.s, 208],
          ]),
        ), // gescheurde mantel
      romp: P => {
        if (P.rug) return;
        streep(
          [
            [P.cx - 30, P.schY + 24],
            [P.cx, P.schY + 34],
            [P.cx + 30, P.schY + 24],
          ],
          dun(),
          GRIJS_D,
        );
        vul(BOT, rond(P.cx, P.schY + 16, 9), dun());
        vlak(INK, rond(P.cx - 3, P.schY + 15, 2));
        vlak(INK, rond(P.cx + 3, P.schY + 15, 2)); // doodskop op de borst
        streep(
          [
            [P.cx - P.heupB - 8, P.heupY - 4],
            [P.cx + P.heupB + 8, P.heupY - 4],
          ],
          LW * 1.2,
          INK,
          false,
        );
        for (const k of [-1, 1])
          vul2(
            ZWART,
            ZWART_D,
            veelhoek([
              [P.cx + k * 5, P.heupY + 2],
              [P.cx + k * 28, P.heupY + 2],
              [P.cx + k * 24, P.heupY + 26],
              [P.cx + k * 9, P.heupY + 20],
            ]),
            -3,
            -3,
          );
      },
      schouders: P => {
        for (const k of [-1, 1]) {
          const sx = P.cx + k * (P.schB + 3),
            sy = P.schY + 2;
          vul(
            GRIJS,
            veelhoek([
              [sx - 7, sy - 8],
              [sx + k * 10, sy - 32],
              [sx + 8, sy - 6],
            ]),
          );
          vul2(ZWART, ZWART_D, ovaal(sx, sy, 19, 14), -4, -4);
        }
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        for (const k of [-1, 1])
          vul(
            GRIJS,
            kromme([
              [x + k * r * 0.7, y - r * 0.5],
              [x + k * r * 1.6, y - r * 0.7],
              [x + k * r * 1.4, y - r * 1.7],
              [x + k * r * 1.15, y - r * 0.9],
              [x + k * r * 0.8, y - r * 0.85],
            ]),
          ); // hoorns
        vul2(
          ZWART,
          ZWART_D,
          kromme([
            [x - r, y + r * 0.6],
            [x - r * 1.05, y - r * 0.6],
            [x, y - r * 1.25],
            [x + r * 1.05, y - r * 0.6],
            [x + r, y + r * 0.6],
            [x, y + r * 1.25],
          ]),
          -5,
          -5,
        ); // helm
        if (P.rug) return;
        vul(
          INK,
          veelhoek([
            [x - r * 0.8, y - r * 0.3],
            [x + r * 0.8, y - r * 0.3],
            [x + r * 0.7, y + r * 0.08],
            [x + 3, y + r * 0.02],
            [x + 3, y + r * 0.8],
            [x - 3, y + r * 0.8],
            [x - 3, y + r * 0.02],
            [x - r * 0.7, y + r * 0.08],
          ]),
          dun(),
        ); // vizier
        if (!m.dicht)
          for (const k of [-1, 1])
            vlak(
              GLOED,
              veelhoek([
                [x + k * r * 0.14, y - r * 0.05],
                [x + k * r * 0.62, y - r * 0.24],
                [x + k * r * 0.56, y - r * 0.02],
              ]),
            );
      },
      wapen: () => {
        zwaard(58, GRIJS_L, ZWART);
        streep(
          [
            [16, 0],
            [44, 0],
          ],
          3,
          GLOED,
          false,
        );
      },
    },
  );
}
// schim: zweeft, gerafelde mantel met kap, klauwhanden
function tekenSchim(p, m) {
  g.save();
  g.translate(0, -10);
  figuur(
    p,
    m,
    {
      cx: 122,
      kopR: 25,
      kopY: 92,
      schY: 130,
      schB: 31,
      heupY: 190,
      heupB: 20,
      armL: 44,
      armDik: 9,
      handR: 5,
      huid: PAARS_D,
      gewaad: ZWART,
      gewaad2: ZWART_D,
      zoom: 46,
      rafel: true,
      zweef: true,
      zweefPx: 5,
      mouw: ZWART,
      hup: 0,
      wieg: 0.04,
      duik: 10,
      arm: 0.55,
      armLinks: 0.6,
      armTerug: -0.9,
      armSlag: 0.15,
      wapen: 0.6,
      wapenTerug: -0.8,
      wapenSlag: 0.2,
    },
    {
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        vul2(
          ZWART,
          ZWART_D,
          kromme([
            [x - r * 1.3, y + r * 1.0],
            [x - r * 1.25, y - r * 0.8],
            [x + 6, y - r * 1.8],
            [x + r * 1.25, y - r * 0.8],
            [x + r * 1.3, y + r * 1.0],
            [x, y + r * 1.3],
          ]),
          -5,
          -4,
        ); // kap
        if (P.rug) return;
        vul(INK, ovaal(x, y + 2, r * 0.82, r * 0.86), dun());
        felleOgen(x, y, r * 0.38, r * 0.3, m, GIF, false);
      },
      links: (P, h) => op(h[0], h[1], 2.3 + 0.3 * m.s, 1, () => klauwen(PAARS_D)),
      wapen: () => klauwen(PAARS_D, 17),
    },
  );
  g.restore();
}
// imp: klein rood duiveltje, vliegt, vuurbal in de hand
function tekenImp(p, m) {
  g.save();
  g.translate(0, -4 * m.vl);
  figuur(
    p,
    m,
    {
      cx: 122,
      kopR: 28,
      kopY: 104,
      schY: 142,
      schB: 17,
      heupY: 174,
      heupB: 11,
      armL: 28,
      armDik: 7,
      beenDik: 7,
      grond: 208,
      til: 6,
      huid: KORAAL,
      romp: KORAAL,
      romp2: KORAAL_D,
      broek: KORAAL,
      schoen: ROOD_D,
      hup: 0,
      zweefPx: 4,
      wieg: 0.06,
      duik: 10,
      kantel: 0.15,
      arm: 0.1,
      armTerug: -1.2,
      armSlag: 0.05,
      wapen: 0,
      wapenTerug: 0,
      wapenSlag: 0,
    },
    {
      achter: P => {
        lijn(
          [
            [P.cx, 178],
            [P.cx - 30, 196],
            [P.cx - 44, 176 + 5 * m.ad],
          ],
          KORAAL_D,
          4,
        );
        vul(
          ROOD_D,
          veelhoek([
            [P.cx - 52, 180 + 5 * m.ad],
            [P.cx - 44, 160 + 5 * m.ad],
            [P.cx - 36, 178 + 5 * m.ad],
          ]),
          dun(),
        ); // staart met punt
        for (const k of [-1, 1]) leerVleugel(P.cx - k * 10, 146, 0.35 + 0.4 * m.vl, 0.46, ROOD_D, KORAAL, k);
      },
      kop: P =>
        goblinKop(P, m, {
          huid: KORAAL,
          huid2: KORAAL_D,
          hoofddeksel: (x, y, r) => {
            for (const k of [-1, 1])
              vul(
                BOT,
                veelhoek([
                  [x + k * r * 0.3, y - r * 0.85],
                  [x + k * r * 0.7, y - r * 1.55],
                  [x + k * r * 0.75, y - r * 0.6],
                ]),
                dun(),
              );
          },
        }),
      wapen: () => {
        const s = 1 + 0.5 * m.slag + 0.3 * m.terug;
        vlam(10, -6, 0.9 * s, 0, ORANJE, ZON, p.adem * 3 + p.aanval * 4);
        vul(ORANJE, rond(10, 0, 8 * s), dun());
        vlak(ZON, rond(9, -1, 4.5 * s));
      },
    },
  );
  g.restore();
}
// botmagier: skelet in een gewaad met kap en een staf
function tekenBotmagier(p, m) {
  const G = '#2f8793',
    GD = '#21626c';
  figuur(
    p,
    m,
    {
      cx: 114,
      kopR: 24,
      kopY: 96,
      schY: 132,
      schB: 30,
      heupY: 190,
      heupB: 20,
      armL: 40,
      armDik: 6,
      handR: 6,
      huid: BOT,
      gewaad: G,
      gewaad2: GD,
      zoom: 42,
      rafel: true,
      mouw: G,
      schoen: BOT_D,
      arm: 0.75,
      armTerug: -0.35,
      armSlag: 0.2,
      wapen: -1.5,
      wapenTerug: -1.9,
      wapenSlag: -1.15,
      duik: 5,
    },
    {
      romp: P => {
        if (P.rug) return;
        vul(
          INK,
          veelhoek([
            [P.cx - 12, P.schY - 2],
            [P.cx + 12, P.schY - 2],
            [P.cx, P.schY + 36],
          ]),
          dun(),
        );
        for (let i = 0; i < 3; i++)
          streep(
            [
              [P.cx - 8 + i * 3, P.schY + 5 + i * 8],
              [P.cx + 8 - i * 3, P.schY + 5 + i * 8],
            ],
            3,
            BOT,
            false,
          );
        streep(
          [
            [P.cx - 24, P.heupY - 6],
            [P.cx + 24, P.heupY - 6],
          ],
          LW * 0.9,
          BRUIN_D,
          false,
        );
        vul(BRUIN, rechthoek(P.cx - 26, P.heupY - 2, 16, 20, 2), dun());
        streep(
          [
            [P.cx - 22, P.heupY + 4],
            [P.cx - 14, P.heupY + 4],
          ],
          fijn(),
          ZON,
          false,
        ); // toverboek aan de riem
      },
      kop: P => {
        const [x, y] = P.kop,
          r = P.kopR;
        vul2(
          G,
          GD,
          kromme([
            [x - r * 1.35, y + r * 1.0],
            [x - r * 1.3, y - r * 0.8],
            [x, y - r * 1.7],
            [x + r * 1.3, y - r * 0.8],
            [x + r * 1.35, y + r * 1.0],
            [x, y + r * 1.25],
          ]),
          -5,
          -4,
        ); // kap
        if (!P.rug) schedel(P, m, { oog: BUBBLEGUM, fel: true });
      },
      wapen: () => {
        staf(54, BOT_D, 40);
        if (m.slag > 0.1) vul(BUBBLEGUM, ster(64, 0, 11, 12 + 10 * m.slag, 8, p.aanval * 9), dun());
        for (const k of [-1, 1])
          vul(
            BOT,
            veelhoek([
              [50, k * 3],
              [70, k * 14],
              [58, k * 5],
            ]),
            dun(),
          );
        vul(PAARS, rond(64, 0, 8 + 1.5 * m.ad), dun());
        vlak(CREAM, rond(61, -3, 2.5));
      },
    },
  );
}
// demon: grote gehoornde demon met vleugels en klauwen (elite)
function tekenDemon(p, m) {
  const D = '#c23a47',
    DD = '#8f2433';
  figuur(
    p,
    m,
    {
      cx: 118,
      kopR: 25,
      kopY: 88,
      schY: 126,
      schB: 42,
      heupY: 190,
      heupB: 24,
      armL: 46,
      armDik: 16,
      beenDik: 15,
      handR: 11,
      huid: D,
      romp: D,
      romp2: DD,
      mouw: D,
      broek: NACHT_D,
      schoen: ZWART_D,
      hup: 4,
      wieg: 0.05,
      duik: 7,
      arm: 1.0,
      armLinks: 1.0,
      armTerug: -1.0,
      armSlag: 0.35,
      wapen: 1.0,
      wapenTerug: -1.0,
      wapenSlag: 0.35,
    },
    {
      achter: P => {
        for (const k of [-1, 1])
          leerVleugel(
            P.cx - k * 22,
            P.schY + 6,
            0.3 + 0.08 * m.ad + 0.1 * m.s * k - 0.1 * m.terug + 0.2 * m.slag,
            0.64,
            NACHT,
            DD,
            k,
          );
        lijn(
          [
            [P.cx - 10, 196],
            [P.cx - 50, 222],
            [P.cx - 70, 200 + 5 * m.ad],
          ],
          DD,
          6,
        );
        vul(
          DD,
          veelhoek([
            [P.cx - 80, 206 + 5 * m.ad],
            [P.cx - 72, 180 + 5 * m.ad],
            [P.cx - 60, 202 + 5 * m.ad],
          ]),
          dun(),
        );
      },
      romp: P => {
        if (!P.rug) {
          streep(
            [
              [P.cx, P.schY + 4],
              [P.cx, P.heupY - 12],
            ],
            dun(),
            DD,
            false,
          );
          streep(
            [
              [P.cx - 26, P.schY + 26],
              [P.cx, P.schY + 32],
              [P.cx + 26, P.schY + 26],
            ],
            dun(),
            DD,
          );
          for (const dy of [44, 56])
            streep(
              [
                [P.cx - 14, P.schY + dy],
                [P.cx + 14, P.schY + dy],
              ],
              fijn(),
              DD,
              false,
            );
        }
        vul2(
          NACHT,
          NACHT_D,
          veelhoek([
            [P.cx - 32, P.heupY - 6],
            [P.cx + 32, P.heupY - 6],
            [P.cx + 26, P.heupY + 18],
            [P.cx, P.heupY + 28],
            [P.cx - 26, P.heupY + 18],
          ]),
          -4,
          -4,
        );
        if (!P.rug) {
          vul(BOT, rond(P.cx, P.heupY - 2, 9), dun());
          vlak(INK, rond(P.cx - 3, P.heupY - 3, 2));
          vlak(INK, rond(P.cx + 3, P.heupY - 3, 2));
        }
      },
      kop: P =>
        orkKop(P, m, {
          huid: D,
          huid2: DD,
          oog: ZON,
          helm: (x, y, r) => {
            for (const k of [-1, 1])
              vul(
                BOT,
                kromme([
                  [x + k * r * 0.45, y - r * 0.85],
                  [x + k * r * 1.5, y - r * 1.1],
                  [x + k * r * 1.75, y - r * 2.2],
                  [x + k * r * 1.05, y - r * 1.35],
                  [x + k * r * 0.7, y - r * 1.0],
                ]),
              );
          },
        }),
      links: (P, h) => {
        op(h[0], h[1], 2.2, 1, () => klauwen());
        vul(D, rond(h[0], h[1], 11));
      },
      wapen: () => {
        klauwen(BOT, 17);
        if (m.slag > 0.15) vlam(16, 0, 0.7 + 0.4 * m.slag, Math.PI / 2, ORANJE, ZON, p.aanval * 6);
      },
    },
  );
}

// ================================================================== Kerkers en overig (vervolg)

// rat: reuzenrat met rode ogen en lange tanden
function tekenRat(p, m) {
  const R = '#948596',
    RD = '#6c5f70';
  if (p.rug) {
    achterDier(
      p,
      m,
      { kl: R, kl2: RD, by: 200, bb: 40, bh: 32, pootDik: 7 },
      {
        kop: () => {
          for (const k of [-1, 1]) {
            vul(R, rond(128 + k * 20, 152, 15));
            vlak(BUBBLEGUM, rond(128 + k * 20, 152, 8));
          }
          vul2(R, RD, rond(128, 166, 22), -4, -4);
        },
        staart: () =>
          lijn(
            [
              [128, 208],
              [150 + 6 * m.s, 232],
              [186 + 6 * m.s, 228],
              [204, 206 + 4 * m.ad],
            ],
            BUBBLEGUM,
            4,
          ),
      },
    );
    return;
  }
  const pad = kromme([
    [58, 208],
    [68, 170],
    [120, 158],
    [170, 168],
    [190, 196],
    [178, 224],
    [120, 230],
    [70, 226],
  ]);
  viervoeter(
    p,
    m,
    {
      x0: 84,
      x1: 174,
      buikY: 222,
      kl: R,
      kl2: RD,
      pootDik: 7,
      hoef: BUBBLEGUM,
      stap: 10,
      til: 7,
      schaal: 0.86,
      dx: -8,
      duik: 11,
      lijf: pad,
    },
    {
      staart: () =>
        lijn(
          [
            [64, 208],
            [42, 218],
            [28, 196 + 4 * m.ad],
            [40, 178 + 6 * m.ad],
          ],
          BUBBLEGUM,
          4,
        ),
      kop: () =>
        om(180, 196, 0.2 * m.slag - 0.25 * m.terug, 1, 1, () => {
          for (const [x, y] of [
            [176, 158],
            [196, 152],
          ]) {
            vul(R, rond(x, y, 15));
            vlak(BUBBLEGUM, rond(x + 1, y + 1, 8));
          } // oren
          vul2(
            R,
            RD,
            kromme([
              [166, 196],
              [172, 166],
              [204, 164],
              [236, 184],
              [246, 198],
              [232, 208],
              [196, 214],
              [172, 212],
            ]),
            -4,
            -4,
          );
          vul(CREAM, rechthoek(226, 204, 5, 10 + 4 * m.slag, 1), fijn());
          vul(CREAM, rechthoek(232, 204, 5, 10 + 4 * m.slag, 1), fijn()); // knaagtanden
          vul(BUBBLEGUM, rond(245, 196, 5), dun());
          for (const dy of [-6, 2])
            streep(
              [
                [232, 198],
                [252, 194 + dy],
              ],
              fijn(),
              INK,
              false,
            );
          felOog(206, 182, 8, 1, m, KORAAL, false);
        }),
    },
  );
}
// vleermuis: vliegt, hoektanden, rode ogen
function tekenVleermuis(p, m) {
  g.save();
  g.translate(0, 5 * m.ad - 5 * m.vl + 16 * m.slag - 8 * m.terug);
  om(128, 130, 0, (1 + 0.05 * m.pijn) * (1 + 0.06 * m.slag), (1 - 0.12 * m.pijn) * (1 + 0.06 * m.slag), () => {
    for (const k of [-1, 1]) leerVleugel(128 - k * 14, 128, -0.6 + 0.5 * m.vl - 0.3 * m.terug, 0.56, NACHT, PAARS, k);
    for (const k of [-1, 1])
      streep(
        [
          [128 + k * 8, 160],
          [128 + k * 10, 172],
        ],
        4,
        INK,
        false,
      );
    vul2(PAARS_D, NACHT, ovaal(128, 138, 22, 26), -4, -4);
    for (const k of [-1, 1]) {
      vul(
        PAARS_D,
        veelhoek([
          [128 + k * 6, 96],
          [128 + k * 26, 62],
          [128 + k * 26, 104],
        ]),
      );
      if (!p.rug)
        vlak(
          BUBBLEGUM,
          veelhoek([
            [128 + k * 14, 94],
            [128 + k * 23, 76],
            [128 + k * 23, 98],
          ]),
        );
    } // oren
    vul2(PAARS_D, NACHT, rond(128, 108, 24), -4, -4);
    if (p.rug) return;
    felleOgen(128, 104, 10, 8, m, KORAAL, false);
    vul(BUBBLEGUM, ovaal(128, 113, 4, 3), fijn());
    mondOpen(128, 121, 8, 3 + 5 * m.slag, false);
    tanden(121, 135, 118, 7, 2);
  });
  g.restore();
}
// slijm: groen slijm met een bot erin, stuitert
function tekenSlijm(p, m) {
  const lucht = m.hup,
    plat = Math.max(0, m.c * m.c - 0.6) * 0.5; // in de lucht uitgerekt, bij de landing plat
  g.save();
  g.translate(128 + 14 * (m.slag - 0.4 * m.terug), 240 - 30 * lucht);
  g.scale(
    (1 - 0.12 * lucht + 0.3 * plat + 0.14 * m.pijn + 0.12 * m.terug - 0.1 * m.slag) * (1 + 0.02 * m.ad),
    (1 + 0.16 * lucht - 0.3 * plat - 0.2 * m.pijn - 0.16 * m.terug + 0.2 * m.slag) * (1 - 0.03 * m.ad),
  );
  g.translate(-128, -240);
  const blob = kromme([
    [52, 242],
    [44, 196],
    [70, 144],
    [128, 124],
    [186, 144],
    [212, 196],
    [204, 242],
    [128, 246],
  ]);
  vul2(GIF, GIF_D, blob, -8, -8);
  binnen(blob, () => {
    lijn(
      [
        [150, 196],
        [176, 214],
      ],
      BOT,
      6,
      false,
    );
    for (const [x, y] of [
      [148, 192],
      [152, 199],
      [174, 211],
      [179, 217],
    ])
      vul(BOT, rond(x, y, 4.5), fijn()); // bot dat erin drijft
    vlak(CREAM, ovaal(84, 164, 9, 15, 0.5));
  });
  rand(blob);
  for (const [x, h] of [
    [60, 10],
    [196, 8],
  ])
    vul(GIF, ovaal(x, 236 - h, 7, 9), dun()); // druppels
  if (!p.rug) {
    ogen(118, 176, 22, 11, m, { boos: 1.3, ky: 0.2 });
    if (m.slag > 0.2) {
      mondOpen(118, 212, 20, 6 + 10 * m.slag, false);
      tanden(104, 132, 206, 7, 3);
    } else
      streep(
        [
          [98, 208],
          [106, 214],
          [114, 208],
          [122, 214],
          [130, 208],
          [138, 214],
        ],
        dun(),
        INK,
        false,
      );
  }
  g.restore();
}
// mimic: schatkist met tanden, tong en twee gloeiende ogen
function tekenMimic(p, m) {
  const openH = klem(0.3 + 0.08 * m.ad - 0.26 * m.terug + 0.7 * m.slag - 0.2 * m.pijn, 0.04, 1) * 52; // hoe ver het deksel open staat
  lijf(m, { hup: 14, wieg: 0.05, duik: 0, groei: 0.05 }, () => {
    const dy = 172 - openH * (p.rug ? 0.2 : 1); // onderkant van het deksel (van achteren zie je alleen een kier)
    if (!p.rug) {
      vul(ROOD_D, rechthoek(62, dy - 6, 132, openH + 18, 4)); // de bek
      if (!m.dicht && openH > 8)
        for (const k of [-1, 1])
          vlak(
            ZON,
            veelhoek([
              [128 + k * 12, dy + 12],
              [128 + k * 40, dy + 2],
              [128 + k * 36, dy + 14],
              [128 + k * 20, dy + 18],
            ]),
          );
    }
    // deksel (bol), met beslag
    const deksel = kromme([
      [56, dy + 4],
      [58, dy - 34],
      [90, dy - 52],
      [166, dy - 52],
      [198, dy - 34],
      [200, dy + 4],
      [128, dy + 6],
    ]);
    vul2(BRUIN, BRUIN_D, deksel, -6, -6);
    binnen(deksel, () => {
      for (const x of [84, 172]) vlak(ZON_D, rechthoek(x - 7, dy - 60, 14, 70, 0));
      vlak(ZON_D, rechthoek(50, dy - 8, 156, 14, 0));
    });
    rand(deksel);
    if (!p.rug) tanden(66, 190, dy + 5, 13, 7);
    // bak
    const bak = rechthoek(60, 176, 136, 60, 8);
    vul2(BRUIN, BRUIN_D, bak, -6, -6);
    binnen(bak, () => {
      for (const x of [84, 172]) vlak(ZON_D, rechthoek(x - 7, 170, 14, 70, 0));
      vlak(ZON_D, rechthoek(54, 176, 148, 12, 0));
    });
    rand(bak);
    if (p.rug) {
      for (const x of [92, 164]) vul(GRIJS, rechthoek(x - 8, 166, 16, 18, 3), dun());
      return;
    } // scharnieren
    tanden(66, 190, 178, -13, 7);
    vul(ZON, rechthoek(119, 186, 18, 20, 4), dun());
    vlak(INK, rond(128, 194, 3)); // slot
    const tong = 10 + 34 * m.slag + 4 * m.ad;
    vul(
      KORAAL,
      kromme([
        [140, 172],
        [168, 172],
        [172 + tong * 0.4, 190 + tong * 0.5],
        [160 + tong * 0.5, 200 + tong],
        [146 + tong * 0.3, 190 + tong * 0.6],
      ]),
    ); // tong
  });
}
// kip: scharrelt, pikt
function tekenKip(p, m) {
  lijf(m, { hup: 4, duik: 8, kantel: 0.12 }, () => {
    const poten = xs =>
      xs.forEach((x, i) => {
        const k = i ? 1 : -1,
          til = Math.max(0, k * m.s) * 10,
          vx = x + 8 * m.s * k;
        lijn(
          [
            [x, 212],
            [vx, 234 - til],
          ],
          ZON_D,
          4,
          false,
        );
        streep(
          [
            [vx - 6, 237 - til],
            [vx, 234 - til],
            [vx + 8, 237 - til],
          ],
          4,
          INK,
          false,
        );
      });
    if (p.rug) {
      poten([112, 144]);
      vul(
        KORAAL,
        kromme([
          [118, 116],
          [122, 98],
          [128, 108],
          [134, 96],
          [138, 116],
        ]),
      );
      vul2(CREAM, BOT_D, rond(128, 128, 20), -4, -4);
      vul2(CREAM, BOT_D, ovaal(128, 184, 46, 42), -6, -6);
      vul(
        BOT,
        veelhoek([
          [106, 176],
          [100, 132],
          [116, 150],
          [128, 124],
          [140, 150],
          [156, 132],
          [150, 176],
        ]),
      ); // staartveren
      return;
    }
    poten([104, 132]);
    vul(
      BOT,
      veelhoek([
        [80, 176],
        [40, 134],
        [58, 168],
        [34, 166],
        [56, 188],
        [40, 198],
        [78, 202],
      ]),
    ); // staart
    vul2(
      CREAM,
      BOT_D,
      kromme([
        [70, 198],
        [76, 160],
        [112, 148],
        [150, 152],
        [170, 182],
        [156, 218],
        [110, 228],
        [78, 218],
      ]),
      -6,
      -6,
    );
    vul(
      BOT,
      kromme([
        [94, 182],
        [130, 172],
        [144, 194],
        [118, 208],
        [96, 200],
      ]),
      dun(),
    ); // vleugel
    om(152, 176, 0.9 * m.slag - 0.3 * m.terug + 0.12 * m.hup, 1, 1, () => {
      lijn(
        [
          [150, 172],
          [170, 138],
        ],
        CREAM,
        15,
        false,
      );
      vul(
        KORAAL,
        kromme([
          [158, 118],
          [160, 98],
          [168, 110],
          [174, 96],
          [180, 112],
          [188, 104],
          [186, 122],
        ]),
      ); // kam
      vul(
        ZON,
        veelhoek([
          [186, 122],
          [208, 131],
          [186, 138],
        ]),
      ); // snavel
      vul2(CREAM, BOT_D, rond(172, 128, 17), -4, -4);
      vul(KORAAL, ovaal(184, 146, 5, 8), dun());
      if (m.dicht)
        streep(
          [
            [172, 124],
            [180, 124],
          ],
          dun(),
          INK,
          false,
        );
      else vlak(INK, rond(176, 124, 3.2));
    });
  });
}
// stip-oog voor de boerderijdieren (zoals de kip): zwart kraaltje met een lichtje, of een streepje bij knipperen
function kraal(x, y, r, m, kl = INK) {
  if (m.dicht)
    streep(
      [
        [x - r * 1.1, y],
        [x, y + r * 0.5],
        [x + r * 1.1, y],
      ],
      dun(),
      kl,
    );
  else {
    vlak(INK, rond(x, y, r));
    vlak(CREAM, rond(x - r * 0.35, y - r * 0.35, r * 0.34));
  }
}
// varken: roze en rond, krulstaart, modderplek op de bil
function tekenVarken(p, m) {
  const V = BUBBLEGUM,
    VD = ROZE_D,
    SNUIT = '#f58fb5',
    krul = 3 * m.ad;
  if (p.rug) {
    const bol = ovaal(128, 184, 54, 42);
    achterDier(
      p,
      m,
      { kl: V, kl2: VD, by: 184, bb: 54, bh: 42, pootDik: 11, hoef: BRUIN_D, hup: 4 },
      {
        kop: () => {
          for (const k of [-1, 1])
            vul(
              V,
              veelhoek([
                [128 + k * 12, 132],
                [128 + k * 40, 106 + 4 * m.hup],
                [128 + k * 36, 144],
              ]),
            );
          vul2(V, VD, rond(128, 144, 27), -4, -4);
        },
        lijf: () => {
          binnen(bol, () => {
            vlak(
              BRUIN,
              kromme([
                [146, 204],
                [164, 190],
                [186, 200],
                [182, 226],
                [154, 230],
              ]),
            );
            vlak(BRUIN, rond(138, 196, 4));
          });
          rand(bol);
        },
        staart: () =>
          lijn(
            [
              [128, 176],
              [144, 168 - krul],
              [140, 152],
              [124, 156],
              [132, 170 - krul],
            ],
            VD,
            4,
          ),
      },
    );
    return;
  }
  const pad = kromme([
    [46, 176],
    [54, 128],
    [110, 110],
    [170, 116],
    [200, 150],
    [192, 202],
    [130, 218],
    [60, 210],
  ]);
  viervoeter(
    p,
    m,
    {
      x0: 78,
      x1: 178,
      buikY: 212,
      kl: V,
      kl2: VD,
      pootDik: 11,
      hoef: BRUIN_D,
      schaal: 0.9,
      dx: -10,
      duik: 4,
      hup: 4,
      kantel: 0.04,
      stap: 11,
      til: 7,
      lijf: pad,
    },
    {
      staart: () =>
        lijn(
          [
            [52, 158],
            [34, 154 - krul],
            [32, 136],
            [46, 134],
            [46, 148 - krul],
          ],
          VD,
          4,
        ),
      lijf: () => {
        binnen(pad, () => {
          vlak(
            BRUIN,
            kromme([
              [60, 186],
              [78, 170],
              [104, 182],
              [108, 206],
              [84, 222],
              [58, 212],
            ]),
          );
          vlak(BRUIN, rond(120, 198, 5));
          vlak(BRUIN, rond(112, 174, 3.5));
        });
        rand(pad);
      },
      kop: () =>
        om(182, 160, 0.25 * m.slag + 0.12 * m.pijn + 0.05 * m.s, 1, 1, () => {
          vul(
            VD,
            veelhoek([
              [194, 132],
              [212, 102],
              [220, 136],
            ]),
          ); // verre oor
          vul2(V, VD, rond(194, 158, 35), -5, -5);
          vlak(VD, rond(190, 172, 6)); // blos
          streep([
            [200, 178],
            [208, 185],
            [217, 183],
          ]); // lachje
          vul(
            V,
            kromme([
              [212, 154],
              [238, 154],
              [248, 168],
              [240, 184],
              [216, 186],
              [206, 170],
            ]),
          ); // snuit
          vul(SNUIT, ovaal(244, 169, 7, 11.5));
          vlak(INK, rond(244, 165, 1.8));
          vlak(INK, rond(244, 173, 1.8));
          vul(
            V,
            kromme([
              [160, 136],
              [164, 102],
              [190, 116],
              [190, 140 + 4 * m.hup],
              [174, 146],
            ]),
          ); // flapoor
          kraal(206, 144, 5, m);
        }),
    },
  );
}
// wol: een wolk van bolletjes met één rand eromheen en een schaduwkant. cs = [[x, y, r], ...]
function wol(cs, kl = CREAM, kl2 = BOT_D) {
  for (const [x, y, r] of cs) rand(rond(x, y, r), LW * 2);
  for (const [x, y, r] of cs) vlak(kl2, rond(x, y, r));
  for (const [x, y, r] of cs) vlak(kl, rond(x - 4, y - 4, r - 4));
}
const krulletje = (x, y, r = 7) =>
  streep(
    [
      [x - r, y],
      [x - r * 0.3, y + r * 0.8],
      [x + r * 0.6, y + r * 0.2],
      [x + r, y - r * 0.5],
    ],
    fijn(),
    BOT_D,
  );
// schaap: bol van wol op dunne zwarte pootjes, zwart koppie
function tekenSchaap(p, m) {
  if (p.rug) {
    achterDier(
      p,
      m,
      { kl: ZWART, kl2: ZWART, by: 176, bb: 40, bh: 34, pootDik: 7, hoef: ZWART_D, hup: 5 },
      {
        kop: () => {
          for (const k of [-1, 1]) vul(ZWART, ovaal(128 + k * 30, 122 + 3 * m.hup, 15, 7, k * -0.35));
          vul(ZWART, rond(128, 122, 20));
          wol([
            [116, 108, 12],
            [140, 108, 12],
            [128, 102, 13],
          ]);
        },
        lijf: () => {
          wol([
            [86, 176, 24],
            [96, 148, 24],
            [128, 138, 26],
            [160, 148, 24],
            [170, 176, 24],
            [156, 200, 24],
            [128, 206, 24],
            [100, 200, 24],
            [128, 172, 38],
          ]);
          for (const [x, y] of [
            [104, 160],
            [150, 164],
            [112, 192],
            [146, 196],
          ])
            krulletje(x, y);
        },
        staart: () =>
          vul2(
            CREAM,
            BOT_D,
            kromme([
              [116, 176],
              [128, 166],
              [140, 176],
              [136, 198 + 2 * m.ad],
              [128, 206 + 2 * m.ad],
              [120, 198 + 2 * m.ad],
            ]),
            -3,
            -3,
          ),
      },
    );
    return;
  }
  viervoeter(
    p,
    m,
    {
      x0: 86,
      x1: 172,
      buikY: 204,
      kl: ZWART,
      kl2: ZWART_D,
      pootDik: 7,
      hoef: ZWART_D,
      schaal: 0.9,
      dx: -12,
      duik: 4,
      hup: 6,
      kantel: 0.04,
      stap: 12,
      til: 8,
      lijf: ovaal(126, 166, 52, 30),
    },
    {
      lijf: () => {
        wol([[52, 158 + 2 * m.ad, 11]]); // staartje
        wol([
          [70, 168, 25],
          [84, 140, 26],
          [114, 126, 28],
          [148, 128, 27],
          [174, 146, 26],
          [180, 174, 24],
          [156, 190, 26],
          [124, 196, 26],
          [92, 192, 26],
          [124, 162, 42],
        ]);
        for (const [x, y] of [
          [92, 156],
          [126, 144],
          [160, 158],
          [108, 184],
          [146, 182],
        ])
          krulletje(x, y);
      },
      kop: () =>
        om(186, 150, 0.3 * m.slag + 0.12 * m.pijn + 0.05 * m.s, 1, 1, () => {
          vul(ZWART_D, ovaal(222, 136 + 3 * m.hup, 14, 6, 0.4)); // verre oor
          vul2(
            ZWART,
            ZWART_D,
            kromme([
              [186, 150],
              [190, 124],
              [214, 122],
              [226, 146],
              [228, 176],
              [210, 186],
              [196, 176],
            ]),
            -4,
            -4,
          );
          vul(ZWART, ovaal(182, 142 + 3 * m.hup, 15, 7, -0.45)); // oor
          wol([
            [194, 124, 12],
            [208, 120, 12],
            [200, 112, 11],
          ]); // kuif
          vul(BUBBLEGUM, ovaal(218, 172, 6, 4), fijn()); // neus
          streep(
            [
              [208, 180],
              [216, 183],
              [222, 179],
            ],
            fijn(),
            GRIJS_L,
          );
          for (const [x, r] of [
            [204, 6],
            [220, 5],
          ])
            oog(x, 148, r, { dicht: m.dicht, au: m.au, kant: 1, kx: 0.5, lijn: CREAM });
        }),
    },
  );
}
// koe: zwart-wit gevlekt, roze uier, hoorntjes en een bel om de nek
function tekenKoe(p, m) {
  const zwiep = 6 * m.s + 3 * m.ad;
  if (p.rug) {
    const bol = ovaal(128, 160, 50, 46);
    achterDier(
      p,
      m,
      { kl: CREAM, kl2: BOT_D, by: 160, bb: 50, bh: 46, pootDik: 10, hoef: ZWART_D, hup: 4 },
      {
        kop: () => {
          for (const k of [-1, 1]) {
            vul(
              BOT,
              veelhoek([
                [128 + k * 8, 88],
                [128 + k * 24, 66],
                [128 + k * 20, 92],
              ]),
            );
            vul(ZWART, ovaal(128 + k * 30, 100 + 3 * m.hup, 14, 7, k * -0.3));
          }
          const kop = rond(128, 104, 24);
          vul2(CREAM, BOT_D, kop, -4, -4);
          binnen(kop, () => vlak(ZWART, rond(142, 92, 14)));
          rand(kop);
        },
        lijf: () => {
          binnen(bol, () => {
            vlak(
              ZWART,
              kromme([
                [76, 130],
                [104, 112],
                [120, 140],
                [102, 164],
                [76, 160],
              ]),
            );
            vlak(
              ZWART,
              kromme([
                [140, 164],
                [168, 150],
                [182, 176],
                [164, 200],
                [140, 192],
              ]),
            );
            vlak(ZWART, rond(152, 124, 9));
          });
          rand(bol);
          for (const k of [-1, 1])
            lijn(
              [
                [128 + k * 8, 208],
                [128 + k * 9, 218],
              ],
              BUBBLEGUM,
              4,
              false,
            ); // spenen
          vul2(BUBBLEGUM, ROZE_D, ovaal(128, 202, 19, 13), -3, -3); // uier
        },
        staart: () => {
          lijn(
            [
              [128, 126],
              [138 + zwiep * 0.5, 150],
              [144 + zwiep, 176],
            ],
            CREAM,
            3,
          );
          vul(ZWART, ovaal(144 + zwiep, 184, 6, 10));
        },
      },
    );
    return;
  }
  const pad = kromme([
    [48, 170],
    [50, 120],
    [108, 110],
    [176, 112],
    [204, 140],
    [198, 190],
    [130, 198],
    [58, 194],
  ]);
  viervoeter(
    p,
    m,
    {
      x0: 74,
      x1: 182,
      buikY: 192,
      kl: CREAM,
      kl2: BOT_D,
      pootDik: 10,
      hoef: ZWART_D,
      schaal: 0.9,
      dx: -12,
      duik: 4,
      hup: 4,
      kantel: 0.03,
      stap: 13,
      til: 7,
      lijf: pad,
    },
    {
      staart: () => {
        lijn(
          [
            [54, 134],
            [38, 150],
            [36 - zwiep, 182],
          ],
          CREAM,
          4,
        );
        vul(ZWART, ovaal(36 - zwiep, 190, 6, 10));
        for (const x of [104, 118])
          lijn(
            [
              [x, 204],
              [x + 1, 214],
            ],
            BUBBLEGUM,
            4,
            false,
          ); // spenen
        vul2(
          BUBBLEGUM,
          ROZE_D,
          kromme([
            [90, 184],
            [130, 184],
            [134, 202],
            [112, 212],
            [92, 204],
          ]),
          -3,
          -3,
        ); // uier
      },
      lijf: () => {
        binnen(pad, () => {
          vlak(
            ZWART,
            kromme([
              [56, 112],
              [100, 104],
              [112, 138],
              [84, 156],
              [54, 146],
            ]),
          );
          vlak(
            ZWART,
            kromme([
              [132, 152],
              [164, 142],
              [180, 166],
              [158, 190],
              [130, 180],
            ]),
          );
          vlak(ZWART, rond(142, 118, 11));
          vlak(ZWART, rond(112, 178, 6));
        });
        rand(pad);
      },
      kop: () =>
        om(186, 140, 0.25 * m.slag + 0.12 * m.pijn + 0.04 * m.s, 1, 1, () => {
          vul(ZWART_D, ovaal(238, 106 + 3 * m.hup, 13, 6, 0.35)); // verre oor
          vul(
            BOT,
            veelhoek([
              [190, 100],
              [184, 74],
              [202, 94],
            ]),
          );
          vul(
            BOT,
            veelhoek([
              [214, 94],
              [228, 72],
              [226, 100],
            ]),
          ); // hoorns
          const kop = kromme([
            [174, 132],
            [182, 96],
            [212, 90],
            [236, 104],
            [236, 140],
            [212, 160],
            [184, 156],
          ]);
          vul2(CREAM, BOT_D, kop, -5, -5);
          binnen(kop, () =>
            vlak(
              ZWART,
              kromme([
                [176, 96],
                [204, 88],
                [212, 116],
                [196, 134],
                [172, 124],
              ]),
            ),
          );
          rand(kop);
          vul(ZWART, ovaal(172, 110 + 3 * m.hup, 14, 7, -0.4)); // oor
          vul2(BUBBLEGUM, ROZE_D, ovaal(222, 150, 22, 15), -3, -3); // snuit
          vlak(INK, ovaal(214, 146, 2.5, 3.5));
          vlak(INK, ovaal(230, 146, 2.5, 3.5));
          streep(
            [
              [212, 156],
              [222, 160],
              [232, 156],
            ],
            fijn(),
          );
          oog(198, 116, 6.5, { dicht: m.dicht, au: m.au, kant: 1, kx: 0.5, lijn: CREAM });
          oog(222, 118, 5.5, { dicht: m.dicht, au: m.au, kant: 1, kx: 0.5 });
          streep(
            [
              [176, 150],
              [184, 166],
              [196, 170],
            ],
            5,
            KORAAL,
          ); // halsband
          om(192, 168, 0.3 * m.s + 0.08 * m.ad, 1, 1, () => {
            vul(
              ZON,
              veelhoek([
                [186, 168],
                [198, 168],
                [204, 186],
                [180, 186],
              ]),
            );
            vlak(INK, rond(192, 189, 3.2));
          }); // bel
        }),
    },
  );
}

// ==== MEER MONSTERS HIERBOVEN ====

// ================================================================== de lijst
export const MONSTERS = {
  // gebied 1: groene heuvels
  wolf: maak(2.0, 2.0, tekenWolf, 0.94),
  everzwijn: maak(2.0, 2.0, tekenEverzwijn),
  goblin: maak(1.7, 1.7, tekenGoblin),
  goblinboog: maak(1.7, 1.7, tekenGoblinboog),
  bandiet: maak(2.2, 2.2, tekenBandiet, 0.94),
  // gebied 2: donker woud
  spin: maak(2.2, 2.2, tekenSpin),
  gifspin: maak(1.4, 1.4, tekenGifspin),
  schemerwolf: maak(2.3, 2.3, tekenSchemerwolf, 0.94),
  boomgeest: maak(2.8, 2.8, tekenBoomgeest),
  heks: maak(2.2, 2.2, tekenHeks, 0.9),
  // kerkers en overig
  oefenpop: maak(2.2, 2.2, tekenOefenpop),
  // bazen
  goblinbaas: maak(4.2, 4.2, tekenGoblinbaas, 0.87),
  spinnenkoningin: maak(5.0, 5.0, tekenSpinnenkoningin),
  orkbaas: maak(4.4, 4.4, tekenOrkbaas, 0.86),
  draak: maak(6.0, 6.0, tekenDraak, 0.91),
  farao: maak(4.8, 4.8, tekenFarao, 0.93),
  lich: maak(5.2, 5.2, tekenLich, 0.88),
  // gebied 3: bergen
  ork: maak(2.5, 2.5, tekenOrk, 0.94),
  orksjamaan: maak(2.4, 2.4, tekenOrksjamaan, 0.92),
  harpij: maak(2.2, 2.2, tekenHarpij),
  steengolem: maak(3.0, 3.0, tekenSteengolem, 0.94),
  trol: maak(3.6, 3.6, tekenTrol, 0.89),
  // gebied 4: woestijn
  schorpioen: maak(2.2, 2.2, tekenSchorpioen),
  mummie: maak(2.3, 2.3, tekenMummie, 0.94),
  skelet: maak(2.2, 2.2, tekenSkelet, 0.94),
  zandworm: maak(2.8, 2.8, tekenZandworm),
  djinn: maak(2.6, 2.6, tekenDjinn, 0.94),
  // gebied 5: schaduwlanden
  doodsridder: maak(2.6, 2.6, tekenDoodsridder, 0.92),
  schim: maak(2.3, 2.3, tekenSchim, 0.94),
  imp: maak(1.4, 1.4, tekenImp),
  botmagier: maak(2.3, 2.3, tekenBotmagier, 0.92),
  demon: maak(3.6, 3.6, tekenDemon, 0.88),
  // kerkers en overig (vervolg)
  rat: maak(1.2, 1.2, tekenRat),
  vleermuis: maak(1.5, 1.5, tekenVleermuis),
  slijm: maak(1.6, 1.6, tekenSlijm, 0.92),
  mimic: maak(1.8, 1.8, tekenMimic, 0.94),
  kip: maak(0.9, 0.9, tekenKip),
  varken: maak(1.5, 1.5, tekenVarken),
  schaap: maak(1.5, 1.5, tekenSchaap),
  koe: maak(2.4, 2.4, tekenKoe),
  // ==== MEER SLEUTELS ====
};
