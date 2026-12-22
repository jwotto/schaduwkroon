// Bottopia ligt op de rug van de reuzenschildpad Dobber. Het eiland groeit met elke bewoner, elk niveau van het stadhuis en elke schildplaat die terugkomt.
// De boerderij en de vissteiger drijven op vlotten ernaast, met een loopplank naar het schild.
import { herbouwStukken } from './wereld/stukken.js';
import { THREE, scene, MAT, vorm, doos, kegel, bol } from './render.js';
import { K, TAU, klem, stuur, kies } from './basis.js';
import { P } from './plekken.js';
import { vormEiland, zetExtraGrond } from './wereld/land.js';
import { grijs } from './wereld/lucht.js';
import { platform } from './wereld/bouwen.js';
import { bewegers } from './wereld/botsing.js';
import { S, geb } from './staat.js';
import { sfx } from './geluid.js';

const D = P.dorp,
  HUID_ = 0x38c789,
  HUID2 = 0x2f9e6e,
  HUID3 = 0x8fe3b8,
  SCHILD = 0x8a6f4d,
  SCHILD2 = 0xb8935f;
let delen = [],
  kernR = 0,
  groeiNu = -1;
export const groei = () =>
  S.v >= 2
    ? (S.scherven || 0) +
      geb('stadhuis') +
      Math.floor(Object.keys(S.stad.bewoners || {}).length / 3) +
      Math.min(10, Math.floor((S.gunst || 0) / 5))
    : 0;
const straal = g => 42 + 3 * g;
const cirkels = g => [
  [D[0], D[1], straal(g)],
  [P.oefenveld[0], P.oefenveld[1] + 2, 16 + g],
];

// ------------------------------------------------------------------ vlotten
const VLOT_Y = 2.0,
  HOUT = 0xb8935f,
  HOUT2 = 0x8a6f4d,
  vlotten = {};
// het boerderijvlot groeit mee met de boerderij: je koopt land bij als je meer akkers wilt
const vlotMaat = R => {
  const rijen = Math.ceil((2 + 2 * geb('boerderij')) / 4),
    bd = 9 + rijen * 3.2,
    bw = 16;
  // elk vlot ligt aan het eind van een weg: het visvlot in het oosten, het boerderijvlot in het zuidwesten
  return {
    boerderij: [D[0] - 20, D[1] + R + 7.5 + bd / 2, bw, bd],
    steiger: [D[0] + R + 14, D[1] + 11, 10, 10],
    plankW: [D[0] - 14.6, D[1] + R + 0.5, 3.4, 14],
    plankO: [D[0] + R + 2, D[1] + 11, 14, 3.4],
  };
};
export const vlotPlek = naam => {
  const v = vlotMaat(kernR || 42)[naam];
  return { x: v[0], z: v[1], y: VLOT_Y, w: v[2], d: v[3] };
};
let vlotSleutel = '';
export function zetVlotten(R = kernR || 42) {
  const m = vlotMaat(R),
    sl = JSON.stringify(m);
  if (sl === vlotSleutel) return false;
  vlotSleutel = sl;
  for (const [naam, [x, z, w, d]] of Object.entries(m)) {
    let v = vlotten[naam];
    if (v && (v.w !== w || v.d !== d)) {
      scene.remove(v.mesh);
      v.mesh.geometry.dispose();
      const i = bewegers.indexOf(v);
      if (i >= 0) bewegers.splice(i, 1);
      v = null;
    } // andere maat: opnieuw timmeren
    if (!v)
      v = vlotten[naam] = platform(x, VLOT_Y, z, w, d, naam.startsWith('plank') ? HOUT2 : HOUT, {
        h: naam.startsWith('plank') ? 0.4 : 1.1,
        los: true,
        punt: false,
      });
    v.zetPos(x, VLOT_Y, z);
    v.dx = v.dy = v.dz = 0;
  }
  return true;
}

// ------------------------------------------------------------------ op het schild lopen
// de rand van het schild loopt schuin af van het land naar de zee: dezelfde helling als de platen in bouwSchildpad
const SCHILD_BINNEN = 3.5,
  SCHILD_BUITEN = 7.3;
export const opSchild = (x, z) => {
  if (!kernR) return false;
  const d = Math.hypot(x - D[0], z - D[1]) - kernR;
  return d > -SCHILD_BINNEN && d < SCHILD_BUITEN;
};
zetExtraGrond((x, z) => {
  if (!kernR) return -99;
  const d = Math.hypot(x - D[0], z - D[1]) - kernR;
  return d > -SCHILD_BINNEN && d < SCHILD_BUITEN ? 1.76 - 0.203 * (d - 1.89) : -99;
});

// ------------------------------------------------------------------ de schildpad zelf
// weinig vlakken: dezelfde hoekige stijl als het eiland
const rond = (r, sx, sy, sz, x, y, z, det = 1) => bol(r, det).scale(sx, sy, sz).translate(x, y, z);
function bouwSchildpad(R) {
  for (const m of delen) {
    scene.remove(m);
    m.traverse(k => k.geometry && k.geometry.dispose());
  }
  delen = [];
  kernR = R;
  const maak = (geo, x, y, z, o = {}) => {
    const m = new THREE.Mesh(geo, MAT);
    m.position.set(D[0] + x, y, D[1] + z);
    Object.assign(m, o);
    scene.add(m);
    delen.push(m);
    return m;
  };
  // de rand van het schild: brede platen die strak tegen het land aan liggen (geen water ertussen) en schuin de zee in lopen, om en om van kleur
  // elke plaat is een taartpunt: de zijkanten lopen precies op de naad met de buurplaat, zodat ze nergens door elkaar heen steken
  const platen = [],
    n = 24,
    punt = g => {
      const p = g.attributes.position;
      for (let v = 0; v < p.count; v++) p.setX(v, Math.sign(p.getX(v)) * p.getZ(v) * Math.tan(Math.PI / n));
      return g;
    };
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      b = (((R + 2) * TAU) / n) * 1.06,
      kl = i % 2 ? SCHILD : SCHILD2,
      kl2 = i % 2 ? SCHILD2 : SCHILD;
    platen.push([
      punt(
        doos(b, 7, 11)
          .rotateX(0.2)
          .translate(0, -5.1, R + 0.5),
      ).rotateY(a),
      kl,
    ]); // de plaat zelf: van 5 meter binnen de rand tot 6 meter erbuiten
    platen.push([
      doos(b * 0.55, 0.7, 4.5)
        .rotateX(0.2)
        .translate(0, 1.55, R + 1.5)
        .rotateY(a),
      kl2,
    ]);
  } // een ribbel erop
  maak(vorm(platen), 0, 0, 0);
  // kop met nek, vooraan (naar het noorden): hoekig hoofd met wangen, grote ogen, neusgaten en een glimlach
  const kopDelen = [
    [rond(4.6, 1, 0.95, 1.5, 0, -2.6, -2, 0), HUID2],
    [rond(4.9, 1, 0.9, 1.3, 0, -2.2, -8, 0), HUID2], // nek in twee ringen
    [rond(7.2, 1.12, 0.92, 1.18, 0, -0.6, -16.5), HUID_], // het hoofd
    [rond(6.2, 1.05, 0.55, 1.1, 0, -3.6, -17.2), HUID3], // lichte onderkaak
    [rond(4.6, 1.25, 0.7, 1.0, 0, -0.9, -23.2), HUID_],
    [rond(4.2, 1.2, 0.5, 0.95, 0, -2.9, -23.4), HUID3], // snuit
    [rond(2.3, 1, 1, 0.7, -8.0, -2.4, -17.5, 0), K.BUBBLEGUM],
    [rond(2.3, 1, 1, 0.7, 8.0, -2.4, -17.5, 0), K.BUBBLEGUM], // wangen
    [rond(2.7, 1, 1.05, 1, -4.6, 4.6, -18.6), K.CREAM],
    [rond(2.7, 1, 1.05, 1, 4.6, 4.6, -18.6), K.CREAM], // ogen
    [rond(1.35, 1, 1.1, 1, -4.9, 4.7, -20.7, 0), K.INK],
    [rond(1.35, 1, 1.1, 1, 4.9, 4.7, -20.7, 0), K.INK],
    [rond(0.55, 1, 1, 1, -1.5, 0.6, -27.6, 0), K.INK],
    [rond(0.55, 1, 1, 1, 1.5, 0.6, -27.6, 0), K.INK], // neusgaten
    ...[-3, -1.5, 0, 1.5, 3].map((x, i) => [
      doos(1.9, 0.55, 0.7)
        .rotateZ((i - 2) * -0.16)
        .translate(x * 1.25, -2.0 + Math.abs(i - 2) * 0.38, -27.9 + Math.abs(i - 2) * 0.75),
      K.INK,
    ]), // glimlach
    ...[-1, 1].flatMap(sx =>
      [0, 1, 2].map(i => [rond(1.5, 1, 0.5, 1, sx * (2.2 + i * 1.6), 5.4 - i * 0.9, -11 + i * 1.2, 0), HUID2]),
    ), // schubben op het voorhoofd
  ];
  const kop = new THREE.Group();
  kop.position.set(D[0], 2.6, D[1] - (R + 5));
  kop.deel = 'kop';
  kop.add(new THREE.Mesh(vorm(kopDelen), MAT));
  // oogleden: een kap die ruim groter is dan het oog en van boven naar beneden zakt, zodat het oog er nooit doorheen steekt
  kop.leden = [-4.6, 4.6].map(x => {
    const lid = new THREE.Mesh(vorm([[bol(3.7, 0).scale(1.1, 1, 1.15), HUID2]]), MAT);
    lid.position.set(x, 4.6, -18.3);
    kop.add(lid);
    return lid;
  });
  scene.add(kop);
  delen.push(kop);
  // vier poten en een staart, ruim boven het water uit zodat ze niet tegen de zee flikkeren
  const poot = vorm([
    [doos(9, 3.4, 17).translate(0, -2, 0), HUID_],
    [doos(7, 3.6, 6).translate(0, -1.9, 9.5), HUID2],
  ]);
  for (const [a, nr] of [
    [0.72, 0],
    [-0.72, 1],
    [Math.PI - 0.85, 2],
    [Math.PI + 0.85, 3],
  ]) {
    const m = maak(poot.clone().rotateY(Math.PI), Math.sin(a + Math.PI) * (R + 11), 0.2, Math.cos(a + Math.PI) * (R + 11), {
      deel: 'poot',
      nr,
    });
    m.rotation.y = a;
    m.basisRot = a;
  }
  maak(
    vorm([
      [
        kegel(3.2, 12, 5)
          .rotateX(Math.PI / 2)
          .translate(0, -0.4, 10),
        HUID_,
      ],
    ]),
    0,
    0,
    R + 4,
    { deel: 'staart' },
  );
}
// na een verandering (start, nieuwe bewoner, stadhuis hoger): land, schildpad en vlotten opnieuw op maat
// voor het startscherm: de schildpad met het kleinste eiland, nog voordat er een spelstand is. Daarna bouwt zetSchildpad hem op maat
export function toonSchildpadVast() {
  if (delen.length) return;
  vormEiland(cirkels(0));
  herbouwStukken();
  bouwSchildpad(straal(0));
  groeiNu = -1;
}
export function zetSchildpad(meld) {
  if (S.v < 2) return false;
  const g = groei(),
    was = groeiNu;
  if (g === groeiNu) return false;
  groeiNu = g;
  vormEiland(cirkels(g));
  herbouwStukken();
  bouwSchildpad(straal(g));
  zetVlotten(straal(g));
  stuur('eilandGroeit');
  if (meld && was >= 0 && g > was) {
    sfx('levelOp', { toon: -5 });
    stuur('schud', 0.5);
    stuur(
      'banier',
      'HET EILAND GROEIT',
      kies([
        'De schildpad zucht en maakt zich wat breder.',
        'Er is weer een stukje schild bij. Ruimte!',
        'De schildpad heeft goed gegeten. Jullie hebben meer grond.',
      ]),
      5,
    );
  }
  return true;
}
// de stad krijgt haar kleur terug naarmate ze groeit
export const stadKleur = () => {
  if (S.v >= 2)
    grijs[0] = klem(
      0.75 -
        0.045 * (Object.keys(S.stad.bewoners || {}).length + Object.values(S.stad.gebouwen || {}).reduce((a, b) => a + b, 0)),
      0,
      0.75,
    );
};
export function werkSchildpad(t) {
  for (const m of delen) {
    if (m.deel === 'kop') {
      m.position.y = 2.6 + Math.sin(t * 0.6) * 0.7;
      m.rotation.y = Math.sin(t * 0.23) * 0.25;
      m.rotation.x = Math.sin(t * 0.6 + 1) * 0.06;
      const kn = t % 4.5,
        dicht = kn < 0.2 ? 1 - Math.abs(kn - 0.1) / 0.1 : 0,
        open = 0.3 + Math.sin(t * 0.31) * 0.08,
        f = Math.max(dicht, open); // f: 0 = oog helemaal open, 1 = dicht
      for (const lid of m.leden) {
        lid.scale.y = 0.35 + 0.72 * f;
        lid.position.y = 4.6 + 3.7 * (1 - lid.scale.y) + 0.4;
      }
    } else if (m.deel === 'poot') {
      const f = t * 0.7 + (m.nr % 2 ? Math.PI : 0) + (m.nr > 1 ? 1.2 : 0);
      m.rotation.y = m.basisRot + Math.sin(f) * 0.32;
      m.position.y = 0.2 + Math.sin(f + 1.2) * 0.35;
    } else if (m.deel === 'staart') m.rotation.y = Math.sin(t * 1.1) * 0.35;
  }
}
