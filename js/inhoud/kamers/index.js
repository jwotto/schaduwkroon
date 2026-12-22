// Kamers: de bouwstenen van een kerker. Elke kamer is beschreven in haar eigen maten: i loopt mee met de looprichting (de ingang zit
// op i = 0), j loopt dwars. De kerkerbouwer (expeditie/bouw.js) zet een kamer in elke richting neer, dus een kamer weet zelf niet of ze naar
// het oosten, noorden of zuiden ligt. Daarom gaat alles via de hulpjes van k (k.plat, k.blok, k.vijand, ...), nooit via wereldmaten.
//
// Een kamer geeft: w, h (tegels, met rand), rIn (rij van de ingang, -1 = geen), en de uitgang: rOut (rij in de overkant), of
// uit: 'links' of 'rechts' met cOut (kolom in een zijwand). uitY = hoe hoog de uitgang ligt, inY = hoe diep de kamer onder haar ingang ligt.
// teken(i, j) geeft de plattegrond ('.' vloer, '#' muur, ' ' afgrond, '^' lava), hoek = hoe groot de afgeschuinde hoeken zijn,
// open = geen muren (de rand is een afgrond), bouw(k) zet alles neer.

//
// Eén blok per kamer:
//   maak(c)  geeft de kamer hierboven. c = { r, ri, rr, rk (toeval), W (wereld), kl (kleuren van het thema), m (missie), gevaar }
//   kans     hoe vaak een platformkamer of gang gekozen wordt, vergeleken met de andere: een getal, of een functie van de missie.
//            Zonder kans kiest expeditie/plan.js de kamer op een vaste plek (start, rust, schat, eind).
import { GEVECHT } from './gevecht.js';
import { SPRINGEN } from './springen.js';
import { BEWEGEND } from './bewegend.js';
import { RUSTIG } from './rustig.js';
import { EIND } from './eind.js';

export { GANGEN } from './gangen.js';
export const KAMERS = { ...RUSTIG, ...GEVECHT, ...SPRINGEN, ...BEWEGEND, ...EIND };
