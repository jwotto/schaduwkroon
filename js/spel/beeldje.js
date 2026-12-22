// Eén beeldje van het spel: alles hierboven in de goede volgorde.

import { werkDeeltjes } from './effecten.js';
import { werkGevaren } from './gevaar.js';
import { werkProjectielen } from './projectielen.js';
import { werkRichten } from './richten.js';
import { werkSpeler } from './lopen.js';
import { werkCamera } from './camera.js';

export function werkSpel(dt) {
  werkSpeler(dt);
  werkCamera(dt);
  werkRichten();
  werkProjectielen(dt);
  werkGevaren(dt);
  werkDeeltjes(dt);
}
export function werkEffecten(dt) {
  werkDeeltjes(dt);
}
