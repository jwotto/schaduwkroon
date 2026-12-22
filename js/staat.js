// De spelstand: wat bewaard wordt (S) en wat er nu in de wereld gebeurt (G).
import { KLASSEN } from './inhoud/klassen.js';
import { BOOM } from './inhoud/talenten.js';
import { SLOTS, zetItemNr, maakItem } from './inhoud/uitrusting.js';
import { xpNodig, MAX_LEVEL } from './inhoud/niveaus.js';
import { RUNEN } from './inhoud/runen.js';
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
  speler: null,
  botto: null,
  vijanden: [],
  npcs: [],
  dingen: [],
  cam: { yaw: 0, pitch: 0.28, afstand: 7.5, zoom: 0 },
  richt: { punt: null, vijand: null, grond: null },
  kerker: null,
  baas: null,
};
export let S = null;
export function nieuwSpel(o = {}) {
  const klasse = o.klasse || 'avonturier'; // een nieuw spel begint met een gekozen klasse; avonturier bestaat alleen nog in oude spelstanden
  S = {
    v: 2,
    kaartV2: true,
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
    punten: 0,
    vlaggen: {},
    scherven: 0,
    boek: {},
    kop: 0,
    pos: null,
    bottoStand: 'gewoon',
    bottoVolg: true,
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
    // de nieuwe vaardighedenkaart: één keer krijg je al je punten terug om opnieuw te verdelen, en Botto krijgt zijn eigen punten (één per level)
    if (!S.kaartV2) {
      let n = 0;
      for (const [id, v] of Object.entries(S.talenten || {})) if (!id.startsWith('b_')) n += v;
      S.talenten = {};
      S.punten = (S.punten || 0) + n;
      S.botto ||= {};
      S.botto.punten = Math.max(0, (S.botto.lvl || 1) - 1);
      S.kaartV2 = true;
      S.kaartMelding = true;
    }
    let hoogste = 0;
    for (const it of [...S.tas, ...Object.values(S.aan)]) if (it && it.id) hoogste = Math.max(hoogste, it.id);
    zetItemNr(hoogste + 1);
    return S;
  } catch {
    return null;
  }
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
export const T = id => (S && S.talenten[id]) || 0;
// zegens: tijdelijke krachten die alleen tijdens deze expeditie gelden
export const Z = id => (S && S.run && S.run.zegens[id]) || 0;
// grondstoffen (hout, steen, ijzer…): geen plek in je tas, gewoon een voorraad
// op welk level krijg je een kracht (slot 0 tot 3) of je ultieme kracht (slot 4)? Dat verschilt per klasse
export const vLevel = slot => {
  const kl = KLASSEN[S.klasse];
  return slot === 4 ? (kl.ultLevel ?? 22) : (kl.vLevels || [10, 12, 15, 18])[slot];
};
export function krijgStof(naam, n = 1) {
  S.voorraad ||= {};
  S.voorraad[naam] = (S.voorraad[naam] || 0) + n;
  if (S.run) S.run.buit[naam] = (S.run.buit[naam] || 0) + n;
}
// niveau van een gebouw in de stad
export const geb = id => (S && S.stad && S.stad.gebouwen && S.stad.gebouwen[id]) || 0;
export const stof = naam => (S.voorraad && S.voorraad[naam]) || 0;
// de vaardighedenkaart groeit vanuit het midden: de eerste ring van elke tak ligt open, daarna kun je alleen leren wat grenst aan iets dat je al hebt
// (een vaardigheid in dezelfde tak, één ring dichter bij het midden)
export const talentBereikbaar = k =>
  k.rij === 0 || (BOOM[S.klasse] || []).some(t => t.tak === k.tak && t.rij === k.rij - 1 && T(t.id) > 0);
// de vaardigheden van Botto (b_...) betaal je met zijn eigen punten, de rest met de jouwe
export const vanBotto = k => k.id.startsWith('b_');
export const puntenVoor = k => (vanBotto(k) ? S.botto?.punten || 0 : S.punten);
export function kanTalent(k) {
  return puntenVoor(k) > 0 && T(k.id) < k.max && talentBereikbaar(k);
}
export function kiesTalent(k) {
  if (!kanTalent(k)) return false;
  S.talenten[k.id] = T(k.id) + 1;
  if (vanBotto(k)) S.botto.punten--;
  else S.punten--;
  stuur('stats');
  return true;
}
// na het kiezen van een klasse: wat je al had geleerd blijft staan (Lenig, Taai, Handig en Botto horen bij elke klasse).
// Alleen vaardigheden die jouw nieuwe klasse niet kent krijg je als punten terug.
export function wisAndereKlasse() {
  const kent = new Set((BOOM[S.klasse] || []).map(t => t.id));
  let n = 0;
  for (const [id, v] of Object.entries(S.talenten))
    if (!kent.has(id)) {
      n += v;
      delete S.talenten[id];
    }
  S.punten += n;
  stuur('stats');
  return n;
}
export function wisTalenten() {
  let n = 0,
    nb = 0;
  for (const [id, v] of Object.entries(S.talenten))
    if (id.startsWith('b_')) nb += v;
    else n += v;
  S.talenten = {};
  S.punten += n;
  S.botto ||= {};
  S.botto.punten = (S.botto.punten || 0) + nb;
  stuur('stats');
}

// wat je uitrusting en talenten samen opleveren
export function stats() {
  const kl = KLASSEN[S.klasse],
    L = S.level,
    g = { aanval: 0, leven: 0, pantser: 0, krit: 0, haast: 0 },
    effecten = {};
  for (const s of SLOTS) {
    const it = S.aan[s];
    if (!it) continue;
    for (const [k, v] of Object.entries(it.st)) g[k] += Math.round(v * (1 + 0.1 * (it.plus || 0)));
    if (it.effect) effecten[it.effect] = true;
  }
  if (S.run)
    for (const k of ['brand', 'gif', 'roof', 'licht', 'doorn', 'web', 'driesprong']) if (S.run.zegens[k]) effecten[k] = true;
  // runen in de vakjes van je uitrusting, en meubels in je huis
  const rn = {};
  for (const s of SLOTS)
    for (const r of S.aan[s]?.runen || []) {
      rn[r] = (rn[r] || 0) + 1;
      if (RUNEN[r][2]) effecten[RUNEN[r][2]] = true;
    }
  const mb = S.meubels || {},
    bazen = [0, 1, 2, 3, 4].filter(i => S.vlaggen['baasweg_' + i]).length;
  // sets (2, 4 of 6 stukken van dezelfde wereld), gewicht en vloeken
  const sets = {},
    gew = { licht: 0, zwaar: 0 },
    vloek = {};
  for (const s of SLOTS) {
    const it = S.aan[s];
    if (!it) continue;
    if (it.set) sets[it.set] = (sets[it.set] || 0) + 1;
    if (it.gewicht) gew[it.gewicht]++;
    if (it.vloek) vloek[it.vloek] = (vloek[it.vloek] || 0) + 1;
  }
  const st_ = (id, n) => ((sets[id] || 0) >= n ? 1 : 0);
  if (st_('woud', 4)) effecten.gif = true;
  if (st_('woud', 6)) effecten.driesprong = true;
  if (st_('berg', 4)) effecten.doorn = true;
  if (st_('zand', 4)) effecten.licht = true;
  if (st_('schaduw', 4)) effecten.roof = true;
  effecten.sets = sets;
  effecten.vloek = vloek;
  effecten.rolSnel = st_('marken', 6);
  effecten.goudF = 0.15 * st_('zand', 2) + 0.1 * (rn.geluk || 0);
  effecten.wachtF = 0.04 * gew.zwaar;
  const levenT =
    1 + 0.05 * T('j_leven') + 0.06 * T('k_leven') + 0.06 * T('m_leven') + 0.05 * T('a_leven') + 0.01 * T('a_meester');
  return {
    maxLeven: Math.round(
      ((90 + 22 * L) * kl.levenF + g.leven) *
        levenT *
        (1 + 0.2 * Z('leven')) *
        (1 + 0.08 * st_('marken', 2)) *
        (effecten.r_reus ? 1.25 : 1) *
        (S.aan.amulet?.relikwie === 'bloed' ? 0.9 : 1) *
        (1 + 0.08 * (rn.leven || 0)) *
        (mb.kachel ? 1.03 : 1) *
        (1 + 0.01 * (S.gunst || 0)),
    ),
    aanval: 10 + 4 * L + g.aanval,
    pantser: Math.round(g.pantser * kl.pantserF * (1 + 0.08 * T('k_pantser')) * (1 + 0.15 * st_('berg', 2))),
    krit: 8 * st_('woud', 2) + 10 * Z('krit') + 5 + g.krit + kopRang(),
    haast: g.haast / 100 + 0.12 * Z('haast') + 0.15 * st_('zand', 6) + 0.06 * (rn.haast || 0),
    snelheid:
      (mb.tapijt ? 0.02 : 0) +
      (effecten.r_krimp ? 0.12 : 0) -
      (effecten.r_reus ? 0.05 : 0) +
      0.1 * st_('marken', 4) +
      0.015 * (gew.licht - gew.zwaar) -
      0.06 * (vloek.traag || 0) +
      0.03 * T('a_voet') +
      0.08 * Z('snel') +
      1 +
      0.03 * (T('j_voet') + T('k_voet') + T('m_voet')) +
      (effecten.snel ? 0.08 : 0),
    schade:
      (1 + 0.01 * (S.gunst || 0)) *
      (1 + 0.06 * (rn.kracht || 0)) *
      (1 + (mb.plank ? 0.03 * bazen : 0)) *
      (1 + 0.08 * st_('schaduw', 2) + 0.25 * st_('schaduw', 6) + 0.2 * st_('berg', 6)) *
      (1 + 0.01 * T('a_meester')) *
      (1 + 0.15 * Z('schade')) *
      (1 + 0.04 * geb('oefenveld')),
    effecten,
  };
}
export function krijgXp(n) {
  if (S.level >= MAX_LEVEL) return;
  S.xp += Math.round(
    n * (S.meubels?.bed ? 1.04 : 1) * (1 + 0.05 * T('a_xp') + 0.06 * geb('huis') + 0.04 * Math.max(0, geb('bibliotheek') - 1)),
  );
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
      sl = it.kl + (it.stijl || '') + (it.kl2 || '');
    if (!l.some(x => x.sl === sl)) {
      l.push({ sl, naam: it.naam, kl: it.kl, kl2: it.kl2, stijl: it.stijl, z: it.z });
      if (l.length > 24) l.shift();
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
