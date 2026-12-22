// Als een kamer staat: alles wat je kunt pakken of gebruiken moet vrij liggen, niet in een muur, blok of afgrond.
import { grond, puntVast, vrijePlek, zitVast } from '../wereld/botsing.js';
import { E } from './stand.js';

// zit dit punt in een blok of platform? (ronde botsvormen tellen niet mee: een kist heeft er zelf een)
const inBlok = (x, z, y) =>
  [
    [0, 0],
    [0.3, 0],
    [-0.3, 0],
    [0, 0.3],
    [0, -0.3],
  ].some(([dx, dz]) => puntVast(x + dx, y + 0.3, z + dz, 99) || puntVast(x + dx, y + 0.9, z + dz, 99));
// als de hele kerker staat: alles wat in een blok of platform terecht is gekomen (pot, kist, kristal, kampvuur) komt erbovenop te staan
export function ontklem() {
  const omhoog = (x, z, y) => {
    if (!inBlok(x, z, y)) return y;
    for (let h = y + 0.25; h < y + 14; h += 0.25) if (!inBlok(x, z, h)) return h + 0.05;
    return y;
  };
  for (const r of E.rapers) {
    const y = omhoog(r.x, r.z, r.y);
    if (y !== r.y) {
      r.y = y;
      r.mesh.position.y = y;
    }
  }
  for (const p of E.potten) {
    const y = omhoog(p.x, p.z, p.y);
    if (y !== p.y) {
      p.y = y;
      p.mesh.position.y = y;
    }
  }
  for (const d of E.dingen) {
    const y = omhoog(d.x, d.z, d.y);
    if (y !== d.y) {
      d.y = y;
      d.pos.y = y;
      if (d.mesh) d.mesh.position.y = y;
    }
  }
}
// Als de hele kamer staat: alles wat je kunt pakken of gebruiken moet vrij liggen. Zit iets in een muur, zuil of blok, of ligt een
// kristal boven een afgrond, dan verhuist het naar de dichtstbijzijnde vrije plek op dezelfde hoogte (of anders naar het begin van de kamer)
export function zetVrij(k, rapers, potten, dingen) {
  E.verzet ||= {};
  const zet = (o, r, hoog, moetVloer, soort) => {
    const y = o.y - (o.wat ? 0.1 : 0);
    let p = null;
    const zweeft = moetVloer && grond(o.x, o.z, y + 1.2, 1.5).y < y - 1.5;
    if (!zweeft && !zitVast(o.x, o.z, y, r, hoog)) return;
    p = zweeft ? null : vrijePlek(o.x, o.z, y, r, hoog);
    let ny = o.y;
    if (!p) {
      const [bx, bz] = k.begin;
      p = vrijePlek(bx + 2 * k.voor[0], bz + 2 * k.voor[1], k.y, r, hoog) || [bx, bz];
      ny = k.y + (o.wat ? 0.1 : 0);
    }
    E.verzet[soort] = (E.verzet[soort] || 0) + 1;
    o.x = p[0];
    o.z = p[1];
    o.y = ny;
    if (o.ding) {
      o.ding.x = o.x;
      o.ding.z = o.z;
      o.ding.y = ny;
    }
    if (o.mesh) o.mesh.position.set(o.x, o.mesh.position.y + (ny - (o.mesh.userData.y0 ?? ny)), o.z);
  };
  for (const r_ of rapers) {
    r_.mesh.userData.y0 = r_.y;
    zet(r_, 0.5, 1.4, r_.wat === 'kristal', r_.wat === 'kristal' ? 'kristal' : 'raper');
  }
  for (const p of potten) {
    if (p.mesh) p.mesh.userData.y0 = p.y;
    zet(p, 0.6, 1.2, false, 'pot');
  }
}
// de twee deuren van een splitsing: [tekst, kleur]
