// Spelstanden op de eigen server: dezelfde voortgang op de pc en de iPad. Alles blijft ook gewoon in de browser staan,
// de server is de gedeelde kopie. De nieuwste stand wint (S.bewaard is het moment van bewaren).
import { stuur } from './basis.js';
import { slot, lokaleStand, zetLokaleStand, lokaleSlots, zetNaBewaar } from './staat.js';
import { serverAdres, zoekServer, heeftServer } from './botto/praten.js';

let laatst = 0,
  wacht = null,
  bezig = false,
  status = 'onbekend';
export const wolkStatus = () => (!heeftServer() ? 'alleen op dit apparaat' : status);
async function stuurOp(S, naam) {
  const basis = serverAdres('saves');
  if (!basis || bezig) return;
  bezig = true;
  try {
    const r = await fetch(basis + '/' + naam, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(S),
        keepalive: true,
        signal: AbortSignal.timeout(8000),
      }),
      d = await r.json();
    status = d.ok ? 'bewaard op de server' : 'de server heeft een nieuwere stand';
    laatst = Date.now();
    if (!d.ok) stuur('wolkNieuwer', naam);
  } catch {
    status = 'server niet bereikbaar';
  }
  bezig = false;
}
// na elke keer bewaren: hooguit eens per 20 tellen naar de server, en altijd de laatste stand
zetNaBewaar((S, naam) => {
  if (!heeftServer()) return;
  const over = 20000 - (Date.now() - laatst);
  clearTimeout(wacht);
  if (over <= 0) stuurOp(S, naam);
  else wacht = setTimeout(() => stuurOp(S, naam), over);
});
export const nuOpsturen = (S, naam) => {
  clearTimeout(wacht);
  return stuurOp(S, naam);
};
// alle standen: van de server en van dit apparaat, met per stand waar de nieuwste staat
export async function alleStanden() {
  const uit = {};
  for (const n of lokaleSlots()) {
    const d = lokaleStand(n);
    if (d && d.v === 2)
      uit[n] = {
        slot: n,
        naam: d.naam,
        level: d.level,
        klasse: d.klasse,
        speeltijd: d.speeltijd,
        scherven: d.scherven,
        lokaal: d.bewaard || 1,
      };
  }
  const basis = serverAdres('saves');
  if (basis)
    try {
      const r = await fetch(basis, { signal: AbortSignal.timeout(5000) }),
        d = await r.json();
      for (const s of d.saves || []) {
        const o = (uit[s.slot] ||= { slot: s.slot });
        o.server = s.bewaard || 1;
        if (!o.lokaal || o.server > o.lokaal)
          Object.assign(o, { naam: s.naam, level: s.level, klasse: s.klasse, speeltijd: s.speeltijd, scherven: s.scherven });
      }
    } catch {}
  return Object.values(uit).sort((a, b) => Math.max(b.lokaal || 0, b.server || 0) - Math.max(a.lokaal || 0, a.server || 0));
}
// de nieuwste versie van een stand naar dit apparaat halen (als de server er een heeft die nieuwer is)
export async function haalNieuwste(naam) {
  const basis = serverAdres('saves');
  if (!basis) return false;
  try {
    const r = await fetch(basis + '/' + naam, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return false;
    const d = await r.json(),
      l = lokaleStand(naam);
    if (d && d.v === 2 && (!l || (d.bewaard || 0) > (l.bewaard || 0))) {
      zetLokaleStand(naam, d);
      return true;
    }
  } catch {}
  return false;
}
export async function wisOpServer(naam) {
  const basis = serverAdres('saves');
  if (basis)
    try {
      await fetch(basis + '/' + naam + '/wis', { method: 'POST', signal: AbortSignal.timeout(5000) });
    } catch {}
}
// bij het opstarten: de server zoeken en de huidige stand verversen als er een nieuwere is (hooguit een paar tellen wachten)
export async function wolkStart() {
  try {
    await Promise.race([zoekServer().then(() => heeftServer() && haalNieuwste(slot)), new Promise(r => setTimeout(r, 4000))]);
  } catch {}
}
