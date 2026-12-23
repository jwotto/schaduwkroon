// Uitleg voor de speler: de eerste minuten, en de eerste keer dat je iets tegenkomt.
// Nieuwe uitleg bij een soort kamer: een regel in UITLEG onder de naam van die kamer.

import { REACTIES } from './inhoud/reacties.js';
import { op } from './basis.js';
import { expeditie } from './expeditie/stand.js';
import { S, G } from './staat.js';
import { banier } from './ui/meldingen.js';
import { I, knopNaam, heeftTouch } from './invoer.js';
// uitleg in het begin, afhankelijk van waar je mee speelt
const TIPS = [
  [
    3,
    () =>
      I.soort === 'pad'
        ? ['BESTURING', `Linkerstick lopen · rechterstick kijken · ${knopNaam('vuur')} aanvallen`]
        : heeftTouch
          ? ['BESTURING', 'Links slepen is lopen · rechts slepen is kijken']
          : ['BESTURING', 'WASD lopen · muis kijken · klik om aan te vallen'],
  ],
  [
    9,
    () =>
      heeftTouch && I.soort === 'touch'
        ? ['KNOPPEN', 'Groen springen · roze ontwijken · blauw bukken · geel aanvallen']
        : [
            'SPRINGEN EN ONTWIJKEN',
            `${knopNaam('spring')} springen · ${knopNaam('rol')} ontwijken · ${knopNaam('speciaal')} verdedigen`,
          ],
  ],
  [15, () => ['HET MISSIEBORD', 'Kies een expeditie op het bord. Meester Do leert je nieuwe bewegingen.']],
  [15, () => ['VOLG HET PIJLTJE', 'Bovenin zie je waar je heen moet']],
];

let tipT = 0;
// een nieuw spel: begin met uitleggen
export const startUitleg = () => {
  tipT = 1;
};
export function werkUitleg(dt) {
  if (!tipT) return;
  tipT += dt;
  for (const t of TIPS)
    if (!t[2] && tipT > t[0]) {
      t[2] = true;
      banier(...t[1](), 4.2);
    }
  if (tipT > 20) tipT = 0;
}

const tip = (id, groot, klein) => {
  if (S.vlaggen['tip_' + id]) return;
  S.vlaggen['tip_' + id] = true;
  banier(groot, klein, 4.5);
};
op('spelerPijn', () => {
  if (S.level <= 3)
    tip('rol', 'AU!', `Kleurt de grond rood? Ontwijk met ${knopNaam('rol')} of verdedig met ${knopNaam('speciaal')}.`);
});
op('buit', o => {
  if (o.item && !o.item.rommel && o.item.slot)
    setTimeout(
      () =>
        tip(
          'tas',
          'NIEUWE UITRUSTING',
          I.soort === 'pad'
            ? 'Open je tas via Start en trek het aan.'
            : I.soort === 'touch'
              ? 'Tik bovenin op de tas en trek het aan. Een groen pijltje is beter.'
              : 'Druk op Tab en trek het aan. Een groen pijltje is beter.',
        ),
      1500,
    );
});
op('reactie', naam => tip('r_' + naam, REACTIES[naam].groot, REACTIES[naam].klein));
op('level', L => {
  if (L === 2)
    setTimeout(
      () =>
        tip(
          'boom',
          'VAARDIGHEIDSPUNT',
          I.soort === 'pad'
            ? 'Kies een vaardigheid via Start, Krachten.'
            : I.soort === 'touch'
              ? 'Tik bovenin op de vertakking en kies een vaardigheid.'
              : 'Druk op K en kies een vaardigheid.',
        ),
      4500,
    );
});
op('gedood', (soort, v) => {
  if (!v.def.pop && !v.def.dier) setTimeout(() => tip('kop', 'TIP', 'Een schot op het hoofd doet veel meer schade.'), 2500);
});
// uitleg op het moment dat je iets voor het eerst tegenkomt, met de knoppen die jij hebt ingesteld. Elke uitleg komt één keer
const K_ = a => knopNaam(a) || '?';
const tipLang = (id, groot, klein) => {
  if (S.vlaggen['tip_' + id]) return;
  S.vlaggen['tip_' + id] = true;
  banier(groot, klein, 7.5);
};
const UITLEG = {
  gevecht: () => [
    'GEVECHTSKAMER',
    `Een paarse kring: daar komt een vijand. ${K_('rol')} ontwijken, ${K_('speciaal')} verdedigen. Is iedereen verslagen, dan gaat het hek open en komt er een nieuw eiland omhoog.`,
  ],
  eilanden: () => [
    'EILANDEN',
    `Spring van platform naar platform met ${K_('spring')}. Val je, dan sta je weer bij de laatste vaste grond en kost het wat leven.`,
  ],
  klim: () => [
    'KLIMMEN',
    `De treden zijn te hoog voor een gewone sprong. Spring ertegenaan: een lichte rand pak je vast, ${K_('spring')} is erop klimmen.`,
  ],
  tunnel: () => [
    'TUNNEL',
    `Lage balken: houd ${K_('buk')} vast. Zaagbladen zitten op borsthoogte: bukken of eronderdoor glijden (${K_('buk')} tikken tijdens het rennen).`,
  ],
  knipper: () => [
    'KNIPPERENDE PLATFORMS',
    'Ze verschijnen om de beurt. Knippert er een, dan verdwijnt hij zo. Wacht, kijk, ren.',
  ],
  toren: () => ['DE TOREN', 'De lava komt omhoog zodra je binnen bent. Klim langs de muren naar boven en blijf niet staan.'],
  schacht: () => [
    'DE SCHACHT',
    `Spring tegen een muur en druk ${K_('spring')}: je vliegt vanzelf naar de overkant. Steeds opnieuw, tot je boven bent.`,
  ],
  rust: () => [
    'KAMPVUUR',
    'Hier kies je: uitrusten, of een zegen voor de rest van de expeditie. Het portaal ernaast brengt je veilig naar huis.',
  ],
  schat: () => ['SCHATKAMER', 'De kist gaat open als de bewakers verslagen zijn. Let op de stekels eromheen.'],
  eind: () => ['LAATSTE KAMER', 'Hier haal je je doel. Daarna verschijnt het portaal naar huis.'],
  pot: () => [
    'POTTEN EN VATEN',
    `Sla of rol potten kapot voor goud. Een rood vat ontploft een tel nadat je het raakt: wegwezen, of lok er vijanden naartoe.`,
  ],
  weinig: () => ['WEINIG LEVEN', `${K_('drank')} is een geneesdrankje. Je hebt er maar een paar per expeditie.`],
  reeks: () => [
    'REEKS',
    'Elke vijand die je verslaat zonder zelf geraakt te worden telt op. Hoe langer de reeks, hoe meer buit.',
  ],
};
op('kamer', k => {
  const u = UITLEG[k.type === 'arena' ? 'gevecht' : k.type];
  if (u) setTimeout(() => tipLang('k_' + k.type, ...u()), 700);
  if (k.type === 'arena' && expeditie() && expeditie().potten.length) setTimeout(() => tipLang('k_pot', ...UITLEG.pot()), 9000);
});
op('spelerPijn', () => {
  if (S.run && G.speler.hp < G.speler.stats.maxLeven * 0.35) tipLang('k_weinig', ...UITLEG.weinig());
});
op('gedood', () => {
  if (S.run && S.run.reeks === 3) tipLang('k_reeks', ...UITLEG.reeks());
});
op('uitleg', (groot, f) =>
  banier(
    groot,
    f(a => knopNaam(a) || '(geen knop)'),
    6,
  ),
);
