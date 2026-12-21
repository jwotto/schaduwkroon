// Expedities: een kerker die elke keer anders wordt opgebouwd uit losse kamers (vechten, platformstukken, rust, schat, eind),
// met een eigen doel per missie, zegens onderweg en een einde als je neergaat.
import { THREE, scene, MAT, vorm, doos, cil, kegel, bol } from './render.js';
import { K, TAU, klem, rnd, zaad, stuur, op, tint } from './basis.js';
import { platform, bouw, bouwKerker, bouwLos, losBlok, zetVanger, ruimExpeditie, botst, grond, puntVast } from './wereld.js';
import { G, S, T, bewaar, krijgStof, krijgXp, inTas, Z, geb, krijgItem } from './staat.js';
import { maakItem, maakUniek, xpQuest, VIJAND, verrijk, BAASBUIT, KLASSEN, willekeurigRelikwie } from './data.js';
import { maakVijand, wisVijanden, laatVallen, monsterStem } from './vijanden.js';
import { schadeVijand, duw } from './spel.js';
import { stoot, ring, flits, getal, v3, schadeSpeler, zetSpeler, wisGevaren, wisProjectielen, genees, herreken, kan, cameraNu, projectielen } from './spel.js';
import { ding, dingWeg, werkers, MODEL } from './dingen.js';
import { plaatjeIn } from './buitplaatjes.js';
import { kerkers } from './oefenkamer.js';
import { sfx } from './geluid.js';
import { wensTekst } from './maat.js';

const TG = 4, OX = 3000, OZ = 0, OY = 20;

// ------------------------------------------------------------------ werelden en hun thema's
// elk thema: eigen monsters (zwak, schut, sterk, vlieg) en kleuren van vloer, muur en platforms. Per expeditie wordt er één gekozen, zodat dezelfde wereld er steeds anders uitziet
export const WERELDEN = [
  { id: 'marken', kleur: K.MINT, naam: 'De Groene Marken', lvl: 1, stof: 'hout', baas: 'goblinbaas', zwak: ['goblin', 'wolf', 'everzwijn'], schut: ['goblinboog'], sterk: ['bandiet'], vlieg: ['vleermuis'], elite: 'trol',
    themas: [{ naam: 'Mosgroeve', zwak: ['goblin', 'wolf', 'slijm'], schut: ['goblinboog'], sterk: ['boomgeest'], vlieg: ['vleermuis'], lucht: 0x16302a, vloer: [0x4f8a5f, 0x477e56], muur: 0x2d4a3a, rand: 0x7fc08a, plat: 0x8fd49a, beweeg: 0xf2c14e },
      { naam: 'Rovershol', zwak: ['rat', 'goblin', 'rat'], schut: ['goblinboog'], sterk: ['bandiet'], vlieg: ['vleermuis'], lucht: 0x2a2018, vloer: [0x8a6f4d, 0x7d6444], muur: 0x4a3a28, rand: 0xb8935f, plat: 0xd9a866, beweeg: 0xff8a5c },
      { naam: 'Oude Kelder', zwak: ['rat', 'spin', 'rat'], schut: ['goblinboog'], sterk: ['skelet'], vlieg: ['vleermuis'], lucht: 0x1c2233, vloer: [0x5d688a, 0x545e7e], muur: 0x2f3654, rand: 0x8c98c4, plat: 0x7fd6b0, beweeg: 0x9a6bff }] },
  { id: 'woud', kleur: K.BUBBLEGUM, naam: 'Het Schemerwoud', lvl: 7, stof: 'zijde', baas: 'spinnenkoningin', zwak: ['spin', 'gifspin', 'schemerwolf', 'slijm'], schut: ['heks'], sterk: ['boomgeest'], vlieg: ['vleermuis'], elite: 'trol',
    themas: [{ naam: 'Spinnengrot', zwak: ['spin', 'gifspin', 'gifspin'], schut: ['heks'], sterk: ['boomgeest'], vlieg: ['vleermuis'], lucht: 0x0e1620, vloer: [0x2a4a55, 0x24424d], muur: 0x1b2e3a, rand: 0x3a6a70, plat: 0x58a39a, beweeg: 0x6fd13f, lava: 0x6fd13f },
      { naam: 'Zwammenkelder', zwak: ['slijm', 'gifspin', 'rat'], schut: ['heks', 'imp'], sterk: ['boomgeest'], vlieg: ['schim'], lucht: 0x1a1030, vloer: [0x4a3a6a, 0x423360], muur: 0x2a1f44, rand: 0x9a6bff, plat: 0xf9b3d5, beweeg: 0x6fd13f, lava: 0x6fd13f },
      { naam: 'Wortelgangen', zwak: ['schemerwolf', 'everzwijn', 'wolf'], schut: ['goblinboog', 'heks'], sterk: ['steengolem'], vlieg: ['vleermuis'], lucht: 0x12180e, vloer: [0x55603a, 0x4c5633], muur: 0x2e3420, rand: 0x8a9a55, plat: 0xb8c46a, beweeg: 0xf2c14e }] },
  { id: 'berg', kleur: K.BLAUW, naam: 'De Donderbergen', lvl: 13, stof: 'ijzer', baas: 'orkbaas', zwak: ['ork', 'rat', 'ork'], schut: ['orksjamaan', 'harpij'], sterk: ['steengolem'], vlieg: ['harpij'], elite: 'trol',
    themas: [{ naam: 'Orkenmijn', zwak: ['ork', 'rat', 'ork'], schut: ['orksjamaan'], sterk: ['steengolem'], vlieg: ['vleermuis'], lucht: 0x1a1214, vloer: [0x6b5a52, 0x5f4f48], muur: 0x3d302c, rand: 0x8a7468, plat: 0xc98a5a, beweeg: 0xff9a3c, lava: 0xff7a3c },
      { naam: 'IJsgrot', zwak: ['schemerwolf', 'ork', 'slijm'], schut: ['harpij'], sterk: ['steengolem'], vlieg: ['harpij'], lucht: 0x10203a, vloer: [0x7f9fc4, 0x7494b8], muur: 0x3d5a80, rand: 0xbfe0ff, plat: 0xdff0ff, beweeg: 0x6aa8ff },
      { naam: 'Dwergenhal', zwak: ['skelet', 'ork', 'bandiet'], schut: ['orksjamaan', 'botmagier'], sterk: ['doodsridder'], vlieg: ['schim'], lucht: 0x161420, vloer: [0x5a5870, 0x514f66], muur: 0x33313f, rand: 0xe8b84a, plat: 0xe8b84a, beweeg: 0xff5757, lava: 0xff7a3c }] },
  { id: 'zand', kleur: K.ZON, naam: 'De Gloeiende Zanden', lvl: 19, stof: 'glas', baas: 'farao', zwak: ['skelet', 'schorpioen', 'skelet'], schut: ['djinn'], sterk: ['mummie'], vlieg: ['djinn'], elite: 'trol',
    themas: [{ naam: 'Tombe', zwak: ['skelet', 'schorpioen', 'rat'], schut: ['botmagier'], sterk: ['mummie'], vlieg: ['schim'], lucht: 0x1f1608, vloer: [0xe6c27e, 0xdcb56e], muur: 0xb07a48, rand: 0xe6b877, plat: 0xfff069, beweeg: 0x38c789 },
      { naam: 'Verzonken Tempel', zwak: ['schorpioen', 'slijm', 'spin'], schut: ['djinn'], sterk: ['steengolem'], vlieg: ['djinn'], lucht: 0x0e2a30, vloer: [0x6fb0a0, 0x65a394], muur: 0x2f6a66, rand: 0xa8e0c8, plat: 0xe6c27e, beweeg: 0xff8a5c },
      { naam: 'Glasgrot', zwak: ['schorpioen', 'gifspin', 'skelet'], schut: ['djinn', 'zandworm'], sterk: ['mummie'], vlieg: ['imp'], lucht: 0x2a1020, vloer: [0xd98aa0, 0xcc7f95], muur: 0x7a3a55, rand: 0xffc4d6, plat: 0xfff069, beweeg: 0x9fd8ff }] },
  { id: 'schaduw', kleur: K.KORAAL, naam: 'De Schaduwlanden', lvl: 25, stof: 'schaduwsteen', baas: 'lich', zwak: ['doodsridder', 'imp', 'skelet'], schut: ['botmagier', 'imp'], sterk: ['schim'], vlieg: ['imp'], elite: 'demon',
    themas: [{ naam: 'Schaduwburcht', lucht: 0x120a1c, vloer: [0x4a4560, 0x423d57], muur: 0x2a2440, rand: 0x7a4fc4, plat: 0x9a6bff, beweeg: 0xff5757, lava: 0x9a6bff },
      { naam: 'Beenderkelder', zwak: ['skelet', 'rat', 'skelet'], schut: ['botmagier'], sterk: ['mummie', 'doodsridder'], vlieg: ['schim'], lucht: 0x14141c, vloer: [0x8a8a98, 0x7e7e8c], muur: 0x44444f, rand: 0xdcdce6, plat: 0xfffefb, beweeg: 0x9a6bff, lava: 0x9a6bff },
      { naam: 'Niemandsland', lucht: 0x200a10, vloer: [0x6a3a44, 0x60333d], muur: 0x3a1a22, rand: 0xff5757, plat: 0xff8a5c, beweeg: 0xfff069, lava: 0xff5757 }] },
];
export const STOF = { hout: ['Hout', '#38c789'], steen: ['Steen', '#fffefb'], zijde: ['Zijde', '#f9b3d5'], ijzer: ['IJzer', '#0061e0'], glas: ['Glas', '#fff069'], schaduwsteen: ['Schaduwsteen', '#1a1a2e'], kristal: ['Kristal', '#ff5757'], onderdeel: ['Onderdelen', '#fff069'] };

// ------------------------------------------------------------------ zegens
export const ZEGENS = {
  schade: ['Scherp gemaakt', '15% meer schade.', 'zwaard'], leven: ['Dikke huid', '20% meer leven.', 'hart'], snel: ['Lichte voeten', '8% sneller lopen.', 'spring'], krit: ['Gelukje', '10% meer kans op een kritieke treffer.', 'ster'],
  haast: ['Koffie', 'Je valt 12% sneller aan.', 'bliksem'], brand: ['Lucifer', 'Je treffers zetten vijanden in brand.', 'vuur', 1], gif: ['Gifbeker', 'Je treffers vergiftigen.', 'drank', 1], roof: ['Vampiertje', 'Je geneest een beetje bij elke treffer.', 'hart', 1],
  licht: ['Statisch', 'Elke vijfde treffer slaat over op vijanden in de buurt.', 'bliksem', 1], doorn: ['Stekelvarken', 'Wie jou van dichtbij raakt, krijgt een deel terug.', 'schild', 1], driesprong: ['Derde sprong', 'Je kunt drie keer springen.', 'spring', 1],
  fles: ['Extra fles', 'Je krijgt er nu een geneesdrankje bij.', 'drank'], goud: ['Gouden neus', '40% meer goud.', 'munt'], stof: ['Grote zakken', '40% meer grondstoffen.', 'tas'], stamp: ['Loden schoenen', 'Je grondstamp raakt een groter gebied en doet 50% meer schade.', 'spring'],
  tegen: ['Kaatsbal', 'Een tegenstoot verdooft alle vijanden om je heen.', 'schild', 1], botto: ['Botto op dreef', 'Botto schiet veel harder.', 'robot'],
};

// ------------------------------------------------------------------ missies
const BIJV = ['Vochtige', 'Verdachte', 'Tochtige', 'Vergeten', 'Kleverige', 'Echoënde', 'Scheve', 'Onbetaalde', 'Rammelende', 'Halfvolle', 'Dubieuze', 'Gezellige', 'Iets Te Stille', 'Derdehands', 'Onverzekerde'];
const VAN = ['van Oom Knars', 'zonder Nooduitgang', 'met Uitzicht', 'van de Buren', 'waar het Tocht', 'vol Regels', 'van Tante Grom', 'met Achterstallig Onderhoud', 'die Niemand Wilde', 'van Vroeger', 'met de Rare Lucht', 'onder de Wasmand'];
export const DOELEN = {
  baas: { naam: 'Versla de baas', tekst: m => `Aan het eind zit ${VIJAND[WERELDEN[m.wereld].baas].naam}. Die moet weg.` },
  red: { naam: 'Bevrijd een bewoner', tekst: () => 'Iemand zit opgesloten in de laatste kamer. Versla de bewakers en maak de kooi open.' },
  kristal: { naam: 'Zoek de kristallen', tekst: m => `Er liggen ${m.n} kristallen verstopt, meestal op vervelende plekken. Vind ze allemaal en ga naar de uitgang.` },
  jacht: { naam: 'Grote schoonmaak', tekst: m => `Versla ${m.n} keer een ${VIJAND[m.soort].naam.toLowerCase()} en daarna hun aanvoerder.` },
  zegel: { naam: 'Breek de zegels', tekst: () => 'In de laatste kamer staan drie zegels. Elk zegel dat je breekt roept bewakers op.' },
};
// eigenaardigheden: op hoger gevaar heeft een missie een extra regel, met meer beloning
export const EIGEN = { taai: ['Taaie rakkers', 'Vijanden hebben 40% meer leven.'], droog: ['Droogte', 'Je hebt maar één geneesdrankje.'], druk: ['Druk bezocht', 'Twee vijanden extra in elke gevechtskamer.'], kaal: ['Geen zegens', 'Onderweg krijg je geen zegens.'], broos: ['Glazen botten', 'Je krijgt 25% meer schade.'] };
export const BAAS_GEVAAR = 4;
// hoe vaak moet je een gevaar halen voor het volgende opengaat
export const nodigVoor = g => g <= 1 ? 1 : 2;
// het level van de vijanden bij een wereld en een gevaar; voorbij gevaar 5 loopt het sneller op
export const levelVan = (wereld, gevaar) => WERELDEN[wereld].lvl + (gevaar - 1) * 2 + Math.max(0, gevaar - 5);
// ben je een gevaar ontgroeid (vier levels of meer erboven), dan gaat het volgende vanzelf open. Geeft terug hoeveel stappen erbij kwamen.
export function groeiGevaar() {
  S.vrij ||= { 0: 1 }; let erbij = 0;
  for (const w of Object.keys(S.vrij).map(Number)) while (S.vrij[w] < 9 && (S.level || 1) >= levelVan(w, S.vrij[w]) + 4) { S.vrij[w]++; erbij++; }
  return erbij;
}
export function maakMissies() {
  S.vrij ||= { 0: 1 }; S.missieZaad ||= 1;
  const r = zaad(S.missieZaad * 7919 + 13), ri = (a, b) => a + Math.floor(r() * (b - a + 1)), rk = l => l[Math.floor(r() * l.length)], uit = [];
  const open = Object.keys(S.vrij).map(Number).sort();
  for (let i = 0; i < 3; i++) {
    const wereld = i === 0 ? open[open.length - 1] : rk(open), top = S.vrij[wereld], W = WERELDEN[wereld];
    const bevrijd = i === 1 && Object.keys(S.stad?.bewoners || {}).length < 21;   // zolang er bewoners vermist zijn hangt er altijd een bevrijdingsmissie
    const gevaar = i === 0 || bevrijd ? top : Math.max(1, top - ri(i === 1 ? 0 : 1, i === 1 ? 1 : 3));   // belangrijke missies zijn altijd op het hoogste gevaar, dus ze tellen mee voor het volgende
    // de baas van een wereld komt vrij zodra je daar gevaar 3 aankunt; wie hem verslaat opent de volgende wereld
    let doel = rk(['kristal', 'jacht', 'zegel', 'red', 'kristal', 'jacht']);
    if (i === 0 && top >= BAAS_GEVAAR && !S.vlaggen['baasweg_' + wereld]) doel = 'baas';
    if (bevrijd) doel = 'red';
    const m = { wereld, gevaar, doel, zaad: S.missieZaad * 31 + i * 7 + 5, thema: ri(0, W.themas.length - 1), kamers: 5 + Math.min(6, gevaar) };
    if (doel === 'kristal') m.n = 3 + Math.min(2, Math.floor(gevaar / 2)); if (doel === 'jacht') { m.soort = rk(W.themas[m.thema].zwak || W.zwak); m.n = 5 + gevaar * 2; }
    if (gevaar >= 3 && r() < 0.35 + 0.1 * gevaar) m.eigen = rk(Object.keys(EIGEN)); if (gevaar >= 6 && r() < 0.5) { let e2; do e2 = rk(Object.keys(EIGEN)); while (e2 === m.eigen); m.eigen2 = e2; }
    m.naam = `De ${rk(BIJV)} ${W.themas[m.thema].naam} ${rk(VAN)}`;
    m.lvl = levelVan(wereld, gevaar);
    // een belangrijke missie (een bewoner of een schildplaat) groeit met je mee: nooit meer dan één level onder jou. Gewone missies blijven op hun eigen level.
    if (doel === 'baas' || doel === 'red' && bevrijd) m.lvl = Math.max(m.lvl, (S.level || 1) - 1);
    const ef = 1 + (m.eigen ? 0.5 : 0) + (m.eigen2 ? 0.5 : 0); m.goud = Math.round((30 + 22 * m.lvl) * (1 + 0.25 * gevaar) * (doel === 'baas' ? 2 : 1) * ef); m.stof = Math.round((6 + gevaar * 4) * ef);
    uit.push(m);
  }
  // de kerker van de dag: voor iedereen dezelfde, één keer per dag dubbel goud. Telt niet mee voor het vrijspelen
  { const dag = new Date().toISOString().slice(0, 10), dz = [...dag].reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, 7), rd = zaad(dz), wereld = open[open.length - 1], W = WERELDEN[wereld], top = S.vrij[wereld];
    const m = { dag, wereld, gevaar: Math.max(1, top), doel: ['kristal', 'jacht', 'zegel'][Math.floor(rd() * 3)], zaad: dz, thema: Math.floor(rd() * W.themas.length), kamers: 6 + Math.min(6, top) };
    if (m.doel === 'kristal') m.n = 4; if (m.doel === 'jacht') { m.soort = W.zwak[Math.floor(rd() * W.zwak.length)]; m.n = 8 + top; }
    m.naam = 'De Kerker van de Dag'; m.lvl = W.lvl + (m.gevaar - 1) * 2 + Math.max(0, m.gevaar - 5); m.goud = Math.round((30 + 22 * m.lvl) * (1 + 0.25 * m.gevaar) * (S.dagKlaar === dag ? 1 : 2)); m.stof = 8 + m.gevaar * 4; uit.push(m); }
  return uit;
}

// ------------------------------------------------------------------ kamers
// een kamer geeft: w, h (tegels, met muur), rIn, rOut (rij van de deuren), uitY (hoe hoog de uitgang ligt), teken(i, j) voor de plattegrond en bouw(k) voor alles wat erin staat
const KAMERS = {
  start(c) { return { w: 7, h: 7, rIn: -1, rOut: 3, uitY: 0, soort: 'start', bouw(k) { k.portaal(2, 3); } }; },
  arena(c) {
    const w = 9 + 2 * c.ri(0, 1), h = 9 + 2 * c.ri(0, 1), mid = (h - 1) / 2, zuil = new Set(), gat = new Set();
    for (let n = c.ri(1, 4); n > 0; n--) { const i = c.ri(3, w - 4), j = c.ri(2, h - 3); if (j !== mid) zuil.add(i + ',' + j); }
    if (c.r() < 0.35) for (let n = c.ri(1, 3); n > 0; n--) { const i = c.ri(3, w - 4), j = c.ri(2, h - 3); if (j !== mid && !zuil.has(i + ',' + j)) gat.add(i + ',' + j); }
    const balkon = c.gevaar >= 2 && c.r() < 0.6;
    return { w, h, rIn: mid, rOut: mid, uitY: 0, soort: 'gevecht', slot: true, teken: (i, j) => gat.has(i + ',' + j) ? ' ' : '.',
      bouw(k) {
        for (const s_ of zuil) { const [i, j] = s_.split(',').map(Number); k.zuil(i, j); }
        const vrij = []; for (let i = 3; i < w - 1; i++) for (let j = 1; j < h - 1; j++) if (!zuil.has(i + ',' + j) && !gat.has(i + ',' + j)) vrij.push([i, j]);
        const pak = () => vrij.splice(Math.floor(c.r() * vrij.length), 1)[0] || [w - 3, mid];
        if (balkon) for (const j of [1.5, h - 2.5]) { k.plat(w - 2.5, j, 2.9, 2, 2, { rand: true }); k.vijand(c.rk(c.W.schut), w - 2.5, j, { y: k.y + 3.5 }); }
        const n = Math.min(12, 3 + Math.ceil(Math.min(9, c.gevaar) * 0.75) + (k.nr > 3 && c.gevaar > 1 ? 1 : 0) + (c.eigen('druk') ? 2 : 0));   // loopt rustig op: gevaar 1 vier, gevaar 4 zes of zeven, gevaar 8 negen of tien
        for (let a = 0; a < n; a++) { const [i, j] = pak(), x = c.r(); k.vijand(c.jacht && c.r() < 0.6 ? c.jacht : x < 0.6 ? c.rk(c.W.zwak) : x < 0.85 ? c.rk(c.W.schut) : c.rk(c.W.sterk), i, j); }
        if (c.gevaar >= 3 && c.r() < 0.4) { const [i, j] = pak(); k.vijand(c.W.elite, i, j, { schaal: 1.1 }); }
        else if (k.nr > 1 && c.r() < 0.3) { const [i, j] = pak(); k.vijand(c.rk(c.W.zwak), i, j, { schaal: 1.45, hpF: 2.6, kampioen: true, naam: c.rk(['Dikke', 'Boze', 'Stinkende', 'Chagrijnige', 'Schele', 'Ongewassen', 'Luidruchtige']) + ' ' + c.rk(['Henk', 'Truus', 'Kevin', 'Sjaak', 'Bep', 'Ronnie', 'Greet']) }); }   // een kampioen: groot, taai, met een naam en extra buit
        if (c.r() < 0.5) { const [i, j] = pak(); k.stofKrat(i, j); }
        for (let a = c.ri(2, 5); a > 0; a--) { const [i, j] = pak(); k.pot(i, j, false); }
        for (let a = c.ri(0, 2); a > 0; a--) { const [i, j] = pak(); k.pot(i, j, true); }
      } };
  },
  eilanden(c) {
    const w = 11 + c.ri(0, 3), h = 9, lava = !!c.kl.lava && c.r() < 0.4;
    return { w, h, rIn: 4, rOut: 4, uitY: 0, soort: 'platform', teken: (i, j) => i <= 2 || i >= w - 3 ? '.' : lava ? '^' : ' ',
      bouw(k) {
        let x = k.cx(2) + 2, z = k.cz(4), y = lava ? 0.9 : 0; const eind = k.cx(w - 3) - 2, zMin = k.cz(1.5), zMax = k.cz(h - 2.5), lang = kan('dubbel') && c.gevaar >= 2, ver = kan('sprint') && kan('dubbel');   // wat je hebt geleerd maakt de kamers lastiger: bredere gaten met de dubbele sprong, nog bredere met de luchtsprint
        for (let n = 0; n < 12; n++) {
          const licht = !kan('dubbel'), sprintGat = ver && n > 0 && c.r() < 0.3, stap = sprintGat ? c.rr(14, 15.5) : c.rr(lang ? 6.2 : 5.2, lang ? 9 : licht ? 6.1 : 6.8); if (x + stap > eind - 2.5) break;   // zonder dubbele sprong blijven de gaten klein en de treden laag
          x += stap; z = klem(z + c.rr(licht ? -3 : -4.5, licht ? 3 : 4.5), zMin, zMax); y = klem(y + (sprintGat ? c.rr(-0.6, 0.2) : c.rr(-0.9, licht ? 0.7 : lang ? 2.2 : 1.3)), lava ? 0.9 : -0.5, 4.5);
          const s = c.rr(2.8, 3.8), soort = c.r();
          (k.pad ||= [{ x: k.cx(2) + 2, y: 0, z: k.cz(4), s: 4, vast: true }]).push({ x, y, z, s, vast: !(soort < 0.28 && n > 0 && !sprintGat), sprint: sprintGat });
          if (soort < 0.28 && n > 0 && !sprintGat) { const as = c.r() < 0.5, amp = c.rr(1.8, 3), snel = c.rr(0.8, 1.4), f = c.r() * 6; platform(x, k.y + y, z, s, s, c.kl.beweeg, { h: 0.7, los: true, werk: (b, t) => b.zetPos(b.x0 + (as ? 0 : Math.sin(t * snel + f) * amp), b.y0, b.z0 + (as ? Math.sin(t * snel + f) * amp : 0)) }); }
          else platform(x, k.y + y, z, sprintGat ? s + 0.8 : s, sprintGat ? s + 0.8 : s, sprintGat ? c.kl.rand : c.kl.plat, { h: 0.7, rand: sprintGat || soort > 0.7 });
          if (c.r() < 0.22) k.raap('stof', x, z, k.y + y + 0.1);
        }
        // een zijpad met iets moois: verder springen dan nodig
        if (c.r() < 0.7) { const bx = (k.cx(2) + eind) / 2, bz = c.r() < 0.5 ? zMin - 1 : zMax + 1, by = c.rr(2.2, 3.6); platform(bx, k.y + by, bz, 3, 3, c.kl.rand, { h: 0.7, rand: true }); k.bonus(bx, bz, k.y + by + 0.1); }
        if (c.gevaar >= 3) for (let n = c.ri(1, 2); n > 0; n--) k.vijand(c.rk(c.W.vlieg), w / 2 + c.rr(-2, 2), c.rr(2, 6), { y: k.y + 4 });
      } };
  },
  klim(c) {
    const n = 3 + (c.gevaar >= 2 ? 1 : 0), stapH = kan('dubbel') ? 3.7 : 2.75, w = 5 + n * 2, h = 9;   // met de dubbele sprong zijn de treden hoger: springen, nog eens springen, vastpakken
    return { w, h, rIn: 4, rOut: 4, uitY: n * stapH, soort: 'platform', muurHoog: n * stapH + 8, teken: () => '.',
      bouw(k) {
        for (let a = 0; a < n; a++) { const kant = a % 2 ? 6 : 2, hh = (a + 1) * stapH; (k.route ||= []).push([k.cx(2.5 + a * 2), k.y + hh, k.cz(kant)]); k.plat(2.5 + a * 2, kant, hh, 2, 3, { rand: true }); if (a === 1 && c.gevaar >= 2) k.vijand(c.rk(c.W.schut), 2.5 + a * 2, kant, { y: k.y + hh + 0.5 }); if (c.r() < 0.3) k.raap('stof', k.cx(2.5 + a * 2), k.cz(kant), k.y + hh + 0.1); }
        k.plat(w - 2.5, 4, n * stapH, 2, 3, { rand: true });
        if (c.r() < 0.6) { k.plat(2, 4, n * stapH + 1.4, 1, 1, { rand: true, kleur: c.kl.rand, dun: true }); k.bonus(k.cx(2), k.cz(4), k.y + n * stapH + 1.5); }
        for (let a = c.ri(0, c.gevaar); a > 0; a--) k.vijand(c.rk(c.W.zwak), c.ri(2, w - 3), c.r() < 0.5 ? 1 : 7);
      } };
  },
  schacht(c) {
    return { w: 8, h: 7, rIn: 3, rOut: 3, uitY: 9, soort: 'platform', muurHoog: 17, teken: () => '.',
      bouw(k) {
        // een korte, hoge schacht vlak voor de uitgang: van muur naar muur omhoog en bovenaan zo de richel op
        const x = k.cx(4.4), z = k.cz(3);
        platform(x, k.y + 13, z - 2.3, 6.4, 1.4, c.kl.muur, { h: 13, punt: false }); platform(x, k.y + 13, z + 2.3, 6.4, 1.4, c.kl.muur, { h: 13, punt: false });
        platform(k.cx(6.1), k.y + 9, z, 3.6, 6.4, c.kl.plat, { h: 9, punt: false, rand: true });   // de richel sluit de schacht aan de achterkant af
        k.route = [[k.cx(6.1), k.y + 9, z]];
        if (c.r() < 0.5) k.bonus(x, z - 2.3, k.y + 13.1);
      } };
  },
  tunnel(c) {
    const w = 12 + c.ri(0, 3), stukken = [];
    for (let i = 3; i < w - 3; i += 2) stukken.push([i, c.rk(['balk', 'stekel', 'zaag', 'lava', 'balk', 'zaag'])]);
    const lavaKol = new Set(stukken.filter(s => s[1] === 'lava').map(s => s[0]));
    return { w, h: 5, rIn: 2, rOut: 2, uitY: 0, soort: 'platform', muurHoog: 6, teken: (i) => lavaKol.has(i) ? '^' : '.',
      bouw(k) {
        for (const [i, wat] of stukken) {
          if (wat === 'balk') platform(k.cx(i), k.y + 4.6, k.cz(2), 2.6, 12, c.kl.rand, { h: 3.45, punt: false, muur: true });
          else if (wat === 'stekel') for (const j of [1, 2, 3]) k.stekel(i, j, c.r() * 3);
          else if (wat === 'zaag') k.zaag(i, 2, c.rr(1.4, 2.4), c.r() * 6);
        }
        if (c.gevaar >= 2) for (let a = c.ri(1, 2); a > 0; a--) k.vijand(c.rk(c.W.zwak), w - 2, c.ri(1, 3));
        if (c.r() < 0.5) k.raap('stof', k.cx(w - 2), k.cz(1), k.y + 0.1);
      } };
  },
  // platforms die om de beurt verschijnen en verdwijnen: wachten, kijken, rennen
  knipper(c) {
    const w = 11 + c.ri(0, 2), h = 9;
    return { w, h, rIn: 4, rOut: 4, uitY: 0, soort: 'platform', teken: (i) => i <= 2 || i >= w - 3 ? '.' : ' ',
      bouw(k) {
        let x = k.cx(2) + 2, z = k.cz(4), n = 0; const eind = k.cx(w - 3) - 2, tempo = c.rr(0.34, 0.46) * (1 + 0.12 * ['dubbel', 'sprint', 'muur'].filter(kan).length);
        while (x + 5 < eind - 1.5) { x += c.rr(4.6, 5.6); z = klem(z + c.rr(-3, 3), k.cz(2), k.cz(h - 3)); const groep = n++ % 2, vast = n % 3 === 0;
          if (vast) { platform(x, k.y, z, 3.2, 3.2, c.kl.plat, { h: 0.7, rand: true }); (k.knip ||= []).push({ x, z, b: null }); if (c.r() < 0.3) k.raap('stof', x, z, k.y + 0.1); }
          else (k.knip ||= []).push({ x, z, b: platform(x, k.y, z, 3.4, 3.4, c.kl.beweeg, { h: 0.5, los: true, werk: (b, t) => { const f = (t * tempo + groep * 0.5) % 1, aan = f < 0.62; b.aan = aan; b.mesh.visible = aan && (f < 0.5 || Math.floor(t * 14) % 2 === 0); } }) }); }
        if (c.r() < 0.6) { const bx = (k.cx(2) + eind) / 2, bz = c.r() < 0.5 ? k.cz(1) : k.cz(h - 2); platform(bx, k.y + 2.4, bz, 2.6, 2.6, c.kl.rand, { h: 0.7, rand: true }); k.bonus(bx, bz, k.y + 2.5); }
      } };
  },
  // een toren waar de lava achter je aan omhoog komt
  toren(c) {
    const n = 5, stapH = 2.7, w = 9, h = 9;
    return { w, h, rIn: 4, rOut: 4, uitY: n * stapH, soort: 'platform', muurHoog: n * stapH + 8, teken: () => '.',
      bouw(k) {
        const plekken = [[2, 2], [5, 1.5], [6.5, 4.5], [5, 7], [2.5, 6.5]];   // een wenteltrap langs de muren
        plekken.forEach(([i, j], a) => { (k.route ||= []).push([k.cx(i), k.y + (a + 1) * stapH, k.cz(j)]); k.plat(i, j, (a + 1) * stapH - (a === n - 1 ? 0 : 0), 1.5, 1.5, { rand: true, dun: false }); if (a === 2 && c.r() < 0.5) k.raap('stof', k.cx(i), k.cz(j), k.y + (a + 1) * stapH + 0.1); });
        platform(k.cx(4.5), k.y + n * stapH, k.cz(4.5), 14, 5, c.kl.plat, { h: 0.8, punt: false, rand: true });   // de brug naar de uitgang, bovenin
        k.plat(7, 4, n * stapH, 1, 1, { rand: true });
        k.lava(n * stapH - 1.3);
      } };
  },
  rust(c) { return { w: 7, h: 7, rIn: 3, rOut: 3, uitY: 0, soort: 'rust', bouw(k) { k.kampvuur(3, 3); k.portaal(2, 1); if (c.r() < 0.6) k.stofKrat(4, 5); for (let a = c.ri(2, 4); a > 0; a--) k.pot(c.ri(1, 5), c.rk([1, 5]), false); } }; },
  schat(c) {
    return { w: 9, h: 9, rIn: 4, rOut: 4, uitY: 0, soort: 'schat', slot: true, teken: (i, j) => (i === 3 || i === 5) && (j === 3 || j === 5) ? '#' : '.',
      bouw(k) {
        k.plat(4, 4, 1.4, 1, 1, { rand: true }); k.kist(4, 4, 1.4, c.gevaar >= 3 ? 3 : 2);
        for (const [i, j] of [[4, 3], [4, 5], [3, 4], [5, 4]]) k.stekel(i, j, c.r() * 3);
        for (let a = 1 + Math.min(3, c.gevaar); a > 0; a--) k.vijand(c.rk([...c.W.zwak, ...c.W.schut]), c.ri(5, 7), c.ri(1, 7));
      } };
  },
  eind(c) {
    const groot = c.m.doel === 'baas', w = groot ? 13 : 11, h = w, mid = (h - 1) / 2;
    const hoek = (i, j) => groot && (i <= 2 || i >= w - 3) && (j <= 2 || j >= h - 3) && i > 0 && j > 0;   // lavapoelen in de vier hoeken van een baasarena
    return { w, h, rIn: mid, rOut: -1, uitY: 0, soort: 'eind', slot: true, muurHoog: 9, teken: (i, j) => groot && (i === 3 || i === w - 4) && (j === 3 || j === h - 4) ? '#' : hoek(i, j) && !!c.kl.lava ? '^' : '.',
      bouw(k) {
        const m = c.m, W = c.W, cxm = w - 4;
        if (m.doel === 'baas') { k.vijand(W.baas, cxm, mid, { eind: true, hpF: 1.0 + 0.08 * Math.min(8, m.gevaar), baasLvl: 3 }); for (const j of [2, h - 3]) k.plat(6, j, 2.9, 2, 2, { rand: true }); k.plat(mid, mid, 1.4, 1, 1, { rand: true });   // een verhoging in het midden: even op adem komen, of vanaf daar een grondstamp
          for (const [i, j] of [[mid, 1], [mid, h - 2], [2, mid]]) k.stekel(i, j, c.r() * 3); for (const [i, j] of [[4, 4], [w - 5, h - 5], [4, h - 5]]) k.pot(i, j, true); }
        else if (m.doel === 'red') { k.vijand(W.elite, cxm - 1, mid, { eind: true, naam: 'Cipier ' + c.rk(['Bonk', 'Grom', 'Snauw', 'Knars', 'Mopper']), hpF: 1.4 }); for (let a = 3 + c.gevaar; a > 0; a--) k.vijand(c.rk([...W.zwak, ...W.schut]), c.ri(4, w - 3), c.ri(1, h - 2), { eind: true }); k.kooi(w - 2.5, mid); }
        else if (m.doel === 'jacht') { k.vijand(m.soort, cxm, mid, { eind: true, schaal: 1.7, hpF: 5, kampioen: true, naam: c.rk(['Opperhoofd', 'Aanvoerder', 'Baasje', 'Voorzitter']) + ' ' + c.rk(['Knak', 'Snotter', 'Wiebel', 'Grijp', 'Plof']) }); for (let a = 2 + c.gevaar; a > 0; a--) k.vijand(m.soort, c.ri(4, w - 3), c.ri(1, h - 2)); }
        else if (m.doel === 'zegel') for (const [i, j] of [[cxm, 2], [cxm, h - 3], [cxm + 1, mid]]) k.zegel(i, j);
        else { k.vijand(W.elite, cxm, mid, { eind: true, naam: 'Kristalwachter', hpF: 1.2 }); for (let a = 1 + c.gevaar; a > 0; a--) k.vijand(c.rk(W.zwak), c.ri(4, w - 3), c.ri(1, h - 2), { eind: true }); }
        k.uitgang(w - 2, mid);
      } };
  },
};

// ------------------------------------------------------------------ bouwen
let E = null;   // de lopende expeditie: { m, kamers, dingen, meshes, gevaren, rapers, ... }
export const expeditie = () => E;
const M_KRAT = vorm([[doos(1.3, 1.2, 1.3), 0xb8935f], [doos(1.4, 0.16, 1.4, 0, 0.3, 0), 0x6b4a32], [doos(1.4, 0.16, 1.4, 0, 0.85, 0), 0x6b4a32]]);
const M_KOOI = vorm([[doos(2.4, 0.25, 2.4), 0x4a4f7a], [doos(2.4, 0.25, 2.4, 0, 2.9, 0), 0x4a4f7a], ...[-1, -0.33, 0.33, 1].flatMap(a => [[cil(0.07, 0.07, 2.7, 5, a, 0.25, 1.1), 0x8d93a6], [cil(0.07, 0.07, 2.7, 5, a, 0.25, -1.1), 0x8d93a6], [cil(0.07, 0.07, 2.7, 5, 1.1, 0.25, a), 0x8d93a6], [cil(0.07, 0.07, 2.7, 5, -1.1, 0.25, a), 0x8d93a6]])]);
// wat je opraapt is een plat plaatje: een hartje, een kristal of een kratje grondstof
const zetRaper = (wat, x, y, z) => { const sp = plaatjeIn(scene, wat === 'hart' ? 'hart' : wat === 'kristal' ? 'kristal' : 'krat', x, y, z, wat === 'kristal' ? 1.3 : 0.9, 2); sp.eigenGeo = false; E.meshes.push(sp); return sp; };
const M_POT = vorm([[cil(0.42, 0.3, 0.75, 7), 0xc98a5a], [cil(0.3, 0.42, 0.2, 7, 0, 0.75, 0), 0xa86f45], [cil(0.34, 0.34, 0.08, 7, 0, 0.95, 0), 0x8a5a3c]]);
const M_KNALVAT = vorm([[cil(0.55, 0.55, 1.1, 8), K.KORAAL], [cil(0.58, 0.58, 0.14, 8, 0, 0.2, 0), K.INK], [cil(0.58, 0.58, 0.14, 8, 0, 0.8, 0), K.INK], [doos(0.4, 0.4, 0.06, 0, 0.35, 0.55), K.ZON]]);
const M_ZAAG = vorm([[cil(1.3, 1.3, 0.12, 12), 0xc9d2e3], [cil(0.3, 0.3, 0.2, 8), 0x4a4f7a], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [kegel(0.22, 0.5, 3).rotateZ(-Math.PI / 2).translate(1.45, 0, 0).rotateY(i * TAU / 8), 0xc9d2e3])]);

function maakContext(m) {
  const r = zaad(m.zaad), W0 = WERELDEN[m.wereld], th_ = W0.themas[m.thema] || {}, W = { ...W0, zwak: th_.zwak || W0.zwak, schut: th_.schut || W0.schut, sterk: th_.sterk || W0.sterk, vlieg: th_.vlieg || W0.vlieg };   // elk thema heeft zijn eigen monsters, zodat kerkers in dezelfde wereld echt verschillen
  return { m, r, W, kl: W.themas[m.thema], gevaar: m.gevaar, eigen: e => m.eigen === e || m.eigen2 === e, jacht: m.doel === 'jacht' ? m.soort : null,
    ri: (a, b) => a + Math.floor(r() * (b - a + 1)), rr: (a, b) => a + r() * (b - a), rk: l => l[Math.floor(r() * l.length)] };
}
export function startExpeditie(m) {
  if (E) sluitExpeditie();
  const c = maakContext(m), sp = G.speler, meshes = [];
  E = { m, c, kamers: [], dingen: [], meshes, stekels: [], zagen: [], lava: [], potten: [], zuilen: [], rapers: [], kamerNu: -1, klaar: false, kristal: 0, jacht: 0, zegels: 0, terug: sp.pos.clone(), start: G.tijd };
  S.run = { m, zegens: {}, buit: {}, goud: 0, drank: Math.max(1, 3 + T('a_fles') + Math.floor(geb('kruidentuin') / 2) + (S.meubels?.kroonluchter ? 1 : 0) - (sp.stats.effecten.vloek?.dorst || 0)), begon: S.speeltijd, tweede: !!T('a_tweede') };
  if (c.eigen('droog')) S.run.drank = 1; if (c.eigen('broos')) S.run.broos = true;
  if (S.maaltijd) { stuur('maaltijdOp', S.maaltijd); S.maaltijd = null; }   // wat je gegeten hebt werkt deze hele expeditie
  zetVanger(meshes);
  // welke kamers, in welke volgorde: vechten en platformstukken wisselen elkaar af, met halverwege een rustplek en ergens een schatkamer
  const platform_ = ['eilanden', 'klim', 'tunnel', 'knipper', 'eilanden', 'tunnel']; if (kan('muur')) platform_.push('schacht', 'schacht'); if (m.gevaar >= 2) platform_.push('knipper'); if (m.gevaar >= 2 && kan('dubbel')) platform_.push('toren', 'toren');   // de toren vraagt om de dubbele sprong
  const rij = ['start']; let vorige = '';
  const n = m.kamers, rustOp = m.doel === 'baas' ? n - 1 : Math.round(n * 0.55), schatOp = c.ri(2, n - 2);   // voor een baas is er altijd een kampvuur vlak voor de laatste kamer
  for (let i = 1; i < n; i++) {
    if (i === rustOp) { rij.push('rust'); continue; }
    if (i === schatOp && i !== n - 1) { rij.push('schat'); continue; }
    let soort; do { soort = i % 2 ? c.rk(platform_) : 'arena'; } while (soort === vorige && soort !== 'arena');
    rij.push(soort); vorige = soort;
  }
  rij.push('eind');
  // kristallen verdelen over de kamers ertussen
  const kristalKamers = new Set(); if (m.doel === 'kristal') { const kan_ = rij.map((s, i) => i).filter(i => ['eilanden', 'klim', 'tunnel', 'schacht', 'arena'].includes(rij[i])); while (kristalKamers.size < Math.min(m.n, kan_.length)) kristalKamers.add(c.rk(kan_)); m.n = kristalKamers.size; }
  let ox = OX, oz = OZ, y = OY, minX = OX, maxX = OX, minZ = OZ, maxZ = OZ;
  rij.forEach((soort, nr) => {
    const def = KAMERS[soort](c), { w, h } = def, MH = def.muurHoog || 7;
    oz -= (def.rIn < 0 ? def.rOut : def.rIn) * TG;
    const kaart = [];
    for (let j = 0; j < h; j++) { let s = ''; for (let i = 0; i < w; i++) {
      const rand = i === 0 || j === 0 || i === w - 1 || j === h - 1;
      if (i === 0 && j === def.rIn) s += '.';
      else if (i === w - 1 && j === def.rOut) s += def.uitY > 0 ? ' ' : '.';
      else s += rand ? '#' : def.teken ? def.teken(i, j) : '.'; }
      kaart.push(s); }
    const X0 = ox, Z0 = oz, Y0 = y;   // vast voor deze kamer (ox, oz en y lopen door naar de volgende)
    const B = bouwKerker({ x: X0, z: Z0, y: Y0, kaart, kleuren: c.kl, lucht: c.kl.lucht, naam: m.naam, muurHoog: MH });
    const k = { nr, soort: def.soort, type: soort, def, ox: X0, oz: Z0, y: Y0, w, h, vijanden: [], wacht: [], actief: false, schoon: !def.slot, deuren: [],
      cx: i => X0 + i * TG + TG / 2, cz: j => Z0 + j * TG + TG / 2,
      // een blok van tegel tot tegel, bovenkant op hoogte hh
      plat(i, j, hh, bi = 1, bj = 1, o = {}) { return platform(k.cx(i), Y0 + hh, k.cz(j), bi * TG * (o.dun ? 0.6 : 1), bj * TG * (o.dun ? 0.6 : 1), o.kleur || c.kl.plat, { h: o.dun ? 0.7 : hh, punt: !!o.dun, rand: o.rand }); },
      vijand(soort_, i, j, o = {}) { k.wacht.push([soort_, k.cx(i), k.cz(j), o]); },
      portaal(i, j) { voegDing({ x: k.cx(i), z: k.cz(j), y: Y0, plaatje: 'portaal', maat: 4.4, scherp: 3, tekst: () => E.klaar ? 'Terug naar Bottopia' : 'Veilig terug naar Bottopia (je houdt wat je hebt)', r: 2.8, doe: () => stuur('expeditieVraag', E.klaar) }); },
      uitgang(i, j) { const d = voegDing({ x: k.cx(i), z: k.cz(j), y: Y0, plaatje: 'portaal', maat: 4.4, scherp: 3, tekst: 'Missie geslaagd: terug naar Bottopia', r: 3, als: () => E.klaar, doe: () => eindeExpeditie('klaar') }); E.uitgang = d; d.mesh.visible = false; },
      kampvuur(i, j) { const d = voegDing({ x: k.cx(i), z: k.cz(j), y: Y0, model: MODEL.vuur, tekst: 'Rust uit bij het vuur', r: 3, als: () => !d.op, doe: () => stuur('rustKeuze', d) }); },
      kist(i, j, hh, z_) { const d = voegDing({ x: k.cx(i), z: k.cz(j), y: Y0 + hh + 0.05, model: MODEL.kist, tekst: 'Open de schatkist', r: 2.8, als: () => !d.op && k.schoon, doe: () => { d.op = true; d.mesh.geometry = MODEL.kistOpen; sfx('kist'); stuur('kratOpen'); stoot(v3(d.x, d.y + 1, d.z), 18, [K.ZON, K.CREAM], 4, 6); laatVallen(v3(d.x + 1.6, d.y, d.z), { goud: Math.round(m.lvl * rnd(10, 16)), items: [...(Math.random() < 0.3 + 0.1 * T('a_geluk') + (G.speler.stats.effecten.r_klaver ? 0.2 : 0) ? [willekeurigRelikwie(m.lvl + 1)] : []), verrijk(maakItem(c.rk(['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'ring', 'handen', 'voeten']), m.lvl + 1, Math.min(4, Math.random() < 0.25 + 0.15 * T('a_geluk') ? z_ + 1 : z_), S.klasse), c.W.id, { vloek: m.gevaar >= 3 ? 0.12 : 0 })] }); geefStof(c.W.stof, 3 + m.gevaar, d); } }); },
      stofKrat(i, j) { const d = voegDing({ x: k.cx(i), z: k.cz(j), y: Y0, model: M_KRAT, tekst: 'Breek de krat open', r: 2.4, als: () => !d.op, doe: () => { d.op = true; d.mesh.visible = false; sfx('kist', { toon: -4 }); stuur('kratOpen'); stoot(v3(d.x, d.y + 0.7, d.z), 14, [0xb8935f, 0x6b4a32], 5, 5); geefStof('steen', 2 + Math.ceil(m.gevaar / 2), d); geefStof('hout', 1 + Math.ceil(m.gevaar / 2), d); if (Math.random() < 0.4) geefStof(c.W.stof, 1 + Math.ceil(m.gevaar / 3), d); if (Math.random() < 0.15) geefStof('onderdeel', 1, d); } }); },
      // wat je opraapt ligt nooit in een blok of platform: zit er iets op die plek, dan komt het erbovenop te liggen
      raap(wat, x, z, yy) { for (let n = 0; n < 6 && botst(x, z, yy + 0.2, 0.35, 1.2); n++) yy = Math.max(yy + 0.5, grond(x, z, yy + 4, 4).y + 0.1); E.rapers.push({ wat, x, z, y: yy, mesh: zetRaper(wat, x, yy, z) }); },
      bonus(x, z, yy) { if (kristalKamers.has(nr) && !k.heeftKristal) { k.heeftKristal = true; k.raap('kristal', x, z, yy); } else k.raap(c.r() < 0.14 && (S.botto?.geheugen || 0) < 12 && !E.geheugen ? (E.geheugen = 'geheugen') : c.r() < 0.25 ? 'onderdeel' : c.r() < 0.5 ? 'goud' : 'stof', x, z, yy); },
      stekel(i, j, fase) { const x = k.cx(i), z = k.cz(j); bouw(x, z, MODEL.stekelplaat.clone().translate(x, Y0 + 0.02, z)); E.stekels.push({ x, z, y: Y0, fase, mesh: zetMesh(MODEL.stekels, x, Y0 - 1.4, z) }); },
      lava(tot) { const mesh = new THREE.Mesh(new THREE.BoxGeometry((k.w - 2) * TG, 0.5, (k.h - 2) * TG), new THREE.MeshBasicMaterial({ color: c.kl.lava || 0xff7a3c })); mesh.position.set(X0 + k.w * TG / 2, Y0 - 0.6, Z0 + k.h * TG / 2); mesh.visible = false; scene.add(mesh); E.meshes.push(mesh); E.lava.push({ k, mesh, y: Y0 - 0.6, y0: Y0 - 0.6, top: Y0 + tot }); },
      pot(i, j, knal) { const x = k.cx(i) + c.rr(-1.2, 1.2), z = k.cz(j) + c.rr(-1.2, 1.2), p = { x, z, y: Y0, knal, lont: 0 };
        p.ding = voegDing({ x, z, y: Y0, model: knal ? M_KNALVAT : M_POT, tekst: knal ? 'Til het vat op' : 'Til de pot op', r: 1.9, als: () => !p.lont && !p.vlucht && !p.rol && !G.speler.draagt, doe: () => { G.speler.draagt = p; sfx('pak'); } }); p.mesh = p.ding.mesh; E.potten.push(p); },
      // een losse zuil: dekking tegen schutters, en hij gaat kapot. Wie eronder staat als hij valt, heeft pech
      zuil(i, j) { const x = k.cx(i), z = k.cz(j), b = losBlok(x, Y0, z, 2.7, MH - 0.4, 2.7, c.kl.muur, { muur: true }); b.mesh.geometry.dispose(); b.mesh.geometry = c.zuilGeo ||= vorm([[doos(2.3, MH - 0.4, 2.3), c.kl.muur], [doos(3, 0.6, 3), c.kl.rand], [doos(3, 0.6, 3, 0, MH - 1, 0), c.kl.rand]]); E.zuilen.push({ b, x, z, y: Y0, hp: 3, k }); },
      zaag(i, j, snel, fase) { E.zagen.push({ x: k.cx(i), z0: k.cz(j), y: Y0 + 1.35, snel, fase, amp: 4.3, mesh: zetMesh(M_ZAAG, k.cx(i), Y0 + 1.35, k.cz(j)) }); },
      kooi(i, j) { const x = k.cx(i), z = k.cz(j); const d = voegDing({ x, z, y: Y0, model: M_KOOI, tekst: 'Maak de kooi open', r: 3.2, als: () => !d.op && k.schoon, doe: () => { d.op = true; d.mesh.visible = false; sfx('ontgrendel'); stoot(v3(x, Y0 + 1.5, z), 30, [K.ZON, K.CREAM, K.MINT], 6, 8); stuur('bewonerVrij', m); klaarDoel(); } }); },
      zegel(i, j) { const x = k.cx(i), z = k.cz(j); const d = voegDing({ x, z, y: Y0, model: MODEL.zegel, tekst: 'Breek het zegel', r: 3, als: () => !d.op && !k.vijanden.some(v => !v.dood && !v.weg), doe: () => { d.op = true; d.mesh.visible = false; E.zegels++; sfx('explosie', { vol: 0.5 }); stoot(v3(x, Y0 + 1.5, z), 26, [0x9a6bff, K.CREAM], 6, 8); stuur('schud', 0.3);
        if (E.zegels >= 3) klaarDoel(); else { for (let a = 2 + m.gevaar; a > 0; a--) { const h_ = Math.random() * TAU; roep(k, Math.random() < 0.7 ? c.rk(c.W.zwak) : c.rk(c.W.schut), x - 6 + Math.cos(h_) * 5, z + Math.sin(h_) * 5); } stuur('missieTel'); } } }); },
    };
    // een bonusplek voor het kristal als de kamer er zelf geen heeft
    def.bouw(k);
    if (kristalKamers.has(nr) && !k.heeftKristal) { k.heeftKristal = true; k.raap('kristal', k.cx(w - 3), k.cz(1), Y0 + 0.1 + (soort === 'klim' ? 0 : 0)); }
    // deuren: dicht zolang er in een gevechtskamer nog iemand leeft
    if (def.slot) { if (def.rIn >= 0) k.deuren.push(losBlok(k.cx(0), Y0, k.cz(def.rIn), TG, 6.5, TG, c.kl.rand, { muur: true })); if (def.rOut >= 0) k.deuren.push(losBlok(k.cx(w - 1), Y0 + def.uitY, k.cz(def.rOut), TG, 6.5, TG, c.kl.rand, { muur: true })); for (const b of k.deuren) b.zet(false); }
    // ligt de uitgang hoger, dan staat er een drempel in de deuropening
    if (def.uitY > 0 && def.rOut >= 0) platform(k.cx(w - 1), Y0 + def.uitY, k.cz(def.rOut), TG, TG, c.kl.vloer[0], { h: def.uitY + 1.2, punt: false });
    E.kamers.push(k);
    minX = Math.min(minX, ox); maxX = Math.max(maxX, ox + w * TG); minZ = Math.min(minZ, oz); maxZ = Math.max(maxZ, oz + h * TG);
    oz += (def.rOut < 0 ? 0 : def.rOut) * TG; ox += w * TG; y += def.uitY;
  });
  bouwLos(); zetVanger(null); ontklem();
  const eerste = E.kamers[0];
  kerkers.expeditie = { naam: m.naam, lucht: c.kl.lucht, kaart: [], gebied: { minX: minX - 20, maxX: maxX + 20, minZ: minZ - 20, maxZ: maxZ + 20 }, y: OY, start: [eerste.cx(1), eerste.cz(3)], deuren: [], poorten: [], zone: m.wereld, lvl: m.lvl, baas: 'geen' };
  // het kaartje: elke kamer als vlak, met een kleur per soort. Waar je al was is licht, wat nog komt donker
  kerkers.expeditie.tekenKaart = (g, sp_, sch) => { const KL = { start: '#fffefb', gevecht: '#ff5757', platform: '#38c789', rust: '#fff069', schat: '#f9b3d5', eind: '#0061e0' };
    for (const k of E.kamers) { g.globalAlpha = k.actief ? 1 : 0.35; g.fillStyle = KL[k.soort] || '#fffefb'; const x = (k.ox + TG - sp_.pos.x) * sch, z = (k.oz + TG - sp_.pos.z) * sch, w = (k.w - 2) * TG * sch, h = (k.h - 2) * TG * sch; g.fillRect(x, z, w, h);
      if (k.nr === E.kamerNu) { g.globalAlpha = 1; g.lineWidth = 3; g.strokeStyle = '#fffefb'; g.strokeRect(x, z, w, h); }
      g.globalAlpha = k.actief ? 1 : 0.35; g.fillStyle = '#fffefb'; if (k.def.rOut >= 0) g.fillRect((k.ox + (k.w - 1) * TG - sp_.pos.x) * sch, (k.cz(k.def.rOut) - 1.6 - sp_.pos.z) * sch, 2 * TG * sch, 3.2 * sch); }
    g.globalAlpha = 1; };
  G.kerker = 'expeditie'; G.vastDoel = null; G.baas = null; wisGevaren(); wisProjectielen(); wisVijanden();
  zetSpeler(eerste.cx(3), eerste.cz(3), OY); G.botto.pos.set(eerste.cx(3) - 1.5, OY, eerste.cz(3) + 1.5); G.cam.yaw = Math.PI / 2; G.cam.pitch = 0.3; sp.hp = sp.stats.maxLeven;
  if (G.botto.neer) { G.botto.neer = false; G.botto.hp = G.botto.maxHp; }
  herreken(); sp.hp = sp.stats.maxLeven; sfx('portaal'); stuur('kerkerIn', 'expeditie', kerkers.expeditie); stuur('expeditieStart', m); bewaar();
  cameraNu();
  if (T('a_zegen')) setTimeout(() => stuur('zegenKeuze'), 1200);
}
function zetMesh(geo, x, y, z) { const mesh = new THREE.Mesh(geo, MAT); mesh.position.set(x, y, z); scene.add(mesh); E.meshes.push(mesh); mesh.eigenGeo = false; return mesh; }
// zit dit punt in een blok of platform? (ronde botsvormen tellen niet mee: een kist heeft er zelf een)
const inBlok = (x, z, y) => [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].some(([dx, dz]) => puntVast(x + dx, y + 0.3, z + dz, 99) || puntVast(x + dx, y + 0.9, z + dz, 99));
// als de hele kerker staat: alles wat in een blok of platform terecht is gekomen (pot, kist, kristal, kampvuur) komt erbovenop te staan
function ontklem() {
  const omhoog = (x, z, y) => { if (!inBlok(x, z, y)) return y; for (let h = y + 0.25; h < y + 14; h += 0.25) if (!inBlok(x, z, h)) return h + 0.05; return y; };
  for (const r of E.rapers) { const y = omhoog(r.x, r.z, r.y); if (y !== r.y) { r.y = y; r.mesh.position.y = y; } }
  for (const p of E.potten) { const y = omhoog(p.x, p.z, p.y); if (y !== p.y) { p.y = y; p.mesh.position.y = y; } }
  for (const d of E.dingen) { const y = omhoog(d.x, d.z, d.y); if (y !== d.y) { d.y = y; d.pos.y = y; if (d.mesh) d.mesh.position.y = y; } }
}
function voegDing(o) { const d = ding({ id: 'exp' + E.dingen.length, ...o }); E.dingen.push(d); return d; }
function geefStof(naam, n, bij) { n = Math.max(1, Math.round(n * (1 + 0.4 * Z('stof') + 0.08 * T('a_stof') + (S.botto?.klasse === 'knutselaar' ? 0.25 : 0) + (G.speler?.stats.effecten.r_koning ? 0.5 : 0) + (S.meubels?.plant ? 0.05 : 0)))); krijgStof(naam, n); const p = bij ? v3(bij.x, (bij.y ?? G.speler.pos.y) + 1.6, bij.z) : G.speler.pos; getal(p, `+${n} ${STOF[naam][0].toLowerCase()}`, 'genees'); stuur('stof', naam, n); }
function roep(k, soort, x, z, o = {}) {
  const v = maakVijand(soort, x, z, E.m.lvl + (o.baasLvl || 0) + (k.nr > E.kamers.length / 2 ? 1 : 0), { y: (o.y ?? k.y) + 1, kerkerVan: 'expeditie', kamer: k.nr, ...o, hpF: (o.hpF || 1) * (E.c.eigen('taai') ? 1.4 : 1) });
  v.staat = 'jaag'; v.t = 0; k.vijanden.push(v); stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 10, [0x9a6bff, K.CREAM], 3, 4); monsterStem(v, 0.4); return v;
}
// een kring op de grond waar zo een vijand verschijnt
// vangnet bij dichte deuren (bij het dichtvallen en daarna elk beeldje): wie toch in een deur staat schuift de kamer in (nooit naar buiten) tot hij vrij staat. Bij het dichtvallen (nieuw) blijft Botto ook niet achter de deur
function sluitVrij(k, nieuw) {
  const sp = G.speler, bo = G.botto;
  const duw = (p, r) => { for (const b of k.deuren) { if (!(p.x > b.minX - r && p.x < b.maxX + r && p.z > b.minZ - r && p.z < b.maxZ + r && p.y < b.maxY && p.y + 1.8 > b.minY)) continue;
    const ri = (b.minX + b.maxX) / 2 < k.ox + k.w * TG / 2 ? 1 : -1, z = klem(p.z, b.minZ + r, b.maxZ - r); let x = (ri > 0 ? b.maxX : b.minX) + ri * (r + 0.1);
    for (let i = 0; i < 8 && botst(x, z, p.y, r); i++) x += ri * 0.5;
    p.x = x; p.z = z; return true; } return false; };
  if (duw(sp.pos, 0.45)) { sp.vx = sp.vz = 0; sp.rolT = 0; sp.hang = null; }
  if (!bo) return;
  if (nieuw && S.bottoVolg && !(bo.pos.x > k.ox + TG + 0.4 && bo.pos.x < k.ox + (k.w - 1) * TG - 0.4)) {   // Botto liep achter je aan en staat nog buiten: hij komt naast je staan
    const ri = sp.pos.x < k.ox + k.w * TG / 2 ? 1 : -1, x = botst(sp.pos.x + ri * 1.5, sp.pos.z, sp.pos.y, 0.4) ? sp.pos.x : sp.pos.x + ri * 1.5;
    stoot(v3(bo.pos.x, bo.pos.y + 1, bo.pos.z), 10, K.ZON, 3, 4); bo.pos.set(x, sp.pos.y, sp.pos.z); bo.plek = [x, sp.pos.z]; bo.vastT = 0; stoot(v3(x, sp.pos.y + 1, sp.pos.z), 10, K.ZON, 3, 4);
  } else if (duw(bo.pos, 0.4)) { bo.plek = [bo.pos.x, bo.pos.z]; bo.vastT = 0; }
}
function meld(x, z, y) { ring(v3(x, y, z), 1.6, 0x9a6bff, 0.9, 0.12); stoot(v3(x, y + 0.3, z), 6, [0x9a6bff, K.CREAM], 2, 3, 0.7); }
function klaarDoel() {
  if (E.klaar) return; E.klaar = true; if (E.uitgang) E.uitgang.mesh.visible = true;
  sfx('questKlaar'); stuur('banier', 'DOEL GEHAALD', 'Neem het portaal terug naar Bottopia', 4); stuur('missieTel');
}
export function doelTekst() {
  if (!E) return ''; const m = E.m;
  const w = wensTekst(), met = t => w ? t + '\n' + w : t;   // het doel op de eerste regel, de wens van Botto eronder
  if (E.klaar) return 'Doel gehaald, zoek het portaal';
  if (m.doel === 'kristal') return met(`Kristallen ${E.kristal} van ${m.n}`);
  if (m.doel === 'jacht') return met(E.jacht < m.n ? `${VIJAND[m.soort].naam} ${E.jacht} van ${m.n}` : 'Versla de aanvoerder');
  if (m.doel === 'zegel') return met(`Zegels ${E.zegels} van 3`);
  if (m.doel === 'red') return met('Bevrijd de gevangene');
  return met('Versla ' + VIJAND[WERELDEN[m.wereld].baas].naam);
}
op('spelerPijn', () => { if (E && E.kamers[E.kamerNu]) E.kamers[E.kamerNu].pijn = true; if (S.run) { if (S.run.reeks >= 5) stuur('melding', 'Reeks van ' + S.run.reeks + ' voorbij'); S.run.reeks = 0; } });
op('gedood', (soort, v) => {
  if (!E || v.kerkerVan !== 'expeditie') return;
  const m = E.m, W = WERELDEN[m.wereld], run = S.run;
  // de stijlmeter: elke vijand zonder zelf geraakt te worden telt op. Hoe langer de reeks, hoe meer buit
  if (!v.hulpje && !v.def.pop) { run.reeks = (run.reeks || 0) + 1; run.besteReeks = Math.max(run.besteReeks || 0, run.reeks); if (run.reeks % 5 === 0) { getal(v3(G.speler.pos.x, G.speler.pos.y + 2.6, G.speler.pos.z), 'REEKS ' + run.reeks + '!', 'krit'); sfx('reeks', { toon: Math.min(12, run.reeks / 5) }); } }
  const reeksF = 1 + Math.min(1, (run.reeks || 0) * 0.05);
  // af en toe een hartje: weinig, maar net genoeg om een krap gevecht spannend te houden
  if (!v.hulpje && Math.random() < (v.kampioen || v.def.elite ? 1 : 0.06)) E.rapers.push({ wat: 'hart', x: v.pos.x, z: v.pos.z, y: v.pos.y - (v.def.vlieg || 0) + 0.1, mesh: zetRaper('hart', v.pos.x, v.pos.y + 0.2, v.pos.z) });
  if (!v.hulpje && Math.random() < (v.def.baas ? 1 : v.def.elite ? 0.5 : v.kampioen ? 0.35 : 0.012)) stuur('runeGevonden', v.pos);
  if (v.kampioen) sfx('kampioen'); if ((v.kampioen || v.def.elite) && Math.random() < 0.3) geefStof('kristal', 1, { x: v.pos.x, y: v.pos.y, z: v.pos.z });
  if (v.kampioen && !v.eind) { geefStof('onderdeel', 1, { x: v.pos.x, y: v.pos.y, z: v.pos.z }); const g_ = Math.round(m.lvl * 14 * reeksF); S.goud += g_; run.goud += g_; getal(v3(v.pos.x, v.pos.y + 2, v.pos.z), '+' + g_ + ' goud', 'genees'); }
  if (!v.hulpje && Math.random() / reeksF < (v.def.baas || v.def.elite ? 1 : 0.4)) geefStof(Math.random() < 0.3 ? (Math.random() < 0.5 ? 'steen' : 'hout') : W.stof, v.def.baas ? 10 + m.gevaar * 3 : v.def.elite ? 4 : 1 + (Math.random() < 0.3 ? 1 : 0), { x: v.pos.x, y: v.pos.y, z: v.pos.z });
  if (m.doel === 'jacht' && soort === m.soort && !v.kampioen && !v.hulpje) { E.jacht = Math.min(m.n, E.jacht + 1); stuur('missieTel'); }
  const eindK = E.kamers[E.kamers.length - 1], eindDood = () => !eindK.vijanden.some(w => w.eind && !w.dood && !w.weg);
  if (v.eind && eindDood()) {
    if (m.doel === 'baas') { S.vlaggen['baasweg_' + m.wereld] = true; klaarDoel(); }
    else if (m.doel === 'jacht' && E.jacht >= m.n) klaarDoel();
    else if (m.doel === 'jacht') { E.jacht = m.n; klaarDoel(); }   // de aanvoerder verslagen telt altijd
    else if (m.doel === 'kristal' && E.kristal >= m.n) klaarDoel();
  }
});

// ------------------------------------------------------------------ de kamer doet mee
// een val (stekels, zaagblad) raakt ook elk monster dat erin staat. f = deel van het leven; bazen voelen er weinig van
function raakMonsters(bron, x, z, r, y, hoog, f, wacht, kleur, duwWeg) {
  for (const v of G.vijanden) { if (v.dood || v.weg || v.onder || v.def.vlieg || v.kerkerVan !== 'expeditie') continue; if (Math.abs(v.pos.x - x) > r + v.def.r || Math.abs(v.pos.z - z) > r + v.def.r || v.pos.y > y + hoog || v.pos.y < y - 1) continue;
    const m = bron.geraakt ||= new Map(); if (G.tijd < (m.get(v) || 0)) continue; m.set(v, G.tijd + wacht);
    schadeVijand(v, v.maxHp * (v.def.baas ? f * 0.15 : v.def.elite || v.kampioen ? f * 0.5 : f), { vast: true, dot: true }); sfx('val', { vol: 0.5, toon: 3 }); stoot(v3(v.pos.x, v.pos.y + 1, v.pos.z), 8, kleur, 4, 3); if (duwWeg && !v.def.baas) duw(v, { x, z }, 1.2); }
}
function potWeg(p, i = E.potten.indexOf(p)) { dingWeg(p.ding); if (i >= 0) E.potten.splice(i, 1); if (G.speler.draagt === p) G.speler.draagt = null; }
function breekPot(p, i) {
  potWeg(p, i); stoot(v3(p.x, p.y + 0.5, p.z), 12, [0xc98a5a, 0xa86f45, K.CREAM], 5, 5, 0.9); sfx('pot');
  const x = Math.random(); if (x < 0.65) laatVallen(v3(p.x, p.y + 0.4, p.z), { goud: Math.max(1, Math.round(E.m.lvl * rnd(1.5, 4) * (1 + 0.4 * Z('goud')))) }); else if (x < 0.75) E.rapers.push({ wat: 'hart', x: p.x, z: p.z, y: p.y + 0.1, mesh: zetRaper('hart', p.x, p.y + 0.2, p.z) }); else if (x < 0.85) { const wat = Math.random() < 0.5 ? 'hout' : 'steen'; E.rapers.push({ wat, x: p.x, z: p.z, y: p.y + 0.1, mesh: zetRaper(wat, p.x, p.y + 0.1, p.z) }); }
}
const zetPot = (p, x, y, z) => { p.x = x; p.y = y; p.z = z; p.mesh.position.set(x, y, z); p.ding.x = x; p.ding.z = z; p.ding.y = y; p.ding.pos.set(x, y, z); };
// een pot of vat dat gedragen wordt, door de lucht vliegt of over de grond rolt. Geeft true als de gewone pottenregels dit beeldje niet gelden
function werkPot(p, i, dt, t) {
  const sp = G.speler;
  if (sp.draagt === p) { if (sp.dood) { sp.draagt = null; zetPot(p, sp.pos.x, sp.pos.y, sp.pos.z); return true; } zetPot(p, sp.pos.x, sp.pos.y + 2.25, sp.pos.z); return true; }
  if (p.vlucht) { const f = p.vlucht; f.vy -= 30 * dt; const nx = p.x + f.vx * dt, ny = p.y + f.vy * dt, nz = p.z + f.vz * dt; p.mesh.rotation.x += dt * 9;
    let raak = null; for (const v of G.vijanden) if (!v.dood && !v.weg && !v.onder && Math.hypot(v.pos.x - nx, v.pos.z - nz) < v.def.r * (v.schaal || 1) + 0.6 && ny < v.pos.y + (v.zichtH || 2) && ny > v.pos.y - 1.2) { raak = v; break; }
    const g = grond(nx, nz, p.y + 0.6, 0.6).y, muur = botst(nx, nz, ny, 0.4, 0.8);
    if (raak || muur || ny <= g) { p.vlucht = null; p.mesh.rotation.x = 0; zetPot(p, muur ? p.x : nx, Math.max(g, muur ? p.y : ny), muur ? p.z : nz);
      if (p.knal) p.lont = 0.02;   // een vat knalt waar het neerkomt
      else { if (raak) { schadeVijand(raak, sp.stats.aanval * 1.6); if (!raak.def.baas) { raak.verdoofd = Math.max(raak.verdoofd || 0, 0.8); duw(raak, { x: p.x - f.vx, z: p.z - f.vz }, 2.2); } } if (g < p.y - 6 && !raak) potWeg(p, i); else breekPot(p, i); return true; }
      return false; }
    zetPot(p, nx, ny, nz); return true; }
  if (p.rol) { const f = p.rol, nx = p.x + f.vx * dt, nz = p.z + f.vz * dt; p.mesh.rotation.z -= dt * 8;
    if (botst(nx, nz, p.y, 0.5, 1) || grond(nx, nz, p.y + 0.6, 0.6).y < p.y - 0.8) p.rol = null; else zetPot(p, nx, p.y, nz); }
  return false;
}
// iets beukt op deze plek (een ontploffing, een grondstamp, een trol, een zwijn dat tegen de muur rent): zuilen in de buurt krijgen een tik en vallen om als ze op zijn
function beuk(x, z, r, kracht = 1) {
  if (!E) return;
  for (const q of E.zuilen) { if (q.weg || Math.hypot(q.x - x, q.z - z) > r + 1.6 || G.tijd < (q.raakT || 0)) continue; q.raakT = G.tijd + 0.35; q.hp -= kracht;
    if (q.hp > 0) { sfx('barst'); stoot(v3(q.x, q.y + 2.5, q.z), 8, [E.c.kl.muur, K.CREAM], 4, 4); q.b.mesh.rotation.z = (q.hp === 1 ? 0.05 : 0.02) * (Math.random() < 0.5 ? 1 : -1); continue; }
    q.weg = true; q.b.zet(false); sfx('puin'); stuur('schud', 0.3); stoot(v3(q.x, q.y + 2, q.z), 30, [E.c.kl.muur, E.c.kl.rand, K.CREAM], 8, 8, 1.3); ring(v3(q.x, q.y, q.z), 3.4, K.CREAM, 0.4);
    let n = 0; for (const v of G.vijanden) if (!v.dood && !v.weg && Math.hypot(v.pos.x - q.x, v.pos.z - q.z) < 3.4 + v.def.r && Math.abs(v.pos.y - q.y) < 4) { schadeVijand(v, Math.max(G.speler.stats.aanval * 3, v.maxHp * (v.def.baas ? 0.05 : 0.3)), { vast: true }); if (!v.def.baas) v.verdoofd = Math.max(v.verdoofd || 0, 1.2); n++; }
    if (n >= 2) getal(v3(q.x, q.y + 3, q.z), 'PUIN! ' + n + ' eronder', 'krit');
    const sp = G.speler; if (Math.hypot(sp.pos.x - q.x, sp.pos.z - q.z) < 2.6 && Math.abs(sp.pos.y - q.y) < 4 && sp.onkwetsbaar <= 0) schadeSpeler(sp.stats.maxLeven * 0.14, { puur: true }); }
}
op('beuk', beuk);
op('gooi', () => { const sp = G.speler, p = sp.draagt; if (!E || !p) return; sp.draagt = null; sp.vuurCd = Math.max(sp.vuurCd || 0, 0.35);
  // mik op het monster waar je naar kijkt, anders recht vooruit
  let h = G.cam.yaw, ver = 9, best = 0.5, dy = 0; for (const v of G.vijanden) { if (v.dood || v.weg || v.def.pop) continue; const d = Math.hypot(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z), a = Math.atan2(v.pos.x - sp.pos.x, v.pos.z - sp.pos.z), da = Math.abs(Math.atan2(Math.sin(a - G.cam.yaw), Math.cos(a - G.cam.yaw))); if (d < 20 && d > 1.5 && da < best) { best = da; h = a; ver = d; dy = v.pos.y - sp.pos.y; } }
  const snel = 17, tt = ver / snel; p.vlucht = { vx: Math.sin(h) * snel, vz: Math.cos(h) * snel, vy: 15 * tt + (dy - 2.25) / tt }; sfx('gooi'); });
// monsters gebruiken de rode vaten: een goblin, bandiet, ork of imp die naast een vat staat schopt het jouw kant op, met de lont al aan
const SCHOPPERS = new Set(['goblin', 'goblinboog', 'goblinbaas', 'bandiet', 'ork', 'imp', 'skelet']);
let schopT = 0;
function werkSchoppers(t) {
  if (t < schopT) return; schopT = t + 0.5; const sp = G.speler;
  for (const p of E.potten) { if (!p.knal || p.lont > 0 || p.rol || p.vlucht || sp.draagt === p) continue; const ds = Math.hypot(sp.pos.x - p.x, sp.pos.z - p.z); if (ds < 5 || ds > 17 || Math.abs(sp.pos.y - p.y) > 2) continue;
    const v = G.vijanden.find(v => !v.dood && !v.weg && SCHOPPERS.has(v.soort) && v.staat === 'jaag' && !(v.verdoofd > 0) && !(v.bevroren > 0) && Math.hypot(v.pos.x - p.x, v.pos.z - p.z) < 2.4 && Math.abs(v.pos.y - p.y) < 1.5); if (!v || Math.random() > 0.45) continue;
    p.rol = { vx: (sp.pos.x - p.x) / ds * 9.5, vz: (sp.pos.z - p.z) / ds * 9.5 }; p.lont = 0.5 + ds / 9.5 * 0.85; sfx('schop'); sfx('lont'); monsterStem(v, 0.4, 3); v.popT = 0.16; getal(v3(v.pos.x, v.pos.y + (v.zichtH || 2) + 0.4, v.pos.z), 'schop!', 'mis'); return; }
}

// ------------------------------------------------------------------ elke beeldje
werkers.push(dt => {
  if (!E || G.kerker !== 'expeditie') return;
  const sp = G.speler, t = G.tijd;
  // in welke kamer sta je? Een nieuwe kamer wordt wakker: vijanden verschijnen, de deuren gaan dicht tot ze verslagen zijn
  // de deurtegels horen er niet bij: je bent pas binnen als je met je hele lijf voorbij de deur bent, anders valt die om je heen dicht en zit je klem
  const nr = E.kamers.findIndex(k => sp.pos.x > k.ox + TG * 1.25 && sp.pos.x < k.ox + (k.w - 1.25) * TG);
  if (nr >= 0 && nr !== E.kamerNu) { E.kamerNu = nr; const k = E.kamers[nr];
    if (!k.actief) { k.actief = true; k.komt = []; k.t0 = t;
      // de helft komt meteen (na een korte waarschuwing op de grond), de rest als de eerste groep is uitgedund. Bazen en schutters op een verhoging staan er direct
      const lijst = k.wacht.splice(0), nu = lijst.filter(w => w[3].eind || w[3].y !== undefined || VIJAND[w[0]].baas), rest = lijst.filter(w => !nu.includes(w)), eerst = Math.ceil(rest.length * (rest.length > 3 ? 0.55 : 1));
      for (const w of nu) roep(k, ...w);
      rest.forEach((w, i) => { const laat = i >= eerst; k.komt.push({ w, t: laat ? -1 : G.tijd + 0.9 + i * 0.12, laat }); if (!laat) meld(w[1], w[2], k.y); });
      if (k.def.slot && (k.vijanden.length || k.komt.length)) { for (const b of k.deuren) b.zet(true); sluitVrij(k, true); sfx('deur', { toon: -4 }); stuur('melding', k.soort === 'eind' ? 'Geen weg terug' : 'De deuren vallen dicht'); }
      if (k.soort === 'eind') { const b = k.vijanden.find(v => v.def.baas); if (b) { G.baas = b; sfx('baasBrul'); } }
      stuur('kamer', k); } }
  for (const k of E.kamers) if (k.actief && k.komt && k.komt.length) { const levend = k.vijanden.filter(v => !v.dood && !v.weg && !v.eind).length;
    const tweedeGolf = levend <= 2 && !k.komt.some(x => !x.laat) && k.vijanden.some(v => !v.eind);   // de hele tweede groep komt tegelijk, zodra de eerste is uitgedund
    for (let i = k.komt.length - 1; i >= 0; i--) { const o = k.komt[i];
      if (o.laat && tweedeGolf) { o.laat = false; o.t = t + 1.0 + Math.random() * 0.4; meld(o.w[1], o.w[2], k.y); if (!k.golfGemeld) { k.golfGemeld = true; stuur('melding', 'Er komen er nog meer'); sfx('golf'); } }
      else if (!o.laat && t >= o.t) { roep(k, ...o.w); k.komt.splice(i, 1); } } }
  for (const k of E.kamers) if (k.actief && !k.schoon && !(k.komt && k.komt.length) && !k.vijanden.some(v => !v.dood && !v.weg) && !(k.soort === 'eind' && E.m.doel === 'zegel' && E.zegels < 3)) {
    k.schoon = true; stuur('kamerSchoon', k);
    if (k.soort === 'gevecht' && k.t0) { const duur = t - k.t0, cijfer = !k.pijn ? 'S' : duur < 22 + 3 * k.vijanden.length ? 'A' : 'B', bonus = Math.round(E.m.lvl * { S: 12, A: 5, B: 2 }[cijfer] * (1 + 0.4 * Z('goud'))); S.goud += bonus; S.run.goud += bonus; S.run.cijfers = (S.run.cijfers || '') + cijfer;
      stuur('banier', 'KAMER SCHOON: ' + cijfer, (cijfer === 'S' ? 'Niet één keer geraakt! ' : cijfer === 'A' ? 'Vlot gedaan. ' : 'Gehaald. ') + '+' + bonus + ' goud', 2.6); sfx('kamer' + cijfer); if (cijfer === 'S') stoot(v3(sp.pos.x, sp.pos.y + 1, sp.pos.z), 30, [K.ZON, K.CREAM, K.BUBBLEGUM], 7, 9); } for (const b of k.deuren) { b.zet(false); stoot(v3(b.mesh.position.x, b.mesh.position.y + 2, b.mesh.position.z), 12, K.CREAM, 4, 4); } if (k.deuren.length) { sfx('deur'); stuur('melding', 'De weg is vrij'); }
    if (k.soort === 'gevecht' && !E.c.eigen('kaal') && E.kamers.filter(x => x.soort === 'gevecht' && x.schoon).length % 2 === 0) setTimeout(() => { if (E && !G.speler.dood) stuur('zegenKeuze'); }, 900);
    if (k.soort === 'eind' && E.m.doel === 'kristal' && E.kristal >= E.m.n) klaarDoel();
    // nog kristallen gemist? Dan liggen de laatste hier, zodat je nooit vastloopt zonder portaal
    else if (k.soort === 'eind' && E.m.doel === 'kristal') { const mist = E.m.n - E.kristal; for (const r of [...E.rapers]) if (r.wat === 'kristal') { scene.remove(r.mesh); E.rapers.splice(E.rapers.indexOf(r), 1); }
      for (let i = 0; i < mist; i++) k.raap('kristal', sp.pos.x + Math.sin(i * 2.1) * 3, sp.pos.z + Math.cos(i * 2.1) * 3, sp.pos.y + 0.1); stuur('bottoZegt', 'Kijk nou. De kristallen die we misten liggen gewoon hier. Pak ze, dan gaat het portaal open.'); stuur('banier', 'NOG ' + mist + (mist === 1 ? ' KRISTAL' : ' KRISTALLEN'), 'Ze liggen hier in de laatste kamer.', 3.5); }
  }
  for (const k of E.kamers) if (k.actief && !k.schoon && k.deuren.length && k.deuren[0].aan) sluitVrij(k);
  // stekels komen om de paar tellen omhoog
  for (const s of E.stekels) { const f = (t + s.fase) % 3, uit = f > 2 && f < 2.85;
    s.mesh.position.y = s.y - 1.4 + (uit ? 1.4 : f > 2.85 ? (3 - f) / 0.15 * 1.4 : f > 1.7 ? (f - 1.7) / 0.3 * 0.35 : 0);
    if (uit) raakMonsters(s, s.x, s.z, 1.9, s.y, 1.5, 0.14, 1, [0xc9d2e3, K.CREAM]);
    if (uit && Math.abs(sp.pos.x - s.x) < 1.8 && Math.abs(sp.pos.z - s.z) < 1.8 && sp.pos.y < s.y + 1.2 && sp.pos.y > s.y - 0.5 && t > (s.raakT || 0)) { s.raakT = t + 1; schadeSpeler(sp.stats.maxLeven * 0.16 * (S.botto?.klasse === 'knutselaar' ? 0.5 : 1), { puur: true }); sfx('val'); } }
  // zaagbladen op borsthoogte: eronderdoor bukken of glijden
  for (const z of E.zagen) { const zz = z.z0 + Math.sin(t * z.snel + z.fase) * z.amp; z.mesh.position.z = zz; z.mesh.rotation.y = t * 9; raakMonsters(z, z.x, zz, 1.5, z.y - 1.35, 3, 0.16, 0.9, [0xc9d2e3, K.KORAAL], true);
    if (Math.abs(sp.pos.x - z.x) < 1.5 && Math.abs(sp.pos.z - zz) < 1.5 && !sp.buk && sp.pos.y < z.y + 0.3 && sp.pos.y + 1.8 > z.y && sp.onkwetsbaar <= 0 && t > (z.raakT || 0)) { z.raakT = t + 0.9; schadeSpeler(sp.stats.maxLeven * 0.18, { puur: true }); sfx('val', { toon: 4 }); stoot(v3(sp.pos.x, sp.pos.y + 1.2, sp.pos.z), 10, [0xc9d2e3, K.KORAAL], 5, 3); } }
  // stijgende lava: begint als je de toren in loopt, en zakt terug als je neergaat in de afgrond
  for (const l of E.lava) { if (!l.k.actief) continue; l.mesh.visible = true; const inKamer = E.kamerNu === l.k.nr; if (inKamer && l.y < l.top) l.y = Math.min(l.top, l.y + dt * (0.5 + 0.05 * Math.min(6, E.m.gevaar))); l.mesh.position.y = l.y + Math.sin(t * 2) * 0.08; if (t > (l.monsterT || 0)) { l.monsterT = t + 0.5; for (const v of l.k.vijanden) if (!v.dood && !v.weg && !v.def.vlieg && v.pos.y < l.y + 0.2) { schadeVijand(v, v.maxHp * (v.def.baas ? 0.03 : 0.2), { vast: true, dot: true }); stoot(v3(v.pos.x, l.y + 0.4, v.pos.z), 10, [0xff9a3c, K.ZON], 5, 6); } }
    if (inKamer && sp.pos.y < l.y + 0.2 && sp.onkwetsbaar <= 0.01 && t > (l.raakT || 0)) { l.raakT = t + 0.6; schadeSpeler(sp.stats.maxLeven * 0.13, { puur: true, zeker: true }); sp.vy = 13; sp.opGrond = false; sfx('lavaSis'); stoot(v3(sp.pos.x, l.y + 0.4, sp.pos.z), 14, [0xff9a3c, K.ZON], 5, 6); } }
  werkSchoppers(t);
  // een klap of grondstamp van jou beukt ook op zuilen
  if (sp.zwaai > 0) beuk(sp.pos.x + Math.sin(sp.richting) * 1.6, sp.pos.z + Math.cos(sp.richting) * 1.6, 1.2, 1); if (t < sp.stampLand) beuk(sp.pos.x, sp.pos.z, 2.6, 2);
  // potten gaan kapot als je er slaand, rollend of stampend tegenaan komt of erop schiet, en geven goud. Een rood vat sist even en ontploft dan: wegwezen, of lok er vijanden naartoe
  const druk = sp.zwaai > 0 || sp.rolT > 0 || sp.glijT > 0 || t < sp.stampLand + 0.1 || sp.kanaal;
  for (let i = E.potten.length - 1; i >= 0; i--) { const p = E.potten[i]; if (werkPot(p, i, dt, t)) continue; const d = Math.hypot(sp.pos.x - p.x, sp.pos.z - p.z), dichtbij = d < (sp.zwaai > 0 ? 2.6 : 1.5) && Math.abs(sp.pos.y - p.y) < 2.2;
    // ook een pijl, vuurbal of schot van Botto slaat een pot kapot
    const schot = p.lont > 0 ? null : projectielen.find(q => q.van !== 'vijand' && Math.hypot(q.pos.x - p.x, q.pos.z - p.z) < 0.95 && Math.abs(q.pos.y - (p.y + 0.6)) < 1.3); if (schot && !schot.door) schot.afgelegd = 1e9;
    if (p.lont > 0) { p.lont -= dt; p.mesh.scale.setScalar(1 + Math.sin(t * 40) * 0.08); if (Math.random() < 0.5) stoot(v3(p.x, p.y + 1.2, p.z), 1, [K.ZON, K.KORAAL], 1.5, 3, 0.6);
      if (p.lont <= 0) { potWeg(p, i); const pp = v3(p.x, p.y + 0.6, p.z); stoot(pp, 40, [0xff9a3c, K.ZON, K.KORAAL], 11, 9, 1.5); flits(pp, 3.4, K.ZON, 0.3); ring(v3(p.x, p.y, p.z), 5, 0xff9a3c, 0.5); sfx('explosie'); stuur('schud', 0.35);
        let n = 0; for (const v of G.vijanden) if (!v.dood && !v.weg && Math.hypot(v.pos.x - p.x, v.pos.z - p.z) < 4.6) { schadeVijand(v, Math.max(sp.stats.aanval * 4, v.maxHp * (v.def.baas ? 0.06 : 0.4)), { vast: true }); if (!v.def.baas) { v.verdoofd = Math.max(v.verdoofd || 0, 1.2); duw(v, p, 3.2); } n++; } beuk(p.x, p.z, 4.6, 3); if (n >= 3) getal(pp, 'KNAL! ' + n + ' in één keer', 'krit');
        if (d < 3.6 && sp.onkwetsbaar <= 0) schadeSpeler(sp.stats.maxLeven * 0.18, { puur: true });
        for (const q of E.potten) if (q.knal && q.lont <= 0 && Math.hypot(q.x - p.x, q.z - p.z) < 5) q.lont = 0.35; } }   // vaten steken elkaar aan
    else if (schot || dichtbij && druk) { if (p.knal) { p.lont = 0.9; sfx('lont'); } else breekPot(p, i); } }
  // dingen die je oppakt door eroverheen te lopen
  for (let i = E.rapers.length - 1; i >= 0; i--) { const r = E.rapers[i]; r.mesh.position.y = r.y + 0.15 + Math.sin(t * 3 + i) * 0.12;
    if (Math.abs(sp.pos.x - r.x) < 1.5 && Math.abs(sp.pos.z - r.z) < 1.5 && Math.abs(sp.pos.y - r.y) < 2.2) {
      scene.remove(r.mesh); E.rapers.splice(i, 1); stoot(v3(r.x, r.y + 0.8, r.z), 14, [K.ZON, K.CREAM, K.BUBBLEGUM], 4, 5);
      if (r.wat === 'hart') { genees(sp.stats.maxLeven * 0.06); sfx('hart'); }
      else if (r.wat === 'kristal') { E.kristal++; sfx('ontgrendel'); getal(sp.pos, `kristal ${E.kristal}/${E.m.n}`, 'krit'); stuur('missieTel'); const ek = E.kamers[E.kamers.length - 1]; if (E.kristal >= E.m.n && ek.schoon && ek.actief) klaarDoel(); }
      else if (r.wat === 'goud') { const g = Math.round(E.m.lvl * rnd(6, 12) * (1 + 0.4 * Z('goud') + (sp.stats.effecten.r_klaver ? 0.25 : 0) + (sp.stats.effecten.r_koning ? 0.5 : 0))); S.goud += g; S.run.goud += g; sfx('munt'); getal(sp.pos, '+' + g + ' goud', 'genees'); }
      else if (r.wat === 'geheugen') stuur('geheugenkaart');
      else if (r.wat === 'onderdeel') { sfx('munt', { toon: 5 }); geefStof('onderdeel', 1); }
      else if (r.wat === 'hout' || r.wat === 'steen') { sfx('munt', { toon: -3 }); geefStof(r.wat, 1); }
      else { sfx('munt', { toon: -3 }); geefStof(E.c.W.stof, 1 + Math.floor(Math.random() * 2)); } } }
});

// ------------------------------------------------------------------ afloop
// soort: 'klaar' (missie gehaald), 'terug' (zelf weggegaan: je houdt alles), 'neer' (de helft van wat je vond ben je kwijt)
export function eindeExpeditie(soort) {
  if (!E) return; const m = E.m, run = S.run, W = WERELDEN[m.wereld], uit = { soort, m, wens: run.wens, cijfers: run.cijfers || '', reeks: run.besteReeks || 0, buit: { ...run.buit }, goud: run.goud, kwijt: {}, vrij: null, minuten: Math.max(1, Math.round((S.speeltijd - run.begon) / 60)) };
  if (soort === 'neer') for (const [n, a] of Object.entries(run.buit)) { const weg = Math.ceil(a / 2); S.voorraad[n] = Math.max(0, (S.voorraad[n] || 0) - weg); uit.kwijt[n] = weg; uit.buit[n] = a - weg; }
  if (soort === 'klaar') {
    { const g = Math.round(m.goud * (1 + 0.05 * geb('stadhuis') + 0.1 * T('a_goud') + (G.speler.stats.effecten.goudF || 0))); S.goud += g; uit.goud += g; } S.run = null; krijgStof(W.stof, m.stof); uit.buit[W.stof] = (uit.buit[W.stof] || 0) + m.stof; S.run = run;
    uit.item = verrijk(maakItem(['wapen', 'borst', 'hoofd', 'schouders', 'benen', 'ring', 'handen', 'voeten'][Math.floor(Math.random() * 8)], m.lvl + 2, Math.min(4, 1 + Math.floor((m.gevaar + 1) / 2)), S.klasse), W.id, { setKans: 0.8 });
    if (m.doel === 'baas' && BAASBUIT[m.wereld]) { try { const u = maakUniek(BAASBUIT[m.wereld], KLASSEN[S.klasse].stijl || S.klasse); u.ilvl = m.lvl + 3; for (const k in u.st) u.st[k] = Math.round(u.st[k] * (m.lvl + 3) / Math.max(1, u.ilvl0 || 5) * 0.6 + u.st[k]); if (krijgItem(u)) uit.baasItem = u; } catch {} }
    if (m.doel === 'baas') { const rl = willekeurigRelikwie(m.lvl + 2); if (krijgItem(rl)) uit.relikwie = rl; }
    if (!krijgItem(uit.item)) uit.item = null;
    S.klaar = (S.klaar || 0) + 1; S.vrij ||= { 0: 1 };
    { const od = 1 + Math.floor(m.gevaar / 2); S.run = null; krijgStof('onderdeel', od); S.run = run; uit.buit.onderdeel = (uit.buit.onderdeel || 0) + od; }   // onderdelen voor Botto als vaste beloning
    uit.sec = Math.round(S.speeltijd - run.begon); S.records ||= {}; { const sl = m.dag ? 'dag_' + m.dag : m.wereld + '_' + m.gevaar + '_' + m.doel; if (!S.records[sl] || uit.sec < S.records[sl]) { uit.record = S.records[sl] ? 'Nieuw record! Was ' + tijd(S.records[sl]) : 'Eerste tijd op dit bord'; S.records[sl] = uit.sec; } else uit.record = 'Jouw record: ' + tijd(S.records[sl]); }
    if (m.dag) S.dagKlaar = m.dag;
    if (!m.dag && m.gevaar >= (S.vrij[m.wereld] || 1)) { S.winst ||= {}; const sl = m.wereld + '_' + m.gevaar, n = S.winst[sl] = (S.winst[sl] || 0) + 1, nodig = nodigVoor(m.gevaar);
      if (n >= nodig) { S.vrij[m.wereld] = m.gevaar + 1; uit.vrij = `Gevaar ${m.gevaar + 1} in ${W.naam}` + (m.gevaar + 1 === BAAS_GEVAAR && !S.vlaggen['baasweg_' + m.wereld] ? '. De baas laat zich zien' : ''); } else uit.bijna = `Nog ${nodig - n} keer gevaar ${m.gevaar} halen voor gevaar ${m.gevaar + 1}`; }
    if (m.doel === 'baas' && m.wereld < WERELDEN.length - 1 && !S.vrij[m.wereld + 1]) { S.vrij[m.wereld + 1] = 1; S.scherven = Math.max(S.scherven, m.wereld + 1); uit.vrij = `Een schildplaat van Dobber! Hij zwemt door naar ${WERELDEN[m.wereld + 1].naam}`; stuur('scherf', m.wereld + 1); }
    else if (m.doel === 'baas') S.scherven = Math.max(S.scherven, m.wereld + 1);
    uit.xp = Math.round(xpQuest(m.lvl) * (0.8 + 0.2 * Math.min(6, m.gevaar)) * klem(1 - 0.2 * (S.level - m.lvl - 1), 0.1, 1));   // wie ver boven het niveau van de missie zit leert er weinig van
  }
  S.missieZaad = (S.missieZaad || 1) + 1; S.run = null; S.expedities = (S.expedities || 0) + 1;
  const terug = E.terug; sluitExpeditie();
  const sp = G.speler; zetSpeler(terug.x, terug.z); G.botto.pos.set(terug.x + 1.5, sp.pos.y, terug.z + 1.5); herreken(); sp.dood = false; sp.hp = sp.stats.maxLeven; sp.onkwetsbaar = 2; sp.vast = sp.gifT = 0; sp.gevecht = 0;
  if (G.botto.neer) { G.botto.neer = false; G.botto.hp = G.botto.maxHp; }
  G.cam.yaw = Math.PI; G.cam.pitch = 0.28; cameraNu();
  if (uit.xp) krijgXp(uit.xp);
  sfx(soort === 'klaar' ? 'levelOp' : 'teleport'); stuur('kerkerUit', 'expeditie'); stuur('expeditieEinde', uit); bewaar();
}
export const tijd = s_ => Math.floor(s_ / 60) + ':' + String(s_ % 60).padStart(2, '0');
export function sluitExpeditie() {
  if (!E) return; wisVijanden(); wisGevaren(); wisProjectielen(); G.baas = null; G.vastDoel = null;
  for (const d of E.dingen) dingWeg(d); for (const r of E.rapers) scene.remove(r.mesh); G.speler.draagt = null;
  ruimExpeditie(E.meshes.filter(m => m.eigenGeo !== false)); for (const m of E.meshes) if (m.eigenGeo === false) scene.remove(m);
  E = null; G.kerker = null; delete kerkers.expeditie;
}
// zegens kiezen: drie willekeurige, eenmalige alleen als je ze nog niet hebt
export function kiesZegens() { const kan_ = Object.keys(ZEGENS).filter(z => !(ZEGENS[z][3] && S.run.zegens[z])), uit = []; while (uit.length < (geb('bibliotheek') ? 4 : 3) && kan_.length) uit.push(kan_.splice(Math.floor(Math.random() * kan_.length), 1)[0]); return uit; }
export function neemZegen(z) { S.run.zegens[z] = (S.run.zegens[z] || 0) + 1; if (z === 'fles') S.run.drank++; herreken(); sfx('zegen'); const sp = G.speler; stoot(v3(sp.pos.x, sp.pos.y + 1, sp.pos.z), 24, [K.ZON, K.BUBBLEGUM, K.CREAM], 5, 7); ring(sp.pos, 4, K.ZON, 0.5); }
export function rustUit(d, keuze) { d.op = true; const sp = G.speler; if (keuze === 'genees') { genees(sp.stats.maxLeven * 0.6); S.run.drank = Math.max(S.run.drank, 2); sfx('genees'); } else stuur('zegenKeuze'); }
