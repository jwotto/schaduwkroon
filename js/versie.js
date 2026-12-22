// Het spel ververst zichzelf bij een nieuwe versie. gestart() zegt of er al gespeeld wordt.
import { banier } from './ui/meldingen.js';
import { schermOpen, typt } from './ui/scherm.js';
import { G, S, bewaar } from './staat.js';
const $ = id => document.getElementById(id);
// versie.txt verandert bij elke commit. Staat er een nieuwe, dan bewaart het spel en laadt het opnieuw, maar nooit midden in een gevecht of kerker.
let versie = null,
  nieuweVersie = false,
  versieGemeld = false;
async function kijkVersie() {
  try {
    const r = await fetch('versie.txt?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const v = (await r.text()).trim();
    if (versie === null) versie = v;
    else if (v && v !== versie) nieuweVersie = true;
  } catch {}
}
export function volgVersie(gestart) {
  kijkVersie();
  setInterval(kijkVersie, 45000);
  setInterval(() => {
    if (!nieuweVersie) return;
    if (!gestart()) return location.reload();
    const sp = G.speler,
      rustig =
        !sp.dood &&
        !G.kerker &&
        !S.run &&
        sp.gevecht <= 0 &&
        !G.baas &&
        $('dialoog').classList.contains('verborgen') &&
        !schermOpen() &&
        !typt(); // nooit verversen terwijl er een scherm openstaat (zoals de uitslag na een expeditie)
    if (!versieGemeld) {
      versieGemeld = true;
      banier(
        'NIEUWE VERSIE',
        rustig ? 'Het spel ververst zo vanzelf. Je voortgang is bewaard.' : 'Het spel ververst zodra het rustig is.',
        4,
      );
    }
    if (rustig && (versieGemeld === true ? (versieGemeld = Date.now()) : Date.now() - versieGemeld > 4500)) {
      S.pos = [sp.veilig.x, sp.veilig.y, sp.veilig.z];
      bewaar();
      try {
        sessionStorage.setItem('schaduwkroon-verder', '1');
      } catch {}
      location.reload();
    }
  }, 1000);
}
