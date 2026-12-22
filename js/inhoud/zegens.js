// Alle zegens die je onderweg kunt kiezen, ze gelden één expeditie. Eén blok per zegen:
//   naam, tekst, icoon (ui/iconen.js), eenmalig (true: je kunt hem maar één keer nemen)
//   effect           een naam uit EFFECTEN, of eigen velden zoals bij een talent (per, of een moment): zie klassen/index.js
//   neem(run)        mag: wat er meteen gebeurt als je hem kiest

// een tegenstoot verdooft iedereen om je heen (ook het Spiegelamulet)
export function verdoofRondom({ o, sp, alleVijandenBij }) {
  if (!o.van || o.van.dood) return;
  alleVijandenBij(sp.pos.x, sp.pos.z, 6, w => {
    if (!w.def.baas) w.verdoofd = Math.max(w.verdoofd || 0, 1.4);
  });
}
export const ZEGENS = {
  schade: { naam: 'Scherp gemaakt', tekst: '15% meer schade.', icoon: 'zwaard', per: { schade: 0.15 } },
  leven: { naam: 'Dikke huid', tekst: '20% meer leven.', icoon: 'hart', per: { leven: 0.2 } },
  snel: { naam: 'Lichte voeten', tekst: '8% sneller lopen.', icoon: 'spring', per: { snelheid: 0.08 } },
  krit: { naam: 'Gelukje', tekst: '10% meer kans op een kritieke treffer.', icoon: 'ster', per: { krit: 10 } },
  haast: { naam: 'Koffie', tekst: 'Je valt 12% sneller aan.', icoon: 'bliksem', per: { haast: 0.12 } },
  brand: { naam: 'Lucifer', tekst: 'Je treffers zetten vijanden in brand.', icoon: 'vuur', eenmalig: true, effect: 'brand' },
  gif: { naam: 'Gifbeker', tekst: 'Je treffers vergiftigen.', icoon: 'drank', eenmalig: true, effect: 'gif' },
  roof: { naam: 'Vampiertje', tekst: 'Je geneest een beetje bij elke treffer.', icoon: 'hart', eenmalig: true, effect: 'roof' },
  licht: {
    naam: 'Statisch',
    tekst: 'Elke vijfde treffer slaat over op vijanden in de buurt.',
    icoon: 'bliksem',
    eenmalig: true,
    effect: 'licht',
  },
  doorn: {
    naam: 'Stekelvarken',
    tekst: 'Wie jou van dichtbij raakt, krijgt een deel terug.',
    icoon: 'schild',
    eenmalig: true,
    effect: 'doorn',
  },
  driesprong: {
    naam: 'Derde sprong',
    tekst: 'Je kunt drie keer springen.',
    icoon: 'spring',
    eenmalig: true,
    effect: 'driesprong',
  },
  fles: {
    naam: 'Extra fles',
    tekst: 'Je krijgt er nu een geneesdrankje bij.',
    icoon: 'drank',
    neem(run) {
      run.drank++;
    },
  },
  goud: { naam: 'Gouden neus', tekst: '40% meer goud.', icoon: 'munt', per: { goud: 0.4, vondstgoud: 0.4 } },
  stof: { naam: 'Grote zakken', tekst: '40% meer grondstoffen.', icoon: 'tas', per: { stof: 0.4 } },
  stamp: {
    naam: 'Loden schoenen',
    tekst: 'Je grondstamp raakt een groter gebied en doet 50% meer schade.',
    icoon: 'spring',
    eenmalig: true,
    per: { stamp: 0.5 },
  },
  kruit: {
    naam: 'Kort lontje',
    tekst: 'Vaten en potten ontploffen twee keer zo hard.',
    icoon: 'vuur',
    eenmalig: true,
    per: { kruit: 1 },
  },
  val: {
    naam: 'Zwaartekracht',
    tekst: 'Een monster dat in de afgrond valt geneest je en laat goud achter.',
    icoon: 'munt',
    eenmalig: true,
    gevallen({ st, genees, goud }) {
      genees(st.maxLeven * 0.08);
      goud(6);
    },
  },
  zolen: {
    naam: 'Hete zolen',
    tekst: 'Als je glijdt laat je een spoor van vuur achter.',
    icoon: 'vuur',
    eenmalig: true,
    glijden({ sp, richting: [x, z], vuurplas }) {
      for (let i = 0; i < 3; i++)
        vuurplas(sp.pos.x + x * i * 2.4, sp.pos.z + z * i * 2.4, { r: 2, wind: 0.05 + i * 0.12, blijf: 3, raakt: 2.2 });
    },
  },
  tegen: {
    naam: 'Kaatsbal',
    tekst: 'Een tegenstoot verdooft alle vijanden om je heen.',
    icoon: 'schild',
    eenmalig: true,
    tegenstoot: verdoofRondom,
  },
  botto: { naam: 'Botto op dreef', tekst: 'Botto schiet veel harder.', icoon: 'robot', per: { bottoSchade: 0.6 } },
};
