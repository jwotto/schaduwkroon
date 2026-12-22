// Praten met Botto: zijn server, de korte bevelen en wat hij dan doet.

import { kies, stuur, op } from '../basis.js';
import { G, S, uitTas, instel } from '../staat.js';
import { B } from '../maat.js';
import { getal } from '../spel/effecten.js';
import { gevechtsDoel, bottoGenees, bottoSchild, bottoMerk, bottoOpstaan } from '../botto.js';
import { zeg, hintNu, staatNu, gok } from './zeggen.js';

// ---- echt praten via de eigen server (een taalmodel). Is die er niet, dan antwoordt Botto met vaste zinnen.
let api = null,
  apiGetest = false;
const geschiedenis = [];
export async function zoekServer() {
  const kandidaten = [location.origin + '/api/botto'];
  if (instel.bottoUrl) kandidaten.unshift(instel.bottoUrl.replace(/\/+$/, '') + '/api/botto');
  for (const k of kandidaten) {
    try {
      const r = await fetch(k + '/ping', { signal: AbortSignal.timeout(3500) });
      if (r.ok && (await r.json()).ok) {
        api = k;
        break;
      }
    } catch {
      /* volgende */
    }
  }
  apiGetest = true;
  stuur('bottoServer', !!api);
  return !!api;
}
export const heeftServer = () => !!api;
export const serverAdres = wat => (api ? api.replace(/botto$/, wat) : null);
async function vraag(bericht, soort) {
  if (!api) return null;
  try {
    const r = await fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bericht, soort, geschiedenis: geschiedenis.slice(-10), staat: staatNu ? staatNu() : {} }),
      signal: AbortSignal.timeout(26000),
    });
    const j = await r.json();
    return j.fout ? null : j;
  } catch {
    return null;
  }
}
let laatsteOpmerking = -99;
op('bottoOpmerking', async (gebeurtenis, reserve) => {
  if (api && G.tijd - laatsteOpmerking > 40) {
    laatsteOpmerking = G.tijd;
    const j = await vraag(gebeurtenis, 'opmerking');
    if (j && j.tekst) {
      zeg(j.tekst, true);
      geschiedenis.push({ wie: 'botto', tekst: j.tekst });
      return;
    }
  }
  zeg(kies(reserve));
});
export async function praat(tekst) {
  zeiJan(tekst);
  const cmd = snelCommando(tekst);
  if (cmd) return voerUit(cmd);
  let j = await vraag(tekst, 'praat');
  if (!j) j = vast(tekst);
  if (j.tekst) {
    zeg(j.tekst, true);
    geschiedenis.push({ wie: 'botto', tekst: j.tekst });
  }
  if (j.actie) doe(j.actie);
}
// korte opdrachten voert Botto meteen uit, zonder eerst na te denken (belangrijk midden in een gevecht)
const SNEL = [
  [/genees|heal|pleister|lap me op|help me/, 'genees', ['Komt eraan!', 'Even opladen!']],
  [/schild/, 'schild', ['Schild erop.', 'Krachtveld aan!']],
  [/markeer|merk die|die daar/, 'markeer', ['Die daar!', 'Ik zie hem.']],
  [/blijf|wacht hier|sta stil/, 'blijf', ['Ik blijf hier staan.']],
  [/volg|kom mee|kom hier|kom terug|kom maar/, 'volg', ['Ik kom!', 'Ik loop weer mee.']],
];
export function snelCommando(t) {
  const s = (t || '').toLowerCase();
  if (!s || s.split(/\s+/).length > 7) return null;
  for (const [re, actie, zinnen] of SNEL) if (re.test(s)) return [actie, kies(zinnen)];
  return null;
}
export function voerUit(cmd) {
  doe(cmd[0]);
  zeg(cmd[1]);
  geschiedenis.push({ wie: 'botto', tekst: cmd[1] });
}
export function zeiJan(tekst) {
  geschiedenis.push({ wie: 'jan', tekst });
  stuur('chat', 'jan', tekst);
}
// zonder server: een paar woorden herkennen
function vast(t) {
  const s = t.toLowerCase(),
    h = hintNu && hintNu();
  if (/genees|heal|help|pleister|leven/.test(s)) return { tekst: 'Komt eraan!', actie: 'genees' };
  if (/schild/.test(s)) return { tekst: 'Schild erop.', actie: 'schild' };
  if (/blijf|wacht|stop/.test(s)) return { tekst: 'Ik blijf hier staan.', actie: 'blijf' };
  if (/volg|kom|mee/.test(s)) return { tekst: 'Ik loop weer met je mee.', actie: 'volg' };
  if (/waar|heen|weg|wat nu|doen|quest|hint|tip/.test(s))
    return {
      tekst: h
        ? gok(h)
        : 'Geen idee eigenlijk. Zie je ergens iemand met een uitroepteken boven zijn hoofd? Daar zou ik beginnen.',
      actie: 'wijs_de_weg',
    };
  if (/dans/.test(s)) return { tekst: 'Zet je schrap.', actie: 'dans' };
  if (/markeer|merk|doelwit/.test(s)) return { tekst: 'Die daar!', actie: 'markeer' };
  if (/vecht|aanval|val aan/.test(s)) return { tekst: 'Ik ga er vol in.', actie: 'vechtstand' };
  if (/rustig|voorzichtig|verdedig/.test(s)) return { tekst: 'Ik let extra op je leven.', actie: 'geneesstand' };
  if (/hoi|hallo|hey|hee/.test(s)) return { tekst: 'Hoi Jantje! Snap jij al hoe we hier terecht zijn gekomen? Ik ook niet.' };
  if (/dank|bedankt|top|goed zo|lekker/.test(s)) return { tekst: 'Graag gedaan. Ik doe ook maar wat.' };
  return {
    tekst: kies([
      'Mijn verbinding met de grote denkmachine is er even niet, dus ik hou het simpel. Vraag me de weg, of zeg: genees, schild, blijf, volg, markeer of dans.',
      'Daar moet ik over nadenken. Dat lukt alleen als de server thuis aan staat.',
      'Hm. Zeg het nog eens met andere woorden?',
    ]),
  };
}
export function doe(actie) {
  const b = G.botto,
    sp = G.speler;
  if (!b) return;
  if (actie === 'volg') {
    S.bottoVolg = true;
    b.blijfPos = null;
  } else if (actie === 'blijf') {
    S.bottoVolg = false;
    b.blijfPos = b.pos.clone();
  } else if (B().klasse !== 'priester' && (actie === 'genees' || actie === 'schild'))
    zeg('Genezen? Dat kan ik nog niet. Ik ben maar een hulpje. Voorlopig.');
  else if (actie === 'genees') {
    if (!bottoGenees(b.cd.genees < 3)) getal(b.pos, 'nog even...', 'mis');
  } else if (actie === 'schild') {
    if (!bottoSchild()) getal(b.pos, 'nog even...', 'mis');
  } else if (actie === 'geneesstand') S.bottoStand = 'genees';
  else if (actie === 'vechtstand') S.bottoStand = 'vecht';
  else if (actie === 'val_aan' || actie === 'markeer') {
    const v = G.richt.vijand || gevechtsDoel();
    if (v) bottoMerk(v);
  } else if (actie === 'dans') {
    b.dans = 4;
  } else if (actie === 'wijs_de_weg') {
    b.wijs = 3;
    stuur('wijs');
  }
  stuur('bottoStand');
}
export function wisselStand() {
  S.bottoStand = { gewoon: 'vecht', vecht: 'genees', genees: 'gewoon' }[S.bottoStand] || 'gewoon';
  zeg({ gewoon: 'Ik doe van alles een beetje.', vecht: 'Ik ga er vol in!', genees: 'Ik let extra op je leven.' }[S.bottoStand]);
  stuur('bottoStand');
}
export function wisselVolg() {
  doe(S.bottoVolg ? 'blijf' : 'volg');
  zeg(S.bottoVolg ? 'Ik loop weer met je mee.' : 'Ik blijf hier staan.');
}
export function geefBanaan() {
  const it = S.tas.find(t => t.spul === 'banaan');
  if (!it) return false;
  uitTas(it);
  bottoOpstaan();
  zeg('Een banaan! Daar krijg ik energie van.');
  return true;
}
