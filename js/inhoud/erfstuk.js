// Het erfstuk: één wapen dat altijd met je meegroeit. Barend smeedt het, en je kunt het eindeloos verder laten smeden.
//   RANGEN     naam, kleuren en gloed vanaf een rang. De laatste blijft gelden
//   erfKost    wat de volgende rang kost
//   erfStats   hoe sterk het is, uitgerekend uit jouw level en de rang
export const RANGEN = [
  { vanaf: 1, naam: 'Opa zijn', kl: '#8d93a6', kl2: '#e8c66a', gloed: null },
  { vanaf: 3, naam: 'Gepoetst', kl: '#c9d2e3', kl2: '#ff5757', gloed: null },
  { vanaf: 6, naam: 'Gloeiend', kl: '#ff9a3c', kl2: '#fff069', gloed: '#ff9a3c' },
  { vanaf: 10, naam: 'Vorstelijk', kl: '#7ab4ff', kl2: '#fffefb', gloed: '#9fd8ff' },
  { vanaf: 15, naam: 'Onmogelijk', kl: '#d9b8ff', kl2: '#fff069', gloed: '#f9b3d5' },
  { vanaf: 25, naam: 'Vrijdags', kl: '#fff069', kl2: '#ff5757', gloed: '#fff069' },
];
export const rangVan = n => RANGEN.findLast(r => n >= r.vanaf);
export const erfKost = n => ({
  goud: Math.round(4000 * 1.16 ** n),
  ijzer: 60 + 15 * n,
  [n % 2 ? 'glas' : 'schaduwsteen']: 40 + 12 * n,
});
// ongeveer een episch wapen van jouw level, en elke rang 3% beter
export const erfStats = (level, n) => ({
  aanval: Math.round((3 * (level + 1) * 1.9 + 3) * (1 + 0.03 * (n - 1))),
  krit: Math.round((2 + Math.min(10, n * 0.4)) * 10) / 10,
});
