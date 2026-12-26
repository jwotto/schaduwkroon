// Uitleg voor de speler. Er komt niets vanzelf in beeld in het begin of bij een nieuwe kamer: dat stond precies voor de monsters (Jan, 24 december 2026).
// Wat blijft: de oefenkamer legt elk stuk uit, en een monster dat bijzonder reageert op jouw manier van vechten zegt één keer waarom.

import { REACTIES } from './inhoud/reacties.js';
import { op } from './basis.js';
import { S } from './staat.js';
import { banier } from './ui/meldingen.js';
import { knopNaam } from './invoer.js';

op('reactie', naam => {
  if (S.vlaggen['tip_r_' + naam]) return;
  S.vlaggen['tip_r_' + naam] = true;
  banier(REACTIES[naam].groot, REACTIES[naam].klein, 3.5);
});
op('uitleg', (groot, f) =>
  banier(
    groot,
    f(a => knopNaam(a) || '(geen knop)'),
    6,
  ),
);
