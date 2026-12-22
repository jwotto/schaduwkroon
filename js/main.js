// De Schaduwkroon: opstarten, de spellus, dingen gebruiken, neergaan en weer opstaan, bewaren.
import { eindeExpeditie, doelTekst, expeditie } from './expeditie/index.js';
import { THREE, renderer, scene, camera, stuurKwaliteit, fps, uniforms } from './render.js';
import { K, rnd, stuur, op, kies } from './basis.js';
import { bouwHoogte, hoogte, werkWereld, maakVijvers } from './wereld.js';
import { P } from './plekken.js';
import { zetVoorBewaar } from './staat.js';
import { G, S, nieuwSpel, laad, bewaar, heeftSpel, wisSpel, T, inTas } from './staat.js';
import {
  initInvoer,
  leesInvoer,
  wisKijk,
  wisSpelknoppen,
  nam,
  I,
  vraagVast,
  laatLos,
  heeftTouch,
  tril,
  knopNaam,
} from './invoer.js';
import { maakSpeler, zetSpeler, herreken } from './spel/held.js';
import { werkSpel, werkEffecten } from './spel/beeldje.js';
import { stoot } from './spel/effecten.js';
import { wisGevaren } from './spel/gevaar.js';
import { wisProjectielen } from './spel/projectielen.js';
import { initPlekken, wisVijanden, maakVijand, plekkenStand, zetPlekkenStand } from './vijanden/maken.js';
import { werkVijanden } from './vijanden/verloop.js';
import { maakBotto, werkBotto, koppelBotto, zoekServer, zeg, wisselStand, wisselVolg, bottoMerk, bottoLijnen } from './botto.js';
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
import { padMenu } from './ui/controller.js';
import { pasInstelToe, instelScherm } from './ui/instellingen.js';
import { startGeluid, sfx } from './geluid.js';
import { ontwerpScherm } from './ui/schermen/poppetje.js';
import { stadVoor, richtStadIn } from './stad.js';
import { richtBouwIn } from './stadbouw.js';
import { zetSchildpad, werkSchildpad, stadKleur, zetVlotten, toonSchildpadVast } from './schildpad.js';
import { wolkStart, wolkStatus, nuOpsturen } from './wolk.js';
import { slot } from './staat.js';
import { zetZeeFilter } from './wereld.js';
import { maakItem, maakUniek, MAX_LEVEL } from './data.js';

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
  bewaarT = 20,
  tipT = 0;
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
      banier('PUNTEN TERUG', 'Je vaardigheidspunten zijn terug. Verdeel ze opnieuw op de nieuwe kaart.', 6);
      zeg('Ik heb nu mijn eigen punten. Kijk maar in mijn scherm. Mag ik ze zelf uitgeven?');
    }, 3500);
  }
  if (nieuw) {
    setTimeout(() => zeg('Dit komt me bekend voor. Geen idee waarom. Zullen we bij dat bord kijken? Daar hangen missies.'), 2500);
    tipT = 1;
    setTimeout(() => banier('BOTTOPIA', 'Jouw stad. Nou ja, wat ervan over is.', 4), 600);
  } else setTimeout(() => zeg(kies(['Daar zijn we weer. Waar waren we gebleven?', 'Ik was even in slaapstand. Verder?'])), 2000);
  if (!nieuw && S.klasse === 'avonturier')
    setTimeout(() => {
      if (G.modus === 'spel' && !schermOpen()) klasseScherm(true);
    }, 2600); // een oude spelstand zonder klasse mag nu meteen kiezen
  if (!heeftTouch) vraagVast();
  bewaar();
}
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
        ? ['KNOPPEN', 'Groene knop springen · roze knop rollen']
        : [
            'SPRINGEN EN ONTWIJKEN',
            `${knopNaam('spring')} springen · ${knopNaam('rol')} ontwijken · ${knopNaam('speciaal')} verdedigen`,
          ],
  ],
  [15, () => ['HET MISSIEBORD', 'Kies een expeditie op het bord. Meester Do leert je nieuwe bewegingen.']],
  [15, () => ['VOLG HET PIJLTJE', 'Bovenin zie je waar je heen moet']],
];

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

// ------------------------------------------------------------------ neergaan en opstaan
op('spelerNeer', () => {
  const sp = G.speler,
    b = G.botto;
  if (sp.dood) return;
  sp.dood = true;
  sp.kanaal = null;
  sp.span = 0;
  sfx('spelerDood');
  if (S.botto?.klasse === 'priester' && T('b_opwek') && !(b.cd.opwek > 0) && !b.neer) {
    b.cd.opwek = 180;
    b.tover = 0.001;
    b.toverSoort = 'niets';
    zeg('Nee nee nee. Opstaan jij!');
    setTimeout(() => {
      sp.dood = false;
      sp.hp = sp.stats.maxLeven * 0.45;
      sp.onkwetsbaar = 2;
      stoot(sp.pos, 30, [K.ZON, K.CREAM], 6, 8);
      sfx('genees');
    }, 1300);
    return;
  }
  setTimeout(() => zeg(kies(bottoLijnen.dood)), 600);
  if (S.run) {
    setTimeout(() => {
      laatLos();
      eindeExpeditie('neer');
    }, 1900);
    return;
  }
  setTimeout(() => {
    laatLos();
    stuur(
      'spelerNeerScherm',
      G.kerker ? 'Je wordt wakker bij de ingang van de kerker.' : 'Je wordt wakker bij het laatste kampvuur waar je hebt gerust.',
      opstaan,
    );
  }, 1700);
});
function opstaan() {
  const sp = G.speler;
  sp.dood = false;
  sp.hp = sp.stats.maxLeven;
  sp.bron = S.klasse === 'krijger' ? 0 : 100;
  sp.vast = sp.gifT = 0;
  sp.onkwetsbaar = 2;
  sp.gevecht = 0;
  wisGevaren();
  wisProjectielen();
  G.baas = null;
  if (G.kerker) {
    const naam = G.kerker;
    wisVijanden(v => v.hulpje);
    for (const v of G.vijanden) {
      v.staat = 'rust';
      v.hp = v.maxHp;
      v.fase = 0;
      v.aanval = null;
      v.pos.x = v.thuis[0];
      v.pos.z = v.thuis[1];
    }
    inKerker(naam, true);
  } else {
    wisVijanden();
    zetSpeler(P.dorp[0] + 6, P.dorp[1] - 2);
    G.botto.pos.copy(sp.pos);
  }
  if (G.botto.neer) {
    G.botto.neer = false;
    G.botto.hp = G.botto.maxHp;
  }
}
op('spelerPijn', () => tril(0.7, 160));
op('trefmerk', s => {
  if (s) tril(s === 2 ? 0.6 : 0.35, 90);
});
op('level', () => tril(1, 400));
op('schud', s => tril(Math.min(1, s * 3), 140));
const tip = (id, groot, klein) => {
  if (S.vlaggen['tip_' + id]) return;
  S.vlaggen['tip_' + id] = true;
  banier(groot, klein, 4.5);
};
op('spelerPijn', () => {
  if (S.level <= 3)
    tip(
      'rol',
      'AU!',
      I.soort === 'pad'
        ? `Kleurt de grond rood? Ontwijk met ${knopNaam('rol')} of verdedig met ${knopNaam('speciaal')}.`
        : `Kleurt de grond rood? Ontwijk met ${knopNaam('rol')} of verdedig met ${knopNaam('speciaal')}.`,
    );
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
            : 'Druk op Tab en trek het aan. Een groen pijltje is beter.',
        ),
      1500,
    );
});
op('level', L => {
  if (L === 2)
    setTimeout(
      () =>
        tip(
          'boom',
          'VAARDIGHEIDSPUNT',
          I.soort === 'pad' ? 'Kies een vaardigheid via Start, Krachten.' : 'Druk op K en kies een vaardigheid.',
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
    `Een paarse kring: daar komt een vijand. ${K_('rol')} ontwijken, ${K_('speciaal')} verdedigen. De deuren gaan open als iedereen verslagen is.`,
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
op('uitleg', (groot, f) =>
  banier(
    groot,
    f(a => knopNaam(a) || '(geen knop)'),
    6,
  ),
);
op('oefen', () => {
  if (G.kerker === 'oefen') uitKerker();
  else if (G.kerker) stuur('melding', 'Eerst de kerker uit');
  else {
    inKerker('oefen');
    if (!heeftTouch) vraagVast();
  }
});

// bliksemschicht (magiër)
const schichten = [],
  schichtMat = new THREE.LineBasicMaterial({ color: K.ZON });
op('bliksem', (van, naar) => {
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const u = i / 6;
    pts.push(
      new THREE.Vector3()
        .lerpVectors(van, naar, u)
        .add(new THREE.Vector3(rnd(-0.5, 0.5), rnd(-0.5, 0.5), rnd(-0.5, 0.5)).multiplyScalar(i && i < 6 ? 1 : 0)),
    );
  }
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), schichtMat);
  scene.add(l);
  schichten.push([l, 0.14]);
});
// ijsstraal van de magiër
const straal = new THREE.Mesh(
  new THREE.CylinderGeometry(0.12, 0.12, 1, 5).rotateX(Math.PI / 2).translate(0, 0, 0.5),
  new THREE.MeshBasicMaterial({ color: 0x9fd8ff }),
);
straal.visible = false;
scene.add(straal);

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
  for (let i = schichten.length - 1; i >= 0; i--) {
    schichten[i][1] -= dt;
    if (schichten[i][1] <= 0) {
      scene.remove(schichten[i][0]);
      schichten[i][0].geometry.dispose();
      schichten.splice(i, 1);
    }
  }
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
    if (!T('b_merk')) zeg('Markeren? Dat heb ik nog niet uitgevonden. Misschien zit het ergens in die vaardighedenboom (K).');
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
  // uitleg in het begin
  if (tipT) {
    tipT += dt;
    for (const t of TIPS)
      if (!t[2] && tipT > t[0]) {
        t[2] = true;
        banier(...t[1](), 4.2);
      }
    if (tipT > 20) tipT = 0;
  }
  bewaarT -= dt;
  if (bewaarT <= 0) {
    bewaarT = 15;
    if (!sp.dood) {
      const p = G.kerker ? null : [sp.veilig.x, sp.veilig.y, sp.veilig.z];
      if (p) S.pos = p;
      bewaar();
    }
  }
  // de richtstraal
  straal.visible = !!sp.straal && !sp.dood;
  if (straal.visible) {
    straal.position.set(sp.pos.x, sp.pos.y + 1.6, sp.pos.z);
    straal.lookAt(G.richt.punt);
    straal.scale.set(1, 1, Math.min(26, G.richt.punt.distanceTo(straal.position)));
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

// ------------------------------------------------------------------ haakjes om te testen (en om vals te spelen)
window.__spel = {
  G,
  get S() {
    return S;
  },
  kerkers,
  P,
  camera,
  I,
  renderer,
  scene,
  naar(x, z, y) {
    zetSpeler(x, z, y);
    G.botto.pos.copy(G.speler.pos);
  },
  plek(naam) {
    this.naar(P[naam][0] + 3, P[naam][1] + 3);
  },
  level(n) {
    S.level = Math.min(n, MAX_LEVEL);
    S.xp = 0;
    herreken();
    G.speler.hp = G.speler.stats.maxLeven;
  },
  uitrusten(z = 1) {
    for (const s of ['wapen', 'hoofd', 'schouders', 'borst', 'handen', 'benen', 'voeten', 'ring'])
      S.aan[s] = maakItem(s, S.level, z, S.klasse);
    stuur('stats');
    stuur('uiterlijk');
  },
  goud(n) {
    S.goud += n;
  },
  expeditie,
  missie(o = {}) {
    stuur('missiebord');
  },
  onsterfelijk(aan = true) {
    G.speler.onkwetsbaar = aan ? 1e9 : 0;
  },
  vijand(soort, lvl) {
    const sp = G.speler;
    return maakVijand(soort, sp.pos.x + Math.sin(G.cam.yaw) * 10, sp.pos.z + Math.cos(G.cam.yaw) * 10, lvl || S.level, {
      y: sp.pos.y + 2,
    });
  },
  sim(sec, dt = 1 / 30) {
    for (let t = 0; t < sec; t += dt) {
      leesInvoer(dt);
      tik(dt);
      wisKijk();
    }
  },
  kerker(naam) {
    inKerker(naam);
  },
  uit() {
    uitKerker();
  },
  fps,
  geef(u) {
    inTas(maakUniek(u, S.klasse));
  },
};
import { gevaren, golven, inGevaar } from './spel/gevaar.js';
window.__gevaren = () => gevaren;
window.__golven = () => golven;
window.__inGevaar = inGevaar;
// ------------------------------------------------------------------ zichzelf verversen bij een nieuwe versie
// versie.txt verandert bij elke commit. Staat er een nieuwe, dan bewaart het spel en laadt het opnieuw, maar nooit midden in een gevecht of kerker.
let versie = null,
  nieuweVersie = false,
  versieGemeld = false;
async function kijkVersie() {
  try {
    const r = await fetch('versie.txt?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const v = (await r.text()).trim();
    if (versie === null) versie = v;
    else if (v && v !== versie) nieuweVersie = true;
  } catch {}
}
kijkVersie();
setInterval(kijkVersie, 45000);
setInterval(() => {
  if (!nieuweVersie) return;
  if (!gestart) return location.reload();
  const sp = G.speler,
    rustig =
      !sp.dood &&
      !G.kerker &&
      !S.run &&
      sp.gevecht <= 0 &&
      !G.baas &&
      $('dialoog').classList.contains('verborgen') &&
      !schermOpen() &&
      !typt(); // nooit verversen terwijl er een scherm openstaat (zoals de uitslag na een expeditie)
  if (!versieGemeld) {
    versieGemeld = true;
    banier(
      'NIEUWE VERSIE',
      rustig ? 'Het spel ververst zo vanzelf. Je voortgang is bewaard.' : 'Het spel ververst zodra het rustig is.',
      4,
    );
  }
  if (rustig && (versieGemeld === true ? (versieGemeld = Date.now()) : Date.now() - versieGemeld > 4500)) {
    S.pos = [sp.veilig.x, sp.veilig.y, sp.veilig.z];
    bewaar();
    try {
      sessionStorage.setItem('schaduwkroon-verder', '1');
    } catch {}
    location.reload();
  }
}, 1000);
opstarten();
