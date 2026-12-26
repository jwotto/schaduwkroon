// Wat Botto kan wensen op een expeditie: [tekst(n), hoe vaak, wat hij erbij zegt]. Tellen gaat met telWens(id) in js/maat.js.

// ------------------------------------------------------------------ wensen: elke expeditie wil Botto iets
export const WENSEN = {
  krat: [n => `Maak ${n} kratten of kisten open`, 2, 'Ik wil weten wat erin zit. Altijd.'],
  salto: [n => `Doe ${n} salto's`, 12, 'Gewoon omdat het kan.'],
  heel: [() => 'Ruim een gevechtskamer op zonder geraakt te worden', 1, 'Ik geloof in je. Half.'],
  snel: [n => `Klaar binnen ${n} minuten`, 0, 'Ik moet om zes uur thuis zijn.'],
};
