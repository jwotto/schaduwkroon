// Alle geluidjes. Alleen WebAudio, alles gesynthetiseerd (geen audiobestanden).
//
//   startGeluid()                    na de eerste klik/toets: maakt de AudioContext (mag vaker, doet dan alleen resume)
//   sfx(naam, { vol, toon, pan })    vol = 1, toon = halve tonen omhoog/omlaag, pan = -1..1
//   zetVolume({ geluid })            0..1, 0 = uit
//   SFX_NAMEN                        alle geldige namen
//
// Er zit bewust GEEN muziek in de game (de speler zet zelf muziek aan). Daarom zijn de geluidjes kort en droog
// gehouden: geen lange galm, geen lage dreun (alles gaat door een hoogdoorlaatfilter), zodat ze prettig over
// andermans muziek heen klinken.
//
// Licht voor telefoons: hooguit 12 stemmen tegelijk, elke stem ruimt zichzelf op, de ruis wordt één keer gemaakt en
// er loopt geen timer. Safari: webkitAudioContext, geen AudioWorklet, StereoPanner met een terugvaloptie.
// De geluidjes zelf staan in js/inhoud/geluiden/, de klankmotor in js/geluid/klank.js.
import { SFX } from './inhoud/geluiden/index.js';
import { speel } from './geluid/klank.js';

export { startGeluid, zetVolume } from './geluid/klank.js';
export const SFX_NAMEN = Object.keys(SFX);
export const sfxDuur = naam => SFX[naam]?.[0] || 0;

const gewaarschuwd = new Set();
export function sfx(naam, opties) {
  if (Object.hasOwn(SFX, naam)) return speel(naam, SFX[naam], opties);
  if (gewaarschuwd.has(naam)) return;
  gewaarschuwd.add(naam);
  console.warn('geluid.js: onbekend geluidje "' + naam + '"');
}
