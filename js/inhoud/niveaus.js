// Hoe alles meegroeit met je level: ervaring, en het leven en de schade van monsters.

export const MAX_LEVEL = 9999; // geen hoogste level meer
export const xpNodig = L => Math.round((13 + 2.3 * L) * (12 + 5 * L));
export const xpVijand = L => 12 + 5 * L;
export const xpQuest = L => 8 * (12 + 5 * L);
// monsters groeien mee met wat jij leert: in het begin gewoon, tot level 30 (dan is je skilltree vol) steeds iets sterker
const groei = (L, tot) => 1 + (tot - 1) * Math.min(1, (L - 1) / 29);
export const vijandLeven = L => (60 + 50 * L + 1.2 * L * L) * 2.5 * groei(L, 2.35);
export const vijandSchade = L => (6 + 4.6 * L) * 1.55 * groei(L, 2.95); // vijanden slaan hard: ontwijken, verdedigen of neergaan
