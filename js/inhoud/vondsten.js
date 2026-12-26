// Wat er op een bonusplek in een kamer ligt. Eén regel per vondst, van boven naar beneden: de eerste die lukt wordt het.
//   wat    een soort uit rapers.js
//   kans   hoe vaak hij lukt als hij aan de beurt is (de laatste heeft 1)
//   mag()  mag: nu niet, dan de volgende
export const VONDSTEN = [
  { wat: 'goud', kans: 0.5 },
  { wat: 'stof', kans: 1 },
];
// u is één vast toevalsgetal van de kerker. Precies één, want dan blijft de rest van de kerker voor iedereen hetzelfde,
// ook als een vondst bij jou niet mag en bij een ander wel
export function kiesVondst(u) {
  for (const { wat, kans, mag } of VONDSTEN) {
    if (u >= kans) u = (u - kans) / (1 - kans);
    else if (!mag || mag()) return wat;
    else u /= kans;
  }
  return VONDSTEN.at(-1).wat;
}
