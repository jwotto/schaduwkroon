// De soorten aanvallen die een monster kan hebben, met hun gewone waarden. Wat je meegeeft gaat voor.
//   cd = seconden tussen twee keer, bereik = [van, tot] in meters, wind = waarschuwing vooraf, f = keer de gewone schade, r = straal
// Wat er bij elk soort gebeurt staat in js/vijanden.js (begin).

// ------------------------------------------------------------------ vijanden
// hp/dmg = factor, snel = m/s, r = straal, hoog = hoogte (voor kopschoten), aanvallen: zie gevecht.js
// aanval: { t: soort, cd, bereik: [min, max], ... }
export const mep = (o = {}) => ({ t: 'mep', cd: 1.9, bereik: [0, 2.6], wind: 0.55, r: 2.3, ...o });
export const sprong = (o = {}) => ({ t: 'sprong', cd: 6, bereik: [5, 13], wind: 0.7, r: 2.6, f: 1.3, ...o });
export const storm = (o = {}) => ({ t: 'storm', cd: 7, bereik: [6, 16], wind: 0.85, lang: 15, breed: 2.6, f: 1.5, ...o });
export const schot = (o = {}) => ({ t: 'schot', cd: 2.6, bereik: [5, 22], wind: 0.6, snel: 17, f: 0.8, ...o });
export const bom = (o = {}) => ({ t: 'bom', cd: 5, bereik: [5, 20], wind: 0.5, r: 3, vlucht: 1.2, f: 1.1, ...o });
export const cirkel = (o = {}) => ({ t: 'cirkel', cd: 6, bereik: [0, 22], wind: 1.15, r: 3.2, n: 1, f: 1.2, ...o });
export const golf = (o = {}) => ({ t: 'golf', cd: 9, bereik: [0, 14], wind: 0.9, max: 15, f: 1.2, ...o });
export const kegel = (o = {}) => ({
  t: 'kegel',
  cd: 8,
  bereik: [0, 13],
  wind: 1.0,
  lang: 13,
  hoek: 0.5,
  duur: 1.4,
  f: 0.5,
  ...o,
});
export const roep = (o = {}) => ({ t: 'roep', cd: 18, bereik: [0, 30], wind: 1, n: 2, ...o });
