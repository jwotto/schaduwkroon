// Invoer: toetsenbord en muis (muis vast in het scherm), controller en aanraakscherm, samengebracht in één stand.
import { instel, bewaarInstel } from './staat.js';

// houd = knoppen die je ingedrukt houdt, druk = één keer indrukken (wordt door het spel opgehaald met nam())
export const heeftTouch = matchMedia('(pointer:coarse)').matches;
export const I = {
  x: 0,
  z: 0,
  kijkX: 0,
  kijkY: 0,
  houd: {},
  druk: {},
  soort: heeftTouch ? 'touch' : 'toetsen',
  muisVast: false,
  hulp: 0,
};
export const nam = k => {
  const v = I.druk[k];
  I.druk[k] = false;
  return !!v;
};
const zet = (k, aan) => {
  if (aan && !I.houd[k]) I.druk[k] = true;
  I.houd[k] = aan;
};
export const tik = k => {
  I.druk[k] = true;
};
// een menu is open: wat je daar indrukt mag straks geen aanval, sprong of kracht worden. Een knop die je bij het sluiten nog vasthoudt telt pas weer als je hem opnieuw indrukt
const BLIJFT = ['menu', 'tas', 'kaart', 'boom', 'op', 'neer', 'links', 'rechts'];
export function wisSpelknoppen() {
  for (const l of [I.druk, I.houd]) for (const k in l) if (!BLIJFT.includes(k)) l[k] = false;
}

// ------------------------------------------------------------------ acties en hun knoppen (zelf in te stellen bij Instellingen, Knoppen)
// vast = hoort niet in de lijst (lopen met de stick, pauze); pad: 'b7' is knop 7, 'w+b0' is de krachtenknop vasthouden en dan knop 0
export const ACTIES = [
  ['vuur', 'Aanval'],
  ['vuur2', 'Tweede aanval'],
  ['speciaal', 'Verdedigen en richten'],
  ['spring', 'Springen'],
  ['rol', 'Ontwijken (opzij of rollen)'],
  ['buk', 'Bukken, in de lucht grondstamp'],
  ['gebruik', 'Praten, pakken, gebruiken'],
  ['drank', 'Geneesdrankje'],
  ['vast', 'Vijand vastzetten'],
  ['wissel', 'Krachten (vasthouden)'],
  ['v1', 'Kracht 1'],
  ['v2', 'Kracht 2'],
  ['v3', 'Kracht 3'],
  ['v4', 'Kracht 4'],
  ['ult', 'Ultieme kracht'],
  ['zoom', 'Camera dichterbij of verder'],
  ['kaart', 'Kaart'],
  ['tas', 'Tas'],
  ['boom', 'Vaardigheden'],
];
const LOOP = [
  ['op', 'Vooruit'],
  ['neer', 'Achteruit'],
  ['links', 'Links'],
  ['rechts', 'Rechts'],
];
export const TOETS_ACTIES = [...LOOP, ...ACTIES.filter(a => a[0] !== 'wissel')];
export const PAD_INDELING = {
  nieuw: {
    naam: 'Standaard',
    k: {
      vuur: 'b7',
      vuur2: 'b5',
      speciaal: 'b6',
      wissel: 'b4',
      spring: 'b0',
      buk: 'b1',
      rol: 'b2',
      gebruik: 'b3',
      drank: 'b13',
      vast: 'b11',
      kaart: 'b8',
      zoom: 'b12',
      v1: 'w+b0',
      v2: 'w+b1',
      v3: 'w+b2',
      v4: 'w+b3',
      ult: 'w+b7',
    },
  },
  schouder: {
    naam: 'Springen op LB',
    k: {
      vuur: 'b7',
      speciaal: 'b6',
      spring: 'b4',
      rol: 'b5',
      vuur2: 'b1',
      gebruik: 'b2',
      ult: 'b3',
      drank: 'b0',
      buk: 'b10',
      vast: 'b11',
      kaart: 'b8',
      v1: 'b14',
      v2: 'b12',
      v3: 'b15',
      v4: 'b13',
    },
  },
  oud: {
    naam: 'Zoals vroeger',
    k: {
      vuur: 'b7',
      speciaal: 'b6',
      spring: 'b0',
      rol: 'b1',
      gebruik: 'b2',
      v3: 'b3',
      v1: 'b4',
      v2: 'b5',
      v4: 'b15',
      ult: 'b12',
      drank: 'b13',
      buk: 'b10',
      vast: 'b11',
      kaart: 'b8',
    },
  },
};
const TOETS_STD = {
  op: 'KeyW',
  neer: 'KeyS',
  links: 'KeyA',
  rechts: 'KeyD',
  vuur: 'Muis0',
  vuur2: 'Muis1',
  speciaal: 'Muis2',
  spring: 'Space',
  rol: 'ShiftLeft',
  buk: 'KeyC',
  gebruik: 'KeyE',
  drank: 'KeyZ',
  vast: 'KeyT',
  v1: 'KeyQ',
  v2: 'KeyR',
  v3: 'KeyF',
  v4: 'KeyV',
  ult: 'KeyX',
  kaart: 'KeyM',
  tas: 'Tab',
  boom: 'KeyK',
};
const TOETS_VAST = {
  ArrowUp: 'op',
  ArrowDown: 'neer',
  ArrowLeft: 'links',
  ArrowRight: 'rechts',
  Escape: 'menu',
  ShiftRight: 'rol',
  KeyI: 'tas',
}; // werken altijd, naast je eigen keuze
export const padKnoppen = () => instel.pad || PAD_INDELING.nieuw.k;
export const toetsen = () => (instel.toets ? { ...TOETS_STD, ...instel.toets } : TOETS_STD); // een actie die er na je eigen keuze bij kwam heeft zijn gewone toets
// een onderdeel zet er een actie bij: { id, naam, toets, pad (per indeling, zoals { oud: 'b14' }), blijft (werkt ook met een menu open) }
export function meldActie({ id, naam, toets, pad = {}, blijft }) {
  ACTIES.push([id, naam]);
  TOETS_ACTIES.push([id, naam]);
  if (toets) TOETS_STD[id] = toets;
  for (const indeling in pad) PAD_INDELING[indeling].k[id] = pad[indeling];
  if (blijft) BLIJFT.push(id);
}
let TOETS = {};
function bouwToets() {
  TOETS = { ...TOETS_VAST };
  for (const [a, c] of Object.entries(toetsen())) if (c) TOETS[c] = a;
  I.versie = (I.versie || 0) + 1;
}
// een knop kiezen voor een actie; zat die knop al ergens op, dan wisselen de twee van plek
export function zetKnop(soort, actie, knop) {
  const nu = { ...(soort === 'pad' ? padKnoppen() : toetsen()) },
    oud = nu[actie] || '';
  for (const a in nu) if (a !== actie && nu[a] === knop) nu[a] = oud;
  nu[actie] = knop;
  instel[soort === 'pad' ? 'pad' : 'toets'] = nu;
  bouwToets();
  bewaarInstel();
}
export function zetIndeling(soort, naam) {
  if (soort === 'pad') instel.pad = naam === 'nieuw' ? undefined : { ...PAD_INDELING[naam].k };
  else instel.toets = undefined;
  bouwToets();
  bewaarInstel();
}
const PADNAAM = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Start', 'L3', 'R3', '↑', '↓', '←', '→'];
const TOETSNAAM = {
  Space: 'Spatie',
  ShiftLeft: 'Shift',
  ShiftRight: 'Shift rechts',
  ControlLeft: 'Ctrl',
  AltLeft: 'Alt',
  Enter: 'Enter',
  Tab: 'Tab',
  Muis0: 'Linkermuis',
  Muis1: 'Muiswiel',
  Muis2: 'Rechtermuis',
  Muis3: 'Muis 4',
  Muis4: 'Muis 5',
  Backquote: '`',
  Minus: '-',
  Equal: '=',
  Comma: ',',
  Period: '.',
  Slash: '/',
  CapsLock: 'Caps',
};
// hoe de knoppen op het aanraakscherm heten (ze staan in index.html, #touch). Elke actie die je in het spel nodig hebt hoort hier een knop te hebben
export const TOUCHNAAM = {
  vuur: 'Grote gele knop',
  vuur2: 'Kleine gele knop',
  speciaal: 'Witte knop',
  spring: 'Groene knop',
  rol: 'Roze knop',
  buk: 'Blauwe knop',
  drank: 'Rode knop',
  vast: 'Richtknop',
  gebruik: 'Op de tekst tikken',
  v1: 'Krachtknop 1',
  v2: 'Krachtknop 2',
  v3: 'Krachtknop 3',
  v4: 'Krachtknop 4',
  ult: 'Krachtknop 5',
  zoom: 'Oogknop bovenin',
};
// hoe heet de knop van een actie (kort = alleen de laatste knop van een combinatie, voor op de balk)
export function knopNaam(actie, soort = I.soort, kort = false) {
  if (soort === 'touch') return TOUCHNAAM[actie] || '';
  if (soort === 'pad') {
    const k = padKnoppen()[actie];
    if (!k) return '';
    const n = PADNAAM[+k.replace('w+', '').slice(1)] || '?';
    if (!k.startsWith('w+')) return n;
    const w = padKnoppen().wissel;
    return kort ? n : (w ? PADNAAM[+w.slice(1)] : '?') + ' + ' + n;
  }
  const c = toetsen()[actie];
  if (!c) return '';
  return TOETSNAAM[c] || c.replace(/^Key|^Digit|^Arrow/, '').replace('Numpad', 'Num ');
}
// de volgende knop die je indrukt opvangen (voor het instellen); f krijgt de knop, of null bij annuleren
let vang = null;
export function vangKnop(soort, actie, f) {
  stopVang();
  if (soort === 'pad') {
    vang = { pad: true, actie, f };
    return;
  }
  const klaar = c => {
    stopVang();
    f(c);
  };
  const kd = e => {
      e.preventDefault();
      e.stopPropagation();
      klaar(e.code === 'Escape' ? null : e.code);
    },
    md = e => {
      e.preventDefault();
      e.stopPropagation();
      klaar('Muis' + e.button);
    };
  vang = {
    actie,
    f,
    weg: () => {
      removeEventListener('keydown', kd, true);
      removeEventListener('mousedown', md, true);
    },
  };
  setTimeout(() => {
    if (vang && !vang.pad) {
      addEventListener('keydown', kd, true);
      addEventListener('mousedown', md, true);
    }
  }, 60);
}
export function stopVang() {
  if (vang && vang.weg) vang.weg();
  vang = null;
}
export const vangt = () => !!vang;
let typt = () => false,
  kanvas = null,
  magVast = () => false;
export function initInvoer(canvas, o) {
  kanvas = canvas;
  typt = o.typt;
  magVast = o.magVast;
  bouwToets();
  addEventListener('keydown', e => {
    if (typt() || vang) return;
    const k = TOETS[e.code];
    if (!k) return;
    if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (!e.repeat) {
      zet(k, true);
      I.soort = 'toetsen';
    }
  });
  addEventListener('keyup', e => {
    const k = TOETS[e.code];
    if (k) zet(k, false);
  });
  addEventListener('blur', () => {
    for (const k in I.houd) I.houd[k] = false;
  });
  canvas.addEventListener('mousedown', e => {
    if (!magVast()) return;
    I.soort = 'toetsen';
    if (!I.muisVast && instel.muisVast !== false) {
      vraagVast();
      if (document.pointerLockElement !== canvas) {
        /* eerste klik pakt alleen de muis */
      }
    }
    if (I.muisVast || instel.muisVast === false) {
      const a = TOETS['Muis' + e.button];
      if (a) zet(a, true);
      if (e.button === 1) e.preventDefault();
    } else if (e.button === 0) sleep = { x: e.clientX, y: e.clientY };
  });
  addEventListener('mouseup', e => {
    const a = TOETS['Muis' + e.button];
    if (a) zet(a, false);
    sleep = null;
  });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  let sleep = null;
  addEventListener('mousemove', e => {
    // pak je de muis er weer bij, dan komt de aanwijzer terug (en in een menu laat het spel hem los)
    if (I.soort === 'pad' && Math.abs(e.movementX) + Math.abs(e.movementY) > 6) {
      I.soort = 'toetsen';
      if (document.body.classList.contains('menu') && document.pointerLockElement) document.exitPointerLock();
    }
    if (I.muisVast) {
      I.kijkX += e.movementX;
      I.kijkY += e.movementY;
    } else if (instel.muisVast === false && e.buttons & 2) {
      I.kijkX += e.movementX;
      I.kijkY += e.movementY;
    }
  });
  canvas.addEventListener(
    'wheel',
    e => {
      I.wiel = (I.wiel || 0) + Math.sign(e.deltaY);
    },
    { passive: true },
  );
  document.addEventListener('pointerlockchange', () => {
    const was = I.muisVast;
    I.muisVast = document.pointerLockElement === canvas;
    if (was && !I.muisVast) {
      for (const k of ['vuur', 'vuur2', 'speciaal']) I.houd[k] = false;
      if (o.losgelaten) o.losgelaten();
    }
  });
  addEventListener('gamepadconnected', () => {
    I.soort = 'pad';
    if (o.padGevonden) o.padGevonden();
  });
  initTouch(canvas);
}
export function vraagVast() {
  if (I.soort === 'pad') return; // met de controller hoeft de muis niet vast (dan komt de melding van de browser ook niet)
  if (kanvas && instel.muisVast !== false && document.pointerLockElement !== kanvas) {
    try {
      const p = kanvas.requestPointerLock();
      if (p && p.catch) p.catch(() => {});
    } catch {}
  }
}
export function laatLos() {
  if (I.soort === 'pad') return; // met de controller blijft de muis zoals hij is: geen aanwijzer, geen melding van de browser
  if (document.pointerLockElement) document.exitPointerLock();
}

// ------------------------------------------------------------------ controller
const padVorig = {},
  padHoud = {};
const dood = (v, d = 0.16) => (Math.abs(v) < d ? 0 : (v - Math.sign(v) * d) / (1 - d));
export const pad = { x: 0, z: 0, rx: 0, ry: 0, actief: false, menu: {} };
function leesPad(dt) {
  const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(g => g && g.connected && g.buttons.length >= 10);
  pad.actief = !!p;
  pad.x = pad.z = 0;
  if (!p) return;
  const lx = dood(p.axes[0] || 0),
    lz = dood(p.axes[1] || 0),
    rx = dood(p.axes[2] || 0),
    ry = dood(p.axes[3] || 0);
  pad.rx = rx;
  pad.ry = ry; // de rechterstick, ook om in menu's te schuiven
  let gebruikt = lx || lz || rx || ry;
  pad.x = lx;
  pad.z = -lz;
  const gev = (instel.padGevoel || 1) * 900 * dt;
  I.kijkX += rx * Math.abs(rx) * gev * 1.7;
  I.kijkY += ry * Math.abs(ry) * gev * 1.1 * (instel.padOmY ? -1 : 1);
  const K = padKnoppen(),
    wis = K.wissel ? +K.wissel.slice(1) : -1,
    nu = [],
    nieuw = [],
    los = [];
  p.buttons.forEach((b, i) => {
    const aan = b.pressed || b.value > 0.45;
    nu[i] = aan;
    if (aan !== !!padVorig[i]) {
      gebruikt = true;
      (aan ? nieuw : los).push(i);
    }
    padVorig[i] = aan;
  });
  if (gebruikt) I.soort = 'pad';
  if (vang && vang.pad) {
    // een knop kiezen: Start annuleert; de krachtenknop vasthouden en dan een knop geeft een combinatie
    let k = null,
      klaar = false;
    for (const i of nieuw) {
      if (i === 9) {
        klaar = true;
        break;
      }
      if (i === wis && vang.actie !== 'wissel') {
        vang.wis = true;
        continue;
      }
      k = (nu[wis] && vang.actie !== 'wissel' && i !== wis ? 'w+b' : 'b') + i;
      klaar = true;
      vang.wis = false;
      break;
    }
    if (!klaar && vang.wis && los.includes(wis)) {
      k = 'b' + wis;
      klaar = true;
    }
    if (klaar) {
      const f = vang.f;
      vang = null;
      pad.wacht = 0.25;
      f(k);
    }
    for (const k2 in pad.menu) delete pad.menu[k2];
    return;
  }
  if (pad.wacht > 0) {
    pad.wacht -= dt;
    return;
  }
  for (const i of nieuw) pad.menu[i] = true;
  pad.nu = nu; // nu = welke knoppen ingedrukt zijn (de menu's herhalen een richting die je vasthoudt)
  if (nu[9] !== !!padHoud.menu) {
    padHoud.menu = nu[9];
    zet('menu', nu[9]);
  }
  const wisAan = wis >= 0 && nu[wis],
    combo = {};
  if (wisAan) for (const a in K) if (K[a] && K[a].startsWith('w+')) combo[K[a].slice(3)] = 1;
  for (const a in K) {
    const k = K[a];
    if (!k) continue;
    const w = k.startsWith('w+'),
      i = +(w ? k.slice(3) : k.slice(1));
    const aan = w ? !!(wisAan && nu[i]) : !!(nu[i] && !(wisAan && combo[i]));
    if (aan !== !!padHoud[a]) {
      padHoud[a] = aan;
      zet(a, aan);
    }
  }
  for (const a in padHoud)
    if (a !== 'menu' && !K[a] && padHoud[a]) {
      padHoud[a] = false;
      zet(a, false);
    }
}

// de controller laten trillen (Xbox en andere controllers die dat kunnen)
export function tril(sterk = 0.5, ms = 120) {
  if (I.soort !== 'pad' || instel.tril === false) return;
  const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(g => g && g.connected && g.vibrationActuator);
  try {
    p?.vibrationActuator.playEffect('dual-rumble', {
      duration: ms,
      strongMagnitude: sterk,
      weakMagnitude: Math.min(1, sterk * 1.4),
    });
  } catch {}
}
// ------------------------------------------------------------------ aanraakscherm
const touch = { stick: null, kijk: null, x: 0, z: 0 };
function initTouch(canvas) {
  const stickEl = document.getElementById('stick'),
    knopEl = document.getElementById('stickKnop');
  const eigen = e => e.target === canvas;
  canvas.addEventListener(
    'touchstart',
    e => {
      I.soort = 'touch';
      for (const t of e.changedTouches) {
        if (t.clientX < innerWidth * 0.42 && !touch.stick) {
          touch.stick = { id: t.identifier, x: t.clientX, y: t.clientY };
          if (stickEl) {
            stickEl.style.left = t.clientX + 'px';
            stickEl.style.top = t.clientY + 'px';
            stickEl.classList.remove('verborgen');
          }
        } else if (!touch.kijk) touch.kijk = { id: t.identifier, x: t.clientX, y: t.clientY };
      }
      e.preventDefault();
    },
    { passive: false },
  );
  const beweeg = e => {
    for (const t of e.changedTouches) {
      if (touch.stick && t.identifier === touch.stick.id) {
        const dx = t.clientX - touch.stick.x,
          dy = t.clientY - touch.stick.y,
          l = Math.hypot(dx, dy),
          m = 52,
          f = l > m ? m / l : 1;
        touch.x = (dx * f) / m;
        touch.z = (-dy * f) / m;
        if (knopEl) knopEl.style.transform = `translate(${dx * f}px, ${dy * f}px)`;
      } else if (touch.kijk && t.identifier === touch.kijk.id) {
        I.kijkX += (t.clientX - touch.kijk.x) * 2.4;
        I.kijkY += (t.clientY - touch.kijk.y) * 2.0;
        touch.kijk.x = t.clientX;
        touch.kijk.y = t.clientY;
      } else if (knopKijk[t.identifier]) {
        const k = knopKijk[t.identifier];
        I.kijkX += (t.clientX - k.x) * 2.4;
        I.kijkY += (t.clientY - k.y) * 2.0;
        k.x = t.clientX;
        k.y = t.clientY;
      }
    }
  };
  const eind = e => {
    for (const t of e.changedTouches) {
      if (touch.stick && t.identifier === touch.stick.id) {
        touch.stick = null;
        touch.x = touch.z = 0;
        if (stickEl) stickEl.classList.add('verborgen');
        if (knopEl) knopEl.style.transform = '';
      }
      if (touch.kijk && t.identifier === touch.kijk.id) touch.kijk = null;
      if (knopKijk[t.identifier]) {
        zet(knopKijk[t.identifier].naam, false);
        knopKijk[t.identifier].el.classList.remove('in');
        delete knopKijk[t.identifier];
      }
    }
  };
  addEventListener('touchmove', beweeg, { passive: true });
  addEventListener('touchend', eind);
  addEventListener('touchcancel', eind);
  // knoppen op het scherm: ingedrukt houden werkt, en slepen vanaf een knop is rondkijken (richten terwijl je schiet)
  const knopKijk = {};
  for (const el of document.querySelectorAll('[data-knop]')) {
    el.addEventListener(
      'touchstart',
      e => {
        I.soort = 'touch';
        const t = e.changedTouches[0];
        knopKijk[t.identifier] = { naam: el.dataset.knop, el, x: t.clientX, y: t.clientY };
        zet(el.dataset.knop, true);
        el.classList.add('in');
        e.preventDefault();
        e.stopPropagation();
      },
      { passive: false },
    );
    el.addEventListener('mousedown', e => {
      zet(el.dataset.knop, true);
      e.stopPropagation();
    });
    el.addEventListener('mouseup', () => zet(el.dataset.knop, false));
  }
}

// elke beeldje: assen samenvoegen
export function leesInvoer(dt) {
  leesPad(dt);
  const h = I.houd;
  let x = (h.rechts ? 1 : 0) - (h.links ? 1 : 0),
    z = (h.op ? 1 : 0) - (h.neer ? 1 : 0);
  if (x && z) {
    x *= 0.7071;
    z *= 0.7071;
  }
  x += pad.x + touch.x;
  z += pad.z + touch.z;
  const l = Math.hypot(x, z);
  if (l > 1) {
    x /= l;
    z /= l;
  }
  I.x = x;
  I.z = z;
  I.hulp = (I.soort === 'toetsen' ? 0.035 : 0.16) * (instel.hulp ?? 1); // richthulp: bijna niets met de muis, flink met controller en aanraken
}
export function wisKijk() {
  I.kijkX = I.kijkY = 0;
  I.wiel = 0;
}
