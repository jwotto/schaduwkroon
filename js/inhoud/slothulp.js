// Wie er helpt in het laatste gevecht. Iedereen die je hebt bevrijd staat langs de kant en doet om de beurt iets. Eén blok per bewoner (id uit bewoners.js):
//   roep     wat hij roept
//   doe(k)   wat er gebeurt. k = het gereedschap van spel/schade.js (genees, buff, schadeVijand, stoot, ring, zuil, sp, st ...), en baas (de beer)
// Wie hier niet staat juicht alleen mee.
import { K } from '../basis.js';

const gooi = (f, kl) => k => {
  if (!k.baas) return;
  k.schadeVijand(k.baas, k.st.aanval * f, { vast: true, makker: true });
  k.stoot(k.baas.pos.clone().setY(k.baas.pos.y + 2.5), 18, [kl, K.CREAM], 6, 6);
};
const heel = deel => k => {
  k.genees(k.st.maxLeven * deel);
  k.zuil(k.sp.pos, 1.3, 4, K.MINT, 0.5);
};
export const SLOTHULP = {
  jaimy: { roep: 'Hamer! Vang! O, niet jij. Hij.', doe: gooi(3, 0x8d93a6) },
  trainer: { roep: 'Diep ademhalen. En nu slaan.', doe: k => k.buff('haast', 6, 0.25) },
  wachter: { roep: 'Halt! In naam der wet!', doe: k => k.baas && (k.baas.traag = 4) },
  burgemeester: { roep: 'Ik verklaar dit gevecht voor geopend!', doe: k => k.buff('schade', 6, 0.2) },
  mees: { roep: 'Pak hem! Pak hem! Pak hem!', doe: gooi(1.5, K.ZON) },
  smid: { roep: 'Deze is nog heet!', doe: gooi(4, 0xff9a3c) },
  oma: { roep: 'Eerst een koekje, jongen.', doe: heel(0.25) },
  boer: { roep: 'Ik heb nog een pompoen over!', doe: gooi(3, 0xff9a3c) },
  mo1: { roep: 'Speciale prijs, alleen vandaag. Gratis!', doe: heel(0.15) },
  wilma: { roep: 'Soep! Kijk uit, gloeiend!', doe: heel(0.3) },
  borin: { roep: 'KNAL!', doe: gooi(5, K.KORAAL) },
  pimpel: { roep: 'Volgens mijn berekening doet dit pijn.', doe: gooi(3.5, 0x9a6bff) },
  zafira: { roep: 'Ik zag dit aankomen.', doe: k => k.buff('schade', 6, 0.25) },
  bard: { roep: 'Dit nummer heet Vrijdag!', doe: k => k.lawaai(3) },
  brom: { roep: 'Een rondje van het huis!', doe: heel(0.2) },
  hilde: { roep: 'VOOR BOTTOPIA!', doe: gooi(4.5, K.BLAUW) },
  vera: { roep: 'Alle hens aan dek!', doe: k => k.buff('taai', 6, 0.3) },
};
