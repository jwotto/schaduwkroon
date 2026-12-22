// Kamers: de bouwstenen van een kerker. Elke kamer is beschreven in haar eigen maten: i loopt mee met de looprichting (de ingang zit
// op i = 0), j loopt dwars. De kerkerbouwer (expeditie.js) zet een kamer in elke richting neer, dus een kamer weet zelf niet of ze naar
// het oosten, noorden of zuiden ligt. Daarom gaat alles via de hulpjes van k (k.plat, k.blok, k.vijand, ...), nooit via wereldmaten.
//
// Een kamer geeft: w, h (tegels, met rand), rIn (rij van de ingang, -1 = geen), en de uitgang: rOut (rij in de overkant), of
// uit: 'links' of 'rechts' met cOut (kolom in een zijwand). uitY = hoe hoog de uitgang ligt, inY = hoe diep de kamer onder haar ingang ligt.
// teken(i, j) geeft de plattegrond ('.' vloer, '#' muur, ' ' afgrond, '^' lava), hoek = hoe groot de afgeschuinde hoeken zijn,
// open = geen muren (de rand is een afgrond), bouw(k) zet alles neer.
import { kan, schadeSpeler, stoot, v3 } from './spel.js';
import { G, S } from './staat.js';
import { sfx } from './geluid.js';
import { klem, kies, stuur } from './basis.js';

export const TG = 4;
const U = i => i * TG + TG / 2; // het midden van tegel i, in meters

// ------------------------------------------------------------------ neerzetten en draaien
// q = aantal kwartslagen: 0 oost, 1 zuid, 2 west, 3 noord
export const draai = (q, u, w) => (q === 0 ? [u, w] : q === 1 ? [-w, u] : q === 2 ? [-u, -w] : [w, -u]);
// zet een kamer met haar ingang op punt C (midden van de deur, op de grens) in richting q. Geeft de plek, de omtrek en waar de volgende kamer begint
export function zetNeer(def, C, q) {
  const { w, h } = def,
    [ax, az] = draai(q, 0, U(def.rIn < 0 ? def.rOut : def.rIn)),
    O = [C[0] - ax, C[1] - az];
  const m = (u, ww) => {
    const [dx, dz] = draai(q, u, ww);
    return [O[0] + dx, O[1] + dz];
  };
  const a = m(0, 0),
    b = m(w * TG, h * TG);
  const uit =
    def.uit === 'rechts'
      ? { C: m(U(def.cOut), h * TG), q: (q + 1) % 4 }
      : def.uit === 'links'
        ? { C: m(U(def.cOut), 0), q: (q + 3) % 4 }
        : def.rOut >= 0
          ? { C: m(w * TG, U(def.rOut)), q }
          : null;
  return {
    O,
    q,
    m,
    minX: Math.min(a[0], b[0]),
    maxX: Math.max(a[0], b[0]),
    minZ: Math.min(a[1], b[1]),
    maxZ: Math.max(a[1], b[1]),
    uit,
  };
}
// de plattegrond van een kamer (rijen van letters, in haar eigen maten), met deuren en rand
export function plattegrond(def) {
  const { w, h } = def,
    rijen = [];
  for (let j = 0; j < h; j++) {
    let s = '';
    for (let i = 0; i < w; i++) {
      const rand = i === 0 || j === 0 || i === w - 1 || j === h - 1;
      if (i === 0 && j === def.rIn) s += '.';
      else if (
        def.uit === 'rechts'
          ? j === h - 1 && i === def.cOut
          : def.uit === 'links'
            ? j === 0 && i === def.cOut
            : i === w - 1 && j === def.rOut
      )
        s += def.uitY > 0 ? ' ' : '.';
      else if (rand) s += def.open ? ' ' : '#';
      else {
        const hk = hoekSoort(def, i, j);
        s += hk === 'muur' ? '#' : def.teken ? def.teken(i, j) : '.';
      }
    }
    rijen.push(s);
  }
  return rijen;
}
// afgeschuinde hoeken: binnen 'hoek' tegels van een hoek is het muur, precies op de schuine lijn staat een halve (schuine) muur
function hoekSoort(def, i, j) {
  const s = def.hoek ?? (def.open ? 0 : 1);
  if (!s) return null;
  const di = Math.min(i - 1, def.w - 2 - i),
    dj = Math.min(j - 1, def.h - 2 - j),
    d = di + dj;
  return d < s - 1 ? 'muur' : d === s - 1 ? 'schuin' : null;
}
// de tegels met een schuine muur: [i, j, si, sj] waarbij (si, sj) wijst naar de hoek van de tegel die dicht is
export function schuineTegels(def) {
  const uit = [];
  for (let j = 1; j < def.h - 1; j++)
    for (let i = 1; i < def.w - 1; i++)
      if (hoekSoort(def, i, j) === 'schuin') uit.push([i, j, i - 1 < def.w - 2 - i ? -1 : 1, j - 1 < def.h - 2 - j ? -1 : 1]);
  return uit;
}
// dezelfde plattegrond, gedraaid naar de wereld (rijen lopen over z, letters over x)
export function draaiKaart(lok, q) {
  if (q === 0) return lok;
  const h = lok.length,
    w = lok[0].length,
    W = q % 2 ? h : w,
    H = q % 2 ? w : h,
    uit = [];
  for (let J = 0; J < H; J++) {
    let s = '';
    for (let I = 0; I < W; I++) {
      const [i, j] = q === 1 ? [J, h - 1 - I] : q === 3 ? [w - 1 - J, I] : [w - 1 - I, h - 1 - J];
      s += lok[j][i];
    }
    uit.push(s);
  }
  return uit;
}

// ------------------------------------------------------------------ vormen van een gevechtskamer
// elke vorm geeft: w, h, hoek, een eigen teken(i, j) voor muren en gaten, en soms een verhoging
const VORMEN = {
  recht: c => ({ w: 9 + 2 * c.ri(0, 1), h: 9 + 2 * c.ri(0, 1) }),
  achthoek: c => ({ w: 11, h: 11, hoek: 3 }),
  rond: c => ({ w: 13, h: 13, hoek: 4 }),
  lang: c => ({ w: 13 + 2 * c.ri(0, 1), h: 7, hoek: 2 }),
  // een kruis: vier dichte hoeken
  kruis: c => ({ w: 13, h: 13, hoek: 0, muur: (i, j) => (i < 4 || i > 8) && (j < 4 || j > 8) }),
  // twee zalen met een nauwe doorgang ertussen
  zandloper: c => ({ w: 15, h: 9, hoek: 2, muur: (i, j) => i === 7 && (j < 3 || j > 5) }),
  // een verhoogd podium in het midden, met trappen
  podium: c => ({ w: 11, h: 11, hoek: 2, podium: true }),
  // de achterste helft ligt hoger
  terras: c => ({ w: 11 + 2 * c.ri(0, 1), h: 9, hoek: 1, terras: true }),
  // vechten op eilanden: een kruis van loopbruggen met vijf eilanden, alles eromheen is afgrond
  eilandjes: c => ({
    w: 13,
    h: 11,
    open: true,
    hoek: 0,
    gat: (i, j) =>
      !(
        (j >= 4 && j <= 6 && (i <= 3 || (i >= 5 && i <= 7) || i >= 9)) ||
        j === 5 ||
        (i === 6 && j >= 1 && j <= 9) ||
        ((j <= 2 || j >= 8) && i >= 5 && i <= 7 && j >= 1 && j <= 9)
      ),
  }),
  // geen muren: een plateau boven de afgrond
  plateau: c => ({
    w: 11,
    h: 11,
    open: true,
    hoek: 0,
    gat: (i, j) => {
      const d = Math.min(i - 1, 9 - i) + Math.min(j - 1, 9 - j);
      return d < 2;
    },
  }),
};

// ------------------------------------------------------------------ kamers
// Elke baas vecht in een eigen arena met de mechaniek van zijn wereld.
// dingen(w, h, mid) geeft de themadingen ([naam, i, j, opties]), bouw zet zuilen, vaten en hulpjes.
const hoeken = (w, h, d) => [
  [d, d],
  [w - 1 - d, d],
  [d, h - 1 - d],
  [w - 1 - d, h - 1 - d],
];
const BAASARENA = {
  // Snagga: een rommelhol vol kruitvaten, struikeldraad en rollende wijnvaten. Geen verhoging om op te schuilen
  goblinbaas: {
    dingen: (w, h, mid) => [
      ['wijnvat', mid, 3, { langs: true }],
      ['wijnvat', mid, h - 4, { langs: true }],
      ['struikeldraad', 4, mid],
      ['struikeldraad', mid, mid + 2],
      ['struikeldraad', mid, mid - 2],
    ],
    bouw(k, c, w, h, mid) {
      for (const [i, j] of [...hoeken(w, h, 3), [5, mid - 2], [5, mid + 2], [mid + 1, 2], [mid + 1, h - 3]]) k.pot(i, j, true);
      for (const [i, j] of [
        [3, 2],
        [3, h - 3],
      ])
        k.pot(i, j, false);
      for (const [i, j] of [[mid, mid]]) k.zuil(i, j);
    },
  },
  // Yssa: een web. Kleverige draden over de hele vloer, sporenbollen, en kleine spinnen die uit de hoeken komen
  spinnenkoningin: {
    dingen: (w, h, mid) => [
      ['web', mid, mid],
      ['web', 4, 3],
      ['web', 4, h - 4],
      ['web', w - 5, 3],
      ['web', w - 5, h - 4],
      ['web', mid - 1, 2],
      ['web', mid - 1, h - 3],
      ['sporen', 3, mid],
      ['sporen', mid + 2, mid - 3],
      ['sporen', mid + 2, mid + 3],
    ],
    bouw(k, c, w, h, mid) {
      for (const [i, j] of [
        [mid - 2, mid - 2],
        [mid - 2, mid + 2],
      ])
        k.zuil(i, j);
      for (const [i, j] of hoeken(w, h, 2)) k.vijand('spin', i, j, { hulpje: true });
    },
  },
  // Gorruk: een smederij. Mijnkarren denderen dwars door de arena en hamers slaan op de vloer, lava in de hoeken
  orkbaas: {
    poelen: true,
    dingen: (w, h, mid) => [
      ['mijnkar', 4, mid, { langs: false }],
      ['mijnkar', mid, mid, { langs: false }],
      ['mijnkar', w - 5, mid, { langs: false }],
      ['hamer', mid - 2, 3],
      ['hamer', mid - 2, h - 4],
      ['hamer', mid + 2, mid],
    ],
    bouw(k, c, w, h, mid) {
      for (const [i, j] of [
        [mid - 3, mid],
        [mid + 3, 3],
        [mid + 3, h - 4],
      ])
        k.pot(i, j, true);
      k.plat(2, mid, 1.4, 1, 1, { rand: true });
    },
  },
  // Khepra: een tempelzaal. Een kring van zuilen om achter te schuilen voor zijn vloeken, drukplaten ertussen
  farao: {
    dingen: (w, h, mid) => [
      ['drukplaat', mid, mid],
      ['drukplaat', mid - 3, mid],
      ['drukplaat', mid + 1, mid - 3],
      ['drukplaat', mid + 1, mid + 3],
      ['drukplaat', 3, 3],
      ['drukplaat', 3, h - 4],
    ],
    bouw(k, c, w, h, mid) {
      for (let a = 0; a < 8; a++) {
        const hk = (a / 8) * Math.PI * 2 + Math.PI / 8;
        k.zuil(Math.round(mid + Math.cos(hk) * 4.2), Math.round(mid + Math.sin(hk) * 4.2));
      }
      for (const [i, j] of [
        [2, 2],
        [2, h - 3],
      ])
        k.pot(i, j, false);
    },
  },
  // Morvath: een troonzaal in het donker. Schaduwvuur slaat uit de vloer, kristallen geven dekking, een troon achterin
  lich: {
    dingen: (w, h, mid) => [
      ['schaduwvuur', mid, mid],
      ['schaduwvuur', mid - 3, 3],
      ['schaduwvuur', mid - 3, h - 4],
      ['schaduwvuur', mid + 2, 4],
      ['schaduwvuur', mid + 2, h - 5],
      ['kristal', 4, mid - 2],
      ['kristal', 4, mid + 2],
      ['kristal', mid, 2],
      ['kristal', mid, h - 3],
    ],
    bouw(k, c, w, h, mid) {
      k.plat(w - 3, mid, 1.2, 1, 3, { rand: true });
      for (const [i, j] of [
        [mid - 1, mid - 3],
        [mid - 1, mid + 3],
      ])
        k.zuil(i, j);
      for (const [i, j] of [
        [w - 3, 2],
        [w - 3, h - 3],
      ])
        k.stekel(i, j, c.r() * 3);
    },
  },
  // Vuurtand: een krater. Lava in de hoeken, geisers op de vloer en een rots in het midden om vanaf te springen
  draak: {
    poelen: true,
    dingen: (w, h, mid) => [
      ['geiser', mid - 2, 3],
      ['geiser', mid - 2, h - 4],
      ['geiser', mid + 2, mid - 2],
      ['geiser', mid + 2, mid + 2],
      ['geiser', 3, mid],
    ],
    bouw(k, c, w, h, mid) {
      for (const [i, j] of hoeken(w, h, 4)) k.zuil(i, j);
      k.plat(mid, mid, 1.4, 1, 1, { rand: true });
      for (const [i, j] of [
        [5, 3],
        [5, h - 4],
      ])
        k.pot(i, j, true);
    },
  },
};

// Bouwt de eilanden van een eilandenkamer. Een bewegend eiland krijgt het stuk waarin het heen en weer kan zonder een ander eiland, een oever
// (u0 en u1) of een muur (w0 en w1) te raken. Past dat in de lengte niet, dan gaat het in de breedte.
function zetEilanden(k, eil, u0, u1, w0, w1) {
  const LUCHT = 0.35,
    reik = (e, langs) => {
      // [laagste, hoogste] plek van het midden
      const m = langs ? e.u : e.ww,
        half = (langs ? e.lu : e.lw) / 2 + LUCHT;
      let lo = Math.max(m - e.beweeg.amp, Math.min(m, (langs ? u0 : w0) + half)),
        hi = Math.min(m + e.beweeg.amp, Math.max(m, (langs ? u1 : w1) - half));
      for (const a of eil) {
        if (a === e) continue;
        const dwars = langs
          ? Math.abs(a.ww - e.ww) - (a.lw + e.lw) / 2 - (a.dw || 0)
          : Math.abs(a.u - e.u) - (a.lu + e.lu) / 2 - (a.du || 0);
        if (dwars > LUCHT || a.y - a.h > e.y + LUCHT || e.y - e.h > a.y + LUCHT) continue;
        const am = langs ? a.u : a.ww,
          ah = half + (langs ? a.lu : a.lw) / 2 + ((langs ? a.du : a.dw) || 0);
        if (am < m) lo = Math.max(lo, Math.min(m, am + ah));
        else hi = Math.min(hi, Math.max(m, am - ah));
      }
      return [lo, hi];
    };
  for (const e of eil) {
    e.du = e.dw = 0;
  }
  for (const e of eil)
    if (e.beweeg) {
      let langs = !e.beweeg.as,
        [lo, hi] = reik(e, langs);
      if (hi - lo < 2.4) {
        const [l2, h2] = reik(e, !langs);
        if (h2 - l2 > hi - lo) {
          langs = !langs;
          lo = l2;
          hi = h2;
        }
      }
      const m = langs ? e.u : e.ww;
      e.langs = langs;
      e.mid = (lo + hi) / 2 - m;
      e.uit = (hi - lo) / 2;
      e[langs ? 'du' : 'dw'] = Math.max(hi - m, m - lo);
    }
  for (const e of eil)
    k.blok(
      e.u,
      e.ww,
      e.y,
      e.lu,
      e.lw,
      e.beweeg ? k.kl.beweeg : e.kleur,
      e.beweeg
        ? {
            h: e.h,
            los: true,
            werk: (b, t) => {
              const s = e.mid + Math.sin(t * e.beweeg.snel + e.beweeg.f) * e.uit;
              b.zetLok(e.langs ? s : 0, 0, e.langs ? 0 : s);
            },
          }
        : { h: e.h, rand: e.rand },
    );
}

export const KAMERS = {
  start(c) {
    return {
      w: 7,
      h: 7,
      rIn: -1,
      rOut: 3,
      uitY: 0,
      soort: 'start',
      hoek: 2,
      bouw(k) {
        k.portaal(2, 3);
      },
    };
  },
  arena(c) {
    const vormen = ['recht', 'achthoek', 'rond', 'lang', 'kruis', 'zandloper', 'podium', 'terras'];
    if (c.gevaar >= 2) vormen.push('plateau', 'eilandjes');
    const naam = c.rk(vormen),
      V = VORMEN[naam](c),
      { w, h } = V,
      mid = (h - 1) / 2,
      zuil = new Set(),
      gat = new Set();
    const dicht = (i, j) =>
      V.muur?.(i, j) ||
      V.gat?.(i, j) ||
      hoekSoort({ w, h, hoek: V.hoek, open: V.open }, i, j) ||
      (V.podium && Math.abs(i - (w - 1) / 2) <= 2.5 && Math.abs(j - mid) <= 1.5) ||
      (V.terras && i >= w - 6); // geen zuil of gat in een schuine hoek, een podium, een terras of een trap
    const kanStaan = (i, j) =>
      i > 0 &&
      j > 0 &&
      i < w - 1 &&
      j < h - 1 &&
      !V.muur?.(i, j) &&
      !V.gat?.(i, j) &&
      !zuil.has(i + ',' + j) &&
      !gat.has(i + ',' + j);
    if (!V.open)
      for (let n = c.ri(1, 4); n > 0; n--) {
        const i = c.ri(3, w - 4),
          j = c.ri(2, h - 3);
        if (j !== mid && !dicht(i, j)) zuil.add(i + ',' + j);
      }
    if (c.r() < 0.35)
      for (let n = c.ri(1, 3); n > 0; n--) {
        const i = c.ri(3, w - 4),
          j = c.ri(2, h - 3);
        if (j !== mid && !dicht(i, j) && !zuil.has(i + ',' + j)) gat.add(i + ',' + j);
      }
    const balkon =
      c.gevaar >= 2 &&
      c.r() < 0.6 &&
      !V.podium &&
      !V.terras &&
      !V.open &&
      naam !== 'lang' &&
      naam !== 'kruis' &&
      naam !== 'zandloper' &&
      (V.hoek ?? 1) < 3; // in een ruim afgeschuinde hoek zou het balkon in de muur zitten
    return {
      w,
      h,
      rIn: mid,
      rOut: mid,
      uitY: V.terras ? 1.5 : 0,
      soort: 'gevecht',
      slot: true,
      vorm: naam,
      hoek: V.hoek,
      open: V.open,
      teken: (i, j) => (V.muur?.(i, j) ? '#' : V.gat?.(i, j) || gat.has(i + ',' + j) ? ' ' : '.'),
      bouw(k) {
        for (const s_ of zuil) {
          const [i, j] = s_.split(',').map(Number);
          k.zuil(i, j);
        }
        const hoogOp = new Map(),
          trap = new Set(); // tegels die hoger liggen (podium, terras): wat daar staat komt erbovenop. Op een trap staat niets
        if (V.podium) {
          const ci = (w - 1) / 2;
          k.plat(ci, mid, 1.5, 3, 3, { rand: true });
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) hoogOp.set(ci + a + ',' + (mid + b), 1.5);
          k.trap(ci - 2, mid, 1, 1.5, 3);
          k.trap(ci + 2, mid, -1, 1.5, 3);
          for (const b of [-1, 0, 1]) {
            trap.add(ci - 2 + ',' + (mid + b));
            trap.add(ci + 2 + ',' + (mid + b));
          }
        }
        if (V.terras) {
          for (let i = w - 5; i < w - 1; i++) for (let j = 1; j < h - 1; j++) hoogOp.set(i + ',' + j, 1.5);
          k.plat(w - 3.5, mid, 1.5, 4, h - 2, {});
          k.trap(w - 6, 2, 1, 1.5, 2);
          k.trap(w - 6, h - 3, 1, 1.5, 2);
          for (const j of [1, 2, 3, h - 4, h - 3, h - 2]) trap.add(w - 6 + ',' + j);
        }
        const vrij = [];
        for (let i = 3; i < w - 1; i++)
          for (let j = 1; j < h - 1; j++) if (kanStaan(i, j) && k.vloer(i, j) && !trap.has(i + ',' + j)) vrij.push([i, j]);
        const pak = () => vrij.splice(Math.floor(c.r() * vrij.length), 1)[0] || [w - 3, mid];
        const op = (i, j) => hoogOp.get(i + ',' + j) || 0;
        if (balkon)
          for (const j of [1.5, h - 2.5]) {
            k.blok(U(w - 2.5), U(j), 2.9, 2 * TG - 0.1, 2 * TG - 0.1, c.kl.plat, { h: 2.9, punt: false, rand: true });
            k.vijand(c.rk(c.W.schut), w - 2.5, j, { meteen: true, y: k.y + 3.5 });
          }
        const n = Math.min(
          12,
          3 + Math.ceil(Math.min(9, c.gevaar) * 0.75) + (k.nr > 3 && c.gevaar > 3 ? 1 : 0) + (c.eigen('druk') ? 2 : 0),
        ); // loopt rustig op: gevaar 1 vier, gevaar 4 zes of zeven, gevaar 8 negen of tien
        for (let a = 0; a < n; a++) {
          const [i, j] = pak(),
            x = c.r();
          k.vijand(
            c.jacht && c.r() < 0.6 ? c.jacht : x < 0.6 ? c.rk(c.W.zwak) : x < 0.85 ? c.rk(c.W.schut) : c.rk(c.W.sterk),
            i,
            j,
            { y: k.y + op(i, j) + 1 },
          );
        }
        if (c.gevaar >= 3 && c.r() < (c.gevaar === 3 ? 0.15 : 0.4)) {
          const [i, j] = pak();
          k.vijand(c.W.elite, i, j, { schaal: 1.1, y: k.y + op(i, j) + 1 });
        } else if (k.nr > 1 && c.r() < 0.3) {
          const [i, j] = pak();
          k.vijand(c.rk(c.W.zwak), i, j, {
            y: k.y + op(i, j) + 1,
            schaal: 1.45,
            hpF: 2.6,
            kampioen: true,
            naam:
              c.rk(['Dikke', 'Boze', 'Stinkende', 'Chagrijnige', 'Schele', 'Ongewassen', 'Luidruchtige']) +
              ' ' +
              c.rk(['Henk', 'Truus', 'Kevin', 'Sjaak', 'Bep', 'Ronnie', 'Greet']),
          });
        } // een kampioen: groot, taai, met een naam en extra buit
        if (c.r() < 0.5) {
          const [i, j] = pak();
          k.stofKrat(i, j, op(i, j));
        }
        for (let a = c.ri(2, 5); a > 0; a--) {
          const [i, j] = pak();
          k.pot(i, j, false, op(i, j));
        }
        for (let a = c.ri(0, 2); a > 0; a--) {
          const [i, j] = pak();
          k.pot(i, j, true, op(i, j));
        }
      },
    };
  },
  eilanden(c) {
    const w = 11 + c.ri(0, 3),
      h = 9,
      lava = !!c.kl.lava && c.r() < 0.4;
    return {
      w,
      h,
      rIn: 4,
      rOut: 4,
      uitY: 0,
      soort: 'platform',
      hoek: 0,
      teken: (i, j) => (i <= 2 || i >= w - 3 ? '.' : lava ? '^' : ' '),
      bouw(k) {
        let u = U(2) + 2,
          ww = U(4),
          y = lava ? 0.9 : 0;
        const eind = U(w - 3) - 2,
          wMin = U(1.5),
          wMax = U(h - 2.5),
          lang = kan('dubbel') && c.gevaar >= 2,
          ver = kan('sprint') && kan('dubbel'); // wat je hebt geleerd maakt de kamers lastiger: bredere gaten met de dubbele sprong, nog bredere met de luchtsprint
        k.pad = [{ p: k.m(U(2) + 2, U(4)), y: 0, s: 4, vast: true }];
        const eil = []; // eerst alles uitzetten, dan pas bouwen: zo weet elk bewegend eiland hoeveel ruimte het heeft
        for (let n = 0; n < 12; n++) {
          const licht = !kan('dubbel'),
            sprintGat = ver && n > 0 && c.r() < 0.3,
            stap = sprintGat ? c.rr(14, 15.5) : c.rr(lang ? 6.2 : 5.2, lang ? 9 : licht ? 6.1 : 6.8);
          if (u + stap > eind - 2.5) break; // zonder dubbele sprong blijven de gaten klein en de treden laag
          u += stap;
          ww = klem(ww + c.rr(licht ? -3 : -4.5, licht ? 3 : 4.5), wMin, wMax);
          y = klem(y + (sprintGat ? c.rr(-0.6, 0.2) : c.rr(-0.9, licht ? 0.7 : lang ? 2.2 : 1.3)), lava ? 0.9 : -0.5, 4.5);
          const s = c.rr(2.8, 3.8),
            soort = c.r(),
            beweegt = soort < 0.28 && n > 0 && !sprintGat;
          k.pad.push({ p: k.m(u, ww), y, s, vast: !beweegt, sprint: sprintGat });
          if (beweegt) {
            const as = c.r() < 0.5,
              amp = c.rr(1.8, 3),
              snel = c.rr(0.8, 1.4),
              f = c.r() * 6;
            eil.push({ u, ww, y, lu: s, lw: s, h: 0.7, beweeg: { as, amp, snel, f } });
          } else {
            const breed = sprintGat ? s + 0.8 : s * c.rk([0.8, 1, 1, 1.5, 2.1]);
            eil.push({
              u,
              ww,
              y,
              lu: sprintGat ? s + 0.8 : s,
              lw: breed,
              h: breed > s * 1.4 ? 1.1 : 0.7,
              kleur: sprintGat ? c.kl.rand : c.kl.plat,
              rand: sprintGat || soort > 0.7,
            });
          }
          if (c.r() < 0.22) k.raap('stof', u, ww, y + 0.1);
        }
        zetEilanden(k, eil, U(2) + 2, eind, TG, U(h - 1) - 2);
        // een zijpad met iets moois: verder springen dan nodig
        if (c.r() < 0.7) {
          const bu = (U(2) + 2 + eind) / 2,
            bw = c.r() < 0.5 ? wMin - 1 : wMax + 1,
            by = c.rr(2.2, 3.6),
            vrij =
              [0, 1.5, -1.5, 3, -3, 4.5, -4.5, 6, -6]
                .map(d => bu + d)
                .find(
                  x =>
                    x > U(3) &&
                    x < eind - 2 &&
                    !eil.some(e => Math.abs(e.u - x) < e.lu / 2 + 1.7 + e.du && Math.abs(e.ww - bw) < e.lw / 2 + 1.7 + e.dw),
                ) ?? null; // niet boven of door een ander eiland heen
          if (vrij !== null) {
            k.blok(vrij, bw, by, 3, 3, c.kl.rand, { h: 0.7, rand: true });
            k.bonus(vrij, bw, by + 0.1);
          }
        }
        if (c.gevaar >= 3)
          for (let n = c.ri(1, 2); n > 0; n--)
            k.vijand(c.rk(c.W.vlieg), w / 2 + c.rr(-2, 2), c.rr(2, 6), { meteen: true, y: k.y + 4 });
      },
    };
  },
  klim(c) {
    const n = 3 + (c.gevaar >= 2 ? 1 : 0),
      stapH = kan('dubbel') ? 3.7 : 2.75,
      w = 5 + n * 2,
      h = 9; // met de dubbele sprong zijn de treden hoger: springen, nog eens springen, vastpakken
    return {
      w,
      h,
      rIn: 4,
      rOut: 4,
      uitY: n * stapH,
      soort: 'platform',
      muurHoog: n * stapH + 8,
      hoek: 0,
      bouw(k) {
        for (let a = 0; a < n; a++) {
          const kant = a % 2 ? 6 : 2,
            hh = (a + 1) * stapH;
          k.routeP(2.5 + a * 2, hh, kant);
          if (a === 1 && n > 2) {
            const f = c.r() * 6;
            k.blok(U(2.5 + a * 2), U(kant), hh, 7, 8, c.kl.beweeg, {
              h: 0.7,
              los: true,
              rand: true,
              werk: (b, t) => b.zetLok(0, 0, Math.sin(t * 0.9 + f) * 1.9),
            });
          } /* de tweede tree schuift heen en weer */ else k.plat(2.5 + a * 2, kant, hh, 2, 3, { rand: true });
          if (a === 1 && c.gevaar >= 2) k.vijand(c.rk(c.W.schut), 2.5 + a * 2, kant, { meteen: true, y: k.y + hh + 0.5 });
          if (c.r() < 0.3) k.raap('stof', U(2.5 + a * 2), U(kant), hh + 0.1);
        }
        k.plat(w - 2.5, 4, n * stapH, 2, 3, { rand: true });
        if (c.r() < 0.6) {
          k.plat(2, 4, n * stapH + 1.4, 1, 1, { rand: true, kleur: c.kl.rand, dun: true });
          k.bonus(U(2), U(4), n * stapH + 1.5);
        }
        for (let a = c.ri(0, c.gevaar); a > 0; a--) k.vijand(c.rk(c.W.zwak), c.ri(2, w - 3), c.r() < 0.5 ? 1 : 7);
      },
    };
  },
  schacht(c) {
    return {
      w: 8,
      h: 7,
      rIn: 3,
      rOut: 3,
      uitY: 9,
      soort: 'platform',
      muurHoog: 17,
      hoek: 0,
      bouw(k) {
        // een korte, hoge schacht vlak voor de uitgang: van muur naar muur omhoog en bovenaan zo de richel op
        const u = U(4.4),
          ww = U(3);
        k.blok(u, ww - 2.3, 13, 6.4, 1.4, c.kl.muur, { h: 13, punt: false });
        k.blok(u, ww + 2.3, 13, 6.4, 1.4, c.kl.muur, { h: 13, punt: false });
        k.blok(U(6.1) - 0.1, ww, 9, 3.4, 6.4, c.kl.plat, { h: 9, punt: false, rand: true }); // de richel sluit de schacht aan de achterkant af
        k.routeP(6.1, 9, 3);
        if (c.r() < 0.5) k.bonus(u, ww - 2.3, 13.1);
      },
    };
  },
  tunnel(c) {
    const w = 12 + c.ri(0, 3),
      stukken = [];
    for (let i = 3; i < w - 3; i += 2) stukken.push([i, c.rk(['balk', 'stekel', 'zaag', 'lava', 'pers', 'zaag', 'pers'])]);
    const lavaKol = new Set(stukken.filter(s => s[1] === 'lava').map(s => s[0]));
    return {
      w,
      h: 5,
      rIn: 2,
      rOut: 2,
      uitY: 0,
      soort: 'platform',
      muurHoog: 6,
      hoek: 0,
      teken: i => (lavaKol.has(i) ? '^' : '.'),
      bouw(k) {
        for (const [i, wat] of stukken) {
          if (wat === 'balk') k.blok(U(i), U(2), 4.6, 2.6, 12, c.kl.rand, { h: 3.45, punt: false, muur: true });
          else if (wat === 'pers') {
            const f = c.r() * 6,
              snel = c.rr(1.5, 2.2); // een blok dat uit het plafond komt stampen: wacht tot hij omhoog gaat en ren eronderdoor
            k.blok(U(i), U(2), 6, 2.6, 12, c.kl.beweeg, {
              h: 3.2,
              los: true,
              werk: (b, t) => {
                const s = Math.sin(t * snel + f),
                  omlaag = Math.max(0, s) ** 3;
                b.zetLok(0, -omlaag * 2.75, 0);
                {
                  const sp = G.speler;
                  if (
                    omlaag > 0.55 &&
                    !b.raakT &&
                    k.actief &&
                    sp.pos.x > b.minX - 0.3 &&
                    sp.pos.x < b.maxX + 0.3 &&
                    sp.pos.z > b.minZ - 0.3 &&
                    sp.pos.z < b.maxZ + 0.3 &&
                    Math.abs(sp.pos.y - k.y) < 2
                  ) {
                    b.raakT = 1;
                    schadeSpeler(sp.stats.maxLeven * 0.15, { vast: true });
                    stoot(v3(sp.pos.x, sp.pos.y + 1.6, sp.pos.z), 10, c.kl.beweeg, 4, 4);
                  } else if (omlaag < 0.3) b.raakT = 0;
                }
                if (omlaag > 0.95 && !b.plofT) {
                  b.plofT = 1;
                  if (k.actief && !k.schoon) sfx('bonk', { vol: 0.25 });
                } else if (omlaag < 0.5) b.plofT = 0;
              },
            });
          } else if (wat === 'stekel') for (const j of [1, 2, 3]) k.stekel(i, j, c.r() * 3);
          else if (wat === 'zaag') k.zaag(i, 2, c.rr(1.4, 2.4), c.r() * 6);
        }
        if (c.gevaar >= 2) for (let a = c.ri(1, 2); a > 0; a--) k.vijand(c.rk(c.W.zwak), w - 2, c.ri(1, 3));
        if (c.r() < 0.5) k.raap('stof', U(w - 2), U(1), 0.1);
      },
    };
  },
  // platforms die om de beurt verschijnen en verdwijnen: wachten, kijken, rennen
  knipper(c) {
    const w = 11 + c.ri(0, 2),
      h = 9;
    return {
      w,
      h,
      rIn: 4,
      rOut: 4,
      uitY: 0,
      soort: 'platform',
      hoek: 0,
      teken: i => (i <= 2 || i >= w - 3 ? '.' : ' '),
      bouw(k) {
        let u = U(2) + 2,
          ww = U(4),
          n = 0;
        const eind = U(w - 3) - 2,
          tempo = c.rr(0.34, 0.46) * (1 + 0.12 * ['dubbel', 'sprint', 'muur'].filter(kan).length);
        k.knip = [];
        const baan = [U(4) - c.rr(1.9, 2.5), U(4) + c.rr(1.9, 2.5)];
        if (c.r() < 0.5) baan.reverse();
        while (u + 5 < eind - 1.5) {
          u += c.rr(3.3, 4.1);
          ww = baan[n % 2];
          const groep = n++ % 2,
            vast = n % 3 === 0,
            [x, z] = k.m(u, ww);
          if (vast) {
            k.blok(u, ww, 0, 3.2, 3.2, c.kl.plat, { h: 0.7, rand: true });
            k.knip.push({ x, z, b: null });
            if (c.r() < 0.3) k.raap('stof', u, ww, 0.1);
          } else
            k.knip.push({
              x,
              z,
              b: k.blok(u, ww, 0, 3.4, 3.4, c.kl.beweeg, {
                h: 0.5,
                los: true,
                werk: (b, t) => {
                  const f = (t * tempo + groep * 0.5) % 1,
                    aan = f < 0.62;
                  b.aan = aan;
                  b.mesh.visible = aan && (f < 0.5 || Math.floor(t * 14) % 2 === 0);
                },
              }),
            });
        }
        const over = eind - u - 1.7;
        if (over > 2.6) {
          const tu = u + 1.7 + over / 2,
            ts = Math.min(2.6, over - 0.8),
            [x, z] = k.m(tu, ww);
          k.blok(tu, ww, 0, ts, ts, c.kl.plat, { h: 0.7, rand: true });
          k.knip.push({ x, z, b: null });
        } // de laatste sprong naar de overkant is nooit verder dan de rest
        if (c.r() < 0.6) {
          const bu = (U(2) + 2 + eind) / 2,
            bw = c.r() < 0.5 ? U(1) : U(h - 2);
          k.blok(bu, bw, 2.4, 2.6, 2.6, c.kl.rand, { h: 0.7, rand: true });
          k.bonus(bu, bw, 2.5);
        }
      },
    };
  },
  // de schakelkamer: een brug die er alleen ligt zolang er iemand op de drukplaat staat. Botto doet dat voor je
  schakel(c) {
    const w = 11,
      h = 7,
      lava = !!c.kl.lava && c.r() < 0.5,
      pj = c.rk([1, 5]);
    return {
      w,
      h,
      rIn: 3,
      rOut: 3,
      uitY: 0,
      soort: 'platform',
      hoek: 0,
      teken: i => (i <= 3 || i >= w - 3 ? '.' : lava ? '^' : ' '),
      bouw(k) {
        const [px, pz] = k.p(2, pj),
          S_ = (k.schakel = { px, pz, aan: 0, vast: false, tot: 0, zei: false }),
          delen = [];
        k.blok(U(2), U(pj), 0.1, 3, 3, c.kl.beweeg, { h: 0.1, punt: false }); // de plaat zelf
        k.post(2, pj, () => {
          if (!S_.zei) {
            S_.zei = true;
            stuur(
              'bottoZeg',
              G.botto?.neer
                ? 'Ik lig even. Ga zelf op die plaat staan en ren.'
                : kies([
                    'Ik sta. Ga maar. Ik sta hier prima.',
                    'Plaat ingedrukt. Dit is mijn hele taak nu.',
                    'Loop maar. Ik houd hem vast. Denk ik.',
                  ]),
            );
          }
        });
        const stuk = (TG * (w - 7)) / 5; // vijf stukken die precies tussen de twee oevers passen
        for (let n = 0; n < 5; n++)
          delen.push(
            k.blok(U(4) - 2 + (n + 0.5) * stuk, U(3), 0, stuk, 3.4, c.kl.plat, {
              h: 0.5,
              los: true,
              werk: (b, t) => {
                if (n === 0) {
                  const sp = G.speler,
                    bo = G.botto,
                    op = (o, r) => o && Math.hypot(o.pos.x - px, o.pos.z - pz) < r && Math.abs(o.pos.y - k.y) < 2.5,
                    [x0, z0] = k.m(0, U(3)),
                    pu = (sp.pos.x - x0) * k.voor[0] + (sp.pos.z - z0) * k.voor[1];
                  if (op(sp, 1.7) || (bo && !bo.neer && op(bo, 2.2))) S_.tot = t + (bo && bo.neer ? 4 : 0.6);
                  if (!S_.vast && pu > U(w - 3) - 1 && Math.abs(sp.pos.y - k.y) < 2.5 && k.binnen(sp.pos.x, sp.pos.z, 0)) {
                    S_.vast = true;
                    if (bo) bo.postPos = null;
                    sfx('questKlaar', { vol: 0.5 });
                  }
                  const wil = S_.vast || t < S_.tot;
                  if (wil && S_.aan === 0) sfx('brugUit');
                  S_.aan = klem(S_.aan + (wil ? 1 : -1) * 0.07, 0, 1);
                }
                const zie = S_.aan * 5 > n + 0.5;
                if (zie !== b.aan) {
                  b.aan = zie;
                  b.mesh.visible = zie;
                }
                b.zetLok(0, zie ? 0 : -0.4, 0);
              },
            }),
          );
        for (const b of delen) {
          b.aan = false;
          b.mesh.visible = false;
        }
        if (c.r() < 0.6) k.raap('stof', U(w - 2), U(c.rk([1, 5])), 0.1);
      },
    };
  },
  // een brug die onder je voeten wegvalt: rennen en niet stilstaan. Om de paar tegels ligt een vaste steen om adem te halen
  valbrug(c) {
    const w = 12 + c.ri(0, 3),
      h = 9,
      lava = !!c.kl.lava && c.r() < 0.5;
    return {
      w,
      h,
      rIn: 4,
      rOut: 4,
      uitY: 0,
      soort: 'platform',
      hoek: 0,
      teken: i => (i <= 2 || i >= w - 3 ? '.' : lava ? '^' : ' '),
      bouw(k) {
        let u = U(2) + 0.2,
          ww = U(4),
          n = 0;
        const eind = U(w - 3) - 2;
        k.brug = [];
        while (u + 3.5 < eind - 1.7) {
          u += 3.5;
          ww = klem(ww + c.rr(-1.7, 1.7), U(2), U(h - 3));
          n++;
          const [x, z] = k.m(u, ww),
            vast = n % 5 === 0;
          if (vast) {
            k.blok(u, ww, lava ? 0.9 : 0, 3.2, 3.2, c.kl.plat, { h: 0.7, rand: true });
            k.brug.push({ x, z, b: null });
            if (c.r() < 0.5) k.raap('stof', u, ww, (lava ? 0.9 : 0) + 0.1);
            continue;
          }
          const b = k.blok(u, ww, lava ? 0.9 : 0, 3.2, 3.2, c.kl.beweeg, {
            h: 0.5,
            los: true,
            werk: (b, t) => {
              if (!b.valT) {
                if (G.speler.doos === b) {
                  b.valT = t + 0.5;
                  sfx('barst', { vol: 0.4 });
                }
                return;
              }
              const d = t - b.valT;
              if (d < 0)
                b.zetLok(Math.sin(t * 70) * 0.07, 0, Math.cos(t * 55) * 0.07); // hij trilt even
              else if (d < 0.8) {
                b.zetLok(0, -d * d * 16, 0);
                if (d > 0.12) b.aan = false;
              } // en valt
              else if (d < 3.6) b.mesh.visible = false;
              else {
                b.valT = 0;
                b.aan = true;
                b.mesh.visible = true;
                b.zetLok(0, 0, 0);
              } // na een paar tellen ligt hij er weer
            },
          });
          k.brug.push({ x, z, b });
        }
        if (c.gevaar >= 3)
          for (let a = c.ri(1, 2); a > 0; a--)
            k.vijand(c.rk(c.W.vlieg), w / 2 + c.rr(-2, 2), c.rr(2, 6), { meteen: true, y: k.y + 4 });
      },
    };
  },
  // de achtervolging: een smalle gang waar een rotsblok achter je aan rolt. Spring over de drempels, of duik een nis in en laat hem voorbij
  rolsteen(c) {
    const w = 14 + c.ri(0, 3),
      h = 5,
      nis = new Map();
    for (let i = 5; i < w - 4; i += c.ri(3, 4)) nis.set(i, c.r() < 0.5 ? 1 : 3);
    return {
      w,
      h,
      rIn: 2,
      rOut: 2,
      uitY: 0,
      soort: 'platform',
      hoek: 0,
      muurHoog: 6,
      teken: (i, j) => (j === 2 || nis.get(i) === j ? '.' : '#'),
      bouw(k) {
        const snel = 6.6 + 0.25 * Math.min(6, c.gevaar),
          eind = U(w - 3),
          begin = U(1);
        for (let i = 4; i < w - 4; i += 2)
          if (!nis.has(i) && c.r() < 0.75) k.blok(U(i), U(2), 0.05, 1, TG, c.kl.rand, { h: 0.05, punt: false }); // lage richels in de vloer
        for (const [i, j] of nis) if (c.r() < 0.6) k.raap('stof', U(i), U(j), 0.1);
        k.steen = k.blok(begin, U(2), 3.4, 3.4, 3.4, c.kl.muur, {
          h: 3.4,
          los: true,
          werk: (b, t) => {
            b.aan = false;
            const sp = G.speler,
              midden = extra => {
                b.mesh.position.y = b.y0 - 1.7 + 0.06 + extra;
              };
            if (!b.start) midden(0);
            const [x0, z0] = k.m(0, U(2)),
              [vx, vz] = k.voor,
              pu = (sp.pos.x - x0) * vx + (sp.pos.z - z0) * vz,
              pw = Math.abs(-(sp.pos.x - x0) * vz + (sp.pos.z - z0) * vx);
            if (b.klaar) return;
            if (!b.start) {
              b.mesh.visible = pu > -TG;
              if (pu > U(3) && pu < eind && pw < TG) {
                b.start = t;
                sfx('puin', { vol: 0.7 });
                sfx('rommel');
              }
              return;
            }
            const u = begin + (t - b.start) * snel;
            const rol = (((u - begin) / 3.4) * Math.PI) / 2;
            b.zetLok(u - begin, 0, 0);
            midden(1.7 * (Math.abs(Math.cos(rol)) + Math.abs(Math.sin(rol)) - 1));
            b.mesh.rotation.z = -rol * vx;
            b.mesh.rotation.x = rol * vz;
            b.u = u; // hij kantelt om zijn midden en gaat op zijn punt omhoog, dus nooit door de vloer
            if (((t * 3) | 0) !== b.tik) {
              b.tik = (t * 3) | 0;
              sfx('rommel', { vol: 0.35 });
            }
            if (!b.raakte && Math.abs(pu - u) < 2.1 && pw < 2.3 && sp.pos.y < k.y + 3.2 && !sp.dood) {
              b.raakte = true;
              schadeSpeler(sp.stats.maxLeven * (c.gevaar < 2 ? 0.15 : 0.25), { vast: true });
              sfx('bonk', { toon: -5 });
            }
            if (u >= eind) {
              b.klaar = true;
              b.mesh.visible = false;
              sfx('puin');
              stoot(v3(...[k.m(eind, U(2))[0], k.y + 1.6, k.m(eind, U(2))[1]]), 30, [c.kl.muur, c.kl.rand], 8, 8, 1.3);
            }
          },
        });
        k.steen.mesh.geometry.translate(0, 1.7, 0); // draait om zijn eigen midden
      },
    };
  },
  // een toren waar de lava achter je aan omhoog komt
  // de afdaling: je komt bovenin binnen en springt van tree naar tree omlaag. Beneden liggen stekels of lava
  afdaling(c) {
    const n = 4,
      stap = 2.6,
      D = n * stap,
      w = 6 + n * 2,
      h = 9,
      lava = !!c.kl.lava;
    return {
      w,
      h,
      rIn: 4,
      rOut: 4,
      uitY: 0,
      inY: -D,
      soort: 'platform',
      muurHoog: 8,
      hoek: 0,
      teken: i => (lava && i >= 3 && i <= w - 4 ? '^' : '.'),
      bouw(k) {
        k.blok(U(0), U(4), D, TG, TG, c.kl.plat, { h: D, punt: false });
        k.blok(2 * TG, U(4), D, 2 * TG, 3 * TG, c.kl.plat, { h: D, punt: false, rand: true }); // het bordes waar je binnenkomt
        for (let a = 0; a < n; a++) {
          const i = 3.6 + a * 2,
            kant = a % 2 ? 6 : 2,
            hh = D - (a + 0.6) * stap;
          k.routeP(i, hh, kant);
          k.plat(i, kant, hh, 1.6, 1.6, { rand: true, dun: true });
          if (c.r() < 0.4) k.raap('stof', U(i), U(kant), hh + 0.1);
        }
        if (!lava) for (let i = 3; i <= w - 4; i++) for (const j of [2, 4, 6]) if (c.r() < 0.55) k.stekel(i, j, c.r() * 3);
        k.bonus(U(w / 2), U(4), D * 0.5);
        if (c.gevaar >= 2) k.vijand(c.rk(c.W.schut), w - 2, c.rk([2, 6]), { meteen: true });
      },
    };
  },
  // de rit: twee platforms varen naast elkaar over de afgrond. Onderweg staan er balken in de weg: spring eroverheen of stap over naar het andere platform
  rit(c) {
    const w = 14,
      h = 9,
      lava = !!c.kl.lava && c.r() < 0.4,
      y = lava ? 0.9 : 0,
      snel = 0.42 + 0.03 * Math.min(4, c.gevaar),
      f = c.r() * 6;
    return {
      w,
      h,
      rIn: 4,
      rOut: 4,
      uitY: 0,
      soort: 'platform',
      hoek: 0,
      teken: i => (i <= 2 || i >= w - 3 ? '.' : lava ? '^' : ' '),
      bouw(k) {
        const mid = U(w / 2 - 0.5),
          amp = ((w - 6) * TG) / 2 - 1.8 - 0.05,
          /* tot vlak voor de oever, niet erdoorheen */ banen = [U(3), U(5)];
        for (const ww of banen)
          k.blok(mid, ww, y, 3.6, 3.6, c.kl.beweeg, {
            h: 0.5,
            los: true,
            werk: (b, t) => b.zetLok(-Math.cos(t * snel + f) * amp, 0, 0),
          });
        [0.3, 0.5, 0.7].forEach((deel, a) => {
          const u = U(3) + (U(w - 4) - U(3)) * deel,
            baan = (a + (f > 3 ? 1 : 0)) % 2;
          k.blok(u, banen[baan], y + 1.05, 0.9, 4, c.kl.muur, { h: 0.75, punt: false });
          k.raap('stof', u, banen[1 - baan], y + 1.6);
        });
        k.bonus(mid, U(4), y + 3.2);
        if (c.gevaar >= 2) k.vijand(c.rk(c.W.schut), w - 2, c.rk([2, 6]), { meteen: true });
      },
    };
  },
  // de draaiende toren: een wenteltrap van losse treden die om een zuil draait. Stap erop als de onderste langskomt en eraf bij de uitgang
  draaitoren(c) {
    const n = 8,
      stapH = 1.3,
      w = 9,
      h = 9,
      R = 9.5,
      snel = 0.32 + 0.03 * Math.min(4, c.gevaar);
    return {
      w,
      h,
      rIn: 4,
      rOut: 4,
      uitY: n * stapH,
      soort: 'platform',
      muurHoog: n * stapH + 8,
      hoek: 0,
      bouw(k) {
        k.blok(U(4), U(4), n * stapH + 3, 3, 3, c.kl.muur, { h: n * stapH + 3, punt: false }); // de zuil in het midden
        for (let a = 0; a < n; a++)
          k.blok(U(4), U(4), (a + 1) * stapH, 3.4, 3.4, a % 2 ? c.kl.beweeg : c.kl.plat, {
            h: 0.5,
            los: true,
            werk: (b, t) => {
              const hoek = t * snel - a * ((Math.PI * 2) / n) + Math.PI;
              b.zetLok(Math.cos(hoek) * R, 0, Math.sin(hoek) * R);
            },
          });
        {
          const van = U(4) + R + 1.7 + 0.15,
            tot = TG * (w - 1);
          k.blok((van + tot) / 2, U(4), n * stapH, tot - van, 6.4, c.kl.plat, { h: n * stapH, punt: false, rand: true });
        } // begint net voorbij de treden die langsdraaien
        k.raap('stof', U(4), U(1.6), 2.4);
        k.bonus(U(4), U(6.4), n * stapH * 0.6);
      },
    };
  },
  toren(c) {
    const n = 5,
      stapH = 2.7,
      w = 9,
      h = 9;
    return {
      w,
      h,
      rIn: 4,
      rOut: 4,
      uitY: n * stapH,
      soort: 'platform',
      muurHoog: n * stapH + 8,
      hoek: 0,
      bouw(k) {
        const plekken = [
          [2, 2],
          [5, 1.5],
          [6.5, 4.5],
          [5, 6.7],
          [2.5, 6.5],
        ]; // een wenteltrap langs de muren
        plekken.forEach(([i, j], a) => {
          k.routeP(i, (a + 1) * stapH, j);
          k.plat(i, j, (a + 1) * stapH, 1.5, 1.5, { rand: true, dun: false });
          if (a === 2 && c.r() < 0.5) k.raap('stof', U(i), U(j), (a + 1) * stapH + 0.1);
        });
        k.blok(U(4.5), U(4.5), n * stapH, 14, 5, c.kl.plat, { h: 0.8, punt: false, rand: true }); // de brug naar de uitgang, bovenin
        k.routeP(4.5, n * stapH, 4.5);
        k.blok(29.5, 19.25, n * stapH, 5, 6.5, c.kl.plat, { h: 0.8, punt: false, rand: true }); // sluit aan op de brug en ligt breed voor de deur
        k.lava(n * stapH - 1.3);
      },
    };
  },
  rust(c) {
    return {
      w: 7,
      h: 7,
      rIn: 3,
      rOut: 3,
      uitY: 0,
      soort: 'rust',
      hoek: 2,
      bouw(k) {
        k.kampvuur(3, 3);
        k.portaal(2, 1.4);
        if (c.r() < 0.6) k.stofKrat(4, 5);
        {
          const r_ = c.r();
          if (r_ < 0.35 && !c.eigen('kaal')) k.altaar(5, 3);
          else if (r_ < 0.6) k.gokkist(5, 3);
          else if (r_ < 0.85) k.kraam(5, 3);
        }
        for (let a = c.ri(2, 4); a > 0; a--) k.pot(c.ri(2, 4), c.rk([1, 5]), false);
      },
    };
  },
  // een splitsing: twee deuren met elk iets anders erachter. Je mag er maar één kiezen
  splitsing(c) {
    return {
      w: 9,
      h: 7,
      rIn: 3,
      rOut: 3,
      uitY: 0,
      soort: 'keuze',
      hoek: 2,
      bouw(k) {
        const twee = [
          ['schat', 'bron'],
          ['schat', 'zegen'],
          ['bron', 'zegen'],
        ][Math.floor(c.r() * 3)];
        k.deur(3, 1, twee[0]);
        k.deur(5, 5, twee[1]);
        k.zuil(2, 3);
        k.zuil(6, 3);
        for (let a = c.ri(1, 3); a > 0; a--) k.pot(c.ri(2, 6), 3, false);
      },
    };
  },
  schat(c) {
    return {
      w: 9,
      h: 9,
      rIn: 4,
      rOut: 4,
      uitY: 0,
      soort: 'schat',
      slot: true,
      hoek: 2,
      bouw(k) {
        for (const [i, j] of [
          [3, 3],
          [3, 5],
          [5, 3],
          [5, 5],
        ])
          k.zuil(i, j);
        k.plat(4, 4, 1.4, 1, 1, { rand: true });
        k.kist(4, 4, 1.4, c.gevaar >= 3 ? 3 : 2, c.r() < 0.2);
        for (const [i, j] of [
          [4, 3],
          [4, 5],
          [3, 4],
          [5, 4],
        ])
          k.stekel(i, j, c.r() * 3);
        for (let a = 1 + Math.min(3, c.gevaar); a > 0; a--) k.vijand(c.rk([...c.W.zwak, ...c.W.schut]), c.ri(5, 7), c.ri(2, 6));
      },
    };
  },
  eind(c) {
    const groot = c.m.doel === 'baas',
      w = groot ? 13 : 11,
      h = w,
      mid = (h - 1) / 2,
      ar = groot ? BAASARENA[c.W.baas] || BAASARENA.goblinbaas : null;
    const poel = (i, j) =>
      groot &&
      ar.poelen &&
      (i <= 3 || i >= w - 4) &&
      (j <= 3 || j >= h - 4) &&
      Math.min(i - 1, w - 2 - i) + Math.min(j - 1, h - 2 - j) <= 4; // lavapoelen in de vier hoeken van een baasarena
    return {
      w,
      h,
      rIn: mid,
      rOut: -1,
      uitY: 0,
      soort: 'eind',
      slot: true,
      muurHoog: 9,
      hoek: groot ? 4 : 3,
      teken: (i, j) => (poel(i, j) && !!c.kl.lava ? '^' : '.'),
      eigenDingen: ar ? ar.dingen(w, h, mid) : null,
      bouw(k) {
        const m = c.m,
          W = c.W,
          ci = w - 4,
          groen = c.gevaar < 2 && (S.expedities || 0) < 3,
          licht = groen ? 2 : c.gevaar < 2 ? 1 : 0,
          lf = groen ? 0.6 : licht ? 0.75 : 1; // je eerste drie expedities nog een stap lichter   // de eerste expedities eindigen iets lichter
        if (m.doel === 'baas') {
          k.vijand(W.baas, ci, mid, { eind: true, hpF: 1.0 + 0.08 * Math.min(8, m.gevaar), baasLvl: 3 });
          ar.bouw(k, c, w, h, mid);
        } else if (m.doel === 'red') {
          k.vijand(W.elite, ci - 1, mid, {
            eind: true,
            naam: 'Cipier ' + c.rk(['Bonk', 'Grom', 'Snauw', 'Knars', 'Mopper']),
            hpF: 1.4 * lf,
          });
          for (let a = 3 + c.gevaar - licht; a > 0; a--)
            k.vijand(c.rk([...W.zwak, ...W.schut]), c.ri(4, w - 4), c.ri(3, h - 4), { eind: true });
          k.kooi(w - 2.5, mid);
        } else if (m.doel === 'jacht') {
          k.vijand(m.soort, ci, mid, {
            eind: true,
            schaal: 1.7,
            hpF: 5 * lf,
            kampioen: true,
            naam:
              c.rk(['Opperhoofd', 'Aanvoerder', 'Baasje', 'Voorzitter']) +
              ' ' +
              c.rk(['Knak', 'Snotter', 'Wiebel', 'Grijp', 'Plof']),
          });
          for (let a = 2 + c.gevaar - licht; a > 0; a--) k.vijand(m.soort, c.ri(4, w - 4), c.ri(3, h - 4));
        } else if (m.doel === 'bewaak') {
          k.kluis(ci + 2, mid);
          for (const [i, j] of [
            [3, 3],
            [3, h - 4],
          ])
            k.zuil(i, j);
          for (const [i, j] of [
            [5, 2],
            [5, h - 3],
          ])
            k.pot(i, j, true);
        } else if (m.doel === 'lift') {
          k.lift(ci, mid);
          for (const [i, j] of [
            [3, 3],
            [3, h - 4],
            [w - 4, 3],
            [w - 4, h - 4],
          ])
            k.zuil(i, j);
          for (const [i, j] of [
            [5, 2],
            [5, h - 3],
          ])
            k.pot(i, j, true);
        } else if (m.doel === 'sleutel') {
          k.sleutel(w - 2.5, mid);
          k.slot(2.5, mid > 3 ? mid - 2.5 : mid + 2.5);
          for (const [i, j] of [
            [ci, 3],
            [ci, h - 4],
          ])
            k.zuil(i, j);
          for (let a = 3 + c.gevaar - licht; a > 0; a--)
            k.vijand(c.rk(a % 3 === 0 ? W.schut : W.zwak), c.ri(4, w - 4), c.ri(3, h - 4), { eind: true });
        } else if (m.doel === 'ontsnap') {
          k.idool(w - 3, mid);
          const treden = [
            [w - 5, 2, 1.7],
            [w - 7, 3.5, 3.4],
            [2.5, mid + 1.5, 5.1],
            [4.5, h - 3, 6.8],
          ];
          treden.forEach(([i, j, hh]) => k.plat(i, j, hh, 1.5, 1.5, { rand: true }));
          k.lava(6.2, true);
          for (let a = 2 + c.gevaar - licht; a > 0; a--)
            k.vijand(c.rk(a % 2 && c.gevaar >= 2 ? W.schut : W.zwak), c.ri(4, w - 5), c.ri(mid, h - 4), { eind: true });
          k.uitgang(4.5, h - 3, 6.85);
          return;
        } else if (m.doel === 'zegel')
          for (const [i, j] of [
            [ci, 3],
            [ci, h - 4],
            [ci + 1, mid],
          ])
            k.zegel(i, j);
        else {
          k.vijand(W.elite, ci, mid, { eind: true, naam: 'Kristalwachter', hpF: 1.2 * lf });
          for (let a = 1 + c.gevaar - licht; a > 0; a--) k.vijand(c.rk(W.zwak), c.ri(4, w - 4), c.ri(3, h - 4), { eind: true });
        }
        k.uitgang(w - 2, mid);
      },
    };
  },
};

// ------------------------------------------------------------------ gangen: de stukken tussen de kamers
export const GANGEN = {
  // een rechte gang
  gang(c) {
    const w = 4 + c.ri(0, 3);
    return {
      w,
      h: 3,
      rIn: 1,
      rOut: 1,
      uitY: 0,
      soort: 'gang',
      hoek: 0,
      muurHoog: 5,
      bouw(k) {
        if (c.r() < 0.5) k.pot(c.ri(1, w - 2), 1, false);
      },
    };
  },
  // een gang met een gebarsten muur. Wie erop slaat vindt een nis met een kist
  geheim(c) {
    const w = 6 + c.ri(0, 1),
      ni = c.ri(2, w - 3);
    return {
      w,
      h: 6,
      rIn: 4,
      rOut: 4,
      uitY: 0,
      soort: 'gang',
      hoek: 0,
      muurHoog: 5,
      teken: (i, j) => (j === 4 || (j === 3 && i === ni) || (j <= 2 && j >= 1 && Math.abs(i - ni) <= 1) ? '.' : '#'),
      bouw(k) {
        k.barst(ni, 3);
        k.kist(ni, 1, 0, c.gevaar >= 3 ? 3 : 2);
        k.raap('stof', U(ni - 1), U(2), 0.1);
        k.raap('stof', U(ni + 1), U(2), 0.1);
        if (c.r() < 0.5) k.pot(ni + 1, 1, false);
      },
    };
  },
  // een brede gang met zuilen aan weerszijden
  zuilengang(c) {
    const w = 6 + c.ri(0, 2);
    return {
      w,
      h: 5,
      rIn: 2,
      rOut: 2,
      uitY: 0,
      soort: 'gang',
      hoek: 1,
      muurHoog: 6,
      bouw(k) {
        for (let i = 2; i < w - 2; i += 2) {
          k.zuil(i, 1);
          k.zuil(i, 3);
        }
      },
    };
  },
  // een bocht: a tegels rechtdoor, dan b tegels opzij
  bocht(c, kant, a, b) {
    const w = a + 2,
      h = b + 2,
      re = kant === 'rechts',
      rij = re ? 1 : h - 2;
    return {
      w,
      h,
      rIn: rij,
      uit: kant,
      cOut: a,
      rOut: -1,
      uitY: 0,
      soort: 'gang',
      hoek: 0,
      muurHoog: 5,
      bocht: kant,
      teken: (i, j) => ((j === rij && i <= a) || i === a ? '.' : '#'),
      bouw(k) {
        if (a + b > 5 && c.r() < 0.6) k.pot(a, re ? Math.min(h - 2, 2) : Math.max(1, h - 3), false);
      },
    };
  },
  // een trap omhoog
  trapOp(c) {
    const hh = 2.5;
    return {
      w: 6,
      h: 3,
      rIn: 1,
      rOut: 1,
      uitY: hh,
      soort: 'gang',
      hoek: 0,
      muurHoog: 8,
      bouw(k) {
        for (let s = 0; s < 5; s++)
          k.blok(TG + 1.2 * s + 0.6, U(1), 0.5 * (s + 1), 1.2, TG, c.kl.plat, { h: 0.5 * (s + 1), punt: false });
        k.blok(15, U(1), hh, 10, TG, c.kl.plat, { h: hh, punt: false });
      },
    };
  },
  // een trap omlaag
  trapAf(c) {
    const hh = 2.5;
    return {
      w: 6,
      h: 3,
      rIn: 1,
      rOut: 1,
      uitY: 0,
      inY: -hh,
      soort: 'gang',
      hoek: 0,
      muurHoog: 8,
      bouw(k) {
        k.blok(TG, U(1), hh, 2 * TG, TG, c.kl.plat, { h: hh, punt: false });
        for (let s = 0; s < 4; s++)
          k.blok(2 * TG + 1.2 * s + 0.6, U(1), hh - 0.5 * (s + 1), 1.2, TG, c.kl.plat, { h: hh - 0.5 * (s + 1), punt: false });
      },
    };
  },
  // een smalle brug boven de afgrond, zonder muren
  brug(c) {
    const w = 5 + c.ri(0, 2);
    return {
      w,
      h: 5,
      rIn: 2,
      rOut: 2,
      uitY: 0,
      soort: 'gang',
      open: true,
      hoek: 0,
      teken: (i, j) => (j === 2 ? '.' : ' '),
      bouw(k) {},
    };
  },
};
