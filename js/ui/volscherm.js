// Volledig scherm aan en uit, voor de knop bovenin (telefoon en iPad) en die in de instellingen.
import { stuur } from '../basis.js';

const wortel = document.documentElement,
  isVol = () => document.fullscreenElement || document.webkitFullscreenElement;
// vanaf het beginscherm geopend: dan is het al volledig scherm en is een knop niet nodig
export const alsApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const kanNiet = () => stuur('melding', 'Kan hier niet. Kies Deel en dan Zet op beginscherm, dan speel je volledig scherm.');

export async function wisselVol() {
  if (isVol()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  const vraag = wortel.requestFullscreen || wortel.webkitRequestFullscreen; // oudere iPads kennen alleen de tweede
  if (!vraag) return kanNiet();
  try {
    await vraag.call(wortel);
  } catch {
    kanNiet();
  }
}
