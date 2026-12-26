// Onderdelen: stukken van het spel die je eruit kunt halen. Elk onderdeel is een eigen map met een index.js. Die zet zijn blokken in de lijsten
// van het spel en luistert naar berichten. Het spel zelf weet niet dat het bestaat, dus staat het uit, dan wordt de map niet eens geladen.
//   naam, uitleg   voor bij Instellingen;  aan: staat het aan als je niets kiest?
//   laad()         haalt de map op
// Een onderdeel voorgoed weghalen: gooi zijn map weg en haal hier zijn regel weg.
import { instel, bewaarInstel } from './staat.js';

export const ONDERDELEN = {
  botto: {
    naam: 'Botto gaat mee',
    uitleg: 'uit: je speelt alleen. Wat hij geleerd heeft blijft bewaard',
    aan: true,
    laad: () => import('./botto/index.js'),
  },
};
// ?zonder=botto in het adres zet een onderdeel uit om te testen
const zonder = (new URLSearchParams(location.search).get('zonder') || '').split(',');
export const staatAan = id => !zonder.includes(id) && (instel.onderdelen?.[id] ?? ONDERDELEN[id].aan);
// wisselen telt pas als het spel opnieuw geladen is
export function zetOnderdeel(id, aan) {
  instel.onderdelen = { ...instel.onderdelen, [id]: aan };
  bewaarInstel();
}
export async function laadOnderdelen() {
  for (const [id, { naam, laad }] of Object.entries(ONDERDELEN))
    if (staatAan(id))
      try {
        await laad();
      } catch (e) {
        console.error(`Onderdeel '${naam}' laadt niet, het spel gaat zonder verder`, e);
      }
}
