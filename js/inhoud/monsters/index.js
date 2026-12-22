// Alle monsters van Bottopia, uit de bestanden per gebied. Een nieuw monster is één blok in zo'n bestand.
//   naam, titel (bazen)      hoe hij heet
//   hp, dmg, snel, r, hoog   leven en schade (keer de gewone waarde), loopsnelheid, straal en hoogte in meters
//   vlieg, afstand           hoe hoog hij zweeft, en op welke afstand een schutter blijft staan
//   aanval                   lijst van aanvallen, zie AANVALLEN in js/inhoud/aanvallen.js
//   buit                     soort rommel die hij laat vallen (ROMMEL in js/inhoud/spullen.js)
//   stem                     geluid uit js/inhoud/geluiden/stemmen.js (mGrom, mPiep, mBrul ...)
//   trekjes                  wat hij extra doet, zie TREKJES hieronder
//   reactie                  mag: hoe hij reageert op jouw manier van vechten, zie REACTIES in js/inhoud/reacties.js. De tekening krijgt dan p.fase
//   tekening                 maak(breed, hoog, tekenfunctie, schaal); of plaatje: 'slijm' om de tekening van een ander te lenen
//   baas, elite, dier, pop   wat voor soort vijand het is
import { BOSDIEREN } from './bosdieren.js';
import { BOERDERIJ } from './boerderij.js';
import { GOBLINS } from './goblins.js';
import { SPINNEN } from './spinnen.js';
import { WOUD } from './woud.js';
import { BERGEN } from './bergen.js';
import { WOESTIJN } from './woestijn.js';
import { SCHADUW } from './schaduw.js';
import { DWARSLIGGERS } from './dwarsliggers.js';
import { HANDLANGERS } from './handlangers.js';
import { BROMBEER } from './brombeer.js';
import { OVERIG } from './overig.js';

export const MONSTERS = {
  ...BOSDIEREN,
  ...BOERDERIJ,
  ...GOBLINS,
  ...SPINNEN,
  ...WOUD,
  ...BERGEN,
  ...WOESTIJN,
  ...SCHADUW,
  ...DWARSLIGGERS,
  ...HANDLANGERS,
  ...BROMBEER,
  ...OVERIG,
};

// wat een trekje doet; de code staat in het bestand erachter
export const TREKJES = {
  springt: 'springt af en toe boven op je (vijanden/verloop.js)',
  schopt: 'schopt een rood vat jouw kant op (expeditie/puin.js)',
  staatOp: 'staat in een kerker soms één keer weer op (trekjes.js)',
  zakt: 'komt in een kerker aan een draad van het plafond (trekjes.js)',
  hangt: 'slaapt in een kerker aan het plafond (trekjes.js)',
  vlucht: 'slaat op de vlucht als hij bijna dood is (trekjes.js)',
};
export const heeftTrekje = (v, trekje) => !!v.def.trekjes?.includes(trekje);
