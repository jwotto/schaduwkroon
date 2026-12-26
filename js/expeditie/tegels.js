// Tegels en richtingen: hoe een kamer (een plattegrond van tegels) in elke richting in de wereld wordt gelegd.

export const TG = 4; // een tegel in meters
export const U = i => i * TG + TG / 2; // het midden van tegel i, in meters
// ------------------------------------------------------------------ kamers
// Elke baas vecht in een eigen arena met de mechaniek van zijn wereld.
// dingen(w, h, mid) geeft de themadingen ([naam, i, j, opties]), bouw zet zuilen, vaten en hulpjes.
export const hoeken = (w, h, d) => [
  [d, d],
  [w - 1 - d, d],
  [d, h - 1 - d],
  [w - 1 - d, h - 1 - d],
];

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
export function hoekSoort(def, i, j) {
  const s = def.hoek ?? (def.open ? 0 : 1);
  if (!s || (def.rechtEind && i > def.w / 2)) return null; // rechtEind: aan de kant van de uitgang ligt een verhoging tot in de hoek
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
