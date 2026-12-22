// Het kruispunt: de kamer erna staat er nog niet. Pas als je kiest wordt hij gebouwd en komt hij omhoog.

import { op } from '../basis.js';
import { zetVanger } from '../wereld/botsing.js';
import { keuzeKamer } from '../inhoud/keuzes.js';
import { bouwKamer } from './kamer.js';
import { ontklem } from './vrijleggen.js';
import { TG, U } from './tegels.js';
import { E } from './stand.js';

// houdt de plek vrij in de lijst met kamers, zodat het kaartje en de volgorde kloppen
export function wachtKamer(deel, nr) {
  const { def, fr, y } = deel,
    p = (i, j) => fr.m(U(i), U(j)),
    { minX, maxX, minZ, maxZ } = fr;
  E.kamers[nr] = {
    nr,
    deel,
    def,
    fr,
    y,
    minX,
    maxX,
    minZ,
    maxZ,
    p,
    w: def.w,
    h: def.h,
    type: 'keuze',
    soort: 'keuze',
    midden: p((def.w - 1) / 2, (def.h - 1) / 2),
    begin: p(2, def.rIn),
    voor: [1, 0],
    binnen: (x, z, marge = TG) => x > minX + marge && x < maxX - marge && z > minZ + marge && z < maxZ - marge,
    schoon: false,
    wacht: [],
    vijanden: [],
    deuren: [],
  };
}
// bouwt de gekozen kamer (id uit KEUZES). Al gekozen? Dan gebeurt er niets
export function kiesKamer(nr, id = E.c.keuzes[0]) {
  const { deel } = E.kamers[nr];
  if (!deel) return;
  zetVanger(E.meshes);
  bouwKamer(E.c, { ...deel, soort: 'keuze_' + id, def: keuzeKamer(E.c, id) }, nr, false);
  zetVanger(null);
  ontklem();
  E.kamers[nr].keuze = id;
}
op('kiesKamer', kiesKamer);
