// De spelstand: wat bewaard wordt (S) en wat er nu in de wereld gebeurt (G).
import { KLASSEN, BOMEN, TALENTEN } from './inhoud/klassen/index.js';
import { werkzaam, setsVan, somVan, factorVan, roepAan } from './werking.js';
import { SLOTS, zetItemNr, maakItem } from './inhoud/uitrusting.js';
import { SPUL } from './inhoud/spullen.js';
import { xpNodig, MAX_LEVEL } from './inhoud/niveaus.js';
import { stuur } from './basis.js';

// meerdere spelstanden: elke stand heeft een eigen naam (slot) en een eigen plek in de browser
export let slot = (() => {
  try {
    return localStorage.getItem('bottopia-slot') || 'spel1';
  } catch {
    return 'spel1';
  }
})();
export function kiesSlot(naam) {
  slot = naam;
  try {
    localStorage.setItem('bottopia-slot', naam);
  } catch {}
}
const sleutelVan = n => 'bottopia-spel-2' + (n === 'spel1' ? '' : '-' + n);
export const lokaleStand = n => {
  try {
    return JSON.parse(localStorage.getItem(sleutelVan(n)));
  } catch {
    return null;
  }
};
export function zetLokaleStand(n, d) {
  try {
    localStorage.setItem(sleutelVan(n), JSON.stringify(d));
    return true;
  } catch {
    return false;
  }
}
export const lokaleSlots = () => {
  const uit = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k === 'bottopia-spel-2') uit.push('spel1');
      else if (k.startsWith('bottopia-spel-2-') && !k.endsWith('-vorige')) uit.push(k.slice(16));
    }
  } catch {}
  return uit;
};
let naBewaar = null;
export const zetNaBewaar = f => {
  naBewaar = f;
};
export const G = {
  tijd: 0,
  modus: 'start',
  pauze: false,
  speler: null, // jijzelf
  anderen: [], // wie er samen met jou spelen (samen.js), leeg als je alleen bent
  makker: null, // wie er met je meeloopt (een onderdeel zet hem hier neer, zoals Botto), of niemand: { naam, pos, neer, hp, maxHp }
  vijanden: [],
  npcs: [],
  dingen: [],
  cam: { yaw: 0, pitch: 0.28, afstand: 7.5, zoom: 0 },
  richt: { punt: null, vijand: null, grond: null },
  kerker: null,
  baas: null,
};
// het spel stilzetten voor een menu of een gesprek. Speel je samen, dan loopt de wereld door en sta alleen jij stil
export const pauzeer = aan => {
  G.pauze = aan && !G.anderen.length;
};
export let S = null;
export function nieuwSpel(o = {}) {
  const klasse = o.klasse || 'avonturier'; // een nieuw spel begint met een gekozen klasse; avonturier bestaat alleen nog in oude spelstanden
  S = {
    v: 2,
    boomV3: true,
    naam: o.naam || 'Jantje Willie',
    look: o.look || null,
    moves: {},
    voorraad: {},
    vrij: { 0: 1 },
    missieZaad: 1,
    stad: { gebouwen: {}, bewoners: {} },
    run: null,
    klasse,
    level: 1,
    xp: 0,
    goud: 15,
    tas: [],
    aan: {},
    talenten: {},
    punten: 1, // elk level geeft er een, ook het eerste
    sterren: {},
    vlaggen: {},
    scherven: 0,
    boek: {},
    kop: 0,
    pos: null,
    speeltijd: 0,
    gedood: 0,
    kisten: {},
    winkel: {},
  };
  if (o.klasse) S.klassen = [klasse];
  S.aan.wapen = maakItem('wapen', 1, 0, klasse);
  S.aan.borst = maakItem('borst', 1, 0, klasse);
  S.tas.push({ spul: 'drank1', n: 3 });
  return S;
}
let voorBewaar = null;
export const zetVoorBewaar = f => {
  voorBewaar = f;
};
export function bewaar() {
  if (!S) return;
  if (voorBewaar) voorBewaar();
  S.bewaard = Date.now();
  try {
    localStorage.setItem(sleutelVan(slot), JSON.stringify(S));
  } catch {
    /* vol of geblokkeerd: dan maar niet */
  }
  if (naBewaar) naBewaar(S, slot);
}
export function laad() {
  try {
    const d = JSON.parse(localStorage.getItem(sleutelVan(slot)));
    if (!d || d.v !== 2 || !KLASSEN[d.klasse]) return null;
    S = d;
    S.boek ||= {};
    S.kop ||= 0;
    S.moves ||= {};
    S.voorraad ||= {};
    S.vrij ||= { 0: 1 };
    S.stad ||= { gebouwen: {}, bewoners: {} };
    S.sterren ||= {};
    // de skilltree van 22 december 2026: je krijgt één keer al je punten terug, één per level
    if (!S.boomV3) {
      S.talenten = {};
      S.punten = S.level;
      stuur('oudeBoom', S); // een onderdeel met een eigen boom zet hier ook zijn deel van de stand om
      delete S.kaartV2;
      S.boomV3 = true;
      S.kaartMelding = true;
    }
    // de baas van de Schaduwlanden heet sinds 22 december 2026 Koning Brombeer: wat je over hem had blijft staan
    if (S.boek.lich) S.boek.brombeer = (S.boek.brombeer || 0) + S.boek.lich;
    delete S.boek.lich;
    if (S.stad.pronk?.beeld_lich) S.stad.pronk.beeld_brombeer = true;
    legOpzij();
    let hoogste = 0;
    for (const it of [...S.tas, ...Object.values(S.aan)]) if (it && it.id) hoogste = Math.max(hoogste, it.id);
    zetItemNr(hoogste + 1);
    return S;
  } catch {
    return null;
  }
}
// spullen in je tas van een onderdeel dat nu uit staat (een banaan voor Botto) liggen opzij en komen vanzelf terug als het weer meedoet
function legOpzij() {
  const alles = [...S.tas, ...(S.opzij || [])],
    kent = it => !it.spul || it.spul in SPUL;
  S.tas = alles.filter(kent);
  S.opzij = alles.filter(it => !kent(it));
  if (!S.opzij.length) delete S.opzij;
}
export const heeftSpel = () => {
  try {
    return !!localStorage.getItem(sleutelVan(slot));
  } catch {
    return false;
  }
};
// wissen bewaart eerst een reservekopie, zodat een vergissing terug te draaien is
export function wisSpel() {
  const SLEUTEL = sleutelVan(slot);
  try {
    const oud = localStorage.getItem(SLEUTEL);
    if (oud && JSON.parse(oud).level > 1) localStorage.setItem(SLEUTEL + '-vorige', oud);
    localStorage.removeItem(SLEUTEL);
  } catch {}
  S = null;
}
export function heeftVorige() {
  try {
    const d = JSON.parse(localStorage.getItem(sleutelVan(slot) + '-vorige'));
    return d && d.level ? d : null;
  } catch {
    return null;
  }
}
export function haalVorigeTerug() {
  try {
    const oud = localStorage.getItem(sleutelVan(slot) + '-vorige');
    if (!oud) return false;
    localStorage.setItem(sleutelVan(slot), oud);
    return true;
  } catch {
    return false;
  }
}
export const instel = (() => {
  try {
    return JSON.parse(localStorage.getItem('schaduwkroon-instel')) || {};
  } catch {
    return {};
  }
})();
export function bewaarInstel() {
  try {
    localStorage.setItem('schaduwkroon-instel', JSON.stringify(instel));
  } catch {}
}

// rang van een vaardigheid uit de boom
// Jagersboek: hoe meer je van een soort verslaat, hoe meer schade je ertegen doet (rang 0..3)
export const BOEK_TRAP = [10, 25, 50],
  KOP_TRAP = [10, 30, 75, 150, 300];
export const boekRang = soort => {
  const n = S.boek[soort] || 0;
  return n >= 50 ? 3 : n >= 25 ? 2 : n >= 10 ? 1 : 0;
};
export const kopRang = () => KOP_TRAP.filter(t => S.kop >= t).length;
// hoe ver je een skill hebt: 0, 1 (geleerd) of 2 (meester)
export const T = id => (S && S.talenten[id]) || 0;
// alles wat nu aan je werkt samen (zie werking.js): opgeteld, als keer hoeveel, of een moment aanroepen
export const som = naam => (S ? somVan(S, werkzaam(S), naam) : 0);
export const factor = (naam, plus) => (S ? factorVan(S, werkzaam(S), naam, plus) : 1);
export const roep = (moment, k) => (S ? roepAan(werkzaam(S), moment, k) : k);
// grondstoffen (hout, steen, ijzer…): geen plek in je tas, gewoon een voorraad
// op welk level krijg je een kracht (slot 0 tot 3) of je ultieme kracht (slot 4)? Dat verschilt per klasse
export const vLevel = slot => {
  const kl = KLASSEN[S.klasse];
  return slot === 4 ? (kl.ultLevel ?? 12) : (kl.vLevels || [1, 4, 7, 10])[slot];
};
export function krijgStof(naam, n = 1) {
  S.voorraad ||= {};
  S.voorraad[naam] = (S.voorraad[naam] || 0) + n;
  if (S.run) S.run.buit[naam] = (S.run.buit[naam] || 0) + n;
}
// niveau van een gebouw in de stad
export const geb = id => (S && S.stad && S.stad.gebouwen && S.stad.gebouwen[id]) || 0;
export const stof = naam => (S.voorraad && S.voorraad[naam]) || 0;
// ------------------------------------------------------------------ skills leren
// Een boom heeft drie takken van vijf skills. Je leert van boven naar beneden, elke skill in twee stappen. De vijfde is de klapper:
// de eerste gaat open op level 15, de tweede op 22 en de derde op 30.
export const KLAPPER = 4;
// Van wie de punten zijn. Een boom van iemand anders dan jij heeft een eigen pot: { punten, level, klapper, van } (zie botto/groei.js)
const JOUW_POT = {
  klapper: [15, 22, 30],
  van: '',
  get level() {
    return S.level;
  },
  get punten() {
    return S.punten;
  },
  set punten(n) {
    S.punten = n;
  },
};
export const potVan = boom => BOMEN[boom].pot || JOUW_POT;
export const puntenVoor = k => potVan(k.boom).punten;
export const boomVan = boom => BOMEN[boom].talenten;
export const klapperVanaf = boom => {
  const al = boomVan(boom).filter(t => t.rij === KLAPPER && T(t.id)).length;
  return potVan(boom).klapper[al] ?? 0;
};
// waarom kun je dit nu niet leren? Leeg als het wel kan
export function waaromNiet(k) {
  if (T(k.id) >= k.max) return 'Je bent hier meester in';
  const vorige = boomVan(k.boom).find(t => t.tak === k.tak && t.rij === k.rij - 1);
  if (vorige && !T(vorige.id)) return 'Leer eerst ' + vorige.naam;
  if (k.rij === KLAPPER && !T(k.id)) {
    const vanaf = klapperVanaf(k.boom),
      pot = potVan(k.boom);
    if (pot.level < vanaf) return 'Klapper, open vanaf level ' + vanaf + pot.van;
  }
  return puntenVoor(k) > 0 ? '' : 'Geen punten, elk level geeft er een';
}
export const kanTalent = k => !waaromNiet(k);
export function kiesTalent(k) {
  if (!kanTalent(k)) return false;
  S.talenten[k.id] = T(k.id) + 1;
  potVan(k.boom).punten--;
  stuur('stats');
  stuur('uiterlijk');
  stuur('geleerd', k, T(k.id));
  return true;
}
// hoeveel verschillende skills en hoeveel punten er in een tak zitten
export const inTak = (boom, tak) => {
  const l = boomVan(boom).filter(t => t.tak === tak && T(t.id));
  return { skills: l.length, punten: l.reduce((s, t) => s + T(t.id), 0) };
};
// de tak met de meeste punten, vanaf zoveel skills (anders niets). Zo krijg je je titel
export function sterksteTak(boom, vanaf) {
  const l = BOMEN[boom].takken.map((tak, i) => ({ tak, ...inTak(boom, i) })).filter(x => x.skills >= vanaf);
  return l.sort((a, b) => b.punten - a.punten)[0]?.tak;
}
export const speelstijl = () => sterksteTak(S.klasse, 3);
// een skill uit een boom van jezelf. Wat er nog staat van een onderdeel dat nu uit is blijft gewoon bewaard
const vanJou = id => !!TALENTEN[id] && !BOMEN[TALENTEN[id].boom].pot;
// wissel je voor level 25 van klasse, dan krijg je de punten uit je oude boom terug. Daarna houd je beide
export function wisAndereKlasse() {
  let n = 0;
  for (const [id, v] of Object.entries(S.talenten))
    if (vanJou(id) && TALENTEN[id].boom !== S.klasse) {
      n += v;
      delete S.talenten[id];
    }
  S.punten += n;
  stuur('stats');
  return n;
}
// opnieuw verdelen: je eigen skills bij Meester Do
export function wisTalenten() {
  for (const boom of Object.keys(BOMEN)) if (!BOMEN[boom].pot) wisBoom(boom);
}
// alle punten uit één boom terug
export function wisBoom(boom) {
  const pot = potVan(boom);
  for (const [id, v] of Object.entries(S.talenten))
    if (TALENTEN[id]?.boom === boom) {
      pot.punten += v;
      delete S.talenten[id];
    }
  stuur('stats');
  stuur('uiterlijk');
}
// sterren: vanaf level 35 elke vijf levels een
export const sterrenTegoed = () =>
  Math.max(0, Math.floor((S.level - 30) / 5)) - Object.values(S.sterren).reduce((s, n) => s + n, 0);

// wat je uitrusting en talenten samen opleveren
export function stats() {
  const kl = KLASSEN[S.klasse],
    L = S.level,
    g = { aanval: 0, leven: 0, pantser: 0, krit: 0, haast: 0 },
    lijst = werkzaam(S),
    tel = naam => somVan(S, lijst, naam),
    keer = naam => factorVan(S, lijst, naam),
    gunst = 1 + 0.01 * (S.gunst || 0),
    taai = 1 + 0.01 * Math.min(L, 40), // je wordt vanzelf taaier
    meester = 1 + 0.01 * Math.max(0, L - 30); // na level 30: elk level een beetje sterker, zonder einde
  for (const s of SLOTS)
    for (const [k, v] of Object.entries(S.aan[s]?.st || {})) g[k] += Math.round(v * (1 + 0.1 * (S.aan[s].plus || 0)));
  return {
    maxLeven: Math.round(((90 + 22 * L) * kl.levenF + g.leven) * taai * meester * keer('leven') * gunst),
    aanval: 10 + 4 * L + g.aanval,
    pantser: Math.round(g.pantser * kl.pantserF * keer('pantser')),
    krit: 5 + g.krit + kopRang() + tel('krit'),
    kritSchade: 1.75 + tel('kritSchade'),
    haast: g.haast / 100 + tel('haast'),
    snelheid: 1 + tel('snelheid'),
    schade: keer('schade') * gunst * meester * (1 + 0.04 * geb('oefenveld')),
    effecten: lijst.effecten, // de namen, zie inhoud/effecten.js
    sets: setsVan(S),
  };
}
export function krijgXp(n) {
  if (S.level >= MAX_LEVEL) return;
  S.xp += Math.round(n * factor('xp', { talent: 0.06 * geb('huis') + 0.04 * Math.max(0, geb('bibliotheek') - 1) }));
  while (S.level < MAX_LEVEL && S.xp >= xpNodig(S.level)) {
    S.xp -= xpNodig(S.level);
    S.level++;
    S.punten++;
    stuur('level', S.level);
  }
  if (S.level >= MAX_LEVEL) S.xp = 0;
  stuur('xp');
}
export const TAS_MAX = 30;
export function tasVol() {
  return S.tas.length >= TAS_MAX;
}
// de tas is vol en er komt iets bij: verkoop het slechtste stuk dat erin zit (rommel eerst, daarna de zwakste uitrusting).
// Geeft terug wat er verkocht is, of null als het nieuwe stuk zelf het slechtste is. Drankjes en ander spul blijven altijd.
const verkoopWaarde = it => Math.max(1, Math.round((it.prijs || 4) * 0.25));
export function maakPlaats(nieuw) {
  let slechtst = null,
    laagste = Infinity;
  for (const it of S.tas) {
    if (it.spul || it.relikwie) continue;
    const w = it.rommel ? -1 : score(it);
    if (w < laagste) {
      laagste = w;
      slechtst = it;
    }
  }
  if (!slechtst || laagste >= (nieuw.rommel ? -1 : score(nieuw))) return null;
  S.tas.splice(S.tas.indexOf(slechtst), 1);
  const goud = verkoopWaarde(slechtst);
  S.goud += goud;
  return { it: slechtst, goud };
}
export function inTas(it) {
  // voorwerp of { spul, n }
  if (it.spul) {
    const al = S.tas.find(t => t.spul === it.spul);
    if (al) {
      al.n += it.n || 1;
      stuur('tas');
      return true;
    }
  }
  if (tasVol()) return false;
  S.tas.push(it.spul ? { spul: it.spul, n: it.n || 1 } : it);
  stuur('tas');
  return true;
}
export function uitTas(it, n = 1) {
  const i = S.tas.indexOf(it);
  if (i < 0) return;
  if (it.spul && it.n > n) it.n -= n;
  else S.tas.splice(i, 1);
  stuur('tas');
}
export const telSpul = naam => S.tas.find(t => t.spul === naam)?.n || 0;
export function trekAan(it) {
  const i = S.tas.indexOf(it);
  if (i < 0 || !it.slot) return;
  const oud = S.aan[it.slot];
  S.aan[it.slot] = it;
  // onthoud hoe het eruitziet, voor de kleedkamer
  if (!it.relikwie && it.slot !== 'ring' && it.slot !== 'wapen') {
    S.kast ||= {};
    const l = (S.kast[it.slot] ||= []),
      sl = [it.kl, it.stijl, it.kl2, it.vorm, it.schild].join('');
    if (!l.some(x => x.sl === sl)) {
      const { naam, kl, kl2, stijl, vorm, schild, z } = it;
      l.push({ sl, naam, kl, kl2, stijl, vorm, schild, tint: true, z });
      if (l.length > 40) {
        // het oudste eruit: wat je in de kleedkamer had gekozen schuift mee
        l.shift();
        if (S.mom?.[it.slot] > 0) S.mom[it.slot]--;
        else if (S.mom) delete S.mom[it.slot];
      }
    }
  }
  if (oud) S.tas[i] = oud;
  else S.tas.splice(i, 1);
  stuur('tas');
  stuur('stats');
  stuur('uiterlijk');
}
// je krijgt een voorwerp (een beloning, een vondst): het gaat in je tas, bij een volle tas gaat het slechtste stuk eruit,
// en is het beter dan wat je draagt dan trek je het meteen aan (als die instelling aanstaat; vervloekte stukken nooit vanzelf)
export function krijgItem(it) {
  let ok = inTas(it);
  if (!ok && maakPlaats(it)) ok = inTas(it);
  if (ok && instel.autoAan !== false && !it.rommel && !it.vloek && it.slot && isBeter(it)) trekAan(it);
  return ok;
}
// is dit voorwerp beter dan wat je aan hebt? (ruwe score)
export const score = it =>
  it
    ? (it.st.aanval || 0) * 3 +
      (it.st.leven || 0) * 0.35 +
      (it.st.pantser || 0) * 1.1 +
      (it.st.krit || 0) * 9 +
      (it.st.haast || 0) * 8 +
      (it.effect ? it.ilvl * 2 : 0)
    : 0;
export const isBeter = it => it.slot && score(it) > score(S.aan[it.slot]) * 1.02;
