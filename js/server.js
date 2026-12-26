// De eigen server thuis: spelstanden delen (wolk.js) en echt praten met Botto. Zonder server werkt alles ook.
import { stuur } from './basis.js';
import { instel } from './staat.js';

let api = null; // het adres tot en met /api/, of null
export async function zoekServer() {
  const kandidaten = [location.origin + '/api/'];
  if (instel.bottoUrl) kandidaten.unshift(instel.bottoUrl.replace(/\/+$/, '') + '/api/');
  for (const k of kandidaten) {
    try {
      const r = await fetch(k + 'botto/ping', { signal: AbortSignal.timeout(3500) });
      if (r.ok && (await r.json()).ok) {
        api = k;
        break;
      }
    } catch {
      /* volgende */
    }
  }
  stuur('server', !!api);
  return !!api;
}
export const heeftServer = () => !!api;
export const serverAdres = wat => (api ? api + wat : null);
