// Wat Botto over de stand van het spel weet: een hint voor nu, en alles bij elkaar voor het taalmodel.
import { kies } from '../basis.js';
import { G, S, boomVan, T } from '../staat.js';
import { KLASSEN } from '../inhoud/klassen/index.js';
import { BEWONERS } from '../inhoud/bewoners.js';
import { kerkers } from '../oefenkamer.js';
import { I, ACTIES, knopNaam } from '../invoer.js';
import { B, bottoRol } from './groei.js';

// Botto speelt dat hij het ook niet weet: een hint klinkt als een vermoeden
export const gok = h =>
  kies(['Ik gok maar wat hoor. ', 'Volgens mij zit het zo. ', 'Als ik het goed begrepen heb... ', 'Wild idee. ']) + h;
export const hint = () =>
  S.run
    ? 'We zitten op expeditie. Doel: ' + S.run.m.doel + '.'
    : 'Het missiebord in Bottopia heeft nieuwe expedities. Of we bouwen iets bij Jaimy.';
export function spelStaat() {
  const sp = G.speler,
    st = sp.stats;
  return {
    besturing: I.soort === 'pad' ? 'Xbox-controller' : I.soort === 'touch' ? 'aanraakscherm' : 'toetsenbord en muis',
    knoppen:
      ACTIES.map(([id, naam]) => [naam, knopNaam(id)])
        .filter(x => x[1])
        .map(x => `${x[0]}: ${x[1]}`)
        .join(', ') +
      (I.soort === 'pad' ? ', Start: pauze met tabbladen Tas Krachten Botto Kaart en de knoppen' : ', Esc: pauze'),
    speler: S.naam || 'Jantje Willie',
    plek: S.run
      ? 'op expeditie: ' + S.run.m.naam
      : G.kerker === 'oefen'
        ? 'de oefenkamer'
        : 'thuis in Bottopia, het eiland op de schildpad',
    klasse: KLASSEN[S.klasse].naam,
    level: S.level,
    leven: Math.round((sp.hp / st.maxLeven) * 100) + '%',
    goud: S.goud,
    schildplaten_terug: S.scherven + ' van 5',
    vaardigheidspunten_over: S.punten,
    geleerde_bewegingen: Object.keys(S.moves || {}),
    grondstoffen: S.voorraad,
    eten: S.eten,
    maaltijd_klaar: S.maaltijd || null,
    gebouwen: S.stad?.gebouwen,
    bewoners_terug: Object.keys(S.stad?.bewoners || {}).map(i => BEWONERS[i]?.naam),
    expedities_gedaan: S.expedities || 0,
    hoogste_gevaar_per_wereld: S.vrij,
    expeditie: S.run
      ? {
          doel: kerkers.expeditie?.doelTekst?.(),
          gevaar: S.run.m.gevaar,
          drankjes_over: S.run.drank,
          zegens: Object.keys(S.run.zegens),
          gevonden: S.run.buit,
        }
      : null,
    botto_zelf: {
      level: B().lvl,
      rol: bottoRol()?.naam || 'hulpje (nog niets geleerd)',
      skills: boomVan('botto')
        .filter(t => T(t.id))
        .map(t => t.naam),
      band: B().band.lvl,
      gedrag: B().gedrag,
      geheugenkaarten: B().geheugen + ' van 12',
    },
    vijanden_dichtbij: [
      ...new Set(G.vijanden.filter(v => !v.dood && !v.def.dier && v.pos.distanceTo(sp.pos) < 30).map(v => v.naam || v.def.naam)),
    ].slice(0, 6),
    in_gevecht: sp.gevecht > 0,
  };
}
