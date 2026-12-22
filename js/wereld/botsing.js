// Botsingen: dozen en rondjes, de grond onder je voeten, plafonds en zichtlijnen.

import { scene } from '../render.js';
import { klem } from '../basis.js';
import { kerkerGebieden, zeeFilter, inZee, hoogte } from './land.js';

// ------------------------------------------------------------------ botsingen: dozen (waar je op kunt staan) en rondjes (bomen, rotsen)
const VAK = 16,
  vakken = new Map();
const vakSleutel = (i, j) => i * 4096 + j;
function inVakken(minX, maxX, minZ, maxZ, ding) {
  for (let i = Math.floor(minX / VAK); i <= Math.floor(maxX / VAK); i++)
    for (let j = Math.floor(minZ / VAK); j <= Math.floor(maxZ / VAK); j++) {
      const s = vakSleutel(i, j);
      let l = vakken.get(s);
      if (!l) vakken.set(s, (l = []));
      l.push(ding);
    }
}
export const bewegers = []; // dozen die bewegen of aan/uit kunnen (deuren, liften)
// hek: true = onzichtbare rand langs een eiland: je loopt er niet doorheen, maar camera, schoten en blikken wel
// doos: { minX, maxX, minY, maxY, minZ, maxZ, veer?, schade?, aan? }
// een expeditie wordt elke keer opnieuw gebouwd: alles wat tijdens het bouwen bijkomt krijgt een merk en kan daarna in één keer weg
export let vanger = null;
export const zetVanger = v => {
  vanger = v;
};
export function ruimExpeditie(meshes) {
  for (const [s, l] of vakken) {
    const r = l.filter(d => !d.exp);
    if (r.length !== l.length) {
      if (r.length) vakken.set(s, r);
      else vakken.delete(s);
    }
  }
  for (let i = bewegers.length - 1; i >= 0; i--)
    if (bewegers[i].exp) {
      if (bewegers[i].mesh) scene.remove(bewegers[i].mesh);
      bewegers.splice(i, 1);
    }
  for (let i = kerkerGebieden.length - 1; i >= 0; i--)
    if (kerkerGebieden[i].exp) {
      scene.remove(kerkerGebieden[i].mesh);
      kerkerGebieden[i].mesh.geometry.dispose();
      kerkerGebieden.splice(i, 1);
    }
  for (const m of meshes || []) {
    scene.remove(m);
    m.geometry.dispose();
  }
}
export function doosToe(b) {
  b.aan = b.aan ?? true;
  if (zeeFilter && !b.los && inZee((b.minX + b.maxX) / 2, (b.minZ + b.maxZ) / 2)) return b;
  if (vanger) b.exp = true;
  if (b.los) bewegers.push(b);
  else inVakken(b.minX, b.maxX, b.minZ, b.maxZ, b);
  return b;
}
export function rondToe(x, z, r, top, plat = true) {
  if (zeeFilter && inZee(x, z)) return;
  inVakken(x - r, x + r, z - r, z + r, { rond: true, aan: true, x, z, r, top, plat, exp: !!vanger });
} // plat = je kunt erbovenop staan
const gezien = new Set();
function elkDing(x, z, r, f) {
  gezien.clear();
  for (let i = Math.floor((x - r) / VAK); i <= Math.floor((x + r) / VAK); i++)
    for (let j = Math.floor((z - r) / VAK); j <= Math.floor((z + r) / VAK); j++) {
      const l = vakken.get(vakSleutel(i, j));
      if (!l) continue;
      for (const d of l) {
        if (gezien.has(d)) continue;
        gezien.add(d);
        if (f(d)) return true;
      }
    }
  for (const d of bewegers) if (d.aan && f(d)) return true;
  return false;
}
// hoogste vlak waar je op kunt staan, op of net boven je voeten (stap = hoe hoog je vanzelf opstapt)
export function grond(x, z, y, stap = 0.6, r = 0.3, opRond = false) {
  let g = hoogte(x, z),
    op = null;
  elkDing(x, z, r, d => {
    if (d.rond) {
      if (opRond && d.plat && d.top <= y + stap && d.top > g && Math.hypot(x - d.x, z - d.z) < d.r + r * 0.5) {
        g = d.top;
        op = d;
      }
      return;
    } // de speler kan ook bovenop een rots, stronk of stam staan (en valt er dus niet doorheen)
    if (!d.aan || d.geest) return;
    if (!d.muur && x > d.minX - r && x < d.maxX + r && z > d.minZ - r && z < d.maxZ + r && d.maxY <= y + stap && d.maxY > g) {
      g = d.maxY;
      op = d;
    }
  });
  return { y: g, doos: op };
}
// botst een staande cilinder (voeten op y) met iets?
export function botst(x, z, y, r = 0.45, hoog = 1.8, stap = 0.6) {
  let raak = null;
  elkDing(x, z, r, d => {
    if (!d.aan || d.geest) return;
    if (d.rond) {
      if (y < d.top && Math.hypot(x - d.x, z - d.z) < r + d.r) {
        raak = d;
        return true;
      }
      return;
    }
    if ((!d.muur && y + stap >= d.maxY) || y + hoog <= d.minY) return;
    const nx = klem(x, d.minX, d.maxX),
      nz = klem(z, d.minZ, d.maxZ);
    if ((x - nx) ** 2 + (z - nz) ** 2 < r * r) {
      raak = d;
      return true;
    }
  });
  return raak;
}
// alleen muren en blokken (vijanden lopen wel tussen bomen door)
export function botstMuur(x, z, y, r = 0.45, hoog = 1.8, stap = 0.9) {
  let raak = null;
  elkDing(x, z, r, d => {
    if (!d.aan || d.geest || d.rond) return;
    if ((!d.muur && y + stap >= d.maxY) || y + hoog <= d.minY) return;
    const nx = klem(x, d.minX, d.maxX),
      nz = klem(z, d.minZ, d.maxZ);
    if ((x - nx) ** 2 + (z - nz) ** 2 < r * r) {
      raak = d;
      return true;
    }
  });
  return raak;
}
// kun je van a naar b kijken zonder dat er een muur tussen zit?
export function zichtlijn(ax, ay, az, bx, by, bz) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.6); // fijn genoeg om ook een zuil te merken
  for (let i = 1; i < n; i++) {
    const u = i / n;
    if (puntVast(ax + (bx - ax) * u, ay + (by - ay) * u, az + (bz - az) * u)) return false;
  }
  return true;
}
// hoofd stoten: laagste onderkant boven je
export function plafond(x, z, y, hoog = 1.9) {
  let p = Infinity;
  elkDing(x, z, 0.3, d => {
    if (d.rond || !d.aan) return;
    if (x > d.minX && x < d.maxX && z > d.minZ && z < d.maxZ && d.minY >= y + hoog - 0.4 && d.minY < p) p = d.minY;
  });
  return p;
}
// raakt een punt (pijl, toverbal) de grond of een muur?
// minR: ronde dingen die dunner zijn tellen niet mee (de camera hoeft niet opzij voor een lantaarnpaal of een hekpaaltje)
// Staat hier iets in de weg? En zo ja: waar is de dichtstbijzijnde plek op dezelfde hoogte waar het wel past?
// Regel van het spel: niets verschijnt ooit in een muur, zuil of blok, en alles wat je moet pakken ligt op een plek waar je bij kunt.
export const zitVast = (x, z, y, r = 0.45, hoog = 1.6) =>
  !!(botst(x, z, y + 0.25, r, hoog, 0.3) || botstMuur(x, z, y + 0.25, r, hoog, 0.3));
export function vrijePlek(x, z, y, r = 0.45, hoog = 1.6, ver = 12) {
  if (!zitVast(x, z, y, r, hoog)) return [x, z];
  for (let d = 1; d <= ver; d += 1)
    for (let a = 0; a < 12; a++) {
      const h = (a / 12) * Math.PI * 2 + d * 0.4,
        px = x + Math.sin(h) * d,
        pz = z + Math.cos(h) * d;
      if (!zitVast(px, pz, y, r, hoog) && Math.abs(grond(px, pz, y + 1.2, 1.5).y - y) < 0.5) return [px, pz];
    }
  return null;
}
export function puntVast(x, y, z, minR = 0) {
  if (y < hoogte(x, z)) return true;
  let raak = false;
  elkDing(x, z, 0.1, d => {
    if (d.rond) {
      if (d.r >= minR && y < d.top && Math.hypot(x - d.x, z - d.z) < d.r) return (raak = true);
      return;
    }
    if (d.aan && !d.geest && !d.hek && x > d.minX && x < d.maxX && z > d.minZ && z < d.maxZ && y > d.minY && y < d.maxY)
      return (raak = true);
  });
  return raak;
}
