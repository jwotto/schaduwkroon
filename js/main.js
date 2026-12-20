// De Schaduwkroon: opstarten, de spellus, dingen gebruiken, neergaan en weer opstaan, bewaren.
import { THREE, renderer, scene, camera, stuurKwaliteit, fps, uniforms } from './render.js';
import { K, klem, rnd, stuur, op, kies } from './basis.js';
import { bouwHoogte, hoogte, werkWereld, zoneOp, grond, maakVijvers } from './wereld.js';
import { ZONES, P } from './plekken.js';
import { zetVoorBewaar, score, trekAan } from './staat.js';
import { G, S, nieuwSpel, laad, bewaar, heeftSpel, wisSpel, T, instel, krijgXp, inTas } from './staat.js';
import { initInvoer, leesInvoer, wisKijk, nam, I, vraagVast, laatLos, heeftTouch, tril, knopNaam } from './invoer.js';
import { maakSpeler, zetSpeler, werkSpel, werkEffecten, stoot, v3, wisGevaren, wisProjectielen, herreken, genees } from './spel.js';
import { initPlekken, werkVijanden, wisVijanden, maakVijand, plekkenStand, zetPlekkenStand } from './vijanden.js';
import { maakBotto, werkBotto, koppelBotto, zoekServer, zeg, wisselStand, wisselVolg, bottoMerk, bottoLijnen } from './botto.js';
import { richtIn, werkers, kampvuren, inKerker, uitKerker, kerkers } from './kaart.js';
import { Q, maakNpcs, werkNpcs, richtQuestsIn, praatMet, zetGrijs, spelStaat, QUESTS } from './quests.js';
import { bouwHud, werkHud, startScherm, klasseScherm, verhaalScherm, openScherm, schermOpen, sluit, typt, maakKaartBeeld, banier, padMenu, chatOpen, pasInstelToe, instelScherm } from './ui.js';
import { startGeluid, sfx } from './geluid.js';
import { eindeExpeditie, doelTekst, expeditie } from './expeditie.js';
import { ontwerpScherm } from './schermen.js';
import { stadVoor, richtStadIn } from './stad.js';
import { richtBouwIn } from './stadbouw.js';
import { zetSchildpad, werkSchildpad, stadKleur, zetVlotten } from './schildpad.js';
import { wolkStart, wolkStatus, nuOpsturen } from './wolk.js';
import { slot } from './staat.js';
import { zetZeeFilter } from './wereld.js';
import { ding, MODEL } from './kaart.js';
import { maakItem, maakUniek, MAX_LEVEL } from './data.js';

const $ = id => document.getElementById(id);
document.getElementById('spel').appendChild(renderer.domElement);
const wacht = () => new Promise(r => requestAnimationFrame(() => r()));
async function laadStap(pct, tekst) { $('laadVulling').style.width = pct + '%'; if (tekst) $('laadTekst').textContent = tekst; await wacht(); await wacht(); }

let gestart = false, prompt = null, promptDoel = null, zoneNu = -1, bewaarT = 20, tipT = 0;
async function opstarten() {
  pasInstelToe();
  await laadStap(15, 'Bergen stapelen…'); bouwHoogte(); maakVijvers();
  await laadStap(55, 'De kaart inkleuren…'); maakKaartBeeld();
  await laadStap(80, 'Monsters wakker maken…');
  initInvoer(renderer.domElement, { typt, magVast: () => G.modus === 'spel' && !schermOpen() && !G.speler?.dood,
    losgelaten: () => { if (G.modus === 'spel' && !schermOpen() && $('chatvorm').classList.contains('verborgen') && !G.speler.dood) instelScherm(); } });
  addEventListener('pointerdown', startGeluid, { once: false }); addEventListener('keydown', startGeluid);
  await laadStap(90, 'Spelstanden ophalen…'); await wolkStart(); window.__wolk = () => `${slot}: ${wolkStatus()}`;
  await document.fonts.ready; await laadStap(100, 'Klaar!');
  $('laad').classList.add('klaar'); setTimeout(() => $('laad').remove(), 500);
  // camera alvast boven het dorp
  camera.position.set(40, hoogte(40, 250) + 26, 262); camera.lookAt(0, 6, 200);
  // net vanzelf ververst na een update: meteen verder waar je was, zonder startscherm
  let verder = false; try { verder = sessionStorage.getItem('schaduwkroon-verder') === '1'; sessionStorage.removeItem('schaduwkroon-verder'); } catch {}
  if (verder && heeftSpel() && laad()) { begin(false); setTimeout(() => stuur('melding', 'Bijgewerkt naar de nieuwste versie'), 1500); return lus(); }
  // herstellen na een gewist avontuur: ?herstel=klasse,level,quest zet een nieuw spel op dat punt (quests tot daar gedaan, met de beloningen)
  const herstel = new URLSearchParams(location.search).get('herstel');
  if (herstel) { const [klasse, lvl, qnr] = herstel.split(','); if (['jager', 'krijger', 'magier'].includes(klasse)) {
    wisSpel(); nieuwSpel(klasse); begin(false); G.pauze = false;
    const api = window.__spel; api.totQuest(Math.min(48, (+qnr || 0) + 1));
    if (+lvl > S.level) { S.punten += +lvl - S.level; api.level(+lvl); }
    for (const it of [...S.tas]) if (it.slot && (!S.aan[it.slot] || score(it) > score(S.aan[it.slot]))) trekAan(it);   // het beste van de beloningen aantrekken
    const zone = Math.min(4, S.scherven), stad = ['dorp', 'mosbrug', 'steenwacht', 'zandhaven', 'laatstelicht'][zone]; for (const k of ['dorp', 'mosbrug', 'steenwacht', 'zandhaven', 'laatstelicht'].slice(0, zone + 1)) S.vlaggen['vuur_' + k] = true;
    S.rust = stad; const kv = kampvuren.find(v => v.id === stad); zetSpeler(kv.x + 2, kv.z + 2); G.botto.pos.copy(G.speler.pos); S.goud += 100 * (zone + 1); herreken(); G.speler.hp = G.speler.stats.maxLeven;
    history.replaceState(null, '', location.pathname); bewaar(); setTimeout(() => banier('HERSTELD', `Level ${S.level}, ${S.scherven} van de 5 scherven`, 4), 800); return lus(); } }
  startScherm(heeftSpel(), keuze => {
    if (keuze === 'verder' && laad()) return begin(false);
    wisSpel(); ontwerpScherm(o => { nieuwSpel(o); verhaalScherm(() => begin(true)); });
  });
  lus();
}
function begin(nieuw) {
  sluit(true); document.body.classList.remove('opstart'); G.modus = 'spel'; gestart = true;
  if (zetSchildpad()) maakKaartBeeld();   // eerst het eiland op maat, dan pas inrichten: wat in zee zou staan komt er niet
  zetZeeFilter(S.v >= 2); maakSpeler(); richtIn(Q); initPlekken(); stadVoor(); maakNpcs(); richtQuestsIn(); zetZeeFilter(false); zetGrijs(); stadKleur(); richtStadIn(); richtBouwIn();
  zetPlekkenStand(S.terug); zetVoorBewaar(() => { S.terug = plekkenStand(); });
  if (S.rustKerker) { G.kerker = null; S.rustKerker = null; }
  if (S.run) { S.voorraad ||= {}; for (const [n, a] of Object.entries(S.run.buit || {})) S.voorraad[n] = Math.max(0, (S.voorraad[n] || 0) - Math.ceil(a / 2)); S.run = null; S.missieZaad = (S.missieZaad || 1) + 1; setTimeout(() => stuur('melding', 'Je expeditie is afgebroken. De helft van wat je vond is kwijt.'), 2500); }   // het spel ging dicht midden in een expeditie
  const start = S.pos || [P.dorp[0] + 2, null, P.dorp[1] + 6]; zetSpeler(start[0], start[2], start[1] ?? undefined);
  G.cam.yaw = Math.PI; maakBotto(); bouwHud(); koppelBotto({ hint: () => Q.hint(), staat: spelStaat }); zoekServer();
  S.vlaggen.vuur_dorp = true;
  if (nieuw) { setTimeout(() => zeg('Dit komt me bekend voor. Geen idee waarom. Zullen we bij dat bord kijken? Daar hangen missies.'), 2500); tipT = 1; setTimeout(() => banier('BOTTOPIA', 'Jouw stad. Nou ja, wat ervan over is.', 4), 600); }
  else setTimeout(() => zeg(kies(['Daar zijn we weer. Waar waren we gebleven?', 'Ik was even in slaapstand. Verder?'])), 2000);
  if (!heeftTouch) vraagVast();
  bewaar();
}
// uitleg in het begin, afhankelijk van waar je mee speelt
const TIPS = [[3, () => I.soort === 'pad' ? ['BESTURING', `Linkerstick lopen · rechterstick kijken · ${knopNaam('vuur')} aanvallen`] : heeftTouch ? ['BESTURING', 'Links slepen is lopen · rechts slepen is kijken'] : ['BESTURING', 'WASD lopen · muis kijken · klik om aan te vallen']],
  [9, () => heeftTouch && I.soort === 'touch' ? ['KNOPPEN', 'Groene knop springen · roze knop rollen'] : ['SPRINGEN EN ONTWIJKEN', `${knopNaam('spring')} springen · ${knopNaam('rol')} ontwijken · ${knopNaam('speciaal')} verdedigen`]],
  [15, () => ['HET MISSIEBORD', 'Kies een expeditie op het bord. Meester Do leert je nieuwe bewegingen.']],
  [15, () => ['VOLG HET PIJLTJE', 'Bovenin zie je waar je heen moet']]];

// ------------------------------------------------------------------ dingen gebruiken en met mensen praten
function zoekPrompt() {
  const sp = G.speler; prompt = null; promptDoel = null; let best = 99;
  if (sp.dood) return;
  for (const d of G.dingen) { if (d.weg || d.als && !d.als()) continue; const a = Math.hypot(d.x - sp.pos.x, d.z - sp.pos.z); if (a < d.r && Math.abs(d.pos.y - sp.pos.y) < 4 && a < best) { best = a; promptDoel = d; prompt = typeof d.tekst === 'function' ? d.tekst() : d.tekst; } }
  for (const n of G.npcs) { if (!n.zichtbaar) continue; const a = Math.hypot(n.x - sp.pos.x, n.z - sp.pos.z); if (a < 3.8 && a < best + 0.5) { best = a; promptDoel = n; prompt = 'Praat met ' + n.def.naam; } }
}
function gebruik() { if (!promptDoel) return; if (promptDoel.def) praatMet(promptDoel); else promptDoel.doe(promptDoel); }

// ------------------------------------------------------------------ neergaan en opstaan
op('spelerNeer', () => {
  const sp = G.speler, b = G.botto; if (sp.dood) return; sp.dood = true; sp.kanaal = null; sp.span = 0; sfx('spelerDood');
  if (S.botto?.klasse === 'priester' && T('b_opwek') && !(b.cd.opwek > 0) && !b.neer) { b.cd.opwek = 180; b.tover = 0.001; b.toverSoort = 'niets'; zeg('Nee nee nee. Opstaan jij!'); setTimeout(() => { sp.dood = false; sp.hp = sp.stats.maxLeven * 0.45; sp.onkwetsbaar = 2; stoot(sp.pos, 30, [K.ZON, K.CREAM], 6, 8); sfx('genees'); }, 1300); return; }
  setTimeout(() => zeg(kies(bottoLijnen.dood)), 600);
  if (S.run) { setTimeout(() => { laatLos(); eindeExpeditie('neer'); }, 1900); return; }
  setTimeout(() => { laatLos(); stuur('spelerNeerScherm', G.kerker ? 'Je wordt wakker bij de ingang van de kerker.' : 'Je wordt wakker bij het laatste kampvuur waar je hebt gerust.', opstaan); }, 1700);
});
function opstaan() {
  const sp = G.speler; sp.dood = false; sp.hp = sp.stats.maxLeven; sp.bron = S.klasse === 'krijger' ? 0 : 100; sp.vast = sp.gifT = 0; sp.onkwetsbaar = 2; sp.gevecht = 0; wisGevaren(); wisProjectielen(); G.baas = null;
  if (G.kerker) { const naam = G.kerker; wisVijanden(v => v.hulpje); for (const v of G.vijanden) { v.staat = 'rust'; v.hp = v.maxHp; v.fase = 0; v.aanval = null; v.pos.x = v.thuis[0]; v.pos.z = v.thuis[1]; } inKerker(naam, true); }
  else { wisVijanden(); const k = kampvuren.find(v => v.id === S.rust) || kampvuren[0]; zetSpeler(k.x + 2, k.z + 2); G.botto.pos.copy(sp.pos); }
  if (G.botto.neer) { G.botto.neer = false; G.botto.hp = G.botto.maxHp; }
}
op('spelerPijn', () => tril(0.7, 160)); op('trefmerk', s => { if (s) tril(s === 2 ? 0.6 : 0.35, 90); }); op('level', () => tril(1, 400)); op('schud', s => tril(Math.min(1, s * 3), 140));
const tip = (id, groot, klein) => { if (S.vlaggen['tip_' + id]) return; S.vlaggen['tip_' + id] = true; banier(groot, klein, 4.5); };
op('spelerPijn', () => { if (S.level <= 3) tip('rol', 'AU!', I.soort === 'pad' ? `Kleurt de grond rood? Ontwijk met ${knopNaam('rol')} of verdedig met ${knopNaam('speciaal')}.` : `Kleurt de grond rood? Ontwijk met ${knopNaam('rol')} of verdedig met ${knopNaam('speciaal')}.`); });
op('buit', o => { if (o.item && !o.item.rommel && o.item.slot) setTimeout(() => tip('tas', 'NIEUWE UITRUSTING', I.soort === 'pad' ? 'Open je tas via Start en trek het aan.' : 'Druk op Tab en trek het aan. Een groen pijltje is beter.'), 1500); });
op('level', L => { if (L === 2) setTimeout(() => tip('boom', 'VAARDIGHEIDSPUNT', I.soort === 'pad' ? 'Kies een vaardigheid via Start, Krachten.' : 'Druk op K en kies een vaardigheid.'), 4500); });
op('gedood', (soort, v) => { if (!v.def.pop && !v.def.dier) setTimeout(() => tip('kop', 'TIP', 'Een schot op het hoofd doet veel meer schade.'), 2500); });
op('reis', v => { zetSpeler(v.x + 2, v.z + 2); G.botto.pos.copy(G.speler.pos); S.rust = v.id; sfx('teleport'); stoot(G.speler.pos, 20, [K.ZON, K.CREAM], 5, 6); wisVijanden(); banier(v.naam, ZONES[zoneOp(v.x, v.z)].naam, 2.2); });
op('kerkerUit', () => { zoneNu = -1; });
// uitleg op het moment dat je iets voor het eerst tegenkomt, met de knoppen die jij hebt ingesteld. Elke uitleg komt één keer
const K_ = a => knopNaam(a) || '?';
const tipLang = (id, groot, klein) => { if (S.vlaggen['tip_' + id]) return; S.vlaggen['tip_' + id] = true; banier(groot, klein, 7.5); };
const UITLEG = {
  gevecht: () => ['GEVECHTSKAMER', `Een paarse kring: daar komt een vijand. ${K_('rol')} ontwijken, ${K_('speciaal')} verdedigen. De deuren gaan open als iedereen verslagen is.`],
  eilanden: () => ['EILANDEN', `Spring van platform naar platform met ${K_('spring')}. Val je, dan sta je weer bij de laatste vaste grond en kost het wat leven.`],
  klim: () => ['KLIMMEN', `De treden zijn te hoog voor een gewone sprong. Spring ertegenaan: een lichte rand pak je vast, ${K_('spring')} is erop klimmen.`],
  tunnel: () => ['TUNNEL', `Lage balken: houd ${K_('buk')} vast. Zaagbladen zitten op borsthoogte: bukken of eronderdoor glijden (${K_('buk')} tikken tijdens het rennen).`],
  knipper: () => ['KNIPPERENDE PLATFORMS', 'Ze verschijnen om de beurt. Knippert er een, dan verdwijnt hij zo. Wacht, kijk, ren.'],
  toren: () => ['DE TOREN', 'De lava komt omhoog zodra je binnen bent. Klim langs de muren naar boven en blijf niet staan.'],
  schacht: () => ['DE SCHACHT', `Spring tegen een muur en druk ${K_('spring')}: je vliegt vanzelf naar de overkant. Steeds opnieuw, tot je boven bent.`],
  rust: () => ['KAMPVUUR', 'Hier kies je: uitrusten, of een zegen voor de rest van de expeditie. Het portaal ernaast brengt je veilig naar huis.'],
  schat: () => ['SCHATKAMER', 'De kist gaat open als de bewakers verslagen zijn. Let op de stekels eromheen.'],
  eind: () => ['LAATSTE KAMER', 'Hier haal je je doel. Daarna verschijnt het portaal naar huis.'],
  pot: () => ['POTTEN EN VATEN', `Sla of rol potten kapot voor goud. Een rood vat ontploft een tel nadat je het raakt: wegwezen, of lok er vijanden naartoe.`],
  weinig: () => ['WEINIG LEVEN', `${K_('drank')} is een geneesdrankje. Je hebt er maar een paar per expeditie.`],
  reeks: () => ['REEKS', 'Elke vijand die je verslaat zonder zelf geraakt te worden telt op. Hoe langer de reeks, hoe meer buit.'],
};
op('kamer', k => { const u = UITLEG[k.type === 'arena' ? 'gevecht' : k.type]; if (u) setTimeout(() => tipLang('k_' + k.type, ...u()), 700); if (k.type === 'arena' && expeditie() && expeditie().potten.length) setTimeout(() => tipLang('k_pot', ...UITLEG.pot()), 9000); });
op('spelerPijn', () => { if (S.run && G.speler.hp < G.speler.stats.maxLeven * 0.35) tipLang('k_weinig', ...UITLEG.weinig()); });
op('gedood', () => { if (S.run && S.run.reeks === 3) tipLang('k_reeks', ...UITLEG.reeks()); });
const groeiEiland = () => setTimeout(() => { if (G.kerker || S.v < 2) return; if (zetSchildpad(true)) maakKaartBeeld(); else if (zetVlotten()) stuur('eilandGroeit'); stadKleur(); }, 400);
op('stats', groeiEiland); op('expeditieEinde', groeiEiland);
op('kerkerIn', (naam, k) => { if (naam === 'expeditie') k.doelTekst = doelTekst; });
op('uitleg', (groot, f) => banier(groot, f(a => knopNaam(a) || '(geen knop)'), 6));
op('oefen', () => { if (G.kerker === 'oefen') uitKerker(); else if (G.kerker) stuur('melding', 'Eerst de kerker uit'); else { inKerker('oefen'); if (!heeftTouch) vraagVast(); } });

// bliksemschicht (magiër)
const schichten = [], schichtMat = new THREE.LineBasicMaterial({ color: K.ZON });
op('bliksem', (van, naar) => { const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push(new THREE.Vector3().lerpVectors(van, naar, u).add(new THREE.Vector3(rnd(-0.5, 0.5), rnd(-0.5, 0.5), rnd(-0.5, 0.5)).multiplyScalar(i && i < 6 ? 1 : 0))); }
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), schichtMat); scene.add(l); schichten.push([l, 0.14]); });
// ijsstraal van de magiër
const straal = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 5).rotateX(Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ color: 0x9fd8ff })); straal.visible = false; scene.add(straal);
// het paard onder de speler
let paard = null;

// ------------------------------------------------------------------ de lus
let vorige = performance.now();
function lus() {
  requestAnimationFrame(lus);
  const nu = performance.now(), ruw = (nu - vorige) / 1000; vorige = nu; const dt = Math.min(ruw, 0.05);
  stuurKwaliteit(ruw); leesInvoer(dt);
  if (!gestart) { werkWereld(camera.position, { x: 0, z: 200 }, dt, nu / 1000); renderer.render(scene, camera); padMenu(dt); wisKijk(); return; }
  const sp = G.speler; G.camPos = camera.position;
  // toetsen voor de schermen (ook als het spel stilstaat)
  if (!typt()) {
    for (const k of ['tas', 'quests', 'kaart', 'boom']) if (nam(k)) openScherm(k);
    if (nam('menu')) { if (!$('chatvorm').classList.contains('verborgen')) { $('chatvorm').classList.add('verborgen'); if (!schermOpen()) G.pauze = false; } else openScherm('menu'); }
    if (nam('praat') && !schermOpen()) chatOpen();
  }
  if (!schermOpen()) { padMenu(0); }
  if (schermOpen()) { padMenu(dt); for (const k of ['buk', 'vast', 'spring', 'rol', 'gebruik', 'v1', 'v2', 'v3', 'v4', 'ult', 'drank', 'paard', 'markeer', 'bottoStand', 'bottoVolg']) I.druk[k] = false; }
  if (!G.pauze) tik(dt);
  else werkEffecten(0);
  for (let i = schichten.length - 1; i >= 0; i--) { schichten[i][1] -= dt; if (schichten[i][1] <= 0) { scene.remove(schichten[i][0]); schichten[i][0].geometry.dispose(); schichten.splice(i, 1); } }
  werkSchildpad(nu / 1000);
  werkWereld(camera.position, sp.pos, dt, G.tijd, G.kerker ? kerkers[G.kerker].lucht : null);
  renderer.render(scene, camera);
  werkHud(dt, prompt); wisKijk();
}
// één stap van het spel (ook los te draaien om snel te testen)
function tik(dt) {
  const sp = G.speler;
    G.tijd += dt; S.speeltijd += dt;
    if (nam('gebruik')) gebruik();
    if (nam('bottoStand')) wisselStand(); if (nam('bottoVolg')) wisselVolg();
    if (nam('markeer')) { if (!T('b_merk')) zeg('Markeren? Dat heb ik nog niet uitgevonden. Misschien zit het ergens in die vaardighedenboom (K).'); else if (G.richt.vijand) { bottoMerk(G.richt.vijand); zeg('Die daar!'); } }
    werkSpel(dt); werkVijanden(dt); werkBotto(dt); werkNpcs(dt); for (const w of werkers) w(dt);
    zoekPrompt();
    // gebied wisselen
    const zn = G.kerker ? 9 : zoneOp(sp.pos.x, sp.pos.z);
    if (zn !== zoneNu) { if (S.v < 2 && (zn < 5 && zoneNu !== -1 || zn < 5 && zoneNu === -1 && S.speeltijd < 5)) banier(ZONES[zn].naam, `level ${ZONES[zn].lvl[0]} tot ${ZONES[zn].lvl[1]}${zn >= S.scherven ? ' · in de greep van de schaduw' : ''}`, 2.6); zoneNu = zn; }
    // kampvuren ontdekken
    if (!G.kerker) for (const k of kampvuren) if (!S.vlaggen['vuur_' + k.id] && Math.hypot(k.x - sp.pos.x, k.z - sp.pos.z) < 16) { S.vlaggen['vuur_' + k.id] = true; stuur('melding', 'Kampvuur ontdekt: ' + k.naam); sfx('ontgrendel'); }
    // uitleg in het begin
    if (tipT) { tipT += dt; for (const t of TIPS) if (!t[2] && tipT > t[0]) { t[2] = true; banier(...t[1](), 4.2); } if (tipT > 20) tipT = 0; }
    bewaarT -= dt; if (bewaarT <= 0) { bewaarT = 15; if (!sp.dood) { const p = G.kerker ? null : [sp.veilig.x, sp.veilig.y, sp.veilig.z]; if (p) S.pos = p; bewaar(); } }
    // straal en paard
    straal.visible = !!sp.straal && !sp.dood; if (straal.visible) { straal.position.set(sp.pos.x, sp.pos.y + 1.6, sp.pos.z); straal.lookAt(G.richt.punt); straal.scale.set(1, 1, Math.min(26, G.richt.punt.distanceTo(straal.position))); }
    if (sp.paard && !paard) maakPaard(); if (paard) { paard.sp.visible = sp.paard; if (sp.paard) werkPaard(dt); }
  // waar staat de speler op het scherm? (voor het stippelen van wat ervoor staat)
  { const pr = renderer.getPixelRatio(); tmpV.set(sp.pos.x, sp.pos.y + 1.2, sp.pos.z).project(camera); uniforms.uSp.value.set((tmpV.x * 0.5 + 0.5) * innerWidth * pr, (tmpV.y * 0.5 + 0.5) * innerHeight * pr, camera.position.distanceTo(sp.pos)); uniforms.uSpR.value = innerHeight * pr * 0.17; }
}
const tmpV = new THREE.Vector3();
// het paard: een plaatje uit monsters.js onder Jantje
import { MONSTERS } from './monsters.js';
import { hoekVerschil } from './basis.js';
function maakPaard() {
  const cv = [0, 1, 2, 3].map(i => [false, true].map(rug => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); try { MONSTERS.paard.teken(g, { loop: i / 4 + 0.01, adem: 0.2, aanval: 0, pijn: 0, rug, lw: 6, fase: 0 }); } catch {} const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }));
  const mat = new THREE.SpriteMaterial({ map: cv[0][0], alphaTest: 0.4, side: THREE.DoubleSide }), s = new THREE.Sprite(mat); s.center.set(0.5, 1 - 240 / 256); s.scale.set(3.3, 3.3, 1); s.renderOrder = -1; scene.add(s); paard = { sp: s, cv };
}
function werkPaard() {
  const sp = G.speler, dh = hoekVerschil(sp.richting, Math.atan2(camera.position.x - sp.pos.x, camera.position.z - sp.pos.z)), rug = Math.abs(Math.sin(dh)) < 0.5;
  paard.sp.material.map = paard.cv[sp.loopt ? Math.floor(sp.loop * 4) % 4 : 0][rug && Math.cos(dh) < 0 ? 1 : 0];
  paard.sp.position.copy(sp.pos); paard.sp.scale.x = 3.3 * (-Math.sin(dh) >= 0 ? 1 : -1);
}

addEventListener('beforeunload', () => { if (gestart && S && !G.speler.dood) { if (!G.kerker) S.pos = [G.speler.veilig.x, G.speler.veilig.y, G.speler.veilig.z]; bewaar(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && gestart && S) { bewaar(); nuOpsturen(S, slot); } });
op('expeditieEinde', () => setTimeout(() => { if (S) nuOpsturen(S, slot); }, 1500));

// ------------------------------------------------------------------ haakjes om te testen (en om vals te spelen)
window.__spel = {
  G, get S() { return S; }, Q, QUESTS, kerkers, P, camera, I, renderer, scene,
  naar(x, z, y) { zetSpeler(x, z, y); G.botto.pos.copy(G.speler.pos); }, plek(naam) { this.naar(P[naam][0] + 3, P[naam][1] + 3); },
  level(n) { S.level = Math.min(n, MAX_LEVEL); S.xp = 0; herreken(); G.speler.hp = G.speler.stats.maxLeven; },
  uitrusten(z = 1) { for (const s of ['wapen', 'hoofd', 'schouders', 'borst', 'handen', 'benen', 'voeten', 'ring']) S.aan[s] = maakItem(s, S.level, z, S.klasse); stuur('stats'); stuur('uiterlijk'); },
  goud(n) { S.goud += n; }, expeditie, missie(o = {}) { stuur('missiebord'); }, scherven(n) { S.scherven = n; zetGrijs(); }, onsterfelijk(aan = true) { G.speler.onkwetsbaar = aan ? 1e9 : 0; },
  quest(id) { const q = Q.def(id); if (!S.quests[id]) Q.neem(q); const s = S.quests[id]; q.doel.forEach((d, i) => { s.d[i] = d.n; if (d.t === 'vlag') S.vlaggen[d.vlag] = true; }); Q.check(q); if (S.quests[id].st === 'klaar') Q.lever(q, 0); },
  totQuest(nr) { for (let i = 1; i < nr; i++) if (!Q.af('q' + i)) this.quest('q' + i); },
  vijand(soort, lvl) { const sp = G.speler; return maakVijand(soort, sp.pos.x + Math.sin(G.cam.yaw) * 10, sp.pos.z + Math.cos(G.cam.yaw) * 10, lvl || S.level, { y: sp.pos.y + 2 }); },
  sim(sec, dt = 1 / 30) { for (let t = 0; t < sec; t += dt) { leesInvoer(dt); tik(dt); wisKijk(); } },
  kerker(naam) { inKerker(naam); }, uit() { uitKerker(); }, fps, geef(u) { inTas(maakUniek(u, S.klasse)); },
};
import { gevaren, golven, inGevaar } from './spel.js';
window.__gevaren = () => gevaren; window.__golven = () => golven; window.__inGevaar = inGevaar;
// ------------------------------------------------------------------ zichzelf verversen bij een nieuwe versie
// versie.txt verandert bij elke commit. Staat er een nieuwe, dan bewaart het spel en laadt het opnieuw, maar nooit midden in een gevecht of kerker.
let versie = null, nieuweVersie = false, versieGemeld = false;
async function kijkVersie() {
  try { const r = await fetch('versie.txt?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return; const v = (await r.text()).trim(); if (versie === null) versie = v; else if (v && v !== versie) nieuweVersie = true; } catch {}
}
kijkVersie(); setInterval(kijkVersie, 45000);
setInterval(() => {
  if (!nieuweVersie) return;
  if (!gestart) return location.reload();
  const sp = G.speler, rustig = !sp.dood && !G.kerker && !S.run && sp.gevecht <= 0 && !G.baas && $('dialoog').classList.contains('verborgen') && !typt();
  if (!versieGemeld) { versieGemeld = true; banier('NIEUWE VERSIE', rustig ? 'Het spel ververst zo vanzelf. Je voortgang is bewaard.' : 'Het spel ververst zodra het rustig is.', 4); }
  if (rustig && (versieGemeld === true ? (versieGemeld = Date.now()) : Date.now() - versieGemeld > 4500)) { S.pos = [sp.veilig.x, sp.veilig.y, sp.veilig.z]; bewaar(); try { sessionStorage.setItem('schaduwkroon-verder', '1'); } catch {} location.reload(); }
}, 1000);
opstarten();
