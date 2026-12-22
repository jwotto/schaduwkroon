// Botto groeit mee: eigen level, een klasse, onderdelen, gedrag dat je instelt, jullie band, zijn wensen, zijn geheugen en zijn logboek.
import { stuur, op, kies } from './basis.js';
import { G, S, bewaar, geb, Z, krijgStof, kanTalent, kiesTalent } from './staat.js';
import { xpVijand } from './inhoud/niveaus.js';
import { BOOM } from './inhoud/talenten.js';
import { sfx } from './geluid.js';

export const BOTTO_KLASSEN = {
  wachter: ['Wachter', 'De tank. Gaat vooraan staan, lokt vijanden naar zich toe en kan veel hebben.', 'schild'],
  kanonnier: ['Kanonnier', 'De schade. Schiet veel harder en elk vierde schot ontploft.', 'vuur'],
  knutselaar: ['Knutselaar', 'De handige. Gooit bommen, vindt meer grondstoffen en maakt vallen half zo pijnlijk.', 'tandwiel'],
  priester: ['Priester', 'De genezer. Geneest je en geeft een schild. Schiet zachter.', 'hart'],
};
export const DELEN = {
  kern: ['Kern', '12% meer schade per niveau.', ['hout', 'ijzer', 'glas', 'schaduwsteen', 'kristal']],
  armen: ['Armen', 'Schiet 8% sneller per niveau.', ['steen', 'ijzer', 'zijde', 'glas', 'kristal']],
  pantser: [
    'Pantser',
    '25% meer leven per niveau en hij staat sneller weer op.',
    ['steen', 'ijzer', 'ijzer', 'schaduwsteen', 'kristal'],
  ],
  antenne: [
    'Antenne',
    'Jij doet 3% meer schade op de vijand waar Botto op schiet, per niveau.',
    ['zijde', 'glas', 'glas', 'schaduwsteen', 'kristal'],
  ],
};
export const GEDRAG = {
  houding: [
    ['aanval', 'Aanvallend', 'Schiet zo vaak hij kan.'],
    ['bescherm', 'Beschermend', 'Pakt wie het dichtst bij jou staat.'],
    ['rustig', 'Afwachtend', 'Schiet alleen op wat jij aanvalt.'],
  ],
  doel: [
    ['mijn', 'Mijn doelwit', ''],
    ['zwak', 'De zwakste eerst', ''],
    ['schut', 'Schutters eerst', ''],
    ['sterk', 'De sterkste eerst', ''],
  ],
  kracht: [
    ['altijd', 'Krachten meteen', ''],
    ['baas', 'Alleen bij bazen en groepen', ''],
    ['nooit', 'Krachten bewaren', ''],
  ],
};
export const B = () => {
  const b = (S.botto ||= {});
  b.lvl ||= 1;
  b.xp ||= 0;
  b.deel ||= {};
  b.gedrag ||= { houding: 'aanval', doel: 'mijn', kracht: 'altijd' };
  b.band ||= { lvl: 1, xp: 0 };
  b.geheugen ||= 0;
  b.log ||= [];
  return b;
};
export const bottoGrens = () => 5 + 5 * geb('werkplaats');
export const bottoXpNodig = L => 60 + 45 * L + 6 * L * L;
// Botto geeft zijn eigen punten uit: hij kiest zelf iets dat hij kan leren en vertelt wat het geworden is
export function bottoKiest() {
  const b = B(),
    gekozen = [];
  for (let i = 0; i < 30 && (b.punten || 0) > 0; i++) {
    const kan = (BOOM[S.klasse] || []).filter(t => t.id.startsWith('b_') && kanTalent(t));
    if (!kan.length) break;
    const t = kies(kan);
    if (kiesTalent(t)) gekozen.push(t.naam);
  }
  if (gekozen.length) {
    bewaar();
    sfx('vaardigheid', { toon: 7 });
    stuur(
      'bottoZegt',
      kies(['Ik heb gekozen', 'Na lang nadenken (drie tellen) werd het', 'Ik nam']) +
        ' ' +
        gekozen.join(' en ') +
        '. ' +
        kies(['Geen idee wat het doet, maar het klonk goed.', 'Ik voel me nu al slimmer.', 'Goede keuze van mij, vind ik zelf.']),
    );
  }
  return gekozen;
}
export function bottoXp(n) {
  const b = B();
  if (b.lvl >= bottoGrens()) return;
  b.xp += Math.round(n);
  while (b.lvl < bottoGrens() && b.xp >= bottoXpNodig(b.lvl)) {
    b.xp -= bottoXpNodig(b.lvl);
    b.lvl++;
    b.punten = (b.punten || 0) + 1;
    sfx('vaardigheid', { toon: 5 });
    setTimeout(() => {
      if (b.zelfKiezen) bottoKiest();
      else
        stuur(
          'bottoZegt',
          kies([
            'Ik heb een punt gekregen! Mag ik zelf kiezen wat ik ermee doe? Dat kan in mijn scherm.',
            'Een eigen punt. Van mij. Mag ik hem zelf uitgeven? Zeg het in mijn scherm.',
          ]),
        );
    }, 4200);
    stuur(
      'bottoZegt',
      b.lvl === 10
        ? 'Level 10! In de werkplaats mag ik kiezen wat ik word. Ik twijfel tussen alles.'
        : kies([
            'Ik ben een level gestegen. Ik voel me precies hetzelfde.',
            'Level erbij! Mijn schroeven zitten ineens strakker.',
            'Kijk mij. Groeien. Als een plant, maar dan van blik.',
          ]),
    );
    stuur(
      'banier',
      'BOTTO LEVEL ' + b.lvl,
      b.lvl >= bottoGrens() ? 'Verder kan pas met een betere werkplaats.' : '6% meer schade.',
      3.5,
    );
  }
}
export const deel = id => B().deel[id] || 0;
export const bottoSchade = () => {
  const b = B();
  return (
    (1 + 0.06 * (b.lvl - 1)) *
    (1 + 0.12 * deel('kern')) *
    (1 + 0.1 * geb('werkplaats')) *
    (b.klasse === 'kanonnier' ? 1.6 : b.klasse === 'priester' ? 0.7 : 1) *
    (1 + 0.6 * Z('botto')) *
    (G.speler?.stats.effecten.r_hanger ? 1.4 : 1) *
    (1 + 0.02 * (b.band.lvl - 1))
  );
};
export const deelKost = id => {
  const L = deel(id);
  return { goud: 40 * (L + 1) * (L + 1), onderdeel: 2 + 2 * L, [DELEN[id][2][L]]: 5 + 5 * L };
};
export function bandXp(n) {
  const b = B().band;
  b.xp += n;
  while (b.xp >= 30 * b.lvl) {
    b.xp -= 30 * b.lvl;
    b.lvl++;
    sfx('levelOp', { toon: 4 });
    stuur(
      'banier',
      'JULLIE BAND: ' + b.lvl,
      b.lvl === 3 ? 'Nieuw: spring vlak bij Botto en hij gooit je extra hoog.' : 'Botto en jij doen samen 2% meer schade.',
      4.5,
    );
  }
}

// ------------------------------------------------------------------ wensen: elke expeditie wil Botto iets
const WENSEN = {
  krat: [n => `Maak ${n} kratten of kisten open`, 2, 'Ik wil weten wat erin zit. Altijd.'],
  salto: [n => `Doe ${n} salto's`, 12, 'Gewoon omdat het kan.'],
  heel: [() => 'Ruim een gevechtskamer op zonder geraakt te worden', 1, 'Ik geloof in je. Half.'],
  snel: [n => `Klaar binnen ${n} minuten`, 0, 'Ik moet om zes uur thuis zijn.'],
};
op('expeditieStart', m => {
  const id = kies(Object.keys(WENSEN)),
    w = WENSEN[id];
  S.run.wens = { id, n: 0, doel: id === 'snel' ? 4 + m.kamers : w[1], klaar: false };
  setTimeout(() => {
    if (S.run) stuur('bottoZegt', `Mijn wens: ${w[0](S.run.wens.doel).toLowerCase()}. ${w[2]}`);
  }, 6000); /* alleen in zijn ballon: de wens staat al rechts bij het doel */
});
function telWens(id, n = 1) {
  const w = S.run && S.run.wens;
  if (!w || w.klaar || w.id !== id) return;
  w.n += n;
  if (w.n >= w.doel) wensKlaar();
}
function wensKlaar() {
  const w = S.run.wens;
  w.klaar = true;
  krijgStof('onderdeel', 2);
  bandXp(12);
  sfx('questKlaar', { toon: 5 });
  stuur('banier', 'BOTTO IS BLIJ', 'Wens vervuld: 2 onderdelen en jullie band groeit.', 4);
  stuur(
    'bottoZegt',
    kies([
      'Ja! Precies zoals ik het wilde.',
      'Mijn dag kan niet meer stuk. Mijn antenne wel.',
      'Dank je. Dit schrijf ik in mijn logboek.',
    ]),
  );
}
export const wensTekst = () => {
  const w = S.run && S.run.wens;
  if (!w) return '';
  return w.klaar
    ? 'Botto: wens vervuld'
    : 'Botto: ' + WENSEN[w.id][0](w.doel).toLowerCase() + (w.doel > 1 && w.id !== 'snel' ? ` (${w.n}/${w.doel})` : '');
};
// Botto heeft over elke soort kamer een mening. Niet elke keer, en nooit twee keer hetzelfde achter elkaar
const KAMERZIN = {
  arena: [
    'Ik tel er meer dan ik zou willen.',
    'Ze kijken naar jou. Dat vind ik prima.',
    'Ik sta daar. Achter jou. Voor het overzicht.',
    'Volgens mij zijn ze boos. Zeker weten doe ik het niet.',
  ],
  eilanden: [
    'Niet naar beneden kijken. Ik heb gekeken. Niet doen.',
    'Ik zweef zo wel even mee. Hoe weet ik ook niet.',
    'Wie bouwt er nou een vloer met gaten.',
  ],
  klim: [
    'Trappen waren kennelijk nog niet uitgevonden.',
    'Jij klimt, ik moedig aan. Eerlijke verdeling.',
    'Omhoog. Het is altijd omhoog.',
  ],
  tunnel: [
    'Bukken. Ik hoef niet te bukken. Klein zijn heeft voordelen.',
    'Die zaag heeft vast een naam. Ik noem hem Gerrit.',
    'Dit is geen gang, dit is een gehaktmolen.',
  ],
  knipper: ['Die platforms kunnen niet kiezen. Herkenbaar.', 'Nu is hij er. Nu niet. Nu wel. Ik word er zenuwachtig van.'],
  toren: [
    'Ruik jij dat ook? Dat is de vloer.',
    'Lava. Slecht voor mijn lak.',
    'Ik zou opschieten. Geen druk. Wel een beetje druk.',
  ],
  schacht: ['Van muur naar muur. Ik pak de trap. O, die is er niet.', 'Dit kon vroeger makkelijker. Geloof ik.'],
  rust: [
    'Een vuurtje. Eindelijk iemand met gevoel voor gastvrijheid.',
    'Ik laad even op. Jij ook, zo te zien.',
    'Marshmallows hebben we niet. Wel een goblinlaars.',
  ],
  schat: [
    'Een kist met stekels eromheen. Die wil niet open, die wil met rust gelaten worden.',
    'Glimt het? Dan wil ik het hebben.',
  ],
  eind: [
    'Dit voelt als een laatste kamer. Ik herken de sfeer.',
    'Wat er ook achter die deur zit, ik sta achter je. Ver achter je.',
  ],
};
let vorigeZin = '';
op('kamer', k => {
  const l = KAMERZIN[k.type];
  if (!l || Math.random() > 0.4) return;
  const z = l.filter(x => x !== vorigeZin);
  vorigeZin = kies(z);
  setTimeout(() => {
    if (S.run) stuur('bottoZegt', vorigeZin);
  }, 2600);
});
op('kratOpen', () => telWens('krat'));
op('salto', () => telWens('salto'));
op('kamerSchoon', k => {
  if (k.soort === 'gevecht' && !k.pijn) telWens('heel');
});
op('gedood', (soort, v) => {
  if (S.run && !v.hulpje && !v.def.pop) bottoXp(xpVijand(v.lvl) * (v.def.baas ? 5 : 0.5));
});
// ------------------------------------------------------------------ geheugenkaarten: het verhaal van Botto, stukje bij beetje
export const GEHEUGEN = [
  'Ik herinner me een hamer. En een stad die nog nergens stond. Ik dacht: hier komt het.',
  'De eerste bewoner was een kip. Daarna Jaimy. Jaimy zegt dat de volgorde andersom was.',
  'Bottopia heette eerst "Botto zijn Plek". Berta vond dat geen naam voor op een bord.',
  'Er was iemand die altijd klaagde over het lawaai. Lange mantel, zure blik. Hij heette Morvath en hij woonde boven de bakker.',
  'Morvath wilde stilte. Wij hadden elke vrijdag een fanfare. Dat ging dus niet samen.',
  'Onze schildpad heet Dobber. Hij slaapt het liefst. Zijn schild kraakt als hij droomt en niemand wist dat die platen zo belangrijk waren.',
  'Op een vrijdag brak Morvath vijf platen uit het schild. Met elke plaat viel er een stuk stad in zee. Toen werd het overal grijs en heel erg stil.',
  'Ik heb mijn geheugen zelf uit mijn hoofd gehaald en verstopt. Zodat hij het niet kon vinden. Slim. En ook erg onhandig.',
  'Jij viel uit de lucht omdat ik je heb besteld. Er stond "held, licht gebruikt". Ik had haast.',
  'De monsters zijn niet boos. Ze zijn bewoners die te lang in het grijs hebben gezeten. Behalve de goblins, die waren altijd al zo.',
  'Als het schild weer heel is, komt het lawaai terug. De fanfare. De kermis. Morvath gaat het verschrikkelijk vinden.',
  'Laatste kaart. Er staat alleen: "Vergeet niet de kip te voeren." Dat was dus het belangrijkste.',
];
export function vindGeheugen() {
  const b = B();
  if (b.geheugen >= GEHEUGEN.length) return false;
  b.geheugen++;
  bandXp(8);
  sfx('geheugen');
  stuur('banier', `GEHEUGENKAART ${b.geheugen} VAN ${GEHEUGEN.length}`, GEHEUGEN[b.geheugen - 1], 9);
  stuur('bottoZegt', 'Wacht. Dat is van mij. Dat weet ik weer!');
  return true;
}
// ------------------------------------------------------------------ logboek: Botto schrijft elke expeditie op
const LOG = {
  klaar: [
    'Missie gelukt. Ik heb vooral aangemoedigd.',
    'Gewonnen. Ik stond op een goede plek om te kijken.',
    'Alles volgens plan. Welk plan weet ik niet meer.',
  ],
  terug: ['Eerder naar huis gegaan. Verstandig. Saai, maar verstandig.', 'We zijn weggelopen. Ik noem het strategisch wandelen.'],
  neer: [
    'Het ging mis. Ik heb gesleept. Mijn rug piept nu.',
    'Neergegaan. Ik heb gezegd dat hij moest bukken. Niet hardop, maar toch.',
    'We hebben verloren van iets met tanden.',
  ],
};
op('expeditieEinde', u => {
  if (!u.m || !LOG[u.soort]) return;
  const b = B();
  b.log.unshift(`Expeditie ${S.expedities}: ${u.m.naam}. ${kies(LOG[u.soort])}`);
  b.log.length = Math.min(b.log.length, 10);
  if (u.soort === 'klaar') bandXp(6);
  if (S.run === null && u.wens && u.wens.id === 'snel' && !u.wens.klaar && u.soort === 'klaar' && u.minuten <= u.wens.doel) {
    krijgStof('onderdeel', 2);
    bandXp(12);
    setTimeout(() => stuur('melding', 'Botto: op tijd thuis! 2 onderdelen erbij.'), 2500);
  }
  bewaar();
});
op('geheugenkaart', () => {
  if (!vindGeheugen()) krijgStof('onderdeel', 1);
});
