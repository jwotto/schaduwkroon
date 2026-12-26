// Basis: kleuren (Studio Wotto huisstijl), rekenhulpjes, vaste toevalsgetallen en ruis.
export const K = {
  KORAAL: 0xff5757,
  BLAUW: 0x0061e0,
  MINT: 0x38c789,
  ZON: 0xfff069,
  BUBBLEGUM: 0xf9b3d5,
  INK: 0x1a1a2e,
  CREAM: 0xfffefb,
};
export const hex = v => '#' + v.toString(16).padStart(6, '0');
export const HEX = Object.fromEntries(Object.entries(K).map(([k, v]) => [k, hex(v)]));
export const TAU = Math.PI * 2;
export const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const rndInt = (a, b) => Math.floor(rnd(a, b + 1));
export const kies = l => l[Math.floor(Math.random() * l.length)];
export const klem = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const glad = (a, b, x) => {
  const t = klem((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
// kortste draai van hoek a naar b
export const hoekVerschil = (a, b) => {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
export const naarHoek = (a, b, max) => a + klem(hoekVerschil(a, b), -max, max);

// vaste toevalsgetallen (zelfde wereld bij elke start)
export function zaad(n) {
  let a = Math.imul(n | 0, 2654435761) >>> 0 || 1;
  return () => {
    a ^= a << 13;
    a >>>= 0;
    a ^= a >>> 17;
    a ^= a << 5;
    a >>>= 0;
    return a / 4294967296;
  };
}
export function hash2(x, z) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
// gladde ruis (waarde-ruis) 0..1
export function ruis(x, z) {
  const xi = Math.floor(x),
    zi = Math.floor(z),
    fx = x - xi,
    fz = z - zi;
  const u = fx * fx * (3 - 2 * fx),
    v = fz * fz * (3 - 2 * fz);
  return lerp(lerp(hash2(xi, zi), hash2(xi + 1, zi), u), lerp(hash2(xi, zi + 1), hash2(xi + 1, zi + 1), u), v);
}
export function ruisF(x, z, oct = 4) {
  let s = 0,
    a = 0.5,
    f = 1,
    t = 0;
  for (let i = 0; i < oct; i++) {
    s += a * ruis(x * f + i * 17.3, z * f - i * 9.1);
    t += a;
    a *= 0.5;
    f *= 2.03;
  }
  return s / t;
}

// een heel eenvoudige berichtenbus, zodat gevecht, quests, ui en geluid elkaar niet hoeven te kennen
const luisteraars = {};
export function op(naam, f) {
  (luisteraars[naam] ||= []).push(f);
}
export function stuur(naam, a, b, c, d) {
  const l = luisteraars[naam];
  if (l) for (const f of l) f(a, b, c, d);
}

// een onderdeel (onderdelen.js) zet zijn eigen blokken in een lijst van het spel, vlak voor het blok dat voor heet (weg = achteraan).
// De volgorde telt: waar uit een lijst gekozen wordt met vast toeval, verandert een andere volgorde de keuze
export function zetErbij(lijst, blokken, voor) {
  const oud = Object.entries(lijst),
    i = voor === undefined ? oud.length : oud.findIndex(([naam]) => naam === voor);
  if (i < 0) throw new Error('zetErbij: ' + voor + ' staat niet in de lijst');
  for (const naam in lijst) delete lijst[naam];
  Object.assign(lijst, Object.fromEntries(oud.slice(0, i)), blokken, Object.fromEntries(oud.slice(i)));
}

// kleur mengen (voor tinten van een merkkleur)
// twee kleuren mengen: u = 0 is a, u = 1 is b
export const meng = (a, b, u) =>
  [16, 8, 0].reduce((uit, s) => uit | (Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u) << s), 0);
export function tint(k, f) {
  // f < 1 donkerder, > 1 lichter
  let r = (k >> 16) & 255,
    g = (k >> 8) & 255,
    b = k & 255;
  if (f <= 1) {
    r *= f;
    g *= f;
    b *= f;
  } else {
    const t = f - 1;
    r += (255 - r) * t;
    g += (255 - g) * t;
    b += (255 - b) * t;
  }
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
}
export const tintHex = (k, f) => hex(tint(typeof k === 'string' ? parseInt(k.slice(1), 16) : k, f));

export const richt = h => [Math.sin(h), Math.cos(h)];
