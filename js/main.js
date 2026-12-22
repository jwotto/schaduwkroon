// De Schaduwkroon: opstarten, de spellus, dingen gebruiken, neergaan en weer opstaan, bewaren.
import { KLASSEN } from './inhoud/klassen/index.js';
import { volgVersie } from './versie.js';
import { maakHaakje } from './haakje.js';
import { werkStralen } from './spel/stralen.js';
import { startUitleg, werkUitleg } from './uitleg.js';
import { doelTekst } from './expeditie/index.js';
import { THREE, renderer, scene, camera, stuurKwaliteit, uniforms } from './render.js';
import { stuur, op, kies } from './basis.js';
import { bouwHoogte, hoogte } from './wereld/land.js';
import { werkWereld, maakVijvers } from './wereld/lucht.js';
import { P } from './plekken.js';
import { zetVoorBewaar } from './staat.js';
import { G, S, nieuwSpel, laad, bewaar, heeftSpel, wisSpel, T } from './staat.js';
import { initInvoer, leesInvoer, wisKijk, wisSpelknoppen, nam, vraagVast, heeftTouch, tril } from './invoer.js';
import { maakSpeler, zetSpeler } from './spel/held.js';
import { werkSpel, werkEffecten } from './spel/beeldje.js';
import { initPlekken, plekkenStand, zetPlekkenStand } from './vijanden/maken.js';
import { werkVijanden } from './vijanden/verloop.js';
import { maakBotto, werkBotto, bottoMerk } from './botto.js';
import { koppelBotto, zeg } from './botto/zeggen.js';
import { zoekServer, wisselStand, wisselVolg } from './botto/praten.js';
import { werkers } from './dingen.js';
import { richtDorpIn } from './dorp.js';
import { werkStadPlaatjes } from './stadplaatjes.js';
import { bouwOefenkamer, inKerker, uitKerker, kerkers } from './oefenkamer.js';
import { maakNpcs, werkNpcs, praatMet, spelStaat, hint } from './dorpelingen.js';
import { bouwHud, werkHud } from './ui/hud.js';
import { startScherm, klasseScherm, verhaalScherm } from './ui/start.js';
import { openScherm, schermOpen, sluit, typt } from './ui/scherm.js';
import { maakKaartBeeld } from './ui/kaart.js';
import { banier, chatOpen } from './ui/meldingen.js';
import './ui/index.js';
import './neergaan.js';
import { padMenu } from './ui/controller.js';
import { pasInstelToe, instelScherm } from './ui/instellingen.js';
import { startGeluid } from './geluid.js';
import { ontwerpScherm } from './ui/schermen/poppetje.js';
import { stadVoor, richtStadIn } from './stad.js';
import { richtBouwIn } from './stadbouw.js';
import { richtPronkIn } from './pronk.js';
import { richtSchipIn } from './schip.js';
import './erfstuk.js';
import './feest.js';
import { zetSchildpad, werkSchildpad, stadKleur, zetVlotten, toonSchildpadVast } from './schildpad.js';
import { wolkStart, wolkStatus, nuOpsturen } from './wolk.js';
import { slot } from './staat.js';
import { zetZeeFilter } from './wereld/land.js';

const $ = id => document.getElementById(id);
document.getElementById('spel').appendChild(renderer.domElement);
const wacht = () => new Promise(r => requestAnimationFrame(() => r()));
async function laadStap(pct, tekst) {
  $('laadVulling').style.width = pct + '%';
  if (tekst) $('laadTekst').textContent = tekst;
  await wacht();
  await wacht();
}

let gestart = false,
  prompt = null,
  promptDoel = null,
  bewaarT = 20;

async function opstarten() {
  pasInstelToe();
  await laadStap(15, 'Bergen stapelen…');
  bouwHoogte();
  maakVijvers();
  await laadStap(55, 'De kaart inkleuren…');
  maakKaartBeeld();
  await laadStap(80, 'Monsters wakker maken…');
  initInvoer(renderer.domElement, {
    typt,
    magVast: () => G.modus === 'spel' && !schermOpen() && !G.speler?.dood,
    losgelaten: () => {
      if (G.modus === 'spel' && !schermOpen() && $('chatvorm').classList.contains('verborgen') && !G.speler.dood) instelScherm();
    },
  });
  addEventListener('pointerdown', startGeluid, { once: false });
  addEventListener('keydown', startGeluid);
  await laadStap(90, 'Spelstanden ophalen…');
  await wolkStart();
  window.__wolk = () => `${slot}: ${wolkStatus()}`;
  await document.fonts.ready;
  await laadStap(100, 'Klaar!');
  $('laad').classList.add('klaar');
  setTimeout(() => $('laad').remove(), 500);
  // camera alvast boven het dorp
  camera.position.set(40, hoogte(40, 250) + 26, 262);
  camera.lookAt(0, 6, 200);
  // net vanzelf ververst na een update: meteen verder waar je was, zonder startscherm
  let verder = false;
  try {
    verder = sessionStorage.getItem('schaduwkroon-verder') === '1';
    sessionStorage.removeItem('schaduwkroon-verder');
  } catch {}
  if (verder && heeftSpel() && laad()) {
    begin(false);
    setTimeout(() => stuur('melding', 'Bijgewerkt naar de nieuwste versie'), 1500);
    return lus();
  }
  try {
    toonSchildpadVast();
  } catch (e) {
    console.warn('schildpad voor het startscherm', e);
  }
  startScherm(heeftSpel(), keuze => {
    if (keuze === 'verder' && laad()) return begin(false);
    wisSpel();
    ontwerpScherm(o =>
      klasseScherm(false, klasse => {
        nieuwSpel({ ...o, klasse });
        verhaalScherm(() => begin(true));
      }),
    ); // je kiest meteen een van de drie klassen
  });
  lus();
}
function begin(nieuw) {
  sluit(true);
  document.body.classList.remove('opstart');
  G.modus = 'spel';
  gestart = true;
  if (zetSchildpad()) maakKaartBeeld(); // eerst het eiland op maat, dan pas inrichten: wat in zee zou staan komt er niet
  zetZeeFilter(true);
  maakSpeler();
  richtDorpIn();
  bouwOefenkamer();
  initPlekken();
  stadVoor();
  maakNpcs();
  zetZeeFilter(false);
  stadKleur();
  richtStadIn();
  richtBouwIn();
  richtPronkIn();
  richtSchipIn();
  zetPlekkenStand(S.terug);
  zetVoorBewaar(() => {
    S.terug = plekkenStand();
  });
  if (S.rustKerker) {
    G.kerker = null;
    S.rustKerker = null;
  }
  if (S.run) {
    S.voorraad ||= {};
    for (const [n, a] of Object.entries(S.run.buit || {})) S.voorraad[n] = Math.max(0, (S.voorraad[n] || 0) - Math.ceil(a / 2));
    S.run = null;
    S.missieZaad = (S.missieZaad || 1) + 1;
    setTimeout(() => stuur('melding', 'Je expeditie is afgebroken. De helft van wat je vond is kwijt.'), 2500);
  } // het spel ging dicht midden in een expeditie
  const start = S.pos || [P.dorp[0] + 2, null, P.dorp[1] + 6];
  zetSpeler(start[0], start[2], start[1] ?? undefined);
  G.cam.yaw = Math.PI;
  maakBotto();
  bouwHud();
  koppelBotto({ hint, staat: spelStaat });
  zoekServer();
  if (S.kaartMelding) {
    delete S.kaartMelding;
    setTimeout(() => {
      banier('PUNTEN TERUG', 'Er is een nieuwe skilltree. Je hebt al je punten terug, en Botto ook.', 6);
      zeg('Ik heb nu een eigen skilltree. Tank, healer of schade. Jij mag kiezen. Of ik.');
    }, 3500);
  }
  if (nieuw) {
    setTimeout(() => zeg('Dit komt me bekend voor. Geen idee waarom. Zullen we bij dat bord kijken? Daar hangen missies.'), 2500);
    startUitleg();
    setTimeout(() => banier('BOTTOPIA', 'Jouw stad. Nou ja, wat ervan over is.', 4), 600);
  } else setTimeout(() => zeg(kies(['Daar zijn we weer. Waar waren we gebleven?', 'Ik was even in slaapstand. Verder?'])), 2000);
  if (!nieuw && KLASSEN[S.klasse].beginner)
    setTimeout(() => {
      if (G.modus === 'spel' && !schermOpen()) klasseScherm(true);
    }, 2600); // een oude spelstand zonder klasse mag nu meteen kiezen
  if (!heeftTouch) vraagVast();
  bewaar();
}
// ------------------------------------------------------------------ dingen gebruiken en met mensen praten
function zoekPrompt() {
  const sp = G.speler;
  prompt = null;
  promptDoel = null;
  let best = 99;
  if (sp.dood) return;
  for (const d of G.dingen) {
    if (d.weg || (d.als && !d.als())) continue;
    const a = Math.hypot(d.x - sp.pos.x, d.z - sp.pos.z);
    if (a < d.r && Math.abs(d.pos.y - sp.pos.y) < 4 && a < best) {
      best = a;
      promptDoel = d;
      prompt = typeof d.tekst === 'function' ? d.tekst() : d.tekst;
    }
  }
  for (const n of G.npcs) {
    if (!n.zichtbaar) continue;
    const a = Math.hypot(n.x - sp.pos.x, n.z - sp.pos.z);
    if (a < 3.8 && a < best + 0.5) {
      best = a;
      promptDoel = n;
      prompt = 'Praat met ' + n.def.naam;
    }
  }
}
function gebruik() {
  if (!promptDoel) return;
  if (promptDoel.def) praatMet(promptDoel);
  else promptDoel.doe(promptDoel);
}

op('spelerPijn', () => tril(0.7, 160));
op('trefmerk', s => {
  if (s) tril(s === 2 ? 0.6 : 0.35, 90);
});
op('level', () => tril(1, 400));
op('schud', s => tril(Math.min(1, s * 3), 140));
const groeiEiland = () =>
  setTimeout(() => {
    if (G.kerker) return;
    if (zetSchildpad(true)) maakKaartBeeld();
    else if (zetVlotten()) stuur('eilandGroeit');
    stadKleur();
  }, 400);
op('stats', groeiEiland);
op('expeditieEinde', groeiEiland);
op('kerkerIn', (naam, k) => {
  if (naam === 'expeditie') k.doelTekst = doelTekst;
});
op('oefen', () => {
  if (G.kerker === 'oefen') uitKerker();
  else if (G.kerker) stuur('melding', 'Eerst de kerker uit');
  else {
    inKerker('oefen');
    if (!heeftTouch) vraagVast();
  }
});

// ------------------------------------------------------------------ de lus
let vorige = performance.now();
function lus() {
  requestAnimationFrame(lus);
  const nu = performance.now(),
    ruw = (nu - vorige) / 1000;
  vorige = nu;
  const dt = Math.min(ruw, 0.05);
  stuurKwaliteit(ruw);
  leesInvoer(dt);
  if (!gestart) {
    const h = (nu / 1000) * 0.07 + 0.6;
    camera.position.set(Math.sin(h) * 96, 40, 200 + Math.cos(h) * 96);
    camera.lookAt(0, -8, 200);
    werkSchildpad(nu / 1000); // het startscherm: de camera draait langzaam om de schildpad
    werkWereld(camera.position, { x: 0, z: 200 }, dt, nu / 1000);
    renderer.render(scene, camera);
    padMenu(dt);
    wisKijk();
    return;
  }
  const sp = G.speler;
  G.camPos = camera.position;
  // toetsen voor de schermen (ook als het spel stilstaat)
  if (!typt()) {
    for (const k of ['tas', 'quests', 'kaart', 'boom']) if (nam(k)) openScherm(k);
    if (nam('menu')) {
      if (!$('chatvorm').classList.contains('verborgen')) {
        $('chatvorm').classList.add('verborgen');
        if (!schermOpen()) G.pauze = false;
      } else openScherm('menu');
    }
    if (nam('praat') && !schermOpen()) chatOpen();
  }
  if (!schermOpen()) {
    padMenu(0);
  }
  if (schermOpen()) {
    padMenu(dt);
    wisSpelknoppen();
  }
  if (!G.pauze) tik(dt);
  else werkEffecten(0);
  werkStralen(dt);
  werkSchildpad(nu / 1000);
  werkStadPlaatjes(camera);
  werkWereld(camera.position, sp.pos, dt, G.tijd, G.kerker ? kerkers[G.kerker].lucht : null);
  if (!document.querySelector('.kaart.schermvullend')) renderer.render(scene, camera); // achter een schermvullende pagina (de bomen) hoeft de wereld niet getekend te worden: dat houdt het menu soepel
  werkHud(dt, prompt);
  wisKijk();
}
// één stap van het spel (ook los te draaien om snel te testen)
function tik(dt) {
  const sp = G.speler;
  G.tijd += dt;
  S.speeltijd += dt;
  if (nam('gebruik')) gebruik();
  if (nam('bottoStand')) wisselStand();
  if (nam('bottoVolg')) wisselVolg();
  if (nam('markeer')) {
    if (!T('b_merk')) zeg('Markeren? Dat heb ik nog niet uitgevonden. Misschien zit het ergens in mijn skilltree.');
    else if (G.richt.vijand) {
      bottoMerk(G.richt.vijand);
      zeg('Die daar!');
    }
  }
  werkSpel(dt);
  werkVijanden(dt);
  werkBotto(dt);
  werkNpcs(dt);
  for (const w of werkers) w(dt);
  zoekPrompt();
  werkUitleg(dt);
  bewaarT -= dt;
  if (bewaarT <= 0) {
    bewaarT = 15;
    if (!sp.dood) {
      const p = G.kerker ? null : [sp.veilig.x, sp.veilig.y, sp.veilig.z];
      if (p) S.pos = p;
      bewaar();
    }
  }
  // waar staat de speler op het scherm? (voor het stippelen van wat ervoor staat)
  {
    const pr = renderer.getPixelRatio();
    tmpV.set(sp.pos.x, sp.pos.y + 1.2, sp.pos.z).project(camera);
    uniforms.uSp.value.set(
      (tmpV.x * 0.5 + 0.5) * innerWidth * pr,
      (tmpV.y * 0.5 + 0.5) * innerHeight * pr,
      camera.position.distanceTo(sp.pos),
    );
    uniforms.uSpR.value = innerHeight * pr * 0.17;
  }
}
const tmpV = new THREE.Vector3();

addEventListener('beforeunload', () => {
  if (gestart && S && !G.speler.dood) {
    if (!G.kerker) S.pos = [G.speler.veilig.x, G.speler.veilig.y, G.speler.veilig.z];
    bewaar();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && gestart && S) {
    bewaar();
    nuOpsturen(S, slot);
  }
});
op('expeditieEinde', () =>
  setTimeout(() => {
    if (S) nuOpsturen(S, slot);
  }, 1500),
);

maakHaakje(tik);
volgVersie(() => gestart);
opstarten();
