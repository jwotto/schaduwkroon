// De bewegingen die je bij Meester Do leert. Eén blok per beweging: naam, tekst, lvl (vanaf welk level), kost, en eventueel per (zie klassen/index.js).
export const MOVES = {
  dubbel: { naam: 'Dubbele sprong', tekst: 'In de lucht nog een keer springen.', lvl: 2, kost: { goud: 30, hout: 6 } },
  muur: {
    naam: 'Muursprong',
    tekst: 'Van muur naar muur omhoog springen. Opent schachten in de kerkers.',
    lvl: 4,
    kost: { goud: 90, hout: 12, steen: 8 },
  },
  sprint: {
    naam: 'Luchtsprint',
    tekst: 'Ontwijken in de lucht geeft een sprint vooruit.',
    lvl: 6,
    kost: { goud: 160, zijde: 12 },
  },
  stamp: {
    naam: 'Grondstamp',
    tekst: 'Bukken in de lucht: je slaat in als een komeet. Meteen daarna springen gaat extra hoog.',
    lvl: 8,
    kost: { goud: 240, ijzer: 15 },
  },
  glij: {
    naam: 'Gladde zolen',
    tekst: 'Je lange sprong komt een stuk verder.',
    lvl: 11,
    kost: { goud: 320, zijde: 16 },
    per: { glijden: 3 },
  },
  veer: {
    naam: 'Veerkracht',
    tekst: 'Je springt een stuk hoger.',
    lvl: 14,
    kost: { goud: 420, ijzer: 20 },
    per: { sprong: 0.12 },
  },
  kat: {
    naam: 'Kattenrug',
    tekst: 'In een afgrond vallen kost nog maar de helft.',
    lvl: 17,
    kost: { goud: 520, glas: 15 },
    per: { valpijn: -0.5 },
  },
};
