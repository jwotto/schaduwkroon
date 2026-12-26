// De ambachten, wat je erin leert, gewassen, vissen en recepten.

// ------------------------------------------------------------------ ambachten: hoe vaker je iets doet, hoe beter je erin wordt
export const AMBACHT = { boeren: 'Boeren', mijnen: 'Mijnen', vissen: 'Vissen', koken: 'Koken', smeden: 'Smeden' };
// op deze niveaus krijg je er echt iets bij
export const PERKS = {
  boeren: [
    [3, 'Gouden oogst: één op de vijf keer oogst je drie keer zoveel.'],
    [5, 'Groene vingers: alles groeit één expeditie sneller.'],
    [8, 'Reuzengroente: elke oogst geeft ook grondstoffen voor de markt.'],
  ],
  mijnen: [
    [3, 'Scherp oog: kans op een kristal in elke ader.'],
    [5, 'Dubbele slag: elke ader geeft twee keer.'],
    [8, 'Schatgraver: soms zit er een mantel of amulet in de rots.'],
  ],
  vissen: [
    [3, 'Dubbele haak: kans op twee vissen tegelijk.'],
    [5, 'Meer aas: vier worpen erbij per expeditie.'],
    [8, 'Schatvisser: soms haal je een kistje goud of een amulet boven.'],
  ],
  koken: [
    [3, 'Grote pan: een maaltijd geeft een zegen extra (Dikke huid).'],
    [5, 'Lunchpakket: je mag twee maaltijden klaarzetten.'],
    [8, 'Sterrenkok: maaltijden werken dubbel zo sterk op leven en schade.'],
  ],
  smeden: [
    [3, 'Vaste klant: versterken kost een kwart minder.'],
    [5, 'Gelukkige slag: één op de vier keer krijg je er twee plusjes bij.'],
    [8, 'Meestersmid: versterken kan één hoger dan de smederij toelaat.'],
  ],
};
// een complimentje als een ambacht een niveau stijgt
export const KNAP = ['Je moeder zou trots zijn.', 'Je handen ruiken er nu naar.'];
// voedsel: gewassen en vis. [naam, kleur, groeit in zoveel expedities, vanaf boerderijniveau]
export const VOEDSEL = {
  tarwe: ['Tarwe', '#e8b84a', 1, 1],
  wortel: ['Wortels', '#ff8a5c', 1, 1],
  pompoen: ['Pompoenen', '#ff9a3c', 2, 2],
  banaan: ['Bananen', '#fff069', 2, 3],
  peper: ['Vuurpepers', '#ff5757', 3, 4],
  maanbes: ['Maanbessen', '#9a6bff', 3, 5],
  voorn: ['Voorn', '#c9d2e3'],
  snoek: ['Snoek', '#7fd6b0'],
  goudvis: ['Goudvis', '#f2c14e'],
  laars: ['Oude laars', '#6b4a32'],
};
// ---- koken: [naam, wat erin gaat, wat het doet (zegens voor één expeditie), vanaf keukenniveau, grap]
export const RECEPTEN = {
  brood: ['Boerenbrood', { tarwe: 3 }, { leven: 1 }, 1, 'Vult. Meer kun je er niet van zeggen.'],
  stamppot: ['Wortelstamppot', { wortel: 3, tarwe: 1 }, { schade: 1 }, 1, 'Oma Griet zweert erbij.'],
  vissoep: ['Vissoep', { voorn: 2, wortel: 2 }, { haast: 1, snel: 1 }, 2, 'Met graten, voor de beleving.'],
  pompoensoep: ['Pompoensoep', { pompoen: 2, tarwe: 2 }, { leven: 2 }, 2, 'Oranje. Heel oranje.'],
  bananenbrood: ['Bananenbrood', { banaan: 2, tarwe: 2 }, { haast: 1, krit: 1 }, 3, 'Plakt aan je tanden. Smaakt naar vakantie.'],
  snoekbaars: ['Gebakken snoek', { snoek: 2, peper: 1 }, { schade: 2, brand: 1 }, 4, 'Pittig. Je zweet ervan en je zwaard ook.'],
  feestmaal: [
    'Feestmaal',
    { goudvis: 1, pompoen: 2, maanbes: 2 },
    { leven: 2, schade: 2, krit: 1, snel: 1 },
    5,
    'Hier krijg je een buikje van. Een machtig buikje.',
  ],
  laarssoep: ['Laarzensoep', { laars: 2 }, { doorn: 1 }, 1, 'Smaakt naar spijt. Wie jou bijt krijgt er ook spijt van.'],
};
