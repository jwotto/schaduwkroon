// Alle voorwerpen die in een kerkerkamer kunnen staan. Eén blok per voorwerp:
//   zet(k, i, j, ...)  zet het neer in kamer k op tegel (i, j). Een kamer roept dat aan als k.naam(i, j, ...).
//                      Gebruik voegDing({...}) voor iets wat je met de actieknop gebruikt: plaatje (zie buitplaatjes.js), tekst, r (afstand), als (mag het nu?) en doe.
//   werk(o, dt, t)     mag, voor iets wat elk beeldje iets doet (stekels, een zaag, lava). o is wat zet teruggeeft.
// In een kamer weet je: k.y (de vloer), k.p(i, j) (het midden van een tegel), k.w en k.h (tegels), k.c (toeval, wereld en missie), k.voor (looprichting).
//   plaatjes           mag: eigen tekeningen, { naam: ({ g, vorm, deel, lijn, veel, om, kl, kl2 }) => ... } op een vlak van 128 bij 128 (zie buitplaatjes.js).
//                      Je gebruikt ze met plaatje: 'naam' in voegDing.
import { tekenErbij } from '../../buitplaatjes.js';
import { E } from '../../expeditie/stand.js';
import { DOORGANGEN } from './doorgangen.js';
import { AANBOD } from './aanbod.js';
import { BUIT } from './buit.js';
import { DOELDINGEN } from './doeldingen.js';
import { SCHOLLEN } from './schollen.js';
import { SLOTGEVECHT } from './slotgevecht.js';
import { KAMERDELEN } from './kamerdelen.js';

export const VOORWERPEN = { ...DOORGANGEN, ...AANBOD, ...BUIT, ...DOELDINGEN, ...KAMERDELEN, ...SCHOLLEN, ...SLOTGEVECHT };
for (const { plaatjes } of Object.values(VOORWERPEN)) if (plaatjes) tekenErbij(plaatjes);
// k.pot(...), k.kist(...) enzovoort voor een kamer in aanbouw
export function zettersVoor(kamer) {
  const uit = {};
  for (const [soort, v] of Object.entries(VOORWERPEN))
    uit[soort] = (...a) => {
      const o = v.zet(kamer(), ...a);
      if (o && v.werk) E.werkers.push([soort, o]);
      return o;
    };
  return uit;
}
